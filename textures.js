// Surface textures for the walk view. Blender's textures are procedural node setups that glTF
// cannot carry, so the same looks are painted here on canvases and mapped by real size:
// every face gets UVs from its world position (box projection), in metres.
import * as THREE from "three";

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function canvas(size, paint) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size);
  return c;
}

const shade = (v) => `rgb(${v},${v},${v})`;

function speckle(g, size, count, lo, hi, radius = 1.5) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = shade(Math.round(lo + rand() * (hi - lo)));
    g.globalAlpha = 0.25;
    g.beginPath();
    g.arc(rand() * size, rand() * size, rand() * radius + 0.3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

function veins(g, size, count, tone, alpha) {
  g.strokeStyle = shade(tone);
  for (let i = 0; i < count; i++) {
    g.globalAlpha = alpha * (0.4 + rand() * 0.6);
    g.lineWidth = 0.5 + rand() * 1.5;
    g.beginPath();
    let x = rand() * size, y = rand() * size;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rand() - 0.3) * size * 0.25; y += (rand() - 0.5) * size * 0.15; g.lineTo(x, y); }
    g.stroke();
  }
  g.globalAlpha = 1;
}

// Square tiles: `tiles` per canvas side, light stone surface, grout lines.
const tiles = (tilesPerSide, grout, marble) => canvas(1024, (g, s) => {
  g.fillStyle = shade(250); g.fillRect(0, 0, s, s);
  const step = s / tilesPerSide;
  for (let i = 0; i < tilesPerSide; i++) for (let j = 0; j < tilesPerSide; j++) {
    g.fillStyle = shade(240 + Math.round(rand() * 12));
    g.fillRect(i * step, j * step, step, step);
  }
  if (marble) veins(g, s, 14, 205, 0.35);
  speckle(g, s, 4000, 215, 255);
  g.fillStyle = shade(grout);
  for (let i = 0; i <= tilesPerSide; i++) {
    g.fillRect(i * step - 1.5, 0, 3, s);
    g.fillRect(0, i * step - 1.5, s, 3);
  }
});

// Cement-look porcelain, one 120 x 120 tile per canvas: soft clouds, sand speckle, thin grout.
const cement = () => canvas(1024, (g, s) => {
  g.fillStyle = shade(244); g.fillRect(0, 0, s, s);
  for (let i = 0; i < 60; i++) {
    const x = rand() * s, y = rand() * s, r = 80 + rand() * 220;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const v = Math.round(228 + rand() * 27);
    grad.addColorStop(0, `rgba(${v},${v},${v},0.25)`); grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
  }
  speckle(g, s, 30000, 200, 255, 0.9);
  g.fillStyle = shade(215);
  g.fillRect(0, 0, s, 2); g.fillRect(0, 0, 2, s);
});

// Wood: grain runs along u. Planks with darker growth lines.
const wood = () => canvas(1024, (g, s) => {
  g.fillStyle = shade(238); g.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 1 + rand() * 5) {
    g.strokeStyle = shade(Math.round(120 + rand() * 90));
    g.globalAlpha = 0.55;
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= s; x += s / 16) g.lineTo(x, y + Math.sin(x / s * Math.PI * 2 + y) * 2.5);
    g.stroke();
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 6; k++) {                     // a few knots
    g.strokeStyle = shade(150); g.globalAlpha = 0.25;
    g.beginPath(); g.ellipse(rand() * s, rand() * s, 18 + rand() * 20, 5 + rand() * 4, 0, 0, Math.PI * 2); g.stroke();
  }
  g.globalAlpha = 1;
});

// Vertical flutes (bump) about 5 cm apart: the canvas covers 0.8 m.
const flutes = () => canvas(512, (g, s) => {
  const n = 16, w = s / n;
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    grad.addColorStop(0, shade(70)); grad.addColorStop(0.5, shade(255)); grad.addColorStop(1, shade(70));
    g.fillStyle = grad; g.fillRect(i * w, 0, w, s);
  }
});

const noise = (lo, hi, count, radius) => canvas(512, (g, s) => {
  g.fillStyle = shade(Math.round((lo + hi) / 2 + 8)); g.fillRect(0, 0, s, s);
  speckle(g, s, count, lo, hi, radius);
});

// Stone cladding: random rectangular blocks.
const stone = () => canvas(1024, (g, s) => {
  g.fillStyle = shade(150); g.fillRect(0, 0, s, s);
  for (let y = 0; y < s;) {
    const h = 40 + rand() * 60;
    for (let x = -rand() * 80; x < s;) {
      const w = 60 + rand() * 140;
      g.fillStyle = shade(Math.round(205 + rand() * 45));
      g.fillRect(x + 3, y + 3, w - 6, h - 6);
      x += w;
    }
    y += h;
  }
  speckle(g, s, 6000, 160, 255, 2);
});

// name prefix -> canvas, metres one canvas covers, use as bump too, grain follows the long side
const SURFACES = [
  ["Floor_porcelain", cement, 1.2, true],
  ["Floor_tile", () => tiles(4, 185, false), 1.2, true],
  ["Paving", () => tiles(2, 120, false), 1.2, true],
  ["Oak", wood, 1.2, false, true],
  ["Walnut", wood, 1.2, false, true],
  ["Fluted", flutes, 0.8, true],
  ["Worktop", () => tiles(1, 245, true), 2.4, false],
  ["Stone", stone, 2.0, true],
  ["Wall", () => noise(225, 255, 9000, 1.2), 1.0, true],
  ["Slab", () => noise(225, 255, 9000, 1.2), 1.0, true],
  ["Rug", () => noise(150, 255, 30000, 1.5), 0.6, true],
  ["Cream", () => noise(215, 255, 20000, 1.0), 0.4, true],
  ["Linen", () => noise(225, 255, 20000, 1.0), 0.4, true],
  ["Lawn", () => noise(120, 255, 30000, 1.5), 1.0, false],
];

function texture(image) {
  const t = new THREE.CanvasTexture(image);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// UVs in metres from world position; `grain` turns u along the mesh's longest side.
function boxUVs(mesh, metres, grain) {
  const geo = mesh.geometry, pos = geo.attributes.position, nrm = geo.attributes.normal;
  if (!nrm) return;
  mesh.updateWorldMatrix(true, false);
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
  const uv = new Float32Array(pos.count * 2), p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    n.fromBufferAttribute(nrm, i).applyMatrix3(normalMatrix);
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    // axes in the face's plane, as [coord, extent]
    let a, b;
    if (ay >= ax && ay >= az) { a = [p.x, size.x]; b = [p.z, size.z]; }       // floors, tops
    else if (ax >= az) { a = [p.z, size.z]; b = [p.y, size.y]; }              // faces looking east/west
    else { a = [p.x, size.x]; b = [p.y, size.y]; }                             // faces looking north/south
    if (grain && b[1] > a[1]) [a, b] = [b, a];
    uv[i * 2] = a[0] / metres;
    uv[i * 2 + 1] = b[0] / metres;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function applyTextures(root) {
  const made = new Map();
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const name = mesh.material.name;
    const surface = SURFACES.find(([prefix]) => name.startsWith(prefix));
    if (!surface) return;
    const [prefix, paint, metres, bump, grain] = surface;
    if (mesh.geometry.userData.textured) return;       // shared geometry is mapped once
    mesh.geometry.userData.textured = true;
    boxUVs(mesh, metres, grain);
    if (!made.has(prefix)) made.set(prefix, texture(paint()));
    const m = mesh.material;
    if (!m.map) {
      m.map = made.get(prefix);
      if (bump) { m.bumpMap = m.map; m.bumpScale = prefix === "Fluted" ? 3 : 0.6; }
      m.needsUpdate = true;
    }
  });
}
