# Night Zero online

## O que foi analisado
O jogo é um único HTML (raycaster em canvas, primeira pessoa). O multiplayer já usava uma interface
`join / presence / peers / leave`; a versão online troca só essa camada por Colyseus.
`night-zero-online.html` é uma **cópia**: o jogo original não foi alterado.

## 1. Testar no computador (Node 20+)
    cd server
    npm install
    npm start
Abra http://localhost:2567/health . No jogo, use o endereço `http://localhost:2567` em duas janelas.

## 2. GitHub
1. Crie uma conta em github.com e um repositório novo.
2. "Add file > Upload files": envie a pasta `server` e o `render.yaml` (sem `node_modules`).

## 3. Render
1. Entre em render.com com o GitHub.
2. New > Web Service > escolha o repositório.
3. Root Directory: `server` | Build: `npm install` | Start: `npm start` | plano Free.
4. Não crie a variável PORT: o Render define sozinho.
5. Copie o endereço que o Render mostrar e abra `ENDEREÇO/health`. Deve aparecer `"ok":true`.
No plano Free o servidor dorme sem uso: a primeira conexão pode demorar cerca de 1 minuto.

## 4. APK
1. Em `night-zero-online.html`, cole o endereço em `const SERVIDOR_PADRAO='';` (ou digite dentro do jogo).
   `https://` vira `wss://` automaticamente.
2. Use esse HTML como página principal do APK (no Capacitor: `www/index.html`, depois `npx cap sync` e gere o APK).
3. O APK precisa de `<uses-permission android:name="android.permission.INTERNET"/>`.
4. O SDK do Colyseus é carregado de unpkg.com. Para embutir no APK, baixe o arquivo
   `colyseus.js` desse link, coloque ao lado do HTML e troque o `src` do script.

## Como jogar
Multiplayer > Campanha, PvP x1 ou Sala personalizada > mesmo código de 4 números (até 4 jogadores).
Código 0000 = sala pública. Na campanha, todos escolhem o mesmo capítulo.

## Quem controla o quê
- Servidor: salas, códigos, reconexão (30 s), vida, dano e placar do PvP (valida distância angular, parede e cadência).
- Host (primeiro da sala): inteligência e vida dos inimigos da campanha; o servidor repassa.
- Cada aparelho: o próprio movimento e, na campanha, a própria vida.
Não há proteção completa contra trapaça.

## Falta testar ou fazer
- O servidor e o SDK **não foram executados** aqui (sem internet); só a sintaxe foi verificada.
  Se `npm install` ou a conexão der erro, envie a mensagem.
- Testar com 2 a 4 celulares, queda de internet e troca de host.
- Animações (andar/atirar) são enviadas, mas o boneco do amigo ainda aparece parado.
- Se o host estiver em outra sala/fase, os inimigos dos outros não são sincronizados.
- O modo terror continua individual.
- Itens, loja e fatory não são compartilhados.
