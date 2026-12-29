# Arquitetura

O projeto tem duas peças:

- **O jogo**, em `public/night-zero-online.html`: um único arquivo de cerca de 2 MB, com código, estilos, imagens e músicas embutidos em base64. Abre com dois cliques, sem instalação.
- **O servidor**, em `index.js`: Node com Express e Colyseus. Só é necessário para o multiplayer e para jogar por link.

## O jogo

### Como o arquivo está organizado

O HTML tem vários blocos `<script>` em sequência. A ordem importa: cada bloco usa e amplia o que os anteriores criaram. Os números de linha mudam a cada edição, então procure pelos nomes.

| Assunto | Onde procurar |
|---|---|
| Mapas dos capítulos | `fases` (letras: `#` parede, `P` jogador, `e` `b` `p` `s` tipos de inimigo) |
| Regras do combate | `carregar`, `atualizar`, `atacar`, `matar`, `morrer` |
| Ações do jogador | `recarregar`, `seringa`, `dashar`, `trocar` |
| Desenho do cenário em 3D | `desenhar`, `coluna`, `raio` |
| Resolução adaptativa | `ajustaRes`, `RES` |
| Arma em primeira pessoa | `armaVista`, `maoArma`, quadros `JW`, `JT` e `Q.ser` |
| Controles de toque e rotação | `orientar`, `mexer`, `olhar`, `aplicar` |
| Menu inicial | `telaMenu`, `mostrar`, `VOLTA` |
| Saves e opções | `ler`, `gravar` |
| Efeitos sonoros | `som` (gerados por código, sem arquivo) |
| Músicas | `FAIXAS`, `preparar`, `faixaDaTela`, `musicaMenu`, `filtroMusica` |
| Traduções | `DIC`, `tr` |
| Loja | `ARMAS`, `ESPADAS`, `abrirLoja`, `equipar` |
| Andamento do capítulo | `avancaArea`, `elevador`, `salaCompras`, `terceira`, `nota` |
| Modo terror | `terror` |
| PvP | `arena` |
| Conexão com o servidor | `SALA`, `salaTela`, `endereco`, `SERVIDOR_PADRAO` |

### O laço principal

`laco` roda a cada quadro: atualiza a simulação e depois desenha. Um quadro lento é dividido em vários passos de até 0,033 s, para o jogo não ficar em câmera lenta. A variável `estado` diz o que está acontecendo (`menu`, `carregando`, `jogo`, `pausa`, `loja`, `cena`, `morto` etc.), e a simulação só anda em `jogo`.

O cenário é desenhado por raycasting em um canvas. Se o aparelho não acompanha, `ajustaRes` reduz a resolução por degraus e volta a subir quando sobra folga.

### Funções em camadas

Várias funções são redefinidas ao longo do arquivo, e a versão nova chama a anterior:

```js
const carregarI=carregar;carregar=()=>{ /* algo novo */ carregarI()};
```

Isso acontece com `carregar`, `atualizar`, `matar`, `mostrar`, `equipar` e outras. Antes de mudar uma delas, procure todas as redefinições: a que vale é a última, e ela pode substituir a anterior por completo, como em `trocar`, `abrirLoja` e `avancaArea`.

### O que fica salvo no aparelho

Tudo vai para o `localStorage` do navegador:

| Chave | Conteúdo |
|---|---|
| `shm_1`, `shm_2`, `shm_3` | As três histórias da campanha |
| `shm_ultimo` | Última história jogada |
| `shm_lib` | Dificuldades liberadas |
| `shm_loja` | Dinheiro e itens |
| `shm_rank` | Classificação do modo infinito (8 melhores) |
| `shm_perfil` | Nick, personagem e amigos do multiplayer |
| `shm_sens`, `shm_lingua` | Sensibilidade e idioma |
| `noiteHud2` | Posição e tamanho dos botões |
| `noiteRec` | Recorde de pontos |
| `nzServidor` | Endereço do servidor digitado no jogo |

O volume não é salvo.

### O que vem da internet

- O SDK do Colyseus 0.16.22, do unpkg, com o jsDelivr como reserva. Sem ele, só o multiplayer deixa de funcionar.
- As fontes do Google Fonts. Sem elas, o navegador usa outra fonte.

## O servidor

### Rotas

| Rota | Resposta |
|---|---|
| `/` | Texto dizendo que o servidor está online |
| `/jogo` | O arquivo `public/night-zero-online.html` |
| `/health` | `{"ok":true,"uptime":...}`, usado pelo Render |

A porta vem da variável `PORT`; sem ela, é 2567.

### Como o jogo escolhe o servidor

1. O endereço digitado no campo do multiplayer, se houver.
2. Se o jogo foi aberto por um link terminado em `/jogo`, o próprio servidor desse link.
3. Nos outros casos, o endereço do Render escrito em `SERVIDOR_PADRAO`.

O `http` do endereço vira `ws`, e o `https` vira `wss`.

### Salas

Há um só tipo de sala, `nz`, com até 4 jogadores. Entram juntos os que usam o mesmo código de 4 números, o mesmo modo e o mesmo capítulo. O servidor envia o estado no máximo a cada 50 ms, e só quando algo muda; parado, manda um sinal por segundo.

| Mensagem | Direção | Para que serve |
|---|---|---|
| `estado` | jogador para servidor | Posição, ângulo, área, vida e animação |
| `tiro` | jogador para servidor | Tentativa de acerto no PvP |
| `inimigos` | host para servidor | Lista de inimigos da campanha |
| `acerto` | convidado para servidor, repassada ao host | Dano do convidado em um inimigo |
| `mundo` | servidor para todos | Jogadores, host e inimigos |

### Quem controla o quê

- **Servidor:** salas, códigos, reconexão (30 s) e, no PvP, vida, dano e placar. Ele confere ângulo, parede e cadência de cada tiro.
- **Host** (o primeiro da sala): comportamento e vida dos inimigos da campanha. Se ele sai, outro jogador assume.
- **Cada aparelho:** o próprio movimento e, na campanha, a própria vida.

Se o host pausa, morre ou está em outra área, a lista dele vence em 1,5 s. Cada aparelho passa a cuidar dos próprios inimigos até ele voltar, e as mortes desse período são repassadas.

O servidor limita o tamanho e o ritmo do que recebe, mas não há proteção completa contra trapaça, porque a posição é informada por cada aparelho.

## Cuidados ao editar

- **Não imprima linhas inteiras do HTML.** Algumas têm centenas de milhares de caracteres. Para ler sem as imagens e os sons, no Git Bash:
  ```bash
  perl -pe 's/[A-Za-z0-9+\/=]{200,}/<B64>/g' public/night-zero-online.html | cut -c1-2000
  ```
- **Mantenha o `requestAnimationFrame` no início** de `laco` e `animaTela`. Assim, um erro isolado não congela o jogo.
- **A arena do PvP existe em dois lugares:** `ARENA` no `index.js` e `M` na função `arena` do HTML. Mude os dois juntos, ou o servidor recusará tiros válidos.
- **A cadência do PvP também:** o jogo atira a cada 250 ms, e o servidor aceita a partir de `TIRO_MS`, com a folga de `FOLGA_MS`.
- **Não use `T` como nome de variável local** sem cuidado: `T` é o tamanho do bloco do mapa.
- **Não mova o HTML** sem ajustar a rota `/jogo` no `index.js`.
- Depois de mexer no PvP ou no desenho, rode o `tiro.js`: ele testa o tiro real entre dois navegadores.
