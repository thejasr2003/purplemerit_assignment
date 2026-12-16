// Prints a compact outline of a Figma node JSON: node:  name [type] x,y wxh | text | font | fill | stroke | radius | effects
import fs from "node:fs";
const file = process.argv[2];
let root = JSON.parse(fs.readFileSync(file, "utf8"));
if (root.nodes) root = Object.values(root.nodes)[0].document;
if (root.document) root = root.document;
const maxDepth = Number(process.argv[3] || 99);
const hex = c => "#" + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("") + (c.a !== undefined && c.a < 1 ? `/${+c.a.toFixed(2)}` : "");
const paint = ps => (ps || []).filter(p => p.visible !== false).map(p => p.type === "SOLID" ? hex(p.color) + (p.opacity !== undefined && p.opacity < 1 ? `@${+p.opacity.toFixed(2)}` : "") : p.type === "IMAGE" ? `IMG:${p.imageRef?.slice(0, 8)}` : p.type).join(",");
const ox = root.absoluteBoundingBox.x, oy = root.absoluteBoundingBox.y;
function walk(n, d) {
  if (n.visible === false) return;
  const b = n.absoluteBoundingBox || {};
  const parts = [`${"  ".repeat(d)}${n.name} [${n.type}] ${Math.round(b.x - ox)},${Math.round(b.y - oy)} ${Math.round(b.width)}x${Math.round(b.height)}`];
  if (n.layoutMode) parts.push(`${n.layoutMode} gap${n.itemSpacing ?? 0} p${n.paddingTop ?? 0}/${n.paddingRight ?? 0}/${n.paddingBottom ?? 0}/${n.paddingLeft ?? 0} ${n.primaryAxisAlignItems || ""}/${n.counterAxisAlignItems || ""}`);
  if (n.characters) parts.push(`"${n.characters.replace(/\n/g, "\\n").slice(0, 140)}"`);
  if (n.style) { const s = n.style; parts.push(`${s.fontFamily} ${s.fontWeight} ${s.fontSize}/${s.lineHeightPx ? +s.lineHeightPx.toFixed(1) : ""} ls${+(s.letterSpacing || 0).toFixed(2)}${s.textCase ? " " + s.textCase : ""}${s.textAlignHorizontal ? " " + s.textAlignHorizontal : ""}`); }
  const f = paint(n.fills); if (f) parts.push(`fill ${f}`);
  const s = paint(n.strokes); if (s) parts.push(`stroke ${s} ${n.strokeWeight}${n.strokeAlign ? n.strokeAlign[0] : ""}`);
  if (n.cornerRadius) parts.push(`r${n.cornerRadius}`); else if (n.rectangleCornerRadii) parts.push(`r${n.rectangleCornerRadii.join("/")}`);
  if (n.opacity !== undefined && n.opacity < 1) parts.push(`op${+n.opacity.toFixed(2)}`);
  const ef = (n.effects || []).filter(e => e.visible !== false).map(e => e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW" ? `${e.type === "INNER_SHADOW" ? "inset " : ""}${e.offset.x}/${e.offset.y}/${e.radius}/${e.spread || 0} ${hex(e.color)}` : `${e.type}${e.radius}`);
  if (ef.length) parts.push(`fx ${ef.join(";")}`);
  console.log(parts.join(" | "));
  if (d < maxDepth && !(n.type === "INSTANCE" && d > 8) && n.type !== "VECTOR" && n.type !== "BOOLEAN_OPERATION") (n.children || []).forEach(c => walk(c, d + 1));
}
walk(root, 0);
