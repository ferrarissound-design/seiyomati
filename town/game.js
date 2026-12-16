import * as T from "three";
import { character } from "./avatar.js";
import { scene, PI, walls, canvas } from "./world.js";

const stars = [
  [-2.96, 6.2],
  [10.8, -5],
  [-12.8, -13.8],
  [20, -30.6],
  [-27, 20],
];
function treasure(restart) {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.134 : 0.29,
      a = (i * PI) / 5;
    shape[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
  }
  shape.closePath();
  const coin = new T.ExtrudeGeometry(shape, {
    depth: 0.057,
    bevelThickness: 0.021,
    bevelSize: 0.021,
    bevelSegments: 3,
  });
  coin.center();
  const metal = new T.MeshPhongMaterial({
    color: 0xffbf2e,
    specular: 0xffeeb6,
    emissive: 0xc96a06,
    shininess: 14,
  });
  const halo = new T.SpriteMaterial({
    map: canvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#ffffdc");
      g.addColorStop(0.36, "#ffcb4d88");
      g.addColorStop(1, "#ffad3000");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const items = stars.map(([x, z]) => {
    const group = new T.Group(),
      mesh = new T.Mesh(coin, metal),
      flare = new T.Sprite(halo);
    flare.scale.setScalar(1.14);
    group.add(mesh, flare);
    group.position.set(x, 1, z);
    scene.add(group);
    return group;
  });
  const count = document.querySelector("#score"),
    goal = document.querySelector("#goal");
  let found = 0,
    notice;
  try {
    found = Number(sessionStorage.getItem("town-stars")) & 31;
  } catch {}
  function sync() {
    let total = 0;
    items.forEach((g, i) => {
      g.visible = !(found & (1 << i));
      if (!g.visible) total++;
    });
    count.textContent = total + " / " + stars.length;
    goal.textContent =
      total === stars.length
        ? "星を全部集めました！　もう一度 ↻"
        : "街の星を集めよう";
    goal.hidden = total !== stars.length;
    try {
      sessionStorage.setItem("town-stars", found);
    } catch {}
  }
  sync();
  document.querySelector("#quest").onclick = () => {
    if (found === 31) {
      restart();
      found = 0;
      sync();
    }
    goal.hidden = false;
    clearTimeout(notice);
    notice = setTimeout(() => {
      if (found !== 31) goal.hidden = true;
    }, 2800);
  };
  function tick(p, t, yaw) {
    items.forEach((g, i) => {
      if (!g.visible) return;
      g.position.y = 0.98 + 0.109 * Math.sin(t * 2.8 + i);
      g.children[0].rotation.set(
        0.13 * Math.cos(t * 2 + i),
        yaw + 0.4 * Math.sin(t * 1.8 + i),
        0.1 * Math.sin(t * 1.7),
      );
      if (Math.hypot(g.position.x - p.x, g.position.z - p.z) < 0.87) {
        found |= 1 << i;
        sync();
        count.animate(
          [
            { color: "#ffdc74", transform: "scale(1.5)" },
            { color: "white", transform: "scale(1)" },
          ],
          { duration: 480 },
        );
      }
    });
  }
  function draw(ctx) {
    ctx.fillStyle = "#ffdb69";
    items.forEach(({ visible, position }) => {
      if (!visible) return;
      ctx.save();
      ctx.translate(position.x, position.z);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5,
          r = i % 2 ? 0.87 : 1.97;
        ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
      }
      ctx.fill();
      ctx.restore();
    });
  }
  return { tick, draw };
}

export function game(camera) {
  const hero = character(scene),
    quest = treasure(reset),
    p = hero.root.position;
  const { rotation: rot } = camera;
  let radius = 0,
    zoom = 1;
  function reset() {
    p.set(-5.8, 0, 9.94);
    rot.set(-0.058, -0.49, 0);
    hero.root.rotation.y = rot.y + PI;
    radius = 0;
    zoom = 1;
  }
  function update(dt, time, distance, direction) {
    hero.update(dt, time, distance, direction);
    quest.tick(p, time, rot.y);
    const back = new T.Vector3(0, 0, 1).applyQuaternion(camera.quaternion);
    const desired = (camera.aspect < 1 ? 2.89 : 3.36) * zoom;
    let limit = desired;
    // Sweep from shoulder height toward the camera. Keep the near plane
    // in front of buildings, tree trunks and the centre of the fountain.
    const pivot = 1.49;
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
    reset,
    update,
    draw: quest.draw,
    zoomBy(factor) {
      zoom = T.MathUtils.clamp(zoom * factor, 0.34, 1.45);
    },
    align() {
      hero.root.rotation.y = rot.y + PI;
    },
  };
}
