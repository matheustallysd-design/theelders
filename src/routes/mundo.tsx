import { EText, PageArtwork } from "@/components/Editable";
import { createFileRoute } from "@tanstack/react-router";
import { media } from "@/content/media";
import { BlockPage } from "@/components/BlockPage";
import { worldDefaults } from "@/lib/blocks";

export const Route = createFileRoute("/mundo")({
  head: () => ({
    meta: [
      { property: "og:image", content: media.capa },
      { name: "twitter:image", content: media.capa },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Arquivo do Mundo — THE ELDER" },
      { name: "description", content: "Registros, lendas e fragmentos da Era Perdida: eras, regiões, magia e raças de THE ELDER." },
      { property: "og:title", content: "Arquivo do Mundo — THE ELDER" },
      { property: "og:description", content: "O que resta da Era Perdida?" },
    ],
  }),
  component: World,
});

function World() {
  return (
    <main className="content-page mg-page ed-art-page"><PageArtwork id="mundo-background" src={media.capa} /><div className="section-kicker"><EText id="mundo-kicker" text="ARQUIVO DO MUNDO / 01" /></div><h1><EText id="mundo-t1" text="O que resta" /><br /><em><EText id="mundo-t2" text="da Era Perdida?" /></em></h1><p className="page-lead"><EText id="mundo-lead" text="Registros, lendas e fragmentos de um mundo que mudou depois da Guerra Divina." /></p>
      <BlockPage page="mundo" defaults={worldDefaults} className="bk-world" />
    </main>
  );
}
