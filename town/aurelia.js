import * as T from "three";
import { GLTFLoader } from "../vendor/loaders/GLTFLoader.js";
import { canvas } from "./world.js";

// All three Aurelia materials share one small PNG. Use a normal HTML image
// instead of the blob fetch + createImageBitmap path, which can stall in WebKit.
function palettePlugin(parser) {
  let shared;
  async function loadPalette(image) {
    const data = await parser.getDependency("bufferView", image.bufferView);
    const bytes = new Uint8Array(data);
    let png = "";
    for (let i = 0; i < bytes.length; i += 8192) {
      png += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    const loader = new T.TextureLoader(parser.options.manager);
    const palette = await loader.loadAsync(
      "data:image/png;base64," + btoa(png),
    );
    palette.flipY = false;
    palette.colorSpace = T.SRGBColorSpace;
    return palette;
  }
  return {
    name: "AureliaPalette",
    loadTexture(index) {
      const { textures, images } = parser.json;
      const image = images[textures[index].source];
      if (
        image.name !== "Aurelia_Palette" ||
        image.mimeType !== "image/png" ||
        image.bufferView === undefined
      )
        return null;
      return (shared ??= loadPalette(image));
    },
  };
}

// Keep the model independent from the town's image progress. A blocked
// request can be cancelled and retried without reloading all the scenery.
async function loadModel() {
  const url = new URL("./Aurelia.glb", import.meta.url);
  for (let attempt = 0; attempt < 2; attempt++) {
    const request = new AbortController();
    if (attempt) url.searchParams.set("retry", "1");
    const timeout = setTimeout(() => request.abort(), attempt ? 24000 : 14000);
    try {
      const response = await fetch(url, { signal: request.signal });
      if (!response.ok) throw new Error("Aurelia HTTP " + response.status);
      const bytes = await response.arrayBuffer();
      const loader = new GLTFLoader(new T.LoadingManager());
      loader.register(palettePlugin);
      return await loader.parseAsync(bytes, "");
    } catch (error) {
      if (attempt) throw error;
      console.warn("Retrying Aurelia", error);
    } finally {
      clearTimeout(timeout);
    }
  }
}

const V = T.Vector3,
  Q = T.Quaternion,
  tau = Math.PI * 2;
const angles = new T.Euler(0, 0, 0, "YXZ");
const down = new V(0, -1, 0),
  up = new V(0, 1, 0);

// Convert the artist's bone axes into character space once, keeping the
// original bind pose and skin weights intact. X is left and Z is forward.
function makeRig(mesh) {
  const bones = {};
  mesh.updateMatrixWorld(true);
  mesh.traverse((node) => {
    if (node.isSkinnedMesh) {
      node.receiveShadow = true;
      node.frustumCulled = false;
      if (node.material.name === "Gilt") node.material.metalness = 0.36;
    }
    if (!node.isBone) return;
    const bind = node.getWorldQuaternion(new Q());
    const axis = up.clone().applyQuaternion(bind);
    bones[node.name] = {
      node,
      bind,
      straight: new Q().setFromUnitVectors(axis, down).multiply(bind),
      rotation: bind.clone(),
    };
  });
  function pose(name, x, y = 0, z = 0, straight = false) {
    const bone = bones[name],
      parent = bones[bone.node.parent.name];
    bone.rotation
      .setFromEuler(angles.set(x, y, z))
      .multiply(straight ? bone.straight : bone.bind);
    bone.node.quaternion.copy(parent.rotation).invert().multiply(bone.rotation);
  }
  return { bones, pose };
}

function animate(mesh) {
  const { bones, pose } = makeRig(mesh);
  const hips = bones.Hips.node,
    rest = hips.position.clone();
  let stride = 0,
    effort = 0,
    run = 0;
  const legs = ["L", "R"].map((side, i) => ({
    s: i ? -1 : 1,
    side,
    thigh: bones["LowerLeg" + side].node.position.length(),
    shin: bones["Foot" + side].node.position.length(),
  }));
  return (dt, time, speed, distance) => {
    const ease = 1 - Math.exp(-14 * dt);
    effort += (Math.min(1, speed / 0.85) - effort) * ease;
    run += (T.MathUtils.smoothstep(speed, 1.84, 3.88) - run) * ease;
    stride = (stride + (distance * tau) / (1.44 + run * 0.85)) % tau;
    const swing = effort * Math.sin(stride),
      bounce = Math.cos(stride * 2) * effort;
    const breath = Math.sin(time * 2.5),
      lean = 0.034 * effort + 0.13 * run;
    hips.position.copy(rest);
    hips.position.y +=
      0.006 - 0.033 * effort - 0.024 * run + (0.024 + 0.018 * run) * bounce;
    hips.position.x += 0.018 * effort * Math.cos(stride);
    pose("Hips", 0, -swing * 0.114, effort * 0.027 * Math.cos(stride));
    pose("Spine", lean * 0.54, 0, 0);
    pose("Chest", lean + 0.012 * breath, swing * 0.145, 0.009 * breath);
    pose("Neck", lean * 0.52, 0.063 * swing);
    pose(
      "Head",
      0.017 * breath,
      0.048 * Math.sin(time * 1.3),
      0.015 * Math.sin(time * 0.9),
    );
    const hair = 0.04 + 0.065 * effort + 0.12 * run;
    pose("Cascade", hair + 0.018 * breath, 0, 0.044 * swing);
    pose(
      "CascadeTip",
      hair + 0.04 * effort + 0.073 * run + 0.035 * bounce,
      0,
      0.082 * swing + 0.018 * breath,
    );
    for (const { side, s, thigh, shin } of legs) {
      // The ankle pivot is inside the boot, 24.6 cm above the sole.
      const a = s * Math.sin(stride),
        lift = Math.max(0, s * Math.cos(stride));
      const z = effort * (a * (0.25 + 0.076 * run) - 0.025 * run);
      const y =
        hips.position.y +
        0.0077 -
        0.246 -
        effort * lift * lift * (0.115 + 0.125 * run);
      const length = Math.min(thigh + shin - 0.0001, Math.hypot(z, y));
      const knee = Math.acos(
        (length * length - thigh * thigh - shin * shin) / (2 * thigh * shin),
      );
      const hip =
        -Math.atan2(z, y) -
        Math.atan2(shin * Math.sin(knee), thigh + shin * Math.cos(knee));
      pose("UpperLeg" + side, hip, 0, s * 0.032, true);
      pose("LowerLeg" + side, hip + knee, 0, s * 0.032, true);
      pose("Foot" + side, effort * lift * (0.18 - 0.19 * a), s * 0.045, 0);
      const pendulum = s * swing * (0.39 + 0.34 * run);
      // Keep the hands clear of the stiff overskirt.
      pose(
        "UpperArm" + side,
        0.12 + pendulum,
        0,
        s * (0.24 + 0.04 * effort),
        true,
      );
      pose(
        "LowerArm" + side,
        -0.14 + pendulum - 0.18 * effort - 0.58 * run,
        0,
        s * 0.19,
        true,
      );
      pose(
        "Hand" + side,
        -0.14 + pendulum - 0.16 * effort - 0.55 * run,
        0,
        s * 0.07,
        true,
      );
    }
  };
}
export function character(scene) {
  const root = new T.Group();
  scene.add(root);
  const shade = new T.Mesh(
    new T.PlaneGeometry(0.91, 0.55),
    new T.MeshBasicMaterial({
      map: canvas(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
        g.addColorStop(0, "#190f18bf");
        g.addColorStop(0.55, "#120b1049");
        g.addColorStop(1, "#120b1000");
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.024;
  root.add(shade);
  let walk;
  const ready = loadModel().then(({ scene: mesh }) => {
    walk = animate(mesh);
    root.add(mesh);
  });
  function update(dt, time, distance, direction) {
    const speed = distance / Math.max(dt, 0.001);
    if (speed > 0.02) {
      const turn = direction - root.rotation.y;
      root.rotation.y +=
        Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 16));
    }
    walk?.(dt, time, speed, distance);
  }
  return { root, update, ready };
}
