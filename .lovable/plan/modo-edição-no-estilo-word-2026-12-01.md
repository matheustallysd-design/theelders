# Modo edição no estilo Word

Deixar a edição de textos e imagens parecida com o Word: uma barra fixa no topo, formatação só do trecho selecionado, imagens com alças para redimensionar e girar, e a opção de colocar uma imagem atrás ou na frente do texto.

## O que muda para você

1. **Barra fixa no topo (faixa estilo Word)**
   - Com o Modo edição ligado, aparece uma faixa logo abaixo do menu do site, sempre visível ao rolar.
   - Grupos: Fonte (tipo, tamanho, negrito, itálico, sublinhado, tachado, cor do texto, marca-texto), Parágrafo (alinhamento, espaço entre linhas, listas), Efeitos (sombra, brilho, animação), Imagem (trocar, girar, enviar para trás/frente, quebra de texto) e Desfazer/Refazer.
   - Os botões se ajustam ao que está selecionado; os de imagem aparecem quando uma imagem está selecionada.
   - O painel flutuante "Opções do item" deixa de aparecer em textos (os blocos continuam com o painel deles para opções de bloco).
   - No celular, a faixa fica embaixo da tela e rola para o lado.

2. **Escrever direto na página**
   - Clicar num texto e digitar, como numa folha. Enter cria nova linha (não sai mais do texto); para terminar, é só clicar fora.
   - Salva sozinho ao sair do texto, com um aviso discreto "Salvo".

3. **Formatar só o trecho selecionado**
   - Selecionar algumas palavras e mudar negrito, itálico, sublinhado, cor, marca-texto, tamanho ou fonte só delas.
   - O texto continua seguro: só formatações permitidas são guardadas, nada que execute código.
   - Textos antigos continuam iguais; a formatação do texto inteiro que já existe é mantida.

4. **Imagens com alças**
   - Clicar numa imagem dentro dos blocos mostra uma moldura com alças nos cantos para aumentar ou diminuir, e uma alça redonda em cima para girar.
   - Também dá para arrastar a imagem para reposicioná-la dentro do bloco.

5. **Imagem atrás ou na frente do texto**
   - Na faixa, em Imagem: "Atrás do texto", "Na frente do texto", "Alinhado com o texto" (como hoje) e "Quadrado" (texto contorna a imagem pela esquerda ou direita).
   - Botões "Trazer para frente" e "Enviar para trás" para ordenar camadas quando uma imagem se sobrepõe a outra.
   - Opção de transparência da imagem, útil quando ela fica atrás do texto.

6. **Formatar forma**
   - Novo bloco "Forma" (retângulo, círculo, balão de fala, faixa inclinada de mangá, estrela de impacto).
   - Opções: cor de preenchimento, cor e espessura do contorno, cantos arredondados, sombra, transparência, girar, tamanho pelas alças e camada (atrás/na frente).
   - Dá para escrever texto dentro da forma.

## Ordem de construção

1. Faixa fixa no topo e escrita direta na página.
2. Formatação do trecho selecionado.
3. Alças de tamanho e giro nas imagens.
4. Camadas: atrás/na frente do texto, quebra de texto e transparência.
5. Bloco Forma com suas opções.
6. Testes e conferência no site.

## Detalhes técnicos

- Nova `src/components/EditorRibbon.tsx` renderizada em `__root.tsx` quando `editMode`; um contexto `EditorSelection` registra o item ativo (slot de texto, bloco de imagem, forma) e expõe comandos. Substitui o `MiniPanel` de `EText`.
- Texto rico: `EText` e blocos de texto passam a guardar HTML em `content` com marcação `style.rich = true`. Formatação por seleção via Range API (envolver em `<span style>`/`<b>`/`<i>`/`<u>`/`<s>`/`<mark>`), sem `document.execCommand`. Novo `src/lib/richText.ts` com sanitizador por lista permitida (tags b,i,u,s,mark,span,br,ul,ol,li; propriedades color, background-color, font-size, font-family); ao renderizar sem `rich`, mantém texto puro como hoje. Testes em `src/test/richText.test.ts` (remove scripts, `on*`, `javascript:` e estilos fora da lista).
- Enter insere `<br>`; salvar no blur e após 1,5 s sem digitar; Ctrl+Z/Ctrl+Y com pilha local por item.
- Imagens de bloco: campos novos em `style` (sem mudança de banco): `w`, `rot`, `x`, `y`, `z`, `wrap` ("inline" | "behind" | "front" | "square-left" | "square-right"), `opacity`. Mapeados em `slotStyle.ts`; `blockRows.ts` já preserva `style`. Alças com pointer events em `src/components/TransformBox.tsx`. Camadas usam `position:absolute` + `z-index` dentro do contêiner do bloco; "atrás" usa z-index abaixo do texto.
- Novo `BlockKind` "shape" em `src/lib/blocks.ts` com `style.shape`, `fill`, `stroke`, `strokeW`, `radius`; renderizado em SVG/CSS em `BlockPage.tsx`; texto interno usa o mesmo editor rico.
- Leitores: tudo renderiza sem JS adicional (regra de visibilidade dos `.bk`); `editorLink` segue validando links.
- Imagens com fundo CSS (quadros da home, capa) ganham as alças de tamanho/giro apenas onde o layout permitir; nelas "atrás/na frente" não se aplica.
