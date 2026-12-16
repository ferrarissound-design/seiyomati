import * as T from "three";
import { scene, PI, walls } from "./world.js";
import { character } from "./aurelia.js";
export function game(camera) {
  const hero = character(scene),
    p = hero.root.position;
  const { rotation: rot } = camera;
  let radius = 0,
    zoom = 1;
  function reset() {
    p.set(-5.8, 0, 9.94);
    rot.set(0.006, -0.49, 0);
    hero.root.rotation.y = rot.y + PI;
    radius = 0;
    zoom = 1;
  }
  function update(dt, time, distance, direction) {
    hero.update(dt, time, distance, direction);
    const back = new T.Vector3(0, 0, 1).applyQuaternion(camera.quaternion);
    const desired = (camera.aspect < 1 ? 2.94 : 3.44) * zoom;
    let limit = desired;
    // Sweep from shoulder height toward the camera. Keep the near plane
    // in front of buildings, tree trunks and the centre of the fountain.
    const pivot = 1.42;
    for (let d = 0.08; d < desired; d += 0.075) {
      const x = p.x + back.x * d,
        z = p.z + back.z * d;
      if (
        (Math.abs(x) < 0.86 &&
          Math.abs(z) < 0.86 &&
          pivot + d * back.y < 3.6) ||
        walls.some(([a, b, c, e]) => {
          const w = c - a,
            h = e - b;
          if (w < 7 && (w > 1.6 || h > 1.6)) return false;
          return x > a - 0.22 && x < c + 0.22 && z > b - 0.22 && z < e + 0.22;
        })
      ) {
        limit = Math.max(0.04, d - 0.09);
        break;
      }
    }
    radius =
      radius === 0
        ? limit
        : Math.min(limit, radius + (limit - radius) * (1 - Math.exp(-dt * 6)));
    camera.position.copy(p).addScaledVector(back, radius);
    camera.position.y += pivot;
    hero.root.visible = radius > 0.56;
  }
  reset();
  return {
    p,
    ready: hero.ready,
    reset,
    update,
    zoomBy(factor) {
      zoom = T.MathUtils.clamp(zoom * factor, 0.34, 1.45);
    },
    align() {
      p.y = 0;
      hero.root.rotation.y = rot.y + PI;
    },
  };
}
