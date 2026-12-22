// Makes small WebP copies of everything in public/images. Runs automatically
// before "npm run dev" and "npm run build". Your original files are never changed.
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const client = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(client, "public");
const outDir = path.join(publicDir, "optimized");
const manifestFile = path.join(client, "src/generated/image-manifest.json");

// Largest width and height of each copy ("large" is for high-density screens)
const sizes = { small: [960, 360], large: [1920, 720] };

async function listImages(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const found = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return listImages(full);
      return /\.(png|jpe?g|webp)$/i.test(entry.name) ? [full] : [];
    }),
  );
  return found.flat();
}

async function optimize(sharp, file) {
  const source = await fs.readFile(file);
  const relative = path.relative(publicDir, file).split(path.sep).join("/");
  // The content hash changes the file name whenever the photo changes
  const hash = createHash("sha1").update(source).digest("hex").slice(0, 8);
  const base = `${relative.replace(/\.\w+$/, "").replace(/[^\w-]+/g, "-")}-${hash}`;
  const entry = {};

  for (const [size, [width, height]] of Object.entries(sizes)) {
    const name = `${base}-${size}.webp`;
    const target = path.join(outDir, name);
    const image = sharp(source)
      .rotate() // respect the camera's orientation
      .resize({ width, height, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 });
    const { data, info } = await image.toBuffer({ resolveWithObject: true });
    await fs.writeFile(target, data);
    entry[size] = `/optimized/${name}`;
    if (size === "small") {
      Object.assign(entry, { width: info.width, height: info.height });
    } else entry.largeWidth = info.width;
  }
  return [`/${relative}`, entry];
}

try {
  const { default: sharp } = await import("sharp");
  await fs.mkdir(outDir, { recursive: true });
  const files = await listImages(path.join(publicDir, "images"));
  const manifest = {};

  for (const file of files.sort()) {
    try {
      const [url, entry] = await optimize(sharp, file);
      manifest[url] = entry;
    } catch (error) {
      console.warn(`Skipped ${path.basename(file)}: ${error.message}`);
    }
  }

  // Remove copies of photos that were changed or deleted
  const wanted = new Set(
    Object.values(manifest).flatMap((e) =>
      [e.small, e.large].map((u) => path.basename(u)),
    ),
  );
  for (const name of await fs.readdir(outDir)) {
    if (name.endsWith(".webp") && !wanted.has(name)) await fs.rm(path.join(outDir, name));
  }

  await fs.mkdir(path.dirname(manifestFile), { recursive: true });
  await fs.writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Images optimised: ${Object.keys(manifest).length}`);
} catch (error) {
  // The site still works with the original files
  console.warn(`Image optimisation skipped: ${error.message}`);
}
