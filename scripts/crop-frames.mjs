// Crops per-frame reference PNGs out of the full-section exports in design/ (fallback when the Figma API is rate-limited).
import fs from "node:fs";
import sharp from "sharp";

const frames = JSON.parse(fs.readFileSync("design/frames.json", "utf8"));
const sections = {
  login: { file: "design/01 — Creator Registration & Login.png", x: -9655, y: -4216, w: 19309 },
  bookings: { file: "design/Bookings@2x.png", x: -9655, y: 5738, w: 31079 },
};
const force = process.argv.includes("--force");
for (const [name, s] of Object.entries(sections)) {
  const meta = await sharp(s.file, { limitInputPixels: false }).metadata();
  const scale = meta.width / s.w;
  console.log(name, meta.width, "x", meta.height, "scale", scale.toFixed(3));
  for (const f of frames.filter((f) => f.section === name)) {
    const out = `design/reference/${f.slug}.png`;
    if (fs.existsSync(out) && !force) continue;
    await sharp(s.file, { limitInputPixels: false })
      .extract({ left: Math.round((f.x - s.x) * scale), top: Math.round((f.y - s.y) * scale), width: Math.round(f.width * scale), height: Math.round(f.height * scale) })
      .resize(f.width, f.height)
      .png()
      .toFile(out);
    console.log("cropped", f.slug);
  }
}
