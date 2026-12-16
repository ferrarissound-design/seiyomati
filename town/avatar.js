import * as T from "three";
import { canvas, PI } from "./world.js";

// The rig uses centimetres, +Z forward. Each joint batches its rigid details
// into a single vertex-coloured mesh, including the braid, buckles and piping.
const silk = 0xfff6fc,
  lace = 0xc6bfd6,
  leather = 0x261e29,
  boot = 0x352835,
  velvet = 0x191421,
  gold = 0xe9ad59,
  bright = 0xffdf88,
  skin = 0xfac5a7,
  stocking = 0x564453,
  blonde = 0xffdc92;
const sides = [-1, 1];
const cloth = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  shininess: 28,
  specular: 0x25202a,
  emissive: 0x040307,
});
const parts = new Map();
function joint(parent, x = 0, y = 0, z = 0) {
  const j = new T.Group();
  parent.add(j);
  j.position.set(x, y, z);
  return j;
}
function piece(j, g, c) {
  if (!parts.has(j)) parts.set(j, []);
  parts.get(j).push([g, new T.Color(c)]);
}
function assemble() {
  for (const [j, shapes] of parts) {
    const p = [],
      n = [],
      tint = [],
      indices = [];
    for (const [g, c] of shapes) {
      const offset = p.length / 3;
      const { position, normal } = g.attributes;
      for (let i = 0; i < position.count; i++) {
        p.push(position.getX(i), position.getY(i), position.getZ(i));
        n.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        tint.push(c.r, c.g, c.b);
      }
      if (g.index) for (const k of g.index.array) indices.push(offset + k);
      else for (let i = 0; i < position.count; i++) indices.push(offset + i);
      g.dispose();
    }
    const g = new T.BufferGeometry();
    for (const [attr, data] of [
      ["position", p],
      ["normal", n],
      ["color", tint],
    ])
      g.setAttribute(attr, new T.Float32BufferAttribute(data, 3));
    g.setIndex(indices);
    const mesh = new T.Mesh(g, cloth);
    mesh.receiveShadow = true;
    j.add(mesh);
  }
  parts.clear();
}
function ell(j, c, x, y, z, w, h, d, rz = 0) {
  const g = new T.SphereGeometry(1, 16, 10);
  piece(j, g.scale(w, h, d).rotateZ(rz).translate(x, y, z), c);
}
function line(j, c, r, ...pts) {
  const path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  piece(j, new T.TubeGeometry(path, pts.length * 3, r, 6), c);
}
// Rows are height, X and Z radii, offset in X and Z, pleat amplitude.
function profile(rows, count = 20, folds = 0) {
  const g = new T.BufferGeometry(),
    p = [],
    idx = [],
    uv = [];
  rows.forEach(([y, w, d, x = 0, z = 0, f = 0], i) => {
    for (let k = 0; k <= count; k++) {
      const a = (k / count - 0.5) * PI * 2,
        b = f * Math.cos(folds * a);
      p.push(
        x + (w + b) * Math.sin(a),
        y + b * 0.19,
        z + (d + b) * Math.cos(a),
      );
      uv.push(k / count, (y - rows[0][0]) / (rows.at(-1)[0] - rows[0][0]));
      if (i && k) {
        const q = p.length / 3 - 1;
        idx.push(q - count - 2, q - count - 1, q, q - count - 2, q, q - 1);
      }
    }
  });
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function shape(j, c, rows, n, f) {
  piece(j, profile(rows, n, f), c);
}
function band(j, c, y, w, d, h = 1, x = 0, z = 0) {
  shape(j, c, [
    [y - h * 0.51, w * 0.97, d * 0.97, x, z],
    [y - h * 0.32, w, d, x, z],
    [y + h * 0.32, w, d, x, z],
    [y + h * 0.51, w * 0.97, d * 0.97, x, z],
  ]);
}
function gem(j, x, y, z, r) {
  piece(
    j,
    new T.OctahedronGeometry(r).scale(0.74, 1, 0.38).translate(x, y, z),
    bright,
  );
  piece(
    j,
    new T.OctahedronGeometry(r * 0.72)
      .scale(0.74, 1, 0.38)
      .translate(x, y, z + r * 0.17),
    0x367db2,
  );
}
function face(head) {
  const map = canvas(1536, 640, (c, w, h) => {
    c.fillStyle = "#ffdbbf";
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, 0);
    function oval(x, y, w, h, color) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, 2 * PI);
      c.fill();
    }
    for (const s of sides) {
      c.save();
      c.scale(s, 1);
      const blush = c.createRadialGradient(134, 458, 0, 134, 458, 78);
      blush.addColorStop(0, "#ed837c86");
      blush.addColorStop(1, "#ec7b7100");
      oval(134, 458, 78, 70, blush);
      c.strokeStyle = "#996134";
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(47, 303);
      c.quadraticCurveTo(105, 271, 156, 306);
      c.stroke();
      oval(103, 380, 63, 45, "#fff8ef");
      c.save();
      c.clip();
      const iris = c.createLinearGradient(0, 337, 0, 427);
      iris.addColorStop(0, "#0d133d");
      iris.addColorStop(0.55, "#1866bc");
      iris.addColorStop(1, "#71e7ff");
      oval(95, 376, 43, 56, "#161938");
      oval(95, 376, 37, 51, iris);
      oval(95, 374, 18, 32, "#102045");
      oval(77, 358, 12, 14, "#fff");
      oval(117, 397, 6, 6, "#e8fbff");
      c.restore();
      c.fillStyle = "#342433";
      c.beginPath();
      c.moveTo(36, 376);
      c.quadraticCurveTo(89, 293, 163, 342);
      c.lineTo(185, 331);
      c.lineTo(169, 356);
      c.lineTo(186, 351);
      c.lineTo(162, 374);
      c.quadraticCurveTo(105, 310, 36, 376);
      c.fill();
      c.restore();
    }
    oval(0, 470, 6, 4, "#de8e73");
    c.beginPath();
    c.moveTo(-27, 529);
    c.quadraticCurveTo(0, 542, 27, 529);
    c.lineWidth = 5;
    c.strokeStyle = "#ae5e50";
    c.stroke();
  });
  const g = profile(
    [
      [0, 0.2, 0.1, 0, 6],
      [1, 3.4, 3.4, 0, 5.6],
      [3, 6.3, 6.2, 0, 4],
      [6, 9, 9, 0, 2],
      [10, 10.7, 11, 0, 0.5],
      [15, 11.4, 11.6],
      [20, 10.7, 11],
      [24, 8, 8],
      [26, 1, 1],
    ],
    48,
  );
  const mesh = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ map, emissive: 0x231612 }),
  );
  head.add(mesh);
}
function hair(head) {
  // Rounded crown and a curtain made of overlapping, tapered locks.
  ell(head, blonde, 0, 17, -1.1, 12.6, 11.3, 13.1);
  const locks = joint(head, 0, 13, -5);
  shape(locks, 0xe6ac5d, [
    [-49, 0.1, 0.1, 0, -7],
    [-44, 15, 4, 0, -8],
    [-30, 17, 7, 0, -7],
    [-9, 12, 7, 0, -3],
    [1, 12, 8, 0, -1],
    [9, 9, 7],
  ]);
  const shades = [0xf4bf70, 0xf0bd77, 0xffdb96, 0xefbc72, 0xffd890];
  for (let i = -6; i <= 6; i++) {
    const x = i / 6,
      y = -53 + Math.abs(x) * 5 + Math.cos(i * 4.4) * 1.55;
    const z = -11 + x * x * 6;
    const strip = [
      [y, 0.06, 0.05, 15.4 * x + Math.sin(i * 4) * 1.24, z + 2.4],
      [y + 3, 1.35, 1.05, 19 * x, z + 0.2],
      [-42, 2.68, 1.94, 19.6 * x + Math.sin(i) * 0.83, z - 0.93],
      [-31, 3.15, 2.85, 18.5 * x + Math.sin(i) * 0.9, z - 1],
      [-19, 2.8, 2.76, 15 * x, z],
      [-6, 2.4, 2.6, 11.8 * x, z + 3],
      [5, 2.18, 2.1, 10.7 * x, z + 4.1],
      [11, 1.7, 1.1, 8.2 * x, z + 6],
      [14, 0.05, 0.05, 3 * x, -0.5],
    ];
    shape(locks, shades[(i + 6) % 5], strip, 12);
    if (i % 2 === 0)
      line(
        locks,
        0xffe9af,
        0.095,
        ...strip.slice(1, 7).map(([h, , r, u, v]) => [u - 0.34, h, v - r]),
      );
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const u = i * 3.3;
      shape(
        head,
        shades[i + 1],
        [
          [10.7 + i * 0.88, 0.04, 0.03, s * (u + 1), 11.76 - i * 1.08],
          [14, 2.45, 1.12, s * (u + 0.6), 11.5 - i * 1.13],
          [19, 3.48, 2.36, s * (u + 0.9), 10.4 - i * 0.72],
          [24, 3.1, 2.52, s * (u + 0.74), 7.6 - i],
          [27.5, 1.95, 1.96, s * (u * 0.57 + 1), 2.78],
          [28.43, 0.1, 0.1, s, 0.9],
        ],
        12,
      );
    }
    shape(head, 0xffd788, [
      [-9, 0.1, 0.1, 10 * s, 9.5],
      [0, 1.6, 1.21, 11.9 * s, 7.3],
      [12, 2.32, 2.6, 10.91 * s, 5.8],
      [21, 1.98, 2.5, 9.2 * s, 4],
      [26, 0.13, 0.13, 6 * s, 2],
    ]);
    for (let i = 0; i < 7; i++)
      ell(
        head,
        i % 2 ? 0xf4ba6e : blonde,
        s * (5.1 + 7 * Math.sin(i * 0.264)),
        25.8 - i * 1.64,
        2 - i * 0.82,
        1.54,
        2.22,
        2.3,
        s * (1 - i * 0.24),
      );
    for (let i = 0; i < 2; i++)
      shape(locks, shades[i + 2], [
        [-37 + i * 5, 0.08, 0.08, s * 21, 0],
        [-34 + i * 4, 0.57, 0.63, s * (23 + i * 1.65), -0.5],
        [-30 + i * 3, 0.89, 0.93, s * (24.5 + i * 1.7), 0.2],
        [-26 + i * 3, 1, 1.1, s * (22 + i * 2), 1.3],
        [-19, 1.45, 1.61, s * (15 + i * 2), 4],
        [-7, 1.37, 1.7, s * 12, 4],
        [2, 0.5, 0.5, s * 10, 2],
      ]);
    // Two black bows and gold rosettes.
    for (const a of sides)
      ell(head, leather, s * 14, 13 + a * 2, -4, 3.35, 3.86, 4.1, a * s * 0.52);
    ell(head, velvet, s * 13.8, 13, -3.6, 3.15, 1.76, 4.6);
    gem(head, s * 14, 13, -8.12, 1.44);
    for (const a of sides) {
      const x = s * (16.35 + a * 1.75);
      shape(head, leather, [
        [3 + a, 2.04, 0.63, x, -3 + a],
        [6, 1.65, 0.6, x, -3],
        [13, 1, 0.6, 13.5 * s, -3],
      ]);
      line(
        head,
        gold,
        0.13,
        [x - 1.8, 3.7 + a, -3.32 + a],
        [x, 3.6 + a, -3.64 + a],
        [x + 1.8, 3.7 + a, -3.32 + a],
      );
    }
  }
  return locks;
}
function dress(body) {
  shape(body, skin, [
    [33, 13, 8],
    [41, 18, 8.2],
    [44, 14, 7],
    [46, 5, 5],
    [55, 4, 4],
  ]);
  shape(
    body,
    silk,
    [
      [20, 9, 7],
      [27, 12, 9, 0, 1],
      [32, 15.5, 11.1, 0, 1.3],
      [36, 15.5, 11.5, 0, 1.8],
      [40, 13, 9, 0, 1],
      [44, 8, 7],
      [46, 5, 5],
    ],
    40,
  );
  shape(
    body,
    leather,
    [
      [0, 16, 11],
      [6, 14, 9.4],
      [15, 11, 8],
      [20, 11.6, 8.3],
      [27, 14, 10.1, 0, 1],
      [29, 14.6, 10.7, 0, 1],
    ],
    36,
  );
  for (const y of [13, 20]) {
    band(body, boot, y, 12.48, 9.2, 4.6);
    band(body, gold, y + 2, 12.52, 9.23, 0.38);
    for (const s of sides) {
      const x = 6 * s,
        z = 8.2;
      line(
        body,
        gold,
        0.41,
        [x - 1.85, y - 1.86, z + s],
        [x + 1.85, y - 1.86, z - s],
        [x + 1.85, y + 1.86, z - s],
        [x - 1.85, y + 1.86, z + s],
        [x - 1.85, y - 1.86, z + s],
      );
    }
  }
  for (const s of sides) {
    line(
      body,
      gold,
      0.28,
      [s * 10, 5, 7.52],
      [s * 7, 17, 6.86],
      [s * 9, 28, 9.5],
    );
    line(
      body,
      leather,
      1.02,
      [s * 5, 45, 5],
      [s * 10, 41, 7.5],
      [s * 13, 36, 8],
      [s * 13, 28, 5],
    );
  }
  for (const y of [10, 15, 20, 25, 30])
    ell(body, gold, 0, y, y > 24 ? 12 : 9.43, 0.72, 0.78, 0.56);
  shape(body, velvet, [
    [39, 7, 6, 0, 4],
    [45, 8.5, 8.6],
    [48, 5.5, 5.35],
    [52, 5.16, 5.2],
  ]);
  band(body, gold, 51.5, 5.4, 5.48, 0.58);
  gem(body, 0, 42, 10.2, 3.42);
  gem(body, 0, 30, 12.7, 2.8);
  for (const s of sides)
    line(
      body,
      gold,
      0.51,
      [0, 43, 10],
      [s * 3, 46, 8.4],
      [s * 6, 45, 6],
      [s * 9, 42, 7.6],
    );
  const skirt = joint(body, 0, 10);
  for (let i = 0; i < 3; i++) {
    const y = -17 - i * 3,
      w = 21 + i * 1.75,
      d = w * 0.87;
    shape(
      skirt,
      i === 1 ? lace : silk,
      [
        [y - 1, w, d, 0, 0, 1.1],
        [y, w + 0.45, d + 0.36, 0, 0, 1.34],
        [y + 4, w - 2, d - 2, 0, 0, 0.84],
        [-3, 14, 11],
      ],
      96,
      16,
    );
    shape(
      skirt,
      i === 1 ? silk : lace,
      [
        [y - 0.9, w + 0.2, d + 0.2, 0, 0, 1.15],
        [y - 0.25, w + 0.56, d + 0.5, 0, 0, 1.34],
      ],
      96,
      16,
    );
  }
  shape(
    skirt,
    leather,
    [
      [-15, 23, 19.5, 0, 0, 0.45],
      [-12, 22.3, 18.9, 0, 0, 0.5],
      [-5, 16.2, 12.3],
      [2, 12, 9],
    ],
    80,
    10,
  );
  for (const y of [-14.9, -13.45])
    shape(
      skirt,
      gold,
      [
        [y, 23.15 + (y + 15) * -0.23, 19.65 + (y + 15) * -0.2, 0, 0, 0.46],
        [
          y + 0.43,
          23.08 + (y + 15) * -0.23,
          19.59 + (y + 15) * -0.2,
          0,
          0,
          0.46,
        ],
      ],
      80,
      10,
    );
  shape(
    skirt,
    silk,
    [
      [-21, 9, 2, 0, 19.9, 1],
      [-15, 8, 2.3, 0, 20.1],
      [-8, 6, 1.5, 0, 15.27],
      [1, 4, 1.2, 0, 9],
    ],
    32,
    5,
  );
  for (const s of sides)
    line(
      skirt,
      gold,
      0.36,
      [s * 4, 0, 9],
      [s * 7, -10, 16],
      [s * 10, -16, 18],
      [s * 12, -22, 18.7],
    );
  gem(skirt, 0, -13, 21.4, 2.96);
  return skirt;
}
function arm(body, s) {
  const upper = joint(body, s * 17.7, 40, 0),
    lower = joint(upper, 0, -25.9, 0);
  ell(upper, skin, 0, -1, 0, 4.88, 5.1, 5.15);
  shape(upper, skin, [
    [-27, 3.2, 3.36],
    [-19, 3.94, 3.9],
    [-8, 4.46, 4.79],
    [0, 4.7, 4.9],
  ]);
  band(upper, velvet, -7, 4.9, 5.21, 3.66);
  band(upper, gold, -6, 5, 5.3, 0.5);
  shape(
    upper,
    silk,
    [
      [-14, 6, 6, 0, 0, 0.64],
      [-10, 5.65, 5.75, 0, 0, 0.2],
      [-8, 4.9, 5.2],
    ],
    40,
    8,
  );
  band(upper, lace, -13.66, 6.25, 6.27, 0.6);
  ell(lower, skin, 0, 0, 0, 3.47, 3.68, 3.47);
  shape(lower, skin, [
    [-22, 2.39, 2.63],
    [-16, 2.83, 2.97],
    [-6, 3.77, 3.93],
    [0, 3.35, 3.39],
  ]);
  shape(lower, leather, [
    [-30, 2.17, 3.5],
    [-26, 2.52, 3.65],
    [-22, 2.58, 2.85],
    [-16, 3.97, 4.08],
  ]);
  for (const y of [-16, -22])
    band(
      lower,
      gold,
      y,
      y === -16 ? 4.21 : 3.13,
      y === -16 ? 4.27 : 3.14,
      1.02,
    );
  ell(lower, boot, 0, -29, 0, 2.21, 2.4, 3.42);
  for (let i = 0; i < 4; i++)
    ell(
      lower,
      skin,
      -s * 0.69,
      -31.8 + Math.abs(i - 2) * 0.55,
      i * 1.46 - 2.1,
      0.86,
      3.29,
      0.8,
      -s * 0.18,
    );
  ell(lower, skin, -s, -28.3, 2.97, 1.17, 2.64, 1, -s * 0.35);
  return { upper, lower };
}
function leg(hips, s) {
  const thigh = joint(hips, s * 8.06, 0, 0),
    shin = joint(thigh, 0, -40, 0),
    foot = joint(shin, 0, -41, 0);
  shape(thigh, skin, [
    [-23.5, 6.5, 6.94],
    [-23, 6.62, 7],
    [-13, 7.7, 8],
    [0, 8, 8.73],
  ]);
  if (s === -1) {
    band(thigh, boot, -18, 7.78, 7.94, 3.8);
    band(thigh, gold, -16.4, 7.8, 7.99, 0.42);
    for (let i = -1; i <= 1; i++)
      ell(thigh, bright, i * 2.6, -18, 7.93 - i * i * 0.39, 0.37, 0.37, 0.39);
  }
  shape(thigh, stocking, [
    [-41, 4.93, 5.28],
    [-34, 5.2, 5.71],
    [-26, 6.42, 6.77],
    [-23, 6.91, 7.28],
  ]);
  band(thigh, leather, -23, 7, 7.44, 1.1);
  ell(shin, stocking, 0, 0, 0, 4.97, 5.3, 5.3);
  shape(shin, stocking, [
    [-40, 3.24, 3.8],
    [-31, 3.55, 3.89, 0, -0.77],
    [-18, 5.05, 5.57, 0, -1.51],
    [-12, 5.27, 5.7, 0, -1.6],
    [-6, 4.7, 4.91, 0, -0.68],
    [0, 4.91, 5.23],
  ]);
  shape(shin, leather, [
    [-43, 4.41, 5.46],
    [-36, 3.97, 4.85],
    [-28, 5.16, 5.46, 0, -0.7],
    [-21, 5.24, 5.94, 0, -1],
  ]);
  band(shin, boot, -22, 5.89, 6.31, 5, 0, -0.9);
  for (const y of [-19.55, -24.27]) band(shin, gold, y, 6, 6.46, 0.6, 0, -0.9);
  for (let i = 0; i < 4; i++)
    for (const side of sides)
      line(
        shin,
        gold,
        0.27,
        [side * 2, -26 - 3 * i, 4.75],
        [-side * 2, -29 - 3 * i, 4.84],
      );
  gem(shin, 0, -22, 5.46, 2.51);
  shape(foot, leather, [
    [-9.2, 4.81, 10.69, 0, 3.93],
    [-7, 5.1, 11.34, 0, 4.01],
    [-4, 4.8, 10, 0, 3.94],
    [0, 4.44, 6.4, 0, 1],
    [4, 3.98, 4.97],
  ]);
  band(foot, velvet, -8.91, 5.16, 11.4, 2.1, 0, 4);
  band(foot, gold, -7.77, 5.16, 11.34, 0.52, 0, 4);
  band(foot, boot, 0, 4.63, 6.12, 2.1, 0, 0.43);
  ell(foot, gold, 0, -5.24, 13.98, 2.14, 0.65, 0.59);
  return { thigh, shin, foot };
}
export function character(scene) {
  const root = joint(scene),
    hips = joint(root, 0, 91),
    body = joint(hips),
    head = joint(body, 0, 51, 0.6);
  root.scale.setScalar(0.01);
  const skirt = dress(body);
  face(head);
  const locks = hair(head);
  const limbs = sides.map((s) => ({ ...arm(body, s), ...leg(hips, s), s }));
  assemble();
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.06, 0.69),
    new T.MeshBasicMaterial({
      map: canvas(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
        g.addColorStop(0, "#180e15cb");
        g.addColorStop(0.52, "#230f1659");
        g.addColorStop(1, "#230f1600");
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -PI / 2;
  scene.add(shade);
  const cast = projectedShadow(scene, root, hips, body, head, limbs);
  let stride = 0,
    motion = 0,
    run = 0;
  function update(dt, time, distance, direction) {
    const speed = distance / Math.max(dt, 0.001);
    const damp = 1 - Math.exp(-dt * 13);
    motion += (Math.min(1, speed / 0.9) - motion) * damp;
    run += (T.MathUtils.smoothstep(speed, 1.85, 4) - run) * damp;
    if (speed > 0.02) {
      const delta = direction - root.rotation.y;
      root.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 17));
    }
    stride += (distance * 2 * PI) / (1.53 + run * 0.95);
    const swing = Math.sin(stride) * motion,
      breath = Math.sin(time * 2.45);
    hips.position.y =
      90.6 -
      (2.78 + run * 1.06) * motion +
      Math.cos(2 * stride) * motion * (2.32 + run * 1.94);
    hips.rotation.y = swing * 0.116;
    hips.rotation.z = Math.sin(stride + 1) * motion * 0.018;
    body.rotation.y = -swing * 0.234;
    body.rotation.x = 0.016 + 0.035 * motion + 0.17 * run + breath * 0.009;
    head.rotation.x = -body.rotation.x * 0.65 + 0.02 * breath;
    head.rotation.y = 0.072 * Math.sin(time * 1.34) + swing * 0.07;
    locks.rotation.x =
      0.045 +
      0.098 * motion +
      run * 0.25 +
      Math.cos(2 * stride) * motion * 0.045;
    locks.rotation.z = 0.03 * Math.sin(time * 2) + swing * 0.096;
    skirt.scale.z = 1 + motion * 0.12 + run * 0.14;
    skirt.rotation.z = -0.06 * swing;
    skirt.rotation.x = -body.rotation.x + 0.044 * Math.cos(2 * stride) * motion;
    for (const { s, upper, lower, thigh, shin, foot } of limbs) {
      const phase = stride + (s === 1 ? 0 : PI);
      const front = Math.sin(phase),
        lift = Math.max(0, Math.cos(phase));
      // Solve each two-link leg for a lifted swing foot and a planted stance foot.
      const z = motion * (front * (26 + run * 8) - run * 3.5);
      const y = Math.min(
        80.96,
        hips.position.y - 10.05 - motion * lift * lift * (11 + run * 13),
      );
      const reach = Math.min(80.96, Math.hypot(y, z));
      const bend = Math.acos(
        (reach * reach - 40 * 40 - 41 * 41) / (2 * 40 * 41),
      );
      thigh.rotation.x =
        -Math.atan2(z, y) -
        Math.atan2(41 * Math.sin(bend), 40 + 41 * Math.cos(bend));
      thigh.rotation.z = s * 0.028;
      shin.rotation.x = bend;
      foot.rotation.x =
        -thigh.rotation.x - bend + lift * motion * (0.28 - front * 0.28);
      upper.rotation.x = 0.14 + s * swing * (0.48 + 0.31 * run) + 0.03 * breath;
      upper.rotation.z = s * (0.177 + 0.016 * breath + 0.057 * motion);
      lower.rotation.x = -0.29 - motion * 0.28 - run * 0.64 + s * swing * 0.085;
    }
    shade.position.set(root.position.x, 0.021, root.position.z);
    cast(time);
  }
  return { root, update, shade };
}

// Project the animated skeleton onto the paving without re-rendering
// the whole town shadow map for every step.
function projectedShadow(scene, root, hips, body, head, limbs) {
  const map = canvas(192, 192, () => {});
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const c = map.image.getContext("2d");
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.8, 3.8),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
    }),
  );
  shadow.rotation.x = -PI / 2;
  scene.add(shadow);
  const v = new T.Vector3();
  function point(j, y = 0) {
    v.set(0, y, 0).applyMatrix4(j.matrixWorld);
    return [
      ((v.x - root.position.x + (v.y * 36) / 31 + 0.9) * 192) / 3.8,
      ((v.z - root.position.z - (v.y * 21) / 31 + 2.5) * 192) / 3.8,
    ];
  }
  function capsule(width, a, b) {
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  }
  let previous = -1;
  return (time) => {
    if (time - previous < 1 / 30) return;
    previous = time;
    shadow.position.set(root.position.x + 1, 0.018, root.position.z - 0.6);
    root.updateMatrixWorld(true);
    c.clearRect(0, 0, 192, 192);
    c.strokeStyle = "#131522";
    c.lineCap = "round";
    capsule(23, point(hips), point(head, 6));
    capsule(17, point(head, 8), point(head, 19));
    capsule(25, point(hips, -5), point(hips, 4));
    for (const { upper, lower, thigh, shin, foot } of limbs) {
      capsule(6, point(upper), point(lower));
      capsule(5, point(lower), point(lower, -31));
      capsule(8, point(thigh), point(shin));
      capsule(6, point(shin), point(foot));
      capsule(6, point(foot), point(foot, -9));
    }
    map.needsUpdate = true;
  };
}
