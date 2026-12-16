import { reflectTown } from "./reflection.js";
import * as T from "three";
import {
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
  rock,
  tile,
  basic,
  plane,
  PI,
} from "./world.js";
import { flowers } from "./street.js";
const ivory = 0xfff1d6,
  trim = 0xe4cba5,
  iron = 0x303330,
  gold = 0xc9994b;
const paints = [
  0xf7cc89, 0xfff5e6, 0xf49d78, 0xe2efd9, 0xffdeaf, 0xffefca, 0xd8e5eb,
  0xe9a891, 0xffda91,
];
const woods = [0x34443e, 0x61342c, 0x234444, 0x373a46, 0x405062];
const glass = new T.MeshLambertMaterial({
  map: texture("glass"),
  emissive: 0x070a0e,
});
reflectTown(glass, "glass");
const panes = Array.from({ length: 16 }, (_, i) => {
  const p = plane.clone(),
    uv = p.attributes.uv;
  for (let k = 0; k < 4; k++)
    uv.setXY(
      k,
      ((i % 4) + 0.025 + 0.95 * uv.getX(k)) / 4,
      (3 - (i >> 2) + 0.025 + 0.95 * uv.getY(k)) / 4,
    );
  return p;
});
const signs = [
  "CAFÉ  ROYALE",
  "BOULANGERIE",
  "LIBRAIRIE",
  "ATELIER",
  "FLEURS",
  "CAVE  À  VIN",
  "PÂTISSERIE",
  "BISTRO",
].map(
  (label) =>
    new T.MeshBasicMaterial({
      transparent: true,
      map: canvas(1024, 96, (c) => {
        c.font = "bold 68px Georgia, serif";
        c.textAlign = "center";
        c.fillStyle = "#ffe4a9";
        c.letterSpacing = "10px";
        c.fillText(label, 512, 72, 980);
      }),
    }),
);
const sides = [-1, 1];
function windowBay(x, y, w, h, frame, fancy, shutters = false) {
  box(0x665449, x, y, 0.04, w + 0.23, h + 0.21, 0.095);
  add(pick(panes.slice(0, 8)), glass, 0xffffff, x, y, 0.104, w, h, 1);
  for (const s of sides) {
    box(frame, x + s * (w / 2 + 0.04), y, 0.14, 0.1, h + 0.13, 0.14);
    box(frame, x, y + s * (h / 2 + 0.025), 0.14, w + 0.1, 0.088, 0.14);
    if (fancy)
      box(ivory, x + s * (w / 2 + 0.16), y, 0.09, 0.135, h + 0.25, 0.19);
    if (shutters) {
      const px = x + s * (w * 0.75 + 0.14);
      box(shutters, px, y, 0.11, w * 0.47, h, 0.12);
      for (let i = -3; i <= 3; i++)
        box(
          shutters,
          px,
          y + (i * h) / 8,
          0.18,
          w * 0.39,
          0.07,
          0.04,
          basic,
          0.4,
        );
    }
  }
  box(frame, x, y, 0.13, 0.048, h, 0.07);
  box(frame, x, y + h * 0.16, 0.135, w, 0.065, 0.07);
  if (h > 1.5) box(frame, x, y - h * 0.16, 0.134, w, 0.032, 0.05);
  box(trim, x, y - h / 2 - 0.115, 0.135, w + 0.51, 0.14, 0.39);
  if (fancy) {
    box(ivory, x, y + h / 2 + 0.17, 0.13, w + 0.54, 0.21, 0.28);
    box(trim, x, y + h / 2 + 0.31, 0.15, w + 0.68, 0.09, 0.39);
  }
}
// Ironwork perpendicular to the facades is visible when walking along the shops.
const medallions = [
  "Café",
  "Pain",
  "Livres",
  "Mode",
  "Fleurs",
  "Vins",
  "Délices",
  "Bistro",
].map(
  (name) =>
    new T.MeshLambertMaterial({
      map: canvas(512, 512, (ctx) => {
        ctx.fillStyle = "#1d2d2c";
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = ctx.fillStyle = "#f9d28d";
        ctx.textAlign = "center";
        for (const radius of [228, 238]) {
          ctx.lineWidth = radius === 228 ? 3 : 7;
          ctx.beginPath();
          ctx.arc(256, 256, radius, 0, 2 * PI);
          ctx.stroke();
        }
        ctx.font = "italic bold 102px Georgia, serif";
        ctx.fillText(name, 256, 280, 395);
        ctx.font = "46px Georgia, serif";
        ctx.fillText("◆", 256, 155);
        ctx.font = "28px Georgia, serif";
        ctx.fillText("—   1 8 7 6   —", 256, 361);
      }),
    }),
);
const disk = new T.CircleGeometry(0.5, 36);
function hangingSign(width, id, awning) {
  group(-width / 2 + 0.49, 3.62, 0, -PI / 2, () => {
    const reach = awning ? 2.51 : 1.54;
    box(iron, 0, 0, 0, 0.17, 0.64, 0.15);
    box(iron, reach / 2, 0, 0, reach + 0.14, 0.067, 0.067);
    box(iron, 0.46, 0.28, 0, 1.13, 0.048, 0.049, basic, 0, 0, -0.56);
    orb(gold, reach + 0.09, 0, 0, 0.11);
    for (const side of [-1, 1]) {
      box(iron, reach - 0.4 + side * 0.21, -0.17, 0, 0.024, 0.34, 0.024);
      add(
        disk,
        medallions[id],
        0xffffff,
        reach - 0.4,
        -0.62,
        side * 0.046,
        0.84,
        0.84,
        1,
        0,
        side < 0 ? PI : 0,
      );
    }
    add(
      signRim,
      basic,
      iron,
      reach - 0.4,
      -0.62,
      0,
      0.845,
      0.09,
      0.845,
      PI / 2,
    );
  });
}
const signRim = new T.CylinderGeometry(0.5, 0.5, 1, 36);
function shop(w, n, wood, id, awning) {
  hangingSign(w, id, awning);
  const span = (w - 0.53) / n;
  box(wood, 0, 1.7, 0.048, w - 0.34, 3.38, 0.13);
  box(wood, 0, 3.4, 0.15, w - 0.09, 0.14, 0.39);
  box(gold, 0, 2.84, 0.16, w - 0.44, 0.034, 0.096);
  add(plane, signs[id], 0xffffff, 0, 3.12, 0.19, 5, 0.47, 1);
  for (let i = 0; i < n; i++) {
    const x = span * (i - (n - 1) / 2),
      door = i === Math.floor(n / 2),
      a = door ? 1.24 : span - 0.26;
    add(panes[id + 8], glass, 0xffffff, x, 1.64, 0.135, a, 2.23, 1);
    for (const s of sides) {
      box(wood, x + (s * a) / 2, 1.44, 0.19, 0.109, 2.75, 0.14);
      box(wood, x + s * (span / 2 - 0.06), 1.44, 0.17, 0.13, 2.82, 0.21);
      if (!door) box(wood, x + (s * a) / 6, 1.66, 0.17, 0.046, 2.2, 0.07);
    }
    box(wood, x, 2.28, 0.17, a, 0.08, 0.13);
    box(wood, x, 0.5, 0.17, a, 0.091, 0.14);
    box(wood, x, 0.282, 0.139, a - 0.12, 0.298, 0.075);
    for (const side of sides) {
      box(wood, x + side * (a / 2 - 0.097), 0.274, 0.199, 0.048, 0.298, 0.066);
      box(wood, x, 0.274 + side * 0.145, 0.199, a - 0.14, 0.05, 0.066);
    }
    if (door) {
      box(trim, x, 0.082, 0.33, 1.64, 0.16, 0.63);
      box(gold, x + 0.47, 1.14, 0.27, 0.044, 0.38, 0.057);
    } else box(wood, x, 0.4, 0.21, a, 0.11, 0.31);
  }
  if (awning) {
    const count = 23,
      color = pick([0x9f3123, 0x234b42, 0x9e3426, 0x364965]);
    for (let i = 0; i < count; i++) {
      const x = ((i - 11) * (w - 0.32)) / count,
        c = i % 2 ? ivory : color;
      box(c, x, 2.83, 0.96, (w - 0.31) / count, 0.048, 1.77, basic, 0.32);
      box(c, x, 2.44, 1.79, (w - 0.31) / count, 0.23, 0.055);
    }
    for (const s of sides)
      box(
        iron,
        s * (w / 2 - 0.35),
        2.32,
        0.95,
        0.038,
        0.046,
        1.73,
        basic,
        -0.28,
      );
  }
}
const triangle = new T.Shape();
triangle.moveTo(-0.5, 0);
triangle.lineTo(0.5, 0);
triangle.lineTo(0, 1);
triangle.closePath();
const prism = new T.ExtrudeGeometry(triangle, {
  depth: 1,
  bevelEnabled: false,
});
prism.translate(0, 0, -0.5);
function roof(w, d, h, paint, gable) {
  const rise = gable ? w * 0.66 : 3.95;
  const shade = pick([0xfff1e7, 0xf6e1d1, 0xdda88c, 0xffdac0]);
  group(0, h, -d / 2, gable ? 0 : PI / 2, () => {
    const W = gable ? w : d,
      D = gable ? d : w;
    add(prism, stucco, paint, 0, -0.055, 0, W, rise, D);
    const slope = Math.atan2(rise, W / 2),
      len = Math.hypot(rise, W / 2);
    for (const s of sides) {
      group(0, 0, 0, s === 1 ? 0 : PI, () => {
        box(
          shade,
          W / 4,
          rise * 0.5,
          0,
          D + 0.23,
          0.185,
          len + 0.43,
          tile,
          slope,
          PI / 2,
        );
      });
      if (gable)
        group(0, 0, (s * D) / 2, s === 1 ? 0 : PI, () => {
          for (const j of sides)
            box(
              ivory,
              (j * W) / 4,
              rise / 2,
              0.15,
              len + 0.26,
              0.21,
              0.27,
              basic,
              0,
              0,
              -j * slope,
            );
          for (const j of sides)
            windowBay(j * 0.94, 1.27, 0.72, 1.22, ivory, false);
          windowBay(0, rise * 0.61, 0.62, 0.93, ivory, false);
        });
    }
    box(0x9f4e32, 0, rise, 0, 0.24, 0.24, D + 0.31);
  });
  if (!gable)
    for (let x = -w / 2 + 1.54; x < w / 2 - 0.95; x += 3) {
      box(0x7a6354, x, h + 0.65, -0.91, 1.23, 1.48, 1.9);
      box(iron, x, h + 1.42, -0.89, 1.49, 0.145, 2.25, basic, 0.17);
      group(x, h, 0.05, 0, () => windowBay(0, 0.67, 0.81, 1.02, ivory, false));
    }
  const x = w * (gable ? 0.17 : 0.29);
  box(0xe7cbb3, x, h + rise - 1.22, -d * 0.47, 0.81, 4.62, 0.8, stucco);
  box(0x885341, x, h + rise + 1.06, -d * 0.47, 1.01, 0.19, 1);
  for (const s of sides)
    cyl(0x7a4939, x + 0.2 * s, h + rise + 1.29, -d * 0.47, 0.24, 0.32);
}
function house(w, d, index, inner, ends) {
  const floors = inner
    ? [3, 4, 3, 3, 4, 3, 3, 4][index % 8]
    : pick([3, 4, 4, 5]);
  const h = 3.8 + (floors - 1) * 3.15 + rand() * 0.52;
  const color = inner ? paints[index % paints.length] : pick(paints),
    wood = pick(woods),
    frame = pick([ivory, ivory, wood, 0xf4e3c1]);
  const gable = inner ? index % 4 !== 1 : rand() < 0.43;
  block(0, -d / 2, w, d, true);
  box(color, 0, h / 2, -d / 2, w, h, d, stucco);
  box(0xe4dacb, 0, 0.42, -d / 2, w + 0.05, 0.84, d + 0.075, rock);
  roof(w, d, h, color, gable);
  function face(width, front) {
    const count = Math.max(2, Math.round(width / 2.64)),
      step = width / count;
    contact(0, 0, width * 1.5, 2.9);
    for (const y of [3.67, h - 0.13]) {
      box(trim, 0, y, 0, width + 0.05, 0.225, 0.38);
      box(ivory, 0, y + 0.135, 0.07, width + 0.1, 0.091, 0.42);
    }
    if (front && index % 3 === 2)
      for (const s of sides) {
        for (let i = 0; i < (h - 3.82) / 0.42 - 1; i++)
          box(
            ivory,
            s * (width / 2 - 0.22),
            4.04 + i * 0.42,
            0.06,
            i % 2 ? 0.43 : 0.64,
            0.393,
            0.18,
          );
      }
    const shutters = front && index % 5 === 1 ? wood : false;
    for (let f = 1; f < floors; f++) {
      for (let i = 0; i < count; i++) {
        const x = (i + 0.5 - count / 2) * step,
          y = 2.12 + 3.15 * f;
        windowBay(
          x,
          y,
          shutters ? 1 : 1.21,
          f === floors - 1 ? 1.55 : 1.82,
          frame,
          index % 3 !== 0,
          shutters,
        );
        if (front && f === 1 && index % 3 === 0)
          flowers(x, y - 1.02, 0.39, 1.4);
        if (front && index % 4 === 2 && f === 1) {
          box(trim, x, y - 1.17, 0.42, 2.08, 0.18, 1.04);
          for (const side of sides) {
            box(iron, x + 0.91 * side, y - 0.7, 0.51, 0.043, 0.047, 0.8);
            box(
              trim,
              x + 0.64 * side,
              y - 1.4,
              0.27,
              0.21,
              0.49,
              0.51,
              basic,
              0.47,
            );
          }
          for (const dy of [-0.66, -1.02])
            box(iron, x, y + dy, 0.9, 1.91, 0.054, 0.054);
          for (let j = -6; j <= 6; j++)
            box(iron, x + j * 0.15, y - 0.86, 0.9, 0.026, 0.48, 0.026);
        }
      }
    }
    if (front) shop(width, count, wood, index % 8, index % 3 !== 2);
    else
      for (let i = 0; i < count; i++) {
        const x = (i + 0.5 - count / 2) * step;
        if (i) windowBay(x, 1.94, 1.18, 1.82, frame, true);
        else {
          box(wood, x, 1.41, 0.08, 1.54, 2.82, 0.17);
          for (const y of [0.74, 1.91])
            box(wood, x, y, 0.18, 1.23, 1.012, 0.09);
          orb(gold, x + 0.52, 1.17, 0.28, 0.11);
          box(trim, x, 2.93, 0.17, 1.86, 0.2, 0.4);
        }
      }
    cyl(0x554f44, width / 2 - 0.119, h / 2, 0.18, 0.107, h, 8);
    for (let y = 0.3; y < h; y += 2.4)
      cyl(iron, width / 2 - 0.119, y, 0.18, 0.151, 0.082, 8);
  }
  face(w, true);
  if (inner) group(0, 0, -d, PI, () => face(w, false));
  for (const s of ends)
    group((s * w) / 2, 0, -d / 2, (s * PI) / 2, () => face(d, false));
}
export function town() {
  let index = 0;
  for (const [angle, length, distance] of [
    [0, 36, 19],
    [PI / 2, 30, 22],
    [PI, 36, 19],
    [-PI / 2, 30, 22],
    [0, 78, 35],
    [PI, 78, 35],
    [PI / 2, 70, 39],
    [-PI / 2, 70, 39],
  ]) {
    const inner = distance < 30,
      n = Math.round(length / 9);
    group(
      -Math.sin(angle) * distance,
      0,
      -Math.cos(angle) * distance,
      angle,
      () => {
        for (let i = 0; i < n; i++) {
          const w = length / n;
          group((i + 0.5 - n / 2) * w, 0, -rand() * 0.42, 0, () =>
            house(
              w,
              9,
              index++,
              inner,
              inner ? (i === 0 ? [-1] : i === n - 1 ? [1] : []) : [],
            ),
          );
        }
      },
    );
  }
}
