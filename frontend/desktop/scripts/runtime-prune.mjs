import fs from "fs";
import path from "path";

/** 指向不存在目标的软链接删掉：codesign / osx-sign 遇到会 ENOENT。 */
export function removeDanglingSymlinks(currentPath) {
  if (!fs.existsSync(currentPath)) {
    return;
  }
  for (const entry of fs.readdirSync(currentPath, { withFileTypes: true })) {
    const entryPath = path.join(currentPath, entry.name);
    if (entry.isSymbolicLink()) {
      if (!fs.existsSync(entryPath)) {
        fs.rmSync(entryPath, { force: true });
      }
      continue;
    }
    if (entry.isDirectory()) {
      removeDanglingSymlinks(entryPath);
    }
  }
}
