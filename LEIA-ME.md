# Night Zero online

## O que tem aqui
- `night-zero-online.html`: o jogo inteiro (raycaster em canvas, primeira pessoa).
- `index.js`: o servidor do multiplayer (Colyseus). Ele também entrega o jogo por link, na rota `/jogo`.
- `package.json` e `package-lock.json`: versões exatas das bibliotecas, as mesmas usadas nos testes.
- `render.yaml`: configuração do Render. Tudo fica na raiz do repositório (não existe pasta `server`).

## 1. Testar no computador (Node 22)
    npm ci
    npm start
- http://localhost:2567/health deve mostrar `"ok":true`.
- http://localhost:2567/jogo abre o jogo já ligado nesse servidor. Abra em duas janelas para testar o multiplayer.
- Se você já digitou outro endereço no campo do servidor dentro do jogo, ele tem prioridade: apague o campo.

## 2. Publicar no Render e jogar por link
1. Entre em render.com com o GitHub.
2. New > Blueprint > escolha o repositório: ele lê o `render.yaml`.
   Ou, à mão: New > Web Service, Root Directory **vazio**, Build `npm ci`, Start `npm start`, plano Free.
   Se o serviço já existe com Root Directory `server`, apague esse campo em Settings.
3. Não crie a variável PORT: o Render define sozinho.
4. Abra `ENDEREÇO/health`: deve aparecer `"ok":true`.
5. O link para compartilhar é `ENDEREÇO/jogo`. Funciona no navegador do celular, sem instalar nada.

No plano Free o servidor dorme sem uso: a primeira abertura pode demorar cerca de 1 minuto.
Cada publicação reinicia o servidor e derruba as partidas em andamento.

## 3. APK
1. Em `night-zero-online.html`, confira o endereço do servidor em `SERVIDOR_PADRAO` (o que termina em `.onrender.com`).
   `https://` vira `wss://` automaticamente.
2. Use esse HTML como página principal do APK (no Capacitor: `www/index.html`, depois `npx cap sync` e gere o APK).
3. No `AndroidManifest.xml`:
   - `<uses-permission android:name="android.permission.INTERNET"/>`
   - na `<activity>` principal, `android:screenOrientation="sensorLandscape"`: o jogo fica deitado e
     acompanha os dois lados do celular.
4. O SDK do Colyseus (`colyseus.js` 0.16.22) é carregado de unpkg.com. Para embutir no APK, baixe o arquivo
   desse link, coloque ao lado do HTML e troque o `src` do script. A campanha solo funciona sem ele.

## Como jogar
Multiplayer > Campanha, PvP x1 ou Sala personalizada > mesmo código de 4 números (até 4 jogadores).
Código 0000 = sala pública. Na campanha, todos escolhem o mesmo capítulo.

## Quem controla o quê
- Servidor: salas, códigos, reconexão (30 s), vida, dano e placar do PvP (valida ângulo, parede e cadência).
- Host (primeiro da sala): inteligência e vida dos inimigos da campanha; o servidor repassa.
- Se o host pausar, morrer ou estiver em outra área, cada aparelho cuida dos próprios inimigos até ele voltar,
  e as mortes feitas nesse tempo são passadas para ele.
- Cada aparelho: o próprio movimento e, na campanha, a própria vida.

O servidor limita e filtra o que recebe, mas não há proteção completa contra trapaça: a posição é informada por cada aparelho.

## O que já foi testado
Servidor local com clientes `colyseus.js` e com dois navegadores: entrar, mover, acertar, morrer, placar,
host saindo, queda e reconexão, nos modos campanha e PvP.

## Falta testar ou fazer
- Testar com 2 a 4 celulares de verdade, em 4G/Wi-Fi, e no Render.
- O modo terror continua individual.
- Itens, loja e fatory não são compartilhados.
