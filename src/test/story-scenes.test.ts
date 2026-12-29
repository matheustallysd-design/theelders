import { describe, expect, it } from "vitest";
import { chapter } from "@/content/story";
import { sceneIllustrations } from "@/content/media";
import { sceneDefaults } from "@/lib/blocks";

describe("narrativa revisada e ilustrações", () => {
  it("coloca duas imagens por página após os trechos correspondentes", () => {
    expect(sceneIllustrations).toHaveLength(chapter.sections.length);
    chapter.sections.forEach((_, i) => {
      const blocks = sceneDefaults(i);
      const images = blocks.filter((block) => block.kind === "image");
      expect(images).toHaveLength(2);
      for (const art of sceneIllustrations[i] ?? []) {
        const index = blocks.findIndex((block) => block.src === art.src);
        expect(index).toBeGreaterThan(0);
        expect(blocks[index - 1]?.kind).toBe("text");
        expect(blocks[index - 1]?.content).toContain(art.after);
      }
    });
  });
  it("não repete nenhuma imagem no capítulo", () => {
    const sources = chapter.sections.flatMap((_, i) =>
      sceneDefaults(i).filter((block) => block.kind === "image").map((block) => block.src));
    expect(sources).toHaveLength(24);
    expect(new Set(sources).size).toBe(24);
  });
  it("mostra a traição na página 04 somente depois da fuga", () => {
    const blocks = sceneDefaults(3);
    const image = blocks.findIndex((block) => block.caption === "Abandonada diante da Besta do Abismo.");
    expect(blocks[image - 1]?.content).toBe("Ela olhou para os companheiros desaparecendo no corredor.");
  });
  it("preserva a continuação do autor até a revelação da magia de controle", () => {
    expect(chapter.sections).toHaveLength(12);
    expect(chapter.sections[9]?.heading).toBe("O enigma das estátuas");
    expect(chapter.sections[10]?.text).toContain("Mesmo que o mundo me traísse, eu o salvaria");
    expect(chapter.sections[11]?.text).toContain("independentemente de sua vontade");
  });
});
