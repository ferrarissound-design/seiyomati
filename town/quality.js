const modes = ["auto", "high", "lite"];
function readMode() {
  const requested = new URLSearchParams(location.search).get("quality");
  if (modes.includes(requested)) return requested;
  try {
    const saved = localStorage.getItem("town-quality");
    if (modes.includes(saved)) return saved;
  } catch {}
  return "auto";
}
export const quality = readMode();
export const lite = quality === "lite";
export const mobile = matchMedia("(pointer:coarse)").matches;

export function settings(camera) {
  const open = document.querySelector("#quality");
  const dialog = document.querySelector("#settings");
  open.onclick = () => dialog.showModal();
  dialog
    .querySelector("button[value=" + quality + "]")
    .setAttribute("aria-pressed", "true");
  dialog.onclose = () => {
    const next = dialog.returnValue;
    if (!modes.includes(next) || next === quality) return;
    try {
      localStorage.setItem("town-quality", next);
      sessionStorage.setItem(
        "town-resume",
        JSON.stringify([
          camera.position.x,
          camera.position.z,
          camera.rotation.x,
          camera.rotation.y,
        ]),
      );
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set("quality", next);
    location.replace(url);
  };
  try {
    const state = JSON.parse(sessionStorage.getItem("town-resume"));
    sessionStorage.removeItem("town-resume");
    if (state?.length === 4 && state.every(Number.isFinite)) {
      camera.position.set(state[0], 1.68, state[1]);
      camera.rotation.set(state[2], state[3], 0);
    }
  } catch {}
}

// Adapt slowly, ignoring initial shader compilation and background tabs.
export function resolution(renderer) {
  let scale = 1,
    elapsed = 0,
    frames = 0,
    skip = 35;
  function resize() {
    const cap = lite ? 1.35 : quality === "high" ? 3 : 2.3;
    const limit = lite ? 1400000 : quality === "high" ? 3800000 : 2500000;
    const dpr = Math.min(
      lite ? devicePixelRatio : Math.max(1.25, devicePixelRatio),
      cap,
      Math.sqrt(limit / (innerWidth * innerHeight)),
    );
    const w = innerWidth,
      h = innerHeight;
    renderer.setPixelRatio(Math.max(Math.min(dpr, 1), dpr * scale));
    renderer.setSize(w, h);
  }
  function sample(ms) {
    if (quality !== "auto" || document.hidden || ms < 1) return;
    if (skip > 0) {
      skip--;
      return;
    }
    frames++;
    elapsed += Math.min(ms, 120);
    if (elapsed < 2300) return;
    const fps = (frames * 1000) / elapsed;
    const next = Math.min(
      1,
      Math.max(0.58, scale + (fps < 33 ? -0.14 : fps > 53 ? 0.07 : 0)),
    );
    if (next !== scale) {
      scale = next;
      resize();
      skip = 15;
    }
    frames = elapsed = 0;
  }
  return { resize, sample };
}
