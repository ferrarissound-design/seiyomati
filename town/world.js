import * as T from "three";
export const scene = new T.Scene(),
  PI = Math.PI;
export const walls = [],
  areas = [];
let seed = 98;
export const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
export const pick = (a) => a[Math.floor(rand() * a.length)];
import { lite } from "./quality.js";
import { reflectTown } from "./reflection.js";
const loader = new T.TextureLoader();
export function texture(url, color = true) {
  const file = lite ? "mobile-" + url : url;
  const t = loader.load(
    new URL(`../textures/${file}.webp`, import.meta.url).href,
  );
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = lite ? 2 : 8;
  if (color) t.colorSpace = T.SRGBColorSpace;
  return t;
}
export function canvas(w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = lite ? 2 : 8;
  return t;
}
export const patina = texture("weathering");
export const basic = new T.MeshLambertMaterial();
function masonry(name, size, strength) {
  const m = new T.MeshStandardMaterial({
    map: texture(name + "_diff"),
    normalMap: texture(name + "_nor_gl", false),
    normalScale: new T.Vector2(strength, strength),
    roughness: 0.86,
  });
  // Scale each face in metres even when the same mesh is stretched to different sizes.
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `
 #include <uv_vertex>
 vec3 dim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec2 meters=abs(normal.y)>.5?dim.xz:(abs(normal.x)>.5?dim.zy:dim.xy);
 vMapUv=vNormalMapUv=uv*meters/${size.toFixed(2)};
 `,
    );
  };
  const compile = m.onBeforeCompile;
  if (name === "plastered_wall" || name === "patterned_cobblestone") {
    m.onBeforeCompile = (s) => {
      compile(s);
      s.uniforms.patina = { value: patina };
      s.fragmentShader =
        "uniform sampler2D patina;\n" +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          `
      #include <map_fragment>
      float stain=texture2D(patina,vMapUv*${name === "plastered_wall" ? ".64" : ".29"}).r;
      diffuseColor.rgb*=clamp(.68+stain*2.04,.57,1.19);
      `,
        );
    };
  }
  m.customProgramCacheKey = () => name;
  return m;
}
export const stucco = masonry("plastered_wall", 4, 0.64),
  tile = masonry("clay_roof_tiles_02", 2.45, 0.87),
  rock = masonry("old_stone_wall", 3, 0.72);
export const ground = masonry("patterned_cobblestone", 3.65, 1.55);
ground.roughness = 0.41;
reflectTown(ground, "pavement");
export const plane = new T.PlaneGeometry(),
  cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(0.5, 12, 8);
const meshes = new Map(),
  batches = new Map();
export function cylinder(n = 12, ratio = 1) {
  const key = [n, ratio].join();
  if (!meshes.has(key))
    meshes.set(key, new T.CylinderGeometry(ratio * 0.5, 0.5, 1, n));
  return meshes.get(key);
}
let base = new T.Matrix4();
const scratch = new T.Object3D(),
  matrix = new T.Matrix4();
function local(x, y, z, w, h, d, rx, ry, rz) {
  scratch.position.set(x, y, z);
  scratch.rotation.set(rx, ry, rz, "YXZ");
  scratch.scale.set(w, h, d);
  scratch.updateMatrix();
  return matrix.multiplyMatrices(base, scratch.matrix);
}
export function group(x, y, z, angle, fn) {
  const old = base;
  base = local(x, y, z, 1, 1, 1, 0, angle, 0).clone();
  fn();
  base = old;
}
export function add(geo, mat, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  const tr = local(x, y, z, w, h, d, rx, ry, rz);
  const key = geo.id + ":" + mat.id;
  if (!batches.has(key)) batches.set(key, { geo, mat, items: [] });
  batches.get(key).items.push([tr.clone(), new T.Color(c)]);
}
export function box(c, x, y, z, w, h, d, m = basic, rx = 0, ry = 0, rz = 0) {
  add(cube, m, c, x, y, z, w, h, d, rx, ry, rz);
}
export function cyl(c, x, y, z, w, h, n = 12, ratio = 1) {
  add(cylinder(n, ratio), basic, c, x, y, z, w, h, w);
}
export function orb(c, x, y, z, w, h = w, d = w) {
  add(ball, basic, c, x, y, z, w, h, d);
}
export function block(x, z, w, d, map = false) {
  const a = base.elements,
    X = a[0] * x + a[8] * z + a[12],
    Z = a[2] * x + a[10] * z + a[14];
  const W = Math.abs(a[0]) * w + Math.abs(a[8]) * d,
    D = Math.abs(a[2]) * w + Math.abs(a[10]) * d;
  walls.push([X - W / 2, Z - D / 2, X + W / 2, Z + D / 2]);
  if (map) areas.push([X, Z, W, D]);
}
const fade = new T.MeshBasicMaterial({
  map: canvas(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#000b");
    g.addColorStop(0.55, "#0005");
    g.addColorStop(1, "#0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }),
  transparent: true,
  depthWrite: false,
});
export function contact(x, z, w, d) {
  add(plane, fade, 0x251b16, x, 0.012, z, w, d, 1, -PI / 2);
}
export function flush() {
  for (const { geo, mat, items } of batches.values()) {
    const inst = new T.InstancedMesh(geo, mat, items.length);
    items.forEach(([m, c], i) => {
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, c);
    });
    inst.castShadow =
      mat !== ground && !mat.transparent && !mat.isMeshBasicMaterial;
    inst.receiveShadow = true;
    scene.add(inst);
  }
  batches.clear();
}
