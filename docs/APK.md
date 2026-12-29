# Como gerar o APK

> **Isto ainda não foi feito.** Não existe projeto Android no repositório, e os passos abaixo não foram testados com este jogo. Use como roteiro e corrija o que for diferente na prática.

A ideia é usar o [Capacitor](https://capacitorjs.com/docs), que coloca o HTML do jogo dentro de um aplicativo Android.

## Antes de começar

- Instale o Node, o Android Studio e o Android SDK. As versões exigidas mudam conforme a versão do Capacitor: confira na [documentação](https://capacitorjs.com/docs/getting-started/environment-setup).
- Confira em `public/night-zero-online.html` se `SERVIDOR_PADRAO` aponta para o servidor publicado. Dentro do APK, o jogo não é aberto pelo link `/jogo`, então ele usa esse endereço.
- O servidor precisa estar no ar com `https`. A campanha solo funciona sem ele.

## Passos

Faça em uma pasta separada, fora do repositório, para não misturar as dependências do aplicativo com as do servidor.

1. Crie o projeto:
   ```bash
   mkdir night-zero-apk
   cd night-zero-apk
   npm init -y
   npm install @capacitor/core @capacitor/android
   npm install -D @capacitor/cli
   ```
2. Copie o jogo para `www/index.html`:
   ```bash
   mkdir www
   cp ../night-zero-space-3d/public/night-zero-online.html www/index.html
   ```
3. Configure o Capacitor. Troque `com.exemplo.nightzero` por um identificador seu, que não poderá mudar depois de publicar na loja:
   ```bash
   npx cap init "Night Zero Space 3D" com.exemplo.nightzero --web-dir www
   npx cap add android
   ```
4. Em `android/app/src/main/AndroidManifest.xml`, confira:
   - a permissão `<uses-permission android:name="android.permission.INTERNET"/>`;
   - `android:screenOrientation="sensorLandscape"` na `<activity>` principal, para o jogo ficar deitado dos dois lados.
5. Sincronize e abra no Android Studio:
   ```bash
   npx cap sync
   npx cap open android
   ```
6. No Android Studio, use a opção de gerar APK do menu Build.

Sempre que o HTML mudar, copie de novo para `www/index.html` e rode `npx cap sync`.

## Colyseus dentro do APK (opcional)

O jogo baixa o SDK do Colyseus da internet. Para levar junto no aplicativo:

1. Baixe https://unpkg.com/colyseus.js@0.16.22/dist/colyseus.js para `www/colyseus.js`.
2. Em `www/index.html`, troque o `src` do script do Colyseus por `colyseus.js`.

O multiplayer continua precisando de internet para falar com o servidor.

## O que verificar no aparelho

- O jogo abre deitado e acompanha os dois lados do celular.
- O som começa depois do primeiro toque e para em segundo plano.
- O progresso continua salvo depois de fechar o aplicativo.
- Duas pessoas entram na mesma sala, em Wi-Fi e em 4G.
- O botão voltar do Android não fecha a partida sem querer.

## Para depois

Gerar o APK pelo GitHub Actions evitaria instalar o Android Studio. Também não há nada pronto para isso.
