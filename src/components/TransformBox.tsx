import type { RefObject } from "react";
import { Move, RotateCw } from "lucide-react";
import type { Block } from "@/lib/blocks";

const clamp = (n: number, a: number, b: number) => Math.min(Math.max(n, a), b);

/** Moldura com alças (estilo Word): cantos mudam o tamanho, a bolinha de cima gira, a cruz move. */
export function TransformBox({ host, b, onChange, movable }: { host: RefObject<HTMLElement | null>; b: Block; onChange: (p: Partial<Block>) => void; movable: boolean }) {
  const tf = (x: number, y: number, r: number) => `translate(${x}px, ${y}px) rotate(${r}deg)`;
  const drag = (e: React.PointerEvent, mode: "resize-e" | "resize-w" | "rotate" | "move") => {
    e.preventDefault();
    e.stopPropagation();
    const el = host.current;
    const parent = el?.closest(".bk-page") as HTMLElement | null;
    if (!el || !parent) return;
    const pw = parent.getBoundingClientRect().width;
    const r0 = el.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    let w = b.width, rot = b.rot ?? 0, x = b.x ?? 0, y = b.y ?? 0;
    const mv = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === "resize-e" || mode === "resize-w") {
        const k = (mode === "resize-e" ? 1 : -1) * (b.align === "center" ? 2 : 1);
        w = Math.round(clamp(((r0.width + dx * k) / pw) * 100, 10, 100));
        el.style.width = `${w}%`;
      } else if (mode === "rotate") {
        const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
        rot = Math.round((Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90);
        if (rot > 180) rot -= 360;
        if (Math.abs(rot) < 4) rot = 0;
        el.style.transform = tf(x, y, rot);
      } else {
        x = Math.round((b.x ?? 0) + dx);
        y = Math.round((b.y ?? 0) + dy);
        el.style.transform = tf(x, y, rot);
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      if (w !== b.width) onChange({ width: w });
      else if (rot !== (b.rot ?? 0)) onChange({ rot });
      else if (x !== (b.x ?? 0) || y !== (b.y ?? 0)) onChange({ x, y });
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
  };
  return (
    <span className="ed-tb" aria-hidden onClick={(e) => e.stopPropagation()}>
      <span className="ed-tb-h nw" title="Arraste para mudar o tamanho" onPointerDown={(e) => drag(e, "resize-w")} />
      <span className="ed-tb-h ne" title="Arraste para mudar o tamanho" onPointerDown={(e) => drag(e, "resize-e")} />
      <span className="ed-tb-h sw" title="Arraste para mudar o tamanho" onPointerDown={(e) => drag(e, "resize-w")} />
      <span className="ed-tb-h se" title="Arraste para mudar o tamanho" onPointerDown={(e) => drag(e, "resize-e")} />
      <span className="ed-tb-rot" title="Arraste para girar" onPointerDown={(e) => drag(e, "rotate")}><RotateCw size={12} /></span>
      {movable && <span className="ed-tb-move" title="Arraste para mover" onPointerDown={(e) => drag(e, "move")}><Move size={14} /></span>}
    </span>
  );
}
