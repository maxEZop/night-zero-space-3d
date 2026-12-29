# Night Zero Space 3D

Jogo de tiro em primeira pessoa que roda no navegador, no computador e no celular. São 15 capítulos de campanha até o Scaroom, com modo infinito, modo terror e multiplayer.

O jogo inteiro é um único arquivo HTML. O servidor só é necessário para o multiplayer e para jogar por link.

![Capítulo 2 da campanha](docs/imagens/jogo.jpg)

## Como jogar

- **Pelo arquivo:** baixe [`public/night-zero-online.html`](public/night-zero-online.html) e abra com dois cliques.
- **Por link:** `ENDEREÇO-DO-SERVIDOR/jogo`. O endereço previsto é https://night-zero-space-3d.onrender.com/jogo, que só vai funcionar depois que esta versão for publicada.

### Celular

Jogue com o aparelho deitado.

| Ação | Controle |
|---|---|
| Andar | Analógico à esquerda |
| Olhar | Arrastar o dedo na tela |
| Lutar | Botões Atirar, Trocar, Recarga, Seringa e Dash |
| Mirar | Mira e Lock on, no alto da tela |

O tamanho e a posição dos botões mudam em Opções > Ajustar HUD.

### Computador

| Ação | Controle |
|---|---|
| Andar | W A S D |
| Olhar | Mouse ou setas para os lados |
| Atacar | Clique do mouse |
| Dash | Espaço |
| Trocar entre arma e espada | Q |
| Recarregar | X |
| Usar seringa (+100 de vida) | V |
| Mira | C |
| Travar no inimigo mais próximo | L |
| Pegar olho de um inimigo caído (dinheiro) | E |
| Comprar, perto da barraca | B |
| Recomeçar o capítulo | R |
| Pausar | Esc ou P |

Durante um golpe de espada, tiros que vêm de frente são rebatidos.

**No PvP:** W A S D anda, as setas giram e o espaço atira.
**No terror:** W A S D anda, as setas giram, Shift corre, C agacha e E interage.

## Modos

- **Campanha:** 15 capítulos, três histórias salvas e cinco dificuldades. Vencer uma dificuldade libera a seguinte.
- **Infinito:** rondas sem fim, com classificação no aparelho. É liberado ao vencer a campanha no Normal.
- **Terror:** ache a lanterna, pegue a C4 e fuja.
- **Multiplayer:** campanha online com até 4 jogadores ou PvP. Todos entram com o mesmo código de 4 números; na sala personalizada, também com o mesmo capítulo. O código 0000 é a sala pública.

O jogo tem menus em português, inglês e espanhol.

## Rodar no computador

Precisa do Node 22.

```bash
npm ci
npm start
```

- http://localhost:2567/jogo abre o jogo já ligado nesse servidor. Abra em duas janelas para testar o multiplayer.
- http://localhost:2567/health deve mostrar `"ok":true`.

Se você já digitou outro endereço de servidor dentro do jogo, ele tem prioridade: apague o campo.

## Rodar os testes

Os testes abrem o jogo em um navegador automático.

```bash
cd testes
npm install
npx playwright install chromium
```

Deixe o servidor rodando em outro terminal e, dentro de `testes`, use:

| Comando | O que testa |
|---|---|
| `node campanha.js ../public/night-zero-online.html` | Armas, loja, saves, infinito e 5 capítulos |
| `node terror.js ../public/night-zero-online.html` | Modo terror |
| `node menu.js ../public/night-zero-online.html 844 390 pt` | Menu (idiomas: `pt`, `en`, `es`) |
| `node telas.js ../public/night-zero-online.html menu land` | Sobreposição de botões (`port`, `land`, `small`, `ipad`, `mini`); o certo é `"o":[]` |
| `node tablet.js ../public/night-zero-online.html t 1280 800 normal` | Tablet lento (`normal`, `antigo`, `semjs`, `semstorage`) |
| `node net.js ../public/night-zero-online.html 2567 camp` | Dois jogadores (`camp` ou `pvp`) |
| `node tiro.js ../public/night-zero-online.html 2567` | Tiro real no PvP |
| `node rede.js 2567` | Regras e limites do servidor |
| `node queda.js ../public/night-zero-online.html 2570 ../index.js` | Quedas de conexão; inicia o próprio servidor |

O certo é terminar com `falhas 0`, sem linhas com `FALHA` ou `ERRO`. O `telas.js` e o `tablet.js` não têm placar: confira os valores e as imagens que eles geram.

## Publicar no Render

1. Entre em [render.com](https://render.com) com o GitHub.
2. Escolha New > Blueprint e selecione o repositório. O Render lê o `render.yaml`.
3. Abra `ENDEREÇO/health`: deve aparecer `"ok":true`.
4. Compartilhe `ENDEREÇO/jogo`.

Para configurar à mão, use New > Web Service, com Root Directory **vazio**, Build `npm ci` e Start `npm start`. Não crie a variável `PORT`: o Render define sozinho. Se o serviço já existe com Root Directory `server`, apague esse campo em Settings.

No plano gratuito, o servidor dorme sem uso, e a primeira abertura pode demorar cerca de 1 minuto. Cada publicação derruba as partidas em andamento.

## Pastas

```
index.js        servidor do multiplayer, que também entrega o jogo em /jogo
render.yaml     configuração do Render
public/         o jogo
docs/           documentação
testes/         testes automáticos
```

## Situação atual

- **Pronto e testado no navegador:** campanha, infinito, terror, loja, saves, menu e multiplayer com dois jogadores.
- **Em andamento:** músicas e efeitos novos, e animações com os desenhos originais.
- **Falta:** testar em celulares e iPhone de verdade, publicar esta versão e gerar o APK.

Mais detalhes:

- [Arquitetura](docs/ARQUITETURA.md): como o jogo e o servidor funcionam e os cuidados ao editar.
- [Pendências](docs/PENDENCIAS.md): o que falta e o que precisa de decisão.
- [APK](docs/APK.md): roteiro para transformar em aplicativo Android.
