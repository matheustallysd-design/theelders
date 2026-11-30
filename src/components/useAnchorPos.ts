import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/** Posiciona um painel flutuante (fixed) ao lado do elemento âncora, acompanhando rolagem e redimensionamento. */
export function useAnchorPos<T extends HTMLElement>(getAnchor: (panel: T) => HTMLElement | null, dep?: unknown) {
  const ref = useRef<T>(null);
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    let raf = 0;
    const place = () => {
      const a = getAnchor(panel);
      if (!a) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      if (vw <= 720) { setStyle({}); return; } // no celular fica preso embaixo (CSS)
      const r = a.getBoundingClientRect();
      const pw = Math.min(300, vw - 24);
      const ph = panel.offsetHeight || 200;
      const gap = 14;
      let left: number;
      if (r.right + gap + pw <= vw - 8) left = r.right + gap;
      else if (r.left - gap - pw >= 8) left = r.left - gap - pw;
      else left = Math.min(Math.max(8, r.right - pw), vw - pw - 8);
      const top = Math.min(Math.max(72, r.top), Math.max(72, vh - ph - 12));
      setStyle({ position: "fixed", top, left, right: "auto", bottom: "auto", width: pw, margin: 0, transform: "none" });
    };
    const loop = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    place();
    window.addEventListener("scroll", loop, true);
    window.addEventListener("resize", loop);
    const ro = new ResizeObserver(loop);
    ro.observe(panel);
    const a = getAnchor(panel);
    if (a) ro.observe(a);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", loop, true); window.removeEventListener("resize", loop); ro.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep]);
  return { ref, style };
}
