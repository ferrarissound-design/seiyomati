import { reflectTown } from "./reflection.js";
import * as T from "three";
import {
  scene,
  box,
  cyl,
  add,
  group,
  block,
  contact,
  orb,
  rand,
  pick,
  canvas,
  texture,
  stucco,
  patina,
  rock,
  ground,
  basic,
  cylinder,
  plane,
  PI,
} from "./world.js";
const black = 0x242624,
  brass = 0xc5994f,
  stone = 0xb8a88d,
  cream = 0xffedca;
const foliage = new T.MeshLambertMaterial({
  map: texture("branch"),
  alphaTest: 0.42,
  side: T.DoubleSide,
  emissive: 0x0b1002,
});
function tree(x, z, size) {
  group(x, 0, z, 0, () => {
    block(0, 0, 1.32, 1.32);
    contact(0, 0, 4, 4);
    cyl(0x4c4030, 0, 0.025, 0, 1.84, 0.06, 16);
    cyl(0x554438, 0, 2.05, 0, 0.5, 4.1, 10, 0.54);
    for (let i = 0; i < 10; i++)
      group(0, 0, 0, i * 2.4, () => {
        const r = (0.42 + rand() * 0.4) * size,
          y = 3.3 + rand() * 1.65;
        const len = Math.hypot(r, y - 2.1);
        add(
          cylinder(7, 0.26),
          basic,
          0x534334,
          0,
          (y + 2.1) / 2,
          r / 2,
          0.19,
          len,
          0.19,
          Math.atan2(r, y - 2.1),
        );
        for (let j = 0; j < 6; j++) {
          const w = size * (0.56 + rand() * 0.43);
          add(
            plane,
            foliage,
            pick([0x94b865, 0xccdb8f, 0xfbda75, 0xc9dcac]),
            (rand() - 0.5) * 2,
            y + rand() * 1.75,
            r + rand() - 0.5,
            w,
            w,
            1,
            rand() * 1.9 - 0.85,
            rand() * PI,
            rand() * 2 - 1,
          );
        }
      });
    for (let j = 0; j < 20; j++)
      add(
        plane,
        foliage,
        0xfde699,
        (rand() - 0.5) * size,
        6 + rand() * 1.7,
        (rand() - 0.5) * size,
        size,
        size,
        1,
        rand() - 0.5,
        rand() * PI,
        rand() * 2 - 1,
      );
  });
}
const geranium = new T.MeshLambertMaterial({
  map: texture("flowers"),
  side: T.DoubleSide,
  alphaTest: 0.43,
  emissive: 0x100500,
});
export function flowers(x, y, z, w) {
  const depth = w > 2 ? 0.85 : 0.35;
  box(0x89503b, x, y, z, w, 0.25, depth, stucco);
  box(0xb97b52, x, y + 0.103, z, w + 0.06, 0.066, depth + 0.04, stucco);
  box(0x37291a, x, y + 0.14, z, w - 0.06, 0.015, depth - 0.03);
  const count = w > 2 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const X = x + ((i + 0.5) / count - 0.5) * w;
    for (const s of [-1, 1]) {
      add(
        plane,
        geranium,
        0xffffff,
        X,
        y + 0.28,
        z + s * depth * 0.42,
        1.16,
        0.61,
        1,
        s * 0.49,
        s === 1 ? 0 : PI,
        rand() * 0.21 - 0.105,
      );
      add(
        plane,
        geranium,
        0xffe3fe,
        X + s * 0.16,
        y + 0.33,
        z,
        0.91,
        0.53,
        1,
        -0.49,
        PI * 0.27 * s,
      );
    }
  }
}
function lamp(x, z, angle = 0) {
  group(x, 0, z, angle, () => {
    block(0, 0, 0.43, 0.43);
    contact(0, 0, 1.45, 1.45);
    for (const [y, w, h, r] of [
      [0.08, 0.49, 0.16, 1],
      [0.24, 0.368, 0.16, 0.78],
      [0.53, 0.28, 0.57, 0.79],
      [0.86, 0.275, 0.13, 0.62],
      [2.12, 0.142, 2.45, 0.72],
      [3.34, 0.23, 0.2, 0.52],
      [3.55, 0.138, 0.35, 1],
    ])
      cyl(black, 0, y, 0, w, h, 12, r);
    for (const y of [0.17, 0.78, 1, 3.25, 3.44])
      cyl(y === 1 ? brass : black, 0, y, 0, y < 0.8 ? 0.37 : 0.21, 0.05);
    for (const side of [-1, 1]) {
      const X = 0.57 * side;
      box(black, X / 2, 3.53, 0, 0.65, 0.069, 0.079);
      box(black, X / 2, 3.32, 0, 0.65, 0.05, 0.059, basic, 0, 0, 0.58 * side);
      cyl(black, X, 3.64, 0, 0.33, 0.15, 6, 1.29);
      cyl(0xffe4a4, X, 4, 0, 0.355, 0.6, 6, 1.42);
      for (let i = 0; i < 6; i++)
        group(X, 4, 0, (i * PI) / 3, () =>
          box(black, 0, 0, 0.218, 0.031, 0.64, 0.028, basic, 0.126),
        );
      cyl(black, X, 4.33, 0, 0.63, 0.084, 6);
      cyl(black, X, 4.48, 0, 0.61, 0.23, 6, 0.14);
      orb(brass, X, 4.64, 0, 0.095, 0.16, 0.095);
      orb(black, X, 3.53, 0, 0.159);
      cyl(black, X, 4.74, 0, 0.067, 0.19, 8, 0.08);
    }
  });
}
function bench(x, z, angle) {
  group(x, 0, z, angle, () => {
    block(0, 0, 2.1, 0.7);
    contact(0, 0, 3.3, 1.18);
    for (let i = -2; i <= 2; i++)
      box(0x935333, 0, 0.48, i * 0.12, 2.08, 0.056, 0.106);
    for (let i = 0; i < 3; i++)
      box(
        0x8a4e2d,
        0,
        0.67 + i * 0.139,
        -0.26 - i * 0.022,
        2.08,
        0.12,
        0.054,
        basic,
        -0.15,
      );
    for (const s of [-0.85, 0.85]) {
      box(black, s, 0.45, -0.26, 0.074, 1.08, 0.084, basic, -0.15);
      box(black, s, 0.25, 0.2, 0.085, 0.5, 0.085);
      box(black, s, 0.413, 0, 0.09, 0.084, 0.62);
      box(black, s, 0.657, 0, 0.069, 0.052, 0.56);
      box(black, s, 0.55, 0.22, 0.05, 0.21, 0.057);
    }
  });
}
function cafe(x, z, a) {
  group(x, 0, z, a, () => {
    block(0, 0, 2.55, 1.12);
    contact(0, 0, 3.72, 1.85);
    cyl(black, 0, 0.4, 0, 0.083, 0.78);
    cyl(black, 0, 0.052, 0, 0.52, 0.096, 16, 0.45);
    cyl(brass, 0, 0.77, 0, 0.895, 0.05, 28);
    cyl(cream, 0, 0.802, 0, 0.88, 0.03, 28);
    cyl(0x72422b, 0, 0.915, 0, 0.129, 0.21, 10, 1.3);
    for (let j = 0; j < 6; j++)
      orb(
        j % 2 ? 0xc73632 : 0x42612d,
        rand() * 0.16 - 0.08,
        1.047 + rand() * 0.07,
        rand() * 0.16 - 0.08,
        0.11,
      );
    for (const s of [-1, 1])
      group(0.94 * s, 0, 0, (-s * PI) / 2 + 0.43 * rand(), () => {
        for (const t of [-0.204, 0.204]) {
          for (const r of [-1, 1])
            box(black, t, 0.26, 0, 0.027, 0.628, 0.032, basic, r * 0.615);
          box(black, t, 0.7, -0.21, 0.026, 0.56, 0.027, basic, -0.16);
        }
        for (let j = -2; j <= 2; j++)
          box(0x9b5d35, 0, 0.499, j * 0.084, 0.49, 0.032, 0.074);
        for (const j of [0, 1])
          box(
            0x9b5d35,
            0,
            0.79 + 0.122 * j,
            -0.218 - 0.017 * j,
            0.49,
            0.096,
            0.027,
            basic,
            -0.16,
          );
      });
  });
}
function tower() {
  const face = new T.MeshBasicMaterial({
    map: canvas(512, 512, (c) => {
      c.translate(256, 256);
      c.fillStyle = "#1d3138";
      c.fillRect(-256, -256, 512, 512);
      c.strokeStyle = c.fillStyle = "#ffdb84";
      c.lineWidth = 6;
      for (const r of [249, 231, 156, 42]) {
        c.beginPath();
        c.arc(0, 0, r, 0, 2 * PI);
        c.stroke();
      }
      c.textAlign = "center";
      c.font = "bold 51px serif";
      for (const numeral of "XII I II III IV V VI VII VIII IX X XI".split(
        " ",
      )) {
        c.fillText(numeral, 0, -175);
        c.rotate(PI / 6);
      }
      for (const a of [1, -1]) {
        c.rotate(a);
        c.fillRect(-7, -(a === 1 ? 214 : 157), 14, 190);
        c.rotate(-a);
      }
    }),
  });
  group(13.5, 0, -24.2, 0, () => {
    box(0xffe3ae, 0, 16.3, 0, 5.5, 8, 5.5, stucco);
    for (const y of [15.31, 15.61, 19.88, 20.22, 20.49])
      box(cream, 0, y, 0, 6.04, 0.22, 6.04);
    for (let i = 0; i < 4; i++)
      group(0, 0, 0, (i * PI) / 2, () => {
        for (const s of [-1, 1])
          box(cream, 2.38 * s, 17.72, 2.756, 0.39, 4.21, 0.23);
        add(
          cylinder(48),
          basic,
          brass,
          0,
          17.79,
          2.82,
          3.44,
          0.24,
          3.44,
          PI / 2,
        );
        add(
          new T.CircleGeometry(0.5, 48),
          face,
          0xffffff,
          0,
          17.79,
          2.953,
          3.17,
          3.17,
          1,
        );
      });
    const patina = 0x375957;
    for (const [y, w, h, ratio] of [
      [21.21, 6.53, 1.49, 0.58],
      [22.22, 3.91, 0.57, 0.9],
      [22.62, 3.71, 0.25, 1],
      [25.25, 3.9, 0.35, 1],
      [25.8, 4.3, 0.84, 0.75],
      [26.59, 3.22, 0.76, 0.57],
      [29.73, 1.97, 5.6, 0.043],
    ])
      add(cylinder(8, ratio), basic, patina, 0, y, 0, w, h, w, 0, PI / 8);
    for (let i = 0; i < 8; i++)
      group(0, 0, 0, ((i + 0.5) * PI) / 4, () =>
        cyl(patina, 0, 23.9, 1.44, 0.26, 2.6),
      );
    cyl(black, 0, 24, 0, 1.5, 1.45, 16, 0.43);
    orb(brass, 0, 32.64, 0, 0.49);
    cyl(brass, 0, 33.31, 0, 0.088, 1.35);
    box(brass, 0.43, 33.67, 0, 1.39, 0.117, 0.102);
  });
}
const sandstone = new T.MeshStandardMaterial({
  map: patina,
  bumpMap: patina,
  bumpScale: 0.12,
  roughness: 0.81,
});
const waterTime = { value: 0 };
const water = new T.MeshStandardMaterial({
  color: 0x3a7877,
  roughness: 0.24,
});
water.onBeforeCompile = (shader) => {
  shader.uniforms.clock = waterTime;
  shader.uniforms.ripple = { value: patina };
  shader.fragmentShader =
    "uniform float clock; uniform sampler2D ripple;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
    vec3 p=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
    vec2 waves=texture2D(ripple,p.xz*.62+clock*vec2(.04,.08)).rg-
               texture2D(ripple,p.zx*.85-clock*vec2(.09,.06)).gr;
    float ring=length(p.xz);
    float crest=sin(ring*51.-clock*6.)*.018;
    vec2 slopes=waves*1.22+vec2(crest)+.024*sin(17.*p.zx+clock*vec2(2.,3.));
    normal=normalize(mat3(viewMatrix)*vec3(slopes.x,1.,slopes.y));
    `,
    );
};
reflectTown(water, "water");
const spray = new T.MeshBasicMaterial({
  color: 0xd8faff,
  transparent: true,
  opacity: 0.38,
});
function fountain() {
  block(0, 0, 4.75, 4.75);
  contact(0, 0, 8, 8);
  for (const [y, w, h, r] of [
    [0.093, 5.61, 0.184, 1],
    [0.242, 5.2, 0.13, 0.95],
    [0.416, 4.96, 0.25, 1.01],
    [0.61, 5.31, 0.15, 1],
    [0.7, 5.15, 0.068, 1],
    [0.9, 1.34, 0.41, 0.64],
    [1.31, 0.71, 0.7, 0.6],
    [1.65, 0.83, 0.18, 1],
    [1.93, 0.9, 0.46, 2.41],
    [2.18, 2.34, 0.12, 1],
    [2.47, 0.48, 0.48, 0.52],
    [2.8, 0.41, 0.31, 1.93],
    [3, 0.93, 0.12, 1],
  ])
    add(
      cylinder(64, r),
      sandstone,
      new T.Color(3.2, 3.1, 2.97),
      0,
      y,
      0,
      w,
      h,
      w,
    );
  for (const [radius, y, tube] of [
    [2.53, 0.33, 0.048],
    [2.61, 0.55, 0.055],
    [2.54, 0.69, 0.036],
    [1.1, 2.11, 0.049],
    [0.43, 1.63, 0.033],
  ]) {
    add(
      new T.TorusGeometry(radius, tube, 8, 88),
      basic,
      stone,
      0,
      y,
      0,
      1,
      1,
      1,
      PI / 2,
    );
  }
  for (let i = 0; i < 32; i++)
    group(0, 0, 0, (i * PI) / 16, () => {
      box(0x675844, 0, 0.736, 2.442, 0.012, 0.004, 0.259);
      box(0x695b46, 0, 0.61, 2.654, 0.012, 0.142, 0.008);
    });

  for (const [r, y] of [
    [2.3, 0.744],
    [1.032, 2.25],
    [0.388, 3.07],
  ]) {
    const pool = new T.Mesh(new T.CircleGeometry(r, 48), water);
    pool.rotation.x = -PI / 2;
    pool.position.y = y;
    pool.receiveShadow = true;
    scene.add(pool);
  }
  orb(brass, 0, 3.26, 0, 0.32);
  for (let i = 0; i < 12; i++)
    group(0, 0, 0, (i * PI) / 6, () => {
      const arc = new T.QuadraticBezierCurve3(
        new T.Vector3(1.08, 2.22, 0),
        new T.Vector3(1.61, 2.42, 0),
        new T.Vector3(1.94, 0.75, 0),
      );
      add(
        new T.TubeGeometry(arc, 16, 0.02, 7),
        spray,
        0xffffff,
        0,
        0,
        0,
        1,
        1,
        1,
      );
      if (i % 2 === 0) {
        const jet = new T.QuadraticBezierCurve3(
          new T.Vector3(0.08, 3.3, 0),
          new T.Vector3(0.45, 3.96, 0),
          new T.Vector3(0.77, 2.26, 0),
        );
        add(
          new T.TubeGeometry(jet, 16, 0.017, 5),
          spray,
          0xffffff,
          0,
          0,
          0,
          1,
          1,
          1,
        );
      }
    });
  const foam = new T.BufferGeometry();
  const sprayCount = 360;
  const hits = new T.BufferAttribute(new Float32Array(sprayCount * 3), 3);
  foam.setAttribute("position", hits);
  const mist = new T.Points(
    foam,
    new T.PointsMaterial({
      color: 0xe7faff,
      transparent: true,
      opacity: 0.72,
      size: 0.019,
      depthWrite: false,
    }),
  );
  mist.frustumCulled = false;
  scene.add(mist);
  const drops = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(450 * 3), 3);
  drops.setAttribute("position", pos);
  const points = new T.Points(
    drops,
    new T.PointsMaterial({
      size: 0.026,
      color: 0xedffff,
      transparent: true,
      opacity: 0.74,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  return (t) => {
    waterTime.value = t;
    for (let i = 0; i < pos.count; i++) {
      const a = (i * PI) / 6 + Math.sin(i * 89) * 0.045,
        u = (t * 1.8 + i * 0.119) % 1,
        r = 1.08 + u * 0.89 + 0.085 * Math.sin(i * 10);
      pos.setXYZ(
        i,
        r * Math.sin(a),
        2.23 + 0.4 * u - 1.88 * u * u + 0.119 * Math.cos(i * 7),
        r * Math.cos(a),
      );
    }
    pos.needsUpdate = true;
    for (let i = 0; i < sprayCount; i++) {
      const theta = (i * PI) / 6;
      const age = (t * (2.8 + 0.6 * Math.cos(i)) + i * 0.117) % 1;
      const radius = 0.035 + age * 0.175;
      hits.setXYZ(
        i,
        Math.sin(theta) * 1.94 + radius * Math.cos(i * 57),
        0.748 + age * (1 - age) * (0.4 + 0.26 * Math.cos(i * 43)),
        Math.cos(theta) * 1.94 + radius * Math.sin(i * 57),
      );
    }
    hits.needsUpdate = true;
  };
}
export function street() {
  box(new T.Color(2.06, 2.25, 2.63), 0, -0.1, 0, 112, 0.2, 112, ground);
  tower();
  // Stone edging laid in two concentric courses around the fountain.
  for (const [count, radius, width] of [
    [72, 3.17, 0.47],
    [80, 3.51, 0.17],
  ]) {
    for (let i = 0; i < count; i++)
      group(0, 0, 0, (2 * PI * i) / count, () => {
        const shade = 1.64 + 0.41 * Math.sin(i * 42);
        box(
          new T.Color(shade, shade * 1.04, shade * 1.09),
          0,
          0.004,
          radius,
          (radius - width / 2) * 2 * Math.tan(PI / count) - 0.004,
          0.011,
          width,
          sandstone,
        );
      });
  }
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      group(16.3 * side, 0, 12 * sign, 0, () => {
        box(0x343233, 0, 0.009, 0, 0.58, 0.019, 0.43);
        for (let i = -5; i <= 5; i++)
          box(0x171515, i * 0.044, 0.02, 0, 0.027, 0.007, 0.346);
      });
    }
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      tree(14 * s, 10 * k, 3.65);
      lamp(10.3 * s, 8.7 * k, 0.26 * s * k);
      bench(14 * s, 7.91 * k, -k === 1 ? 0 : PI);
      tree(32 * s, 29 * k, 3.4);
      lamp(29 * s, 26 * k);
      for (let j = 0; j < 3; j++) cafe(19 * s, k * (3 + j * 3.55), PI / 2);
    }
    for (let j = -1; j <= 1; j++) {
      tree(35 * s, j * 17, 2.64);
      lamp(24 * j, 31 * s);
      bench(j * 12, 31 * s, s === 1 ? 0 : PI);
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 5;
      block(x, 13 * s, 2.2, 0.91);
      contact(x, 13 * s, 3.72, 1.87);
      box(0x997e60, x, 0.337, 13 * s, 2.26, 0.653, 0.91, rock);
      flowers(x, 0.693, 13 * s, 2.28);
    }
  }
  return fountain();
}
