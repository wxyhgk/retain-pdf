// 正翻着的纸从台灯、笔筒、便签上面过去（2026-12-26 用户：「把翻页时盖不住台灯和便签的毛病修了」）。
// 桌上的东西另有一台相机，整层画在书上面（desk.ts），纸本来总在它们底下。纸又会一边翻一边淡掉，不能简单地给东西挖个洞，
// 所以纸最后才上色：
//   1. 书先画，翻着的纸不画；
//   2. 翻着的纸只记下它露在哪些像素（模板），被书挡住的那部分不算；
//   3. 桌上的东西画上去；
//   4. 纸只在记下的像素上画出来，淡到几分就透出底下几分；手里拿着的笔画在最后（desk.ts）。
import * as THREE from "three";

/** 翻着的纸单独画时用的那一层。 */
const AIR_LAYER = 1;

type Mesh = { visible: boolean; material: any; layers: { set: (layer: number) => void } };

/** 眼下在空中的：翻着的几张、一叠一起翻的那几条边、夹在它们上面的书签。 */
export function airborne(stage: any): Mesh[] {
  const leaves = [...stage.leafOf.values()].filter((leaf: any) => !leaf.resting);
  const up = new Set(leaves.map((leaf: any) => leaf.k));
  const flags = stage.flags.filter(({ k }: any) => up.has(k)).map(({ key }: any) => stage.flagMeshes.get(key));
  const all = [...leaves.map((leaf: any) => leaf.mesh), stage.fan?.jump.edges.mesh, ...flags];
  return all.filter((mesh) => mesh?.visible);
}

export function drawLeafOverDesk(renderer: any, scene: any, camera: any, air: Mesh[], desk: { draw: (between: () => void) => void }): void {
  const materials = [...new Set(air.map(({ material }) => material))];
  const set = (state: object) => materials.forEach((material) => Object.assign(material, state));
  for (const mesh of air) mesh.layers.set(AIR_LAYER);
  renderer.render(scene, camera);

  camera.layers.set(AIR_LAYER);
  renderer.autoClear = false;
  set({ colorWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  renderer.render(scene, camera);
  set({ colorWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
  desk.draw(() => {
    renderer.clearDepth();
    renderer.render(scene, camera);
  });
  set({ stencilWrite: false });

  renderer.autoClear = true;
  camera.layers.set(0);
  for (const mesh of air) mesh.layers.set(0);
}
