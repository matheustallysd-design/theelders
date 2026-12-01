import { useSyncExternalStore } from "react";
import type { Block } from "./blocks";
import type { SlotStyle } from "./slotStyle";

/** Item ativo no Modo edição, usado pela faixa de ferramentas do topo. */
export type EditorTarget =
  | { type: "slot"; id: string; st: SlotStyle; setSt: (p: Partial<SlotStyle>) => void; reset?: (() => void) | undefined }
  | { type: "block"; b: Block; update: (p: Partial<Block>) => void; replace?: (() => void) | undefined };

let target: EditorTarget | null = null;
const subs = new Set<() => void>();

export function setEditorTarget(t: EditorTarget | null) { target = t; subs.forEach((f) => f()); }
export function getEditorTarget() { return target; }
export function useEditorTarget() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => target, () => null);
}

/** Última seleção feita dentro de um texto editável (os controles da faixa roubam o foco). */
let lastRange: Range | null = null;
export function rememberSelection() {
  const s = typeof window !== "undefined" ? window.getSelection() : null;
  if (!s || !s.rangeCount) return;
  const r = s.getRangeAt(0);
  const el = r.commonAncestorContainer instanceof Element ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
  if (el?.closest("[contenteditable='true']")) lastRange = r.cloneRange();
}
export function restoreSelection(): HTMLElement | null {
  if (!lastRange) return null;
  const node = lastRange.commonAncestorContainer;
  const el = (node instanceof Element ? node : node.parentElement)?.closest<HTMLElement>("[contenteditable='true']");
  if (!el || !el.isConnected) return null;
  el.focus();
  const s = window.getSelection();
  s?.removeAllRanges();
  s?.addRange(lastRange);
  return el;
}
