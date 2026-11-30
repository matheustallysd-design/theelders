# Trocar as imagens dos 3 quadros da página inicial

## O que muda para você
- No Modo edição, clicar nos quadros "A Queda", "A Toca" e "A Sombra" não leva mais ao Bestiário; dá para trocar a imagem, mover o foco e ajustar o zoom.
- A janela de escolher imagem abre no centro da tela, por cima de tudo, sem ficar cortada pelo recorte mangá.
- Os botões de edição da imagem ficam bem visíveis nos quadros.
- Fora do Modo edição, os quadros continuam levando ao Bestiário normalmente.

## Detalhes técnicos
- `src/routes/index.tsx` (Panel): com `editMode`, renderizar `div` em vez de `Link` (mesmas classes) e desativar o efeito de hover/rotação.
- `src/components/MediaPicker.tsx`: renderizar o modal via `createPortal(document.body)` — hoje ele fica dentro do cartão com `clip-path` e `transform`, o que quebra o `position: fixed`.
- `src/manga.css`: em modo edição, `.mg-strip-panel` sem `transform` no hover; controles do `ImgEditor` com opacidade total e z-index acima do `mg-caption`/`mg-sfx`.
- Verificar no navegador com conta admin de teste: abrir seletor no quadro, trocar imagem, recarregar e conferir.
