import { describe, it, expect } from "vitest";
import { slotTextCss, slotImgCss } from "@/lib/slotStyle";

describe("estilos de edição", () => {
  it("tamanho GG aumenta o texto 1,7x", () => expect(slotTextCss({ size: "xl" }).fontSize).toBe("1.7em"));
  it("sem estilo não altera nada", () => expect(slotTextCss({})).toEqual({}));
  it("filtro P&B e giro aplicados à imagem", () => expect(slotImgCss({ filter: "grayscale(1)", rotate: 3 })).toEqual({ filter: "grayscale(1)", transform: "rotate(3deg)" }));
});

import { slotTextCss as t2, slotImgCss as i2 } from "@/lib/slotStyle";
describe("novas opções de estilo", () => {
  it("fundo, espaço e letras", () => {
    expect(t2({ bg: "#111111", pad: 10, ls: 3 })).toMatchObject({ background: "#111111", padding: "10px", letterSpacing: "3px" });
  });
  it("sombra e borda na imagem", () => {
    expect(i2({ border: "#e8b84a" }).border).toBe("3px solid #e8b84a");
    expect(i2({ shadow: "hard" }).boxShadow).toContain("#e0313f");
  });
});
