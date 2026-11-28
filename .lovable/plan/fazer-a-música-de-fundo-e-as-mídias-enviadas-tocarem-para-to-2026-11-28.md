# Fazer a música de fundo (e as mídias enviadas) tocarem para todos

O workspace não permite pastas de mídia públicas, então os arquivos enviados continuam privados e o site passa a entregá-los por conta própria.

## O que muda para você
- A música de fundo que você já escolheu volta a tocar, para você e para todos os leitores, a partir do primeiro clique na página.
- Imagens e vídeos enviados pelo site também passam a aparecer para os leitores.
- Nada precisa ser reenviado e nenhuma configuração do workspace muda.

## Passos
1. Criar um endereço do próprio site que busca o arquivo na pasta privada e o entrega ao navegador (aceita só arquivos dessa pasta, só leitura, com suporte a avançar no áudio/vídeo).
2. Converter os links já salvos (formato de pasta pública) para esse endereço na hora de mostrar, e salvar os novos envios já nesse formato.
3. Ajustar o player para carregar a música antes do primeiro clique, para começar sem atraso.
4. Testar como leitor sem conta: a música toca e uma imagem enviada aparece.

## Detalhes técnicos
- Rota `src/routes/api/public/media.$.ts` (GET): valida o caminho (sem `..`, só o bucket `media`), baixa com o cliente admin do servidor, repassa `Content-Type`, `Range`/`206` e cache longo.
- Helper `mediaUrl()` em `src/lib/` que reescreve `/storage/v1/object/public/media/<path>` para `/api/public/media/<path>`; usado em MediaPicker, SiteMusic, BlockPage e Editable. Teste unitário para o helper.
- `SiteMusic`: `preload="auto"`.
- Registrar a regra no AGENTS.md (mídias privadas servidas pela rota do site).
