import type { Block } from "./blocks";
import { mediaUrl } from "./mediaUrl";

/** Linha da tabela content_blocks (um registro por bloco). */
export type BlockRow = {
  id?: string; page: string; position: number; kind: string; content: string; src: string | null;
  pos: string; zoom: number; align: string; bold: boolean; italic: boolean; size: string;
  width: number; color: string; font: string; frame: string; style: unknown;
};

const EXTRA_KEYS = ["caption", "audioMode", "autoplay", "label", "volume", "rich", "rot", "opacity", "wrap", "z", "x", "y", "shape", "fill", "stroke", "strokeW", "radius"] as const;
type Extra = Partial<Pick<Block, (typeof EXTRA_KEYS)[number]>>;

export function blockToRow(b: Block, page: string, position: number): BlockRow {
  const extra: Record<string, unknown> = {};
  for (const k of EXTRA_KEYS) if (b[k] !== undefined) extra[k] = b[k];
  return {
    page, position, kind: b.kind, content: b.content ?? "", src: b.src, pos: b.pos,
    zoom: Math.round(b.zoom), align: b.align, bold: b.bold, italic: b.italic, size: b.size,
    width: Math.round(b.width), color: b.color, font: b.font, frame: b.frame, style: extra,
  };
}

export function rowToBlock(r: BlockRow): Block {
  const st = (r.style && typeof r.style === "object" ? r.style : {}) as Extra;
  return {
    id: r.id ?? `row-${r.position}`, kind: r.kind as Block["kind"], content: r.content, src: mediaUrl(r.src),
    pos: r.pos, zoom: r.zoom, align: r.align as Block["align"], bold: r.bold, italic: r.italic,
    size: r.size as Block["size"], width: r.width, color: r.color as Block["color"],
    font: r.font as Block["font"], frame: r.frame as Block["frame"],
    ...Object.fromEntries(EXTRA_KEYS.filter((k) => st[k] !== undefined).map((k) => [k, st[k]])),
  };
}
