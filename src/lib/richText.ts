/** Texto rico do Modo edição: só marcações e estilos permitidos chegam aos leitores. */

const TAGS = new Set(["b", "strong", "i", "em", "u", "s", "strike", "mark", "span", "br", "ul", "ol", "li", "div", "p"]);
const PROPS = new Set(["color", "background-color", "font-size", "font-family", "font-weight", "font-style", "text-decoration", "text-decoration-line", "text-align"]);
const SAFE_VALUE = /^[#%(),.\-\w\s'"]+$/;

function cleanStyle(raw: string): string {
  const out: string[] = [];
  for (const decl of raw.replace(/&quot;/g, "'").split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const val = decl.slice(i + 1).trim();
    if (!PROPS.has(prop) || !val || val.length > 80 || !SAFE_VALUE.test(val)) continue;
    if (/url\s*\(|expression|javascript|var\s*\(/i.test(val)) continue;
    out.push(`${prop}: ${val.replace(/"/g, "'")}`);
  }
  return out.join("; ");
}

export function sanitizeRich(html: string): string {
  const src = (html ?? "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|template|svg|math|noscript|textarea|select)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(script|style|iframe|object|embed|template|svg|math|noscript|textarea|select)\b[^>]*>/gi, "");
  return src
    .split(/(<[^>]*>)/g)
    .map((part) => {
      if (!part.startsWith("<")) return part.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const m = /^<\s*(\/)?\s*([a-zA-Z0-9]+)([^>]*)>$/.exec(part);
      if (!m) return "";
      const close = !!m[1];
      const tag = m[2]!.toLowerCase();
      if (!TAGS.has(tag)) return "";
      if (tag === "br") return close ? "" : "<br>";
      if (close) return `</${tag}>`;
      const sm = /\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m[3] ?? "");
      const st = sm ? cleanStyle(sm[1] ?? sm[2] ?? "") : "";
      return st ? `<${tag} style="${st}">` : `<${tag}>`;
    })
    .join("");
}

/** Converte texto simples (como era salvo antes) para HTML seguro, mantendo quebras de linha. */
export function plainToHtml(text: string): string {
  return (text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
}
