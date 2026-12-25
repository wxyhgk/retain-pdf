// 100 张封面：每本书按自己的编号固定挑一张。
import { hash01 } from "../folio/anim.js";
import { FOLIO_COVERS } from "./folio.js";
import { TEXTILE_COVERS } from "./textile.js";
import { FLORA_COVERS } from "./flora.js";
import { FAUNA_COVERS } from "./fauna.js";
import { BRONZE_COVERS } from "./bronze.js";
import { SCENE_COVERS } from "./scene.js";
import { CRAFT_COVERS } from "./craft.js";
import { SKY_COVERS } from "./sky.js";
import { WEST_COVERS } from "./west.js";
import { SCIENCE_COVERS } from "./science.js";
import type { Cover } from "./types.js";

export const COVERS: readonly Cover[] = [...FOLIO_COVERS, ...TEXTILE_COVERS, ...FLORA_COVERS, ...FAUNA_COVERS, ...BRONZE_COVERS, ...SCENE_COVERS, ...CRAFT_COVERS, ...SKY_COVERS, ...WEST_COVERS, ...SCIENCE_COVERS];

/** 这本书用哪一张：看着是随机的，同一本每次都一样。 */
export const coverOf = (id: string, covers = COVERS): Cover => covers[Math.floor(hash01(id, 3) * covers.length)];
