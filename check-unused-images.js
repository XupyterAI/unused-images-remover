import fs from "fs";
import path from "path";

const projectRoot = process.cwd();
const publicDir = path.join(projectRoot, "public");
const srcDirs = ["app", "pages", "components", "src"].map((d) =>
  path.join(projectRoot, d)
).filter(fs.existsSync);

const allImages = [];
const usedImages = new Set();

function getAllImages(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) getAllImages(full);
    else if (/\.(png|jpe?g|gif|svg|webp|avif)$/.test(file)) allImages.push(full);
  }
}

function getAllFiles(dir) {
  const result = [];
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) result.push(...getAllFiles(full));
    else if (/\.(js|jsx|ts|tsx|html|css|scss|mdx)$/.test(file)) result.push(full);
  }
  return result;
}

getAllImages(publicDir);
const filesToCheck = srcDirs.flatMap((d) => getAllFiles(d));

for (const file of filesToCheck) {
  const content = fs.readFileSync(file, "utf-8");
  for (const img of allImages) {
    const rel = img.replace(publicDir, "").replace(/\\/g, "/");
    const shortPath = rel.startsWith("/") ? rel : `/${rel}`;
    if (
      content.includes(shortPath) ||
      content.includes(`@/public${shortPath}`) ||
      content.includes(`"${shortPath}"`) ||
      content.includes(`'${shortPath}'`)
    ) {
      usedImages.add(img);
    }
  }
}

const unused = allImages.filter((i) => !usedImages.has(i));

for (const img of unused) {
  fs.unlinkSync(img);
}

console.log(`\nDeleted ${unused.length} unused images ✅`);
