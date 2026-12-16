import { game } from "./game.js";
import { compositor } from "./finish.js";
import * as T from "three";
import { resolution, settings, mobile, lite } from "./quality.js";
import { scene, texture, walls, areas, flush, PI } from "./world.js";
import { town } from "./houses.js";
import { street } from "./street.js";
const $ = (s) => document.querySelector(s);
const renderer = new T.WebGLRenderer({
  antialias: false,
  powerPreference: "high-performance",
});
const view = renderer.domElement;
view.addEventListener("webglcontextlost", () => {
  const loader = document.createElement("div");
  loader.id = "loading";
  loader.className = "failed";
  loader.innerHTML =
    '描画が中断されました。<a href="?quality=lite">軽量モードで開き直す</a>';
  document.querySelector("#loading")?.remove();
  document.body.append(loader);
});
$("main").append(view);
const camera = new T.PerspectiveCamera(65, 1, 0.06, 180);
camera.rotation.order = "YXZ";
const screenSize = resolution(renderer);
const render = compositor(renderer, scene, camera);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 70 : 62;
  camera.updateProjectionMatrix();
  screenSize.resize();
}
onresize = resize;
resize();
scene.background = texture("sky");
scene.background.mapping = T.EquirectangularReflectionMapping;
scene.backgroundRotation.y = 2.52;
scene.fog = new T.FogExp2(0xebf2fa, lite ? 0.0076 : 0.0041);
scene.add(new T.HemisphereLight(0xc5ddff, 0xb6a896, 1.69));
const sun = new T.DirectionalLight(0xffe8c7, 3.78);
sun.position.set(-36, 31, 21);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -51,
  right: 51,
  top: 49,
  bottom: -49,
  near: 0.5,
  far: 139,
});

sun.shadow.normalBias = 0.038;
sun.shadow.bias = -0.00017;
scene.add(sun);
const shadowSize = Math.min(
  renderer.capabilities.maxTextureSize,
  lite ? 2048 : mobile ? 3072 : 4096,
);
sun.shadow.mapSize.set(shadowSize, shadowSize);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
town();
const animateWater = street();
flush();
const play = game(camera);
const { p, reset } = play,
  rot = camera.rotation;
settings({ position: p, rotation: rot });
play.align();
const keys = new Set(),
  joy = new T.Vector2(),
  stick = $("#stick"),
  plan = $("#plan");
function hideHint() {
  $("#hint").style.opacity = 0;
}
function toggleMap() {
  plan.hidden = !plan.hidden;
  $("#map").classList.toggle("on", !plan.hidden);
}
// Chromium can suppress a synthesized click immediately after a swipe.
function action(button, run) {
  button.onpointerup = (e) => {
    if (
      e.pointerType === "touch" &&
      document.elementFromPoint(e.clientX, e.clientY)?.closest("button") ===
        button
    )
      run();
  };
  button.onclick = (e) => {
    if (
      !e.detail ||
      (!matchMedia("(pointer:coarse)").matches && e.pointerType !== "touch") ||
      e.pointerType === "mouse"
    )
      run();
  };
}
action($("#map"), toggleMap);
action($("#home"), reset);
if (!document.fullscreenEnabled) $("#expand").hidden = true;
$("#expand").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
onkeydown = (e) => {
  keys.add(e.code);
  if (e.code === "KeyM" && !e.repeat) toggleMap();
};
onkeyup = (e) => keys.delete(e.code);
if (matchMedia("(pointer:coarse)").matches)
  $("#hint").textContent = "左下で移動・大きく倒すと走る・スワイプで視点";
let drag, move;
const touches = new Map();
function span() {
  const [a, b] = touches.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
view.onwheel = (e) => {
  e.preventDefault();
  play.zoomBy(Math.exp(e.deltaY * 0.001));
  hideHint();
};
stick.onpointerdown = (e) => {
  move = e.pointerId;
  stick.setPointerCapture(move);
  stick.onpointermove(e);
  hideHint();
};
stick.onpointermove = (e) => {
  if (move !== e.pointerId) return;
  const b = stick.getBoundingClientRect();
  joy
    .set(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2)
    .divideScalar(40)
    .clampLength(0, 1);
  stick.firstChild.style.transform =
    "translate(" + joy.x * 38 + "px," + joy.y * 38 + "px)";
};
stick.onlostpointercapture = () => {
  move = null;
  joy.set(0, 0);
  stick.firstChild.style.transform = "";
};
view.onpointerdown = (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  touches.set(e.pointerId, drag);
  view.setPointerCapture(e.pointerId);
  hideHint();
};
view.onpointermove = (e) => {
  if (touches.size === 2 && touches.has(e.pointerId)) {
    const old = span();
    const point = touches.get(e.pointerId);
    point.x = e.clientX;
    point.y = e.clientY;
    if (old > 8 && span() > 8) play.zoomBy(old / span());
    return;
  }
  if (e.pointerId !== drag?.id) return;
  const speed = e.pointerType === "mouse" ? 0.004 : 0.0055;
  rot.y -= (e.clientX - drag.x) * speed;
  rot.x = T.MathUtils.clamp(rot.x - (e.clientY - drag.y) * speed, -1.04, 0.09);
  drag.x = e.clientX;
  drag.y = e.clientY;
};
view.onlostpointercapture = (e) => {
  touches.delete(e.pointerId);
  drag = touches.values().next().value;
};
onblur = () => {
  touches.clear();
  keys.clear();
  drag = null;
  stick.onlostpointercapture();
};
function blocked(x, z) {
  return walls.some(
    ([a, b, c, d]) =>
      x > a - 0.31 && x < c + 0.31 && z > b - 0.31 && z < d + 0.31,
  );
}
let inPlaza;
function map() {
  $("#needle").setAttribute(
    "transform",
    "rotate(" + (rot.y * 180) / PI + " 24 24)",
  );
  const plaza = Math.abs(p.x) < 22 && Math.abs(p.z) < 19;
  if (inPlaza !== plaza) {
    inPlaza = plaza;
    $(".place b").textContent = plaza ? "旧市街広場" : "石畳の路地";
    $(".place small").textContent = plaza
      ? "OLD TOWN SQUARE"
      : "COBBLESTONE LANE";
  }
  if (plan.hidden) return;
  const c = plan.getContext("2d");
  c.setTransform(6, 0, 0, 6, 270, 250);
  c.clearRect(-50, -50, 100, 100);
  c.fillStyle = "#ede2cb99";
  for (const [x, z, w, d] of areas)
    c.fillRect(x - w / 2 + 0.15, z - d / 2 + 0.15, w - 0.3, d - 0.3);
  c.fillStyle = "#92cadd";
  c.beginPath();
  c.arc(0, 0, 2.75, 0, PI * 2);
  c.fill();
  c.translate(p.x, p.z);
  c.rotate(-rot.y);
  c.fillStyle = "#ffcc76";
  c.beginPath();
  c.moveTo(0, -2.4);
  c.lineTo(-1.6, 1.9);
  c.lineTo(0, 1.2);
  c.lineTo(1.6, 1.9);
  c.fill();
}
let last = 0;
// Avoid rendering 120 nearly identical fountain frames each second on ProMotion.
function frame(ms) {
  const idle = !keys.size && !drag && !move;
  if (mobile && ms - last < (idle ? 31 : 15)) {
    requestAnimationFrame(frame);
    return;
  }
  if (!idle || !mobile) screenSize.sample(ms - last);
  const dt = Math.min(0.08, (ms - last) / 1000);
  last = ms;
  const key = (a, b) => Number(keys.has("Key" + a) || keys.has("Arrow" + b));
  const x = joy.x + key("D", "Right") - key("A", "Left"),
    z = joy.y + key("S", "Down") - key("W", "Up");
  const beforeX = p.x,
    beforeZ = p.z;
  if (x || z) {
    hideHint();
    const speed =
      keys.has("ShiftLeft") || keys.has("ShiftRight") || joy.length() > 0.83
        ? 4.05
        : 1.78;
    const k = (dt * speed) / Math.max(1, Math.hypot(x, z));
    const sin = Math.sin(rot.y),
      cos = Math.cos(rot.y);
    const X = p.x + (x * cos + z * sin) * k,
      Z = p.z + (z * cos - x * sin) * k;
    if (!blocked(X, p.z)) p.x = X;
    if (!blocked(p.x, Z)) p.z = Z;
  }
  const dx = p.x - beforeX,
    dz = p.z - beforeZ;
  play.update(dt, ms * 0.001, Math.hypot(dx, dz), Math.atan2(dx, dz));
  map();
  animateWater(ms * 0.001);
  render();
  $("#loading")?.remove();
  requestAnimationFrame(frame);
}
// Textures start loading during module initialization. Wait for both sets of
// resources explicitly, so one late callback cannot start a second draw loop.
const label = $("#loading");
let cityDone = false,
  heroDone = false;
function status(text) {
  if (!label.classList.contains("failed")) label.textContent = text;
}
const cityReady = new Promise((resolve, reject) => {
  T.DefaultLoadingManager.onProgress = (_, done, total) => {
    if (done < total) status(`街の画像を読み込んでいます… ${done} / ${total}`);
  };
  T.DefaultLoadingManager.onLoad = () => {
    cityDone = true;
    if (!heroDone) status("キャラクターを準備しています…");
    resolve();
  };
  T.DefaultLoadingManager.onError = (url) =>
    reject(new Error("Texture: " + url));
});
const actorReady = play.ready.then(() => {
  heroDone = true;
});
const timeout = setTimeout(() => {
  window.showError(
    !cityDone
      ? "街の画像の読み込みに時間がかかっています。"
      : "キャラクターの読み込みに時間がかかっています。",
  );
}, 45000);
Promise.all([cityReady, actorReady])
  .then(() => {
    clearTimeout(timeout);
    label.classList.remove("failed");
    status("街を描画しています…");
    requestAnimationFrame(frame);
  })
  .catch((error) => {
    clearTimeout(timeout);
    console.error(error);
    window.showError(
      error.message?.startsWith("Texture:")
        ? "街の画像を読み込めませんでした。"
        : "キャラクターを読み込めませんでした。",
    );
  });
