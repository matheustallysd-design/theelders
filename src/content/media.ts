import context0 from "@/assets/context-00-labirinto.jpg.asset.json";
import context1 from "@/assets/context-01-paz.jpg.asset.json";
import context2 from "@/assets/context-02-ambicao.jpg.asset.json";
import context3 from "@/assets/context-03-chefe.jpg.asset.json";
import context4 from "@/assets/context-04-acorda.jpg.asset.json";
import context5 from "@/assets/context-05-treino.jpg.asset.json";
import context6 from "@/assets/context-06-descida.jpg.asset.json";
import context7 from "@/assets/context-07-terra.jpg.asset.json";
import context8 from "@/assets/context-08-porta.jpg.asset.json";
import context9 from "@/assets/context-09-pinturas.jpg.asset.json";
import context10 from "@/assets/context-10-resposta.jpg.asset.json";
import context11 from "@/assets/context-11-selo.jpg.asset.json";
import correctedBetrayal from "@/assets/context-03-fuga.jpg.asset.json";
import scene0 from "@/assets/scene-00-prologo.jpg.asset.json";
import scene1 from "@/assets/scene-01-guerra.jpg.asset.json";
import scene2 from "@/assets/scene-02-entrada.jpg.asset.json";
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

/** Ilustrações principais; sceneIllustrations define o encaixe após os acontecimentos. */
export const sceneArt: { src: string; video?: boolean; pos?: string; zoom?: string; caption: string }[] = [
  { src: scene0.url, pos: "50% 50%", caption: "O ancião aprisionado nas profundezas." },
  { src: scene1.url, pos: "50% 50%", caption: "A Guerra Divina e a Era Perdida." },
  { src: scene2.url, pos: "50% 50%", caption: "Suzune Suzue chega à masmorra." },
  { src: correctedBetrayal.url, pos: "50% 50%", caption: "Abandonada diante da Besta do Abismo." },
  { src: scene4.url, pos: "50% 50%", caption: "Uma última aposta na magia de vento." },
  { src: scene5.url, pos: "50% 50%", caption: "A pantera emerge da escuridão." },
  { src: scene6.url, pos: "50% 50%", caption: "Suzue enfrenta a criatura da toca." },
  { src: scene7.url, pos: "50% 50%", caption: "Luz e mistério no andar desconhecido." },
  { src: scene8.url, pos: "50% 50%", caption: "Um livro antigo diante da porta." },
  { src: scene9.url, pos: "50% 50%", caption: "Lealdade, traição e sacrifício." },
  { src: scene10.url, pos: "50% 50%", caption: "O julgamento das três estátuas." },
  { src: scene11.url, pos: "50% 50%", caption: "A revelação além do Portão da Verdade." },
];

export type SceneIllustration = { src: string; caption: string; after: string };

/** Trechos explícitos evitam antecipar ações ou espalhar imagens aleatórias. */
export const sceneIllustrations: SceneIllustration[][] = [
  [
    { src: sceneArt[0]!.src, caption: sceneArt[0]!.caption, after: "Dizem que ele foi aprisionado" },
    { src: context0.url, caption: "Um labirinto transformado em prisão.", after: "Um labirinto." },
  ],
  [
    { src: sceneArt[1]!.src, caption: sceneArt[1]!.caption, after: "Cidades inteiras eram reduzidas a cinzas." },
    { src: context1.url, caption: "Uma nova era de paz entre os povos.", after: "Uma era de paz." },
  ],
  [
    { src: sceneArt[2]!.src, caption: sceneArt[2]!.caption, after: "Uma onda de energia percorreu o ambiente." },
    { src: context2.url, caption: "Suzue quer mostrar à família o quanto pode alcançar.", after: "Quero olhar para minha família" },
  ],
  [
    { src: sceneArt[3]!.src, caption: sceneArt[3]!.caption, after: "Ela olhou para os companheiros desaparecendo no corredor." },
    { src: context3.url, caption: "A besta de quatro patas surge diante do grupo.", after: "Cada passo fazia o chão estremecer." },
  ],
  [
    { src: sceneArt[4]!.src, caption: sceneArt[4]!.caption, after: "Seu corpo foi lançado para cima." },
    { src: context4.url, caption: "Após a queda, Suzue descobre que sobreviveu.", after: "— Estou viva?" },
  ],
  [
    { src: sceneArt[5]!.src, caption: sceneArt[5]!.caption, after: "Tão negro quanto a própria escuridão ao redor." },
    { src: context5.url, caption: "Sozinha nas profundezas, Suzue decide resistir.", after: "— Vou usar tudo isso como treinamento." },
  ],
  [
    { src: sceneArt[6]!.src, caption: sceneArt[6]!.caption, after: "A criatura virou a cabeça." },
    { src: context6.url, caption: "Mais forte, Suzue decide seguir para as profundezas.", after: "— Irei descer." },
  ],
  [
    { src: sceneArt[7]!.src, caption: sceneArt[7]!.caption, after: "— Esse lugar tem um visual bem mais leve que o andar anterior." },
    { src: context7.url, caption: "Magia de terra protege o abrigo de Suzue.", after: "ela selou a entrada do local." },
  ],
  [
    { src: sceneArt[8]!.src, caption: sceneArt[8]!.caption, after: "Então abriu o livro." },
    { src: context8.url, caption: "Uma porta antiga de detalhes dourados e azuis.", after: "detalhes dourados e azuis" },
  ],
  [
    { src: sceneArt[9]!.src, caption: sceneArt[9]!.caption, after: "É isso que vocês estão tentando representar?" },
    { src: context9.url, caption: "As pinturas repetidas revelam pistas de uma traição.", after: "A pintura daqueles dois homens se repete" },
  ],
  [
    { src: sceneArt[10]!.src, caption: sceneArt[10]!.caption, after: "Assim que as estátuas chegam perto, param na frente de Suzune." },
    { src: context10.url, caption: "Suzue afirma que salvaria até um mundo que a traísse.", after: "Mesmo que o mundo me traísse, eu o salvaria" },
  ],
  [
    { src: sceneArt[11]!.src, caption: sceneArt[11]!.caption, after: "um pedestal com um livro sobe." },
    { src: context11.url, caption: "O livro revela que o selo também controla as ações.", after: "independentemente de sua vontade" },
  ],
];
