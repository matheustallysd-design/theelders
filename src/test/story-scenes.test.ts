import { describe, expect, it } from "vitest";
import { chapter } from "@/content/story";
import { sceneArt } from "@/content/media";
import { sceneDefaults } from "@/lib/blocks";

describe("narrativa revisada e ilustrações", () => {
  it("mantém uma imagem individual por cena, na ordem da história", () => {
    expect(sceneArt).toHaveLength(chapter.sections.length);
    chapter.sections.forEach((_, i) => {
      const images = sceneDefaults(i).filter((block) => block.kind === "image");
      expect(images).toHaveLength(1);
      expect(images[0]?.src).toBe(sceneArt[i]?.src);
      expect(images[0]?.zoom).toBe(100);
    });
  });
  it("preserva a continuação do autor até a revelação da magia de controle", () => {
    expect(chapter.sections).toHaveLength(12);
    expect(chapter.sections[9]?.heading).toBe("O enigma das estátuas");
    expect(chapter.sections[10]?.text).toContain("Mesmo que o mundo me traísse, eu o salvaria");
    expect(chapter.sections[11]?.text).toContain("independentemente de sua vontade");
  });
});
