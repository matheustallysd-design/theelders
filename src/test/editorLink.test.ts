import { describe, expect, it } from "vitest";
import { editorLink } from "@/lib/editorLink";

describe("links editoriais", () => {
  it("aceita páginas da obra", () => { expect(editorLink("/capitulos")).toBe("/capitulos"); });
  it("aceita links externos de sites", () => { expect(editorLink("https://example.org/obra")).toBe("https://example.org/obra"); });
  it("rejeita execução de scripts", () => { expect(editorLink("javascript:alert(1)")).toBeNull(); });
  it("rejeita redirecionamento por protocolo relativo", () => { expect(editorLink("//example.org")).toBeNull(); });
});