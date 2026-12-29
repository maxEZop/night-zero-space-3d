# Pendências

Os itens com ⚠ são inconsistências conhecidas que dependem de uma decisão ou de uma ação do dono do projeto.

## Decidir ou corrigir

- ⚠ **Botão depois da vitória:** ele diz "Menu", mas abre o modo terror.
- ⚠ **Textos só em português:** a história, as falas e os textos de vitória não mudam com o idioma.
- ⚠ **Acesso de desenvolvedor:** a senha está visível no código do jogo e em um dos testes. Quem abrir o arquivo consegue lê-la.
- ⚠ **Root Directory no Render:** se o serviço ainda tiver `server` nesse campo, apague-o em Settings. Os arquivos ficam na raiz.
- ⚠ **Link do jogo:** em 29/12/2026, https://night-zero-space-3d.onrender.com/jogo respondia 404. O servidor estava no ar, mas com a versão do `main`, que não tem essa rota. O link deve funcionar depois que este branch for publicado.
- ⚠ **Vídeo do tiro:** o original tem 2 quadros em branco no meio. Foram tratados como falha de exportação, sem confirmação.

## Em andamento

### Desenhos originais da animação

Usar os vídeos originais no lugar dos quadros reduzidos que estão no jogo.

- Terminar o recorte do fundo branco, sem halo e sem apagar o branco da seringa e da luva.
- Embutir em WebP, com aumento total de até cerca de 400 KB, e apagar os quadros antigos sem uso.
- Ligar em `armaVista` e `maoArma`, sem mudar o tempo da cura, a cadência ou o dano.
- Conferir em tamanhos de celular e tablet e medir os quadros por segundo.
- Comparar o vídeo da arma andando e a moldura da vida com o que já existe: talvez não haja ganho em trocar.

### Som

Música calma no menu e, nas fases, músicas no estilo da atual, mas sem distorção.

- As músicas atuais já foram gravadas saturadas. Baixar o volume não resolve: é preciso compor de novo.
- Ligar efeitos novos: tiro, recarga, espada, dash, dano, morte de inimigo, seringa, compra, clique e elevador.
- Manter o volume único, o som só depois do primeiro toque e a pausa em segundo plano.
- Aumento de até cerca de 600 KB, em formato que toque também no iPhone.
- Ouvir e aprovar as amostras antes de juntar.

### Verificação final

Depois de juntar som e animação, uma verificação completa feita por quem não participou das mudanças.

## Nunca testado

- Celular e tablet de verdade; até agora, só simulação no navegador.
- iPhone e Safari.
- 3 ou 4 navegadores ao mesmo tempo na mesma partida.
- Esta versão do jogo no Render.
- 10 dos 15 capítulos do início ao fim. Os testes cobrem os capítulos 1, 5, 13, 14 e 15.

## Limites atuais

- O modo terror é individual.
- Itens, loja e dinheiro não são compartilhados no multiplayer.
- Na loja, as armas de fogo além da inicial mostram "em breve".
- Giro, onda e arremesso existem no código, mas estão desligados.

## Sugestões ainda não aprovadas

- Reviver um amigo caído.
- Mostrar sangue e tocar sons para o convidado.
- Suavizar o movimento online.
- PvP com limite de abates.
- Liberar as armas "em breve" da loja.

## Depois da verificação

1. Abrir o pull request para o `main`.
2. Publicar no Render.
3. Gerar o APK ([APK.md](APK.md)).
