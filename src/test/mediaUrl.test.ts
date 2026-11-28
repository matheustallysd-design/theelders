import { describe, expect, it } from "vitest";
import { mediaUrl, safeMediaName } from "@/lib/mediaUrl";

describe("mediaUrl", () => {
  it("converte link antigo de pasta pública para o endereço do site", () => {
    expect(mediaUrl("https://x.supabase.co/storage/v1/object/public/media/123-Dance%20of.mp3")).toBe("/api/public/media/123-Dance%20of.mp3");
  });
  it("mantém outros links", () => {
    expect(mediaUrl("/capitulos")).toBe("/capitulos");
    expect(mediaUrl(null)).toBe(null);
  });
  it("recusa caminhos fora da pasta", () => {
    expect(safeMediaName("../secret")).toBe(null);
    expect(safeMediaName("%2E%2E/x")).toBe(null);
    expect(safeMediaName("a.mp3")).toBe("a.mp3");
  });
});
