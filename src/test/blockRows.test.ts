import { describe, it, expect } from "vitest";
import { mk } from "@/lib/blocks";
import { blockToRow, rowToBlock } from "@/lib/blockRows";

describe("blocos ⇄ linhas do banco", () => {
  it("guarda e recupera um bloco de dublagem sem perder dados", () => {
    const b = mk({ kind: "audio", src: "x.mp3", audioMode: "voice", label: "Cena 1", volume: 0.5, autoplay: true });
    const back = rowToBlock({ ...blockToRow(b, "cap01-s0", 3), id: b.id });
    expect(back).toEqual(b);
  });
  it("preserva a opção de início automático desligada", () => {
    const b = mk({ kind: "audio", autoplay: false, audioMode: "voice" });
    expect(rowToBlock(blockToRow(b, "cap01-s0", 0)).autoplay).toBe(false);
  });
  it("salva a ordem pela posição", () => {
    expect(blockToRow(mk({ kind: "text" }), "p", 7).position).toBe(7);
  });
  it("preserva espaço em branco depois de salvar", () => {
    const b = mk({ kind: "spacer", size: "lg" });
    expect(rowToBlock({ ...blockToRow(b, "home-a", 0), id: b.id })).toEqual(b);
  });
  it("preserva texto e destino do botão", () => {
    const b = mk({ kind: "button", content: "Ler", src: "/capitulos" });
    expect(rowToBlock({ ...blockToRow(b, "home-a", 1), id: b.id })).toEqual(b);
  });
});
