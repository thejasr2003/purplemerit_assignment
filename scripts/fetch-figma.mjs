// Pulls reference PNGs and node JSON from the Figma REST API.
// Usage: node scripts/fetch-figma.mjs [scale]
import fs from "node:fs";
import path from "node:path";

const env = fs.readFileSync(".env", "utf8");
const TOKEN = (env.match(/FIGMA_TOKEN\s*=\s*"?([^"\r\n]+)/) || [])[1] || process.env.FIGMA_TOKEN;
const KEY = process.env.FIGMA_FILE_KEY || "H8VuQ2ftOoMWss6Qy5UgUb";
const scale = Number(process.argv[2] || 1);
if (!TOKEN) throw new Error("FIGMA_TOKEN missing");
const H = { "X-Figma-Token": TOKEN };
const frames = JSON.parse(fs.readFileSync("design/frames.json", "utf8"));

async function get(url) {
  for (let i = 0; i < 12; i++) {
    const r = await fetch(url, { headers: H });
    if (r.status === 429) { const ra = Number(r.headers.get("retry-after") || 30); console.log("429, waiting", ra); await new Promise(res => setTimeout(res, Math.min(ra, 120) * 1000)); continue; }
    if (!r.ok) throw new Error(`${r.status} ${url} ${await r.text()}`);
    return r;
  }
  throw new Error("rate limited");
}

const mode = process.argv[3] || "png";
if (mode === "png") {
  const todo = frames.filter(f => !fs.existsSync(`design/reference/${f.slug}.png`));
  for (let i = 0; i < todo.length; i += 6) {
    const chunk = todo.slice(i, i + 6);
    const r = await get(`https://api.figma.com/v1/images/${KEY}?ids=${chunk.map(f => f.id).join(",")}&scale=${scale}&format=png`);
    const { images } = await r.json();
    for (const f of chunk) {
      if (!images[f.id]) { console.log("no image", f.id); continue; }
      const buf = Buffer.from(await (await fetch(images[f.id])).arrayBuffer());
      fs.writeFileSync(`design/reference/${f.slug}.png`, buf);
      console.log("saved", f.slug);
    }
  }
} else if (mode === "nodes") {
  const todo = frames.filter(f => !fs.existsSync(`design/nodes/${f.slug}.json`));
  for (const f of todo) {
    const r = await get(`https://api.figma.com/v1/files/${KEY}/nodes?ids=${f.id}&geometry=paths`);
    const j = await r.json();
    fs.writeFileSync(`design/nodes/${f.slug}.json`, JSON.stringify(j.nodes[f.id].document));
    console.log("node", f.slug);
  }
} else if (mode === "svg") {
  // ids passed as argv[4], comma separated; output to public/assets/<name>.svg via map in argv[5] json
  const map = JSON.parse(fs.readFileSync(process.argv[4], "utf8")); // {id: "name"}
  const ids = Object.keys(map);
  for (let i = 0; i < ids.length; i += 40) {
    const chunk = ids.slice(i, i + 40);
    const r = await get(`https://api.figma.com/v1/images/${KEY}?ids=${chunk.join(",")}&format=${process.argv[5] || "svg"}&scale=2`);
    const { images } = await r.json();
    for (const id of chunk) {
      if (!images[id]) { console.log("no", id); continue; }
      const buf = Buffer.from(await (await fetch(images[id])).arrayBuffer());
      const out = `public/assets/${map[id]}.${process.argv[5] || "svg"}`;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, buf);
      console.log("asset", out);
    }
  }
}
