import { useEffect, type ReactNode } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, BringToFront, Highlighter, Italic, List, ListOrdered, Redo2,
  RemoveFormatting, Replace, SendToBack, Strikethrough, Underline, Undo2,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { rememberSelection, restoreSelection, useEditorTarget } from "@/lib/editorStore";
import type { Block } from "@/lib/blocks";
import type { SlotStyle } from "@/lib/slotStyle";

const FONTS: [string, string][] = [["", "Fonte"], ["'Bangers', cursive", "Mangá"], ["'Cinzel', serif", "Título"], ["Georgia, serif", "Livro"], ["Inter, sans-serif", "Simples"]];
const SIZES: [string, string][] = [["", "Tamanho"], ["0.75em", "Pequeno"], ["1em", "Normal"], ["1.3em", "Grande"], ["1.7em", "Muito grande"], ["2.4em", "Enorme"]];

/** Aplica um comando à seleção guardada, sem perder o foco do texto. */
function exec(cmd: string, val?: string) {
  if (!restoreSelection()) return;
  document.execCommand("styleWithCSS", false, "true");
  document.execCommand(cmd, false, val);
  rememberSelection();
}
/** Envolve só o trecho selecionado num estilo (tamanho ou fonte). */
function wrapStyle(prop: "fontSize" | "fontFamily", val: string) {
  const el = restoreSelection();
  const s = window.getSelection();
  if (!el || !s || !s.rangeCount || s.isCollapsed) return;
  const r = s.getRangeAt(0);
  const span = document.createElement("span");
  span.style[prop] = val;
  span.appendChild(r.extractContents());
  r.insertNode(span);
  s.removeAllRanges();
  const nr = document.createRange();
  nr.selectNodeContents(span);
  s.addRange(nr);
  rememberSelection();
}

const keep = (e: React.MouseEvent) => { if (!(e.target as HTMLElement).closest("select,input")) e.preventDefault(); };

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <div className="ed-rb-group"><div className="ed-rb-row">{children}</div><span className="ed-rb-title">{title}</span></div>;
}
function Btn({ title, on, onClick, children }: { title: string; on?: boolean | undefined; onClick: () => void; children: ReactNode }) {
  return <button type="button" title={title} aria-label={title} className={on ? "on" : ""} onClick={onClick}>{children}</button>;
}

/** Faixa de ferramentas fixa no topo, estilo Word, visível só no Modo edição. */
export function EditorRibbon() {
  const { editMode } = useAuth();
  const t = useEditorTarget();
  useEffect(() => {
    if (!editMode) return;
    document.addEventListener("selectionchange", rememberSelection);
    return () => document.removeEventListener("selectionchange", rememberSelection);
  }, [editMode]);
  if (!editMode) return null;

  const slot = t?.type === "slot" ? t : null;
  const blk = t?.type === "block" ? t : null;
  const b = blk?.b;
  const setSt = (p: Partial<SlotStyle>) => slot?.setSt(p);
  const up = (p: Partial<Block>) => blk?.update(p);
  const st = slot?.st ?? {};
  const visual = b && (b.kind === "image" || b.kind === "video" || b.kind === "shape");
  const align = (a: "left" | "center" | "right") => (slot ? setSt({ align: a }) : b ? up({ align: a }) : exec(a === "left" ? "justifyLeft" : a === "center" ? "justifyCenter" : "justifyRight"));

  return (
    <div className="ed-ribbon" role="toolbar" aria-label="Ferramentas de edição" onMouseDown={keep}>
      <Group title="Desfazer">
        <Btn title="Desfazer" onClick={() => exec("undo")}><Undo2 size={15} /></Btn>
        <Btn title="Refazer" onClick={() => exec("redo")}><Redo2 size={15} /></Btn>
      </Group>
      <Group title="Fonte">
        <select aria-label="Fonte" value="" onChange={(e) => e.target.value && wrapStyle("fontFamily", e.target.value)}>{FONTS.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select>
        <select aria-label="Tamanho" value="" onChange={(e) => e.target.value && wrapStyle("fontSize", e.target.value)}>{SIZES.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select>
        <Btn title="Negrito" onClick={() => exec("bold")}><Bold size={15} /></Btn>
        <Btn title="Itálico" onClick={() => exec("italic")}><Italic size={15} /></Btn>
        <Btn title="Sublinhado" onClick={() => exec("underline")}><Underline size={15} /></Btn>
        <Btn title="Tachado" onClick={() => exec("strikeThrough")}><Strikethrough size={15} /></Btn>
        <label className="ed-rb-color" title="Cor do texto">A<input type="color" aria-label="Cor do texto" defaultValue="#e0313f" onChange={(e) => exec("foreColor", e.target.value)} /></label>
        <label className="ed-rb-color" title="Marca-texto"><Highlighter size={14} /><input type="color" aria-label="Marca-texto" defaultValue="#e8b84a" onChange={(e) => exec("hiliteColor", e.target.value)} /></label>
        <Btn title="Limpar formatação" onClick={() => exec("removeFormat")}><RemoveFormatting size={15} /></Btn>
      </Group>
      <Group title="Parágrafo">
        <Btn title="Alinhar à esquerda" on={(st.align ?? b?.align) === "left"} onClick={() => align("left")}><AlignLeft size={15} /></Btn>
        <Btn title="Centralizar" on={(st.align ?? b?.align) === "center"} onClick={() => align("center")}><AlignCenter size={15} /></Btn>
        <Btn title="Alinhar à direita" on={(st.align ?? b?.align) === "right"} onClick={() => align("right")}><AlignRight size={15} /></Btn>
        <Btn title="Lista com marcadores" onClick={() => exec("insertUnorderedList")}><List size={15} /></Btn>
        <Btn title="Lista numerada" onClick={() => exec("insertOrderedList")}><ListOrdered size={15} /></Btn>
        {slot && (
          <select aria-label="Espaço entre linhas" value={st.lh ?? ""} onChange={(e) => setSt({ lh: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Linhas</option><option value="1">1,0</option><option value="1.3">1,3</option><option value="1.6">1,6</option><option value="2">2,0</option>
          </select>
        )}
      </Group>
      {slot && (
        <Group title="Efeitos">
          <select aria-label="Sombra" value={st.shadow ?? ""} onChange={(e) => setSt({ shadow: (e.target.value || undefined) as SlotStyle["shadow"] })}>
            <option value="">Sombra</option><option value="soft">Suave</option><option value="hard">Mangá</option><option value="glow">Neon</option>
          </select>
          <select aria-label="Animação" value={st.anim ?? ""} onChange={(e) => setSt({ anim: (e.target.value || undefined) as SlotStyle["anim"] })}>
            <option value="">Animação</option><option value="fade">Surgir</option><option value="rise">Subir</option><option value="pulse">Pulsar</option><option value="shake">Tremer</option>
          </select>
          <label className="ed-rb-color" title="Fundo do texto">Fundo<input type="color" aria-label="Fundo do texto" value={st.bg ?? "#000000"} onChange={(e) => setSt({ bg: e.target.value, pad: st.pad ?? 8 })} /></label>
          {st.bg && <Btn title="Tirar fundo" onClick={() => setSt({ bg: undefined, pad: undefined })}>Sem fundo</Btn>}
          {slot.reset && <Btn title="Voltar ao texto original" onClick={slot.reset}>Original</Btn>}
        </Group>
      )}
      {visual && b && (
        <Group title={b.kind === "shape" ? "Forma" : "Imagem"}>
          {b.kind !== "shape" && blk?.replace && <Btn title="Trocar imagem" onClick={blk.replace}><Replace size={15} /> Trocar</Btn>}
          {b.kind === "shape" && (
            <>
              <select aria-label="Tipo de forma" value={b.shape ?? "rect"} onChange={(e) => up({ shape: e.target.value as NonNullable<Block["shape"]> })}>
                <option value="rect">Retângulo</option><option value="circle">Círculo</option><option value="bubble">Balão de fala</option><option value="slash">Faixa inclinada</option><option value="burst">Estrela de impacto</option>
              </select>
              <label className="ed-rb-color" title="Preenchimento">Cor<input type="color" aria-label="Preenchimento" value={b.fill ?? "#f4ecd8"} onChange={(e) => up({ fill: e.target.value })} /></label>
              <label className="ed-rb-color" title="Contorno">Contorno<input type="color" aria-label="Cor do contorno" value={b.stroke ?? "#0b0b0d"} onChange={(e) => up({ stroke: e.target.value })} /></label>
              <select aria-label="Espessura do contorno" value={b.strokeW ?? 0} onChange={(e) => up({ strokeW: Number(e.target.value) })}>
                <option value={0}>Sem contorno</option><option value={2}>Fino</option><option value={4}>Médio</option><option value={8}>Grosso</option>
              </select>
              {(b.shape ?? "rect") === "rect" && (
                <select aria-label="Cantos" value={b.radius ?? 0} onChange={(e) => up({ radius: Number(e.target.value) })}>
                  <option value={0}>Cantos retos</option><option value={12}>Arredondado</option><option value={40}>Bem redondo</option>
                </select>
              )}
            </>
          )}
          <select aria-label="Quebra de texto" value={b.wrap ?? "inline"} onChange={(e) => up({ wrap: e.target.value as NonNullable<Block["wrap"]>, ...(e.target.value !== "inline" && b.width === 100 ? { width: 45 } : {}) })}>
            <option value="inline">Alinhado com o texto</option>
            <option value="square-left">Quadrado (à esquerda)</option>
            <option value="square-right">Quadrado (à direita)</option>
            <option value="behind">Atrás do texto</option>
            <option value="front">Na frente do texto</option>
          </select>
          <Btn title="Trazer para frente" onClick={() => up({ z: (b.z ?? 0) + 1 })}><BringToFront size={15} /></Btn>
          <Btn title="Enviar para trás" onClick={() => up({ z: (b.z ?? 0) - 1 })}><SendToBack size={15} /></Btn>
          <label className="ed-rb-range" title="Transparência">Transp.
            <input type="range" aria-label="Transparência" min={10} max={100} value={Math.round((b.opacity ?? 1) * 100)} onChange={(e) => up({ opacity: Number(e.target.value) / 100 })} />
          </label>
          <label className="ed-rb-range" title="Girar">Girar
            <input type="range" aria-label="Girar" min={-180} max={180} value={b.rot ?? 0} onChange={(e) => up({ rot: Number(e.target.value) })} />
          </label>
          {(b.x || b.y) ? <Btn title="Voltar à posição" onClick={() => up({ x: 0, y: 0 })}>Centralizar posição</Btn> : null}
        </Group>
      )}
      {!t && <span className="ed-rb-hint">Clique num texto para escrever, ou num bloco/imagem para ver mais opções.</span>}
    </div>
  );
}
