import scene0 from "@/assets/scene-00-prologo.jpg.asset.json";
import scene1 from "@/assets/scene-01-guerra.jpg.asset.json";
import scene2 from "@/assets/scene-02-entrada.jpg.asset.json";
import scene3 from "@/assets/scene-03-traicao.jpg.asset.json";
import scene4 from "@/assets/scene-04-queda.jpg.asset.json";
import scene5 from "@/assets/scene-05-pantera.jpg.asset.json";
import scene6 from "@/assets/scene-06-toca.jpg.asset.json";
import scene7 from "@/assets/scene-07-andar.jpg.asset.json";
import scene8 from "@/assets/scene-08-livro.jpg.asset.json";
import scene9 from "@/assets/scene-09-enigma.jpg.asset.json";
import scene10 from "@/assets/scene-10-julgamento.jpg.asset.json";
import scene11 from "@/assets/scene-11-portao.jpg.asset.json";
import besta from "@/assets/besta_abismo_sheet.jpg.asset.json";
import capa from "@/assets/capa_the_elder.jpg.asset.json";
import elderPreso from "@/assets/elder_aprisionado.png.asset.json";
import elderSheet from "@/assets/elder_unmasked_sheet.jpg.asset.json";
import mago from "@/assets/mago_selado_sheet.jpg.asset.json";
import pantera from "@/assets/pantera_negra_sheet.jpg.asset.json";
import reptil from "@/assets/reptil_toca_sheet.jpg.asset.json";
import suzune from "@/assets/suzune_sheet.jpg.asset.json";
import duo from "@/assets/suzune_mago_sheet.jpg.asset.json";
import levantando from "@/assets/suzue_levantando.mp4.asset.json";
import avancando from "@/assets/suzue_avancando.mp4.asset.json";

export const media = {
  besta: besta.url, capa: capa.url, elderPreso: elderPreso.url, elderSheet: elderSheet.url,
  mago: mago.url, pantera: pantera.url, reptil: reptil.url, suzune: suzune.url, duo: duo.url,
  videoLevantando: levantando.url, videoAvancando: avancando.url,
};

/** Uma ilustração horizontal por cena, na ordem da narrativa revisada. */
export const sceneArt: { src: string; video?: boolean; pos?: string; zoom?: string; caption: string }[] = [
  { src: scene0.url, pos: "50% 50%", caption: "O ancião aprisionado nas profundezas." },
  { src: scene1.url, pos: "50% 50%", caption: "A Guerra Divina e a Era Perdida." },
  { src: scene2.url, pos: "50% 50%", caption: "Suzune Suzue chega à masmorra." },
  { src: scene3.url, pos: "50% 50%", caption: "Abandonada diante da Besta do Abismo." },
  { src: scene4.url, pos: "50% 50%", caption: "Uma última aposta na magia de vento." },
  { src: scene5.url, pos: "50% 50%", caption: "A pantera emerge da escuridão." },
  { src: scene6.url, pos: "50% 50%", caption: "Suzue enfrenta a criatura da toca." },
  { src: scene7.url, pos: "50% 50%", caption: "Luz e mistério no andar desconhecido." },
  { src: scene8.url, pos: "50% 50%", caption: "Um livro antigo diante da porta." },
  { src: scene9.url, pos: "50% 50%", caption: "Lealdade, traição e sacrifício." },
  { src: scene10.url, pos: "50% 50%", caption: "O julgamento das três estátuas." },
  { src: scene11.url, pos: "50% 50%", caption: "A revelação além do Portão da Verdade." },
];
