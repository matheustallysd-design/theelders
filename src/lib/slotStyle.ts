import type { CSSProperties } from "react";

export type SlotStyle = {
  size?: "sm" | "md" | "lg" | "xl" | undefined;
  bold?: boolean | undefined;
  italic?: boolean | undefined;
  align?: "left" | "center" | "right" | undefined;
  color?: string | undefined;
  font?: "" | "manga" | "title" | "body" | undefined;
  lh?: number | undefined;
  glow?: boolean | undefined;
  zoom?: number | undefined;
  rotate?: number | undefined;
  radius?: number | undefined;
  filter?: string | undefined;
  shadow?: "soft" | "hard" | "glow" | undefined;
  bg?: string | undefined;
  pad?: number | undefined;
  ls?: number | undefined;
  anim?: "fade" | "rise" | "pulse" | "shake" | undefined;
  border?: string | undefined;
  /** Conteúdo guardado como HTML seguro (formatação por trecho). */
  rich?: boolean | undefined;
};

export const SHADOWS = { soft: "0 6px 18px rgb(0 0 0 / .55)", hard: "5px 5px 0 #e0313f", glow: "0 0 18px #3fd6e8" } as const;
export const TEXT_SHADOWS = { soft: "0 2px 6px rgb(0 0 0 / .8)", hard: "3px 3px 0 #e0313f", glow: "0 0 12px #3fd6e8" } as const;
export const ANIMS = { fade: "ed-a-fade .8s ease both", rise: "ed-a-rise .8s ease both", pulse: "ed-a-pulse 2s ease-in-out infinite", shake: "ed-a-shake .6s ease both" } as const;

export const SIZE_EM = { sm: 0.8, md: 1, lg: 1.3, xl: 1.7 } as const;
export const FILTERS: [string, string][] = [["", "Normal"], ["grayscale(1)", "P&B"], ["sepia(.8)", "Sépia"], ["brightness(.6)", "Escuro"], ["contrast(1.4)", "Contraste"]];
const FONT_FAM = { manga: "'Bangers', cursive", title: "'Cinzel', serif", body: "inherit" } as const;

export function slotTextCss(s: SlotStyle): CSSProperties {
  const c: CSSProperties = {};
  if (s.size) c.fontSize = `${SIZE_EM[s.size]}em`;
  if (s.bold) c.fontWeight = 800;
  if (s.italic) c.fontStyle = "italic";
  if (s.align) { c.textAlign = s.align; c.display = "block"; }
  if (s.color) c.color = s.color;
  if (s.font) c.fontFamily = FONT_FAM[s.font];
  if (s.lh) c.lineHeight = s.lh;
  if (s.glow) c.textShadow = `0 0 12px ${s.color ?? "currentColor"}`;
  if (s.shadow) c.textShadow = TEXT_SHADOWS[s.shadow];
  if (s.bg) { c.background = s.bg; c.display = c.display ?? "inline-block"; }
  if (s.pad) c.padding = `${s.pad}px`;
  if (s.ls) c.letterSpacing = `${s.ls}px`;
  if (s.anim) c.animation = ANIMS[s.anim];
  return c;
}

export function slotImgCss(s: SlotStyle): CSSProperties {
  const c: CSSProperties = {};
  if (s.filter) c.filter = s.filter;
  if (s.radius) c.borderRadius = s.radius;
  if (s.rotate) c.transform = `rotate(${s.rotate}deg)`;
  if (s.shadow) c.boxShadow = SHADOWS[s.shadow];
  if (s.border) c.border = `3px solid ${s.border}`;
  if (s.anim) c.animation = ANIMS[s.anim];
  return c;
}
