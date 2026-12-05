// Detailed furniture from Poly Haven (CC0, polyhaven.com), placed in the walk view.
// Positions are Blender metres (x east, y north); `face` is the point the piece's front turns to.
// `replaces` hides the simple boxes of the same piece (mesh names start with these prefixes).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const PIECES = [
  // Living room: black coffee table on the rug, armchair and side table by the garden glass, plants.
  { model: "modern_coffee_table_02", at: [12.85, 5.5], level: 0, face: [10.8, 5.5],
    replaces: ["Ground_floor_CoffeeTable"] },
  { model: "modern_arm_chair_01", at: [13.0, 6.95], level: 0, face: [12.85, 5.0] },
  { model: "side_table_01", at: [14.05, 7.15], level: 0, face: [14.05, 5.0] },
  { model: "potted_plant_01", at: [15.4, 7.15], level: 0 },
  { model: "potted_plant_02", at: [15.45, 0.65], level: 0 },
  { model: "potted_plant_04", at: [12.8, 1.93], level: 0 },                     // on the dining table
  // Master suite: reading chair in the corner by the garden door.
  { model: "modern_arm_chair_01", at: [4.15, 11.25], level: 0, face: [1.5, 9.8] },
  // Family room upstairs: coffee table between the sofa and the TV.
  { model: "modern_coffee_table_01", at: [6.6, 5.1], level: 3.1, face: [6.6, 3.0] },
];

const toThree = (x, y, z = 0) => new THREE.Vector3(x, z, -y);

// Load each model once, then place copies. `groundAt(point)` gives the floor height under a point.
export async function addFurniture(scene, root, solids, groundAt) {
  const hidden = new Set(PIECES.flatMap((p) => p.replaces ?? []));
  root.traverse((o) => {
    if (o.isMesh && [...hidden].some((prefix) => o.name.startsWith(prefix))) {
      o.visible = false;
      solids.splice(solids.indexOf(o), 1);
    }
  });

  const loader = new GLTFLoader();
  const cache = new Map();
  const load = (id) => {
    if (!cache.has(id)) cache.set(id, loader.loadAsync(`models/${id}/${id}.gltf`));
    return cache.get(id);
  };

  await Promise.all(PIECES.map(async (piece) => {
    const gltf = await load(piece.model);
    const object = gltf.scene.clone(true);
    const at = toThree(piece.at[0], piece.at[1], piece.level + (piece.from ?? 1.0));
    object.position.copy(at).setY(groundAt(at));
    if (piece.face) {
      const target = toThree(piece.face[0], piece.face[1]);
      object.rotation.y = Math.atan2(target.x - at.x, target.z - at.z);    // model front is +z
    }
    object.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      solids.push(o);
    });
    scene.add(object);
  }));
}
