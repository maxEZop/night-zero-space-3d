const http = require('http');
const express = require('express');
const { Server, Room } = require('colyseus');
const { WebSocketTransport } = require('@colyseus/ws-transport');

const PORT = Number(process.env.PORT) || 2567;
// mesma arena do PvP que está no jogo (usada para validar tiros)
const ARENA = ['################','#......#.......#','#..##..#...##..#','#..............#','#......##......#','###..........###','#......##......#','#..............#','#..##...#..##..#','#.......#......#','################'];
const num = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));
const livre = (a, b) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  for (let t = 0; t < d; t += 0.1)
    if (ARENA[(a.y + (b.y - a.y) * t / d) | 0]?.[(a.x + (b.x - a.x) * t / d) | 0] !== '.') return false;
  return true;
};

const texto = (v, n) => (typeof v === 'string' ? v : '').slice(0, n);
const ids = v => Array.isArray(v) ? v.slice(0, 200).map(n => num(n, 0, 200) | 0) : [];
// inimigo na rede: [id, x, y, angulo, hp, vida do chefe, arma]; hp e vida podem vir vazios
const inimigo = e => [num(e[0], 0, 200) | 0, num(e[1], 0, 5000) | 0, num(e[2], 0, 5000) | 0, num(e[3], -1e6, 1e6),
  e[4] == null ? null : num(e[4], -1000, 10000), e[5] == null ? null : num(e[5], -1000, 10000), texto(e[6], 10)];
const TIRO_MS = 230, FOLGA_MS = 100;      // o jogo atira a cada 250 ms; a folga absorve o atraso da rede
const HOST_MUDO_MS = 1500;                // host pausado, morto ou em outra tela: libera os convidados
const MAX_MSG_S = 120, MAX_ABUSO_S = 1000; // acima do primeiro ignora; acima do segundo desconecta

class NightZero extends Room {
  onCreate(o) {
    if (!/^\d{4}$/.test(o?.codigo)) throw new Error('Código de 4 números');
    this.maxClients = 4;
    this.modo = o.modo === 'pvp' ? 'pvp' : 'camp';
    this.jogadores = {};
    this.inimigos = null;
    this.tInimigos = 0;    // quando o host mandou a ultima lista
    this.host = null;
    this.mudou = true;     // algo novo para enviar
    this.mudouIni = true;  // a lista de inimigos mudou
    this.tEnvio = 0;

    this.receber('estado', (c, m, j) => {
      const x = num(m.x, 0, 5000), y = num(m.y, 0, 5000);
      if (this.modo !== 'pvp' || ARENA[y | 0]?.[x | 0] === '.') { j.x = x; j.y = y; }
      j.a = num(m.a, -1e6, 1e6);
      j.f = num(m.f, 0, 20); j.ar = num(m.ar, 0, 5);
      j.anim = texto(m.anim, 10);
      if (this.modo === 'camp') { j.h = num(m.h, 0, 1000); j.d = ids(m.d); }
      this.mudou = true;
    });

    this.receber('tiro', (c, m, eu) => {
      const alvo = typeof m.alvo === 'string' && Object.hasOwn(this.jogadores, m.alvo) ? this.jogadores[m.alvo] : null;
      const agora = Date.now();
      if (this.modo !== 'pvp' || !alvo || alvo === eu || !alvo.on) return;
      if (agora < eu.proxTiro - FOLGA_MS || !livre(eu, alvo)) return;
      const dif = Math.atan2(alvo.y - eu.y, alvo.x - eu.x) - eu.a;
      if (Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))) > 0.7) return;
      eu.proxTiro = Math.max(agora, eu.proxTiro) + TIRO_MS;
      alvo.acertos[c.sessionId] = (alvo.acertos[c.sessionId] || 0) + 1;
      alvo.h -= 50;
      if (alvo.h <= 0) { alvo.h = 500; alvo.k++; }
      this.mudou = true;
    });

    // campanha: o host simula os inimigos, o servidor repassa
    this.receber('inimigos', (c, m) => {
      if (this.modo !== 'camp' || c.sessionId !== this.host || !Array.isArray(m.lista)) return;
      const novo = { f: num(m.f, 0, 20), ar: num(m.ar, 0, 5), total: num(m.total, 0, 200), lista: m.lista.slice(0, 200).filter(Array.isArray).map(inimigo) };
      this.tInimigos = Date.now();
      if (JSON.stringify(novo) !== JSON.stringify(this.inimigos)) this.trocarInimigos(novo);
    });
    this.receber('acerto', (c, m) => {
      const h = this.clients.find(x => x.sessionId === this.host);
      if (this.modo === 'camp' && h && h !== c) h.send('acerto', { id: num(m.id, 0, 200), d: num(m.d, 0, 300) });
    });

    this.setSimulationInterval(() => this.enviar(), 50);
  }

  // registra a mensagem com as checagens comuns: jogador existe, corpo e um objeto, ritmo aceitavel
  receber(tipo, fn) {
    this.onMessage(tipo, (c, m) => {
      const j = this.jogadores[c.sessionId], s = Date.now() / 1000 | 0;
      if (!j) return;
      if (j.seg !== s) { j.seg = s; j.msgs = 0; }
      if (++j.msgs > MAX_MSG_S) { if (j.msgs === MAX_ABUSO_S) c.leave(4008); return; }
      if (m && typeof m === 'object') fn(c, m, j);
    });
  }

  trocarInimigos(v) { this.inimigos = v; this.mudou = this.mudouIni = true; }

  enviar() {
    const agora = Date.now();
    if (this.inimigos && agora - this.tInimigos > HOST_MUDO_MS) this.trocarInimigos(null);
    if (!this.mudou && agora - this.tEnvio < 1000) return; // parado: so um sinal de vida por segundo
    const jogadores = {};
    for (const id in this.jogadores) {
      const { n, p, x, y, a, f, ar, anim, h, k, on, acertos, d } = this.jogadores[id];
      jogadores[id] = { n, p, x, y, a, f, ar, anim, h, k, on, acertos, d };
    }
    const base = { host: this.host, jogadores }, completo = { ...base, inimigos: this.inimigos };
    // cliente v2 guarda a lista; so vai de novo quando muda. Versoes antigas recebem sempre.
    for (const c of this.clients) {
      const u = c.userData;
      c.send('mundo', u?.v2 && u.recebeu && !this.mudouIni ? base : completo);
      if (u) u.recebeu = true;
    }
    this.mudou = this.mudouIni = false;
    this.tEnvio = agora;
  }

  onJoin(c, o) {
    c.userData = { v2: o?.v >= 2, recebeu: false };
    this.jogadores[c.sessionId] = {
      n: texto(o?.nick, 14) || 'Jogador', p: o?.p === 1 ? 1 : 0,
      x: 1.5, y: 1.5, a: 0, f: 0, ar: 0, anim: '', h: 500, k: 0, on: true, d: [], proxTiro: 0, acertos: {}
    };
    this.host ||= c.sessionId;
    this.mudou = true;
  }

  escolherHost() {
    this.host = Object.keys(this.jogadores).find(id => this.jogadores[id].on) || null;
    this.trocarInimigos(null); // a lista do host anterior nao vale mais
  }

  async onLeave(c, consented) {
    const j = this.jogadores[c.sessionId];
    if (!j) return;
    j.on = false;
    this.mudou = true;
    if (this.host === c.sessionId) this.escolherHost();
    try {
      if (consented) throw new Error('saiu');
      const v2 = c.userData?.v2, novo = await this.allowReconnection(c, 30);
      novo.userData = { v2, recebeu: false };
      j.on = true;
      this.host ||= c.sessionId;
    } catch {
      delete this.jogadores[c.sessionId];
    }
    this.mudou = true;
  }
}

const app = express();
app.get('/', (_, res) => res.send('Night Zero: servidor online'));
app.get('/jogo', (_, res) => res.sendFile(__dirname + '/public/night-zero-online.html'));
app.get('/health', (_, res) => res.json({ ok: true, uptime: process.uptime() }));

const jogo = new Server({ transport: new WebSocketTransport({ server: http.createServer(app) }) });
jogo.define('nz', NightZero).filterBy(['codigo', 'modo', 'cap']);
jogo.listen(PORT, '0.0.0.0').then(() => console.log('Ouvindo na porta ' + PORT));
