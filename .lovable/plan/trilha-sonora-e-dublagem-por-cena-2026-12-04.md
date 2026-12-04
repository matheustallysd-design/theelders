# Trilha sonora e dublagem por cena

Hoje já dá para colocar um tocador de áudio dentro de uma cena, mas o leitor precisa apertar o play, e ele toca por cima da música do site. A ideia é deixar o som acompanhar a leitura.

## O que muda para você (no Modo edição)
1. Em cada cena do capítulo aparece o botão "Som da cena", com duas opções:
   - **Trilha da cena**: a música que toca enquanto o leitor está nessa cena.
   - **Dublagem**: a narração ou as falas da cena.
2. Você envia o áudio ou escolhe um da lista, ajusta o volume e dá um nome (por exemplo "Suzune — fala 1").
3. A dublagem pode ser colocada em qualquer ponto da cena, entre os parágrafos, para começar quando o leitor chega naquele trecho.
4. Opção "Começar sozinho ao chegar aqui" (ligada por padrão na dublagem).

## O que muda para os leitores
1. Ao rolar até uma cena com trilha, a música do site abaixa devagar e a trilha da cena entra. Ao sair da cena, ela volta.
2. Quando o leitor chega num trecho com dublagem, a voz começa e a trilha fica mais baixa enquanto ela toca.
3. Uma barrinha de som no canto mostra o que está tocando, com botões para pausar, pular a fala e desligar a dublagem.
4. Quem desligar a dublagem ou a trilha continua com ela desligada nas próximas visitas.
5. O som só começa depois do primeiro clique ou toque do leitor (regra dos navegadores). Antes disso, aparece o aviso "Toque para ativar o som".
6. No modo Rolo Contínuo funciona do mesmo jeito. No modo Cena a Cena, a trilha troca quando a cena muda.

## Próximas ideias (em ordem, depois desta)
Respostas nas avaliações → Mapa do Abismo → Galeria → Aviso de novo capítulo → Perfil do leitor → Linha do tempo.

## Detalhes técnicos
- Nenhuma mudança no banco: os blocos `audio` já guardam `audioMode` (bgm/voice), volume e rótulo em `style`. Novo campo em `style`: `autoplay` (boolean), mapeado em EXTRA_KEYS de `blockRows`.
- Novo `src/lib/sceneAudio.ts`: gerenciador único (store) com um elemento de trilha e um de voz, crossfade de cerca de 1,2 s, "ducking" da trilha e da música do site enquanto uma voz toca. `SiteMusic` se inscreve no store para abaixar e voltar.
- `BlockPage`: os blocos de áudio continuam visíveis como tocador. Um IntersectionObserver na cena registra a trilha ativa, e no bloco de voz dispara o autoplay ao entrar na tela.
- Nova `SceneAudioBar` em `__root.tsx`, mostrada só quando há áudio de cena ativo; preferências (trilha/dublagem desligadas) no localStorage.
- Desbloqueio de áudio no primeiro gesto, compartilhado com SiteMusic.
- Testes vitest para as regras do gerenciador: qual trilha está ativa, volume abaixado durante a voz e preferências respeitadas.
- Conferência no navegador: enviar áudio como admin de teste, rolar pela cena e verificar a troca.
