import { describe, expect, it } from "vitest";
import { plainToHtml, sanitizeRich } from "@/lib/richText";

describe("sanitizeRich", () => {
  it("mantém formatação permitida em trechos", () => {
    expect(sanitizeRich('Olá <b>forte</b> <span style="color: #e0313f; font-size: 1.3em">vermelho</span>'))
      .toBe('Olá <b>forte</b> <span style="color: #e0313f; font-size: 1.3em">vermelho</span>');
  });
  it("remove scripts e seu conteúdo", () => {
    expect(sanitizeRich("a<script>alert(1)</script>b")).toBe("ab");
  });
  it("remove atributos de evento e links", () => {
    expect(sanitizeRich('<span onclick="alert(1)">x</span><a href="javascript:alert(1)">y</a>')).toBe("<span>x</span>y");
  });
  it("remove estilos fora da lista e com url()", () => {
    expect(sanitizeRich('<span style="position:fixed; color: red; background-color: url(x)">z</span>')).toBe('<span style="color: red">z</span>');
  });
  it("remove imagens e iframes", () => {
    expect(sanitizeRich('<img src=x onerror=alert(1)><iframe src="//x"></iframe>ok')).toBe("ok");
  });
  it("converte texto antigo mantendo quebras", () => {
    expect(plainToHtml("a < b\nc")).toBe("a &lt; b<br>c");
  });
});
