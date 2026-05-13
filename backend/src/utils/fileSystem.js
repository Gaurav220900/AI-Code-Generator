import fs from "fs";
import path from "path";

export function writeFiles(basePath, files) {
  files.forEach((file) => {
    const fullPath = path.join(basePath, file.path);

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, file.content);
  });
}