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

class NightZero extends Room {
  onCreate(o) {
    this.maxClients = 4;
    this.modo = o.modo === 'pvp' ? 'pvp' : 'camp';
    this.jogadores = {};
    this.inimigos = null;
    this.host = null;

    this.onMessage('estado', (c, m) => {
      const j = this.jogadores[c.sessionId];
      if (!j || !m) return;
      for (const k of ['x', 'y']) j[k] = num(m[k], 0, 5000);
      j.a = num(m.a, -1e6, 1e6);
      j.f = num(m.f, 0, 20); j.ar = num(m.ar, 0, 5);
      j.anim = String(m.anim || '').slice(0, 10);
      if (this.modo === 'camp') j.h = num(m.h, 0, 1000);
    });

    this.onMessage('tiro', (c, m) => {
      const eu = this.jogadores[c.sessionId], alvo = this.jogadores[m?.alvo];
      const agora = Date.now();
      if (this.modo !== 'pvp' || !eu || !alvo || alvo === eu || !alvo.on) return;
      if (agora - eu.ultimoTiro < 200 || !livre(eu, alvo)) return;
      eu.ultimoTiro = agora;
      const dif = Math.atan2(alvo.y - eu.y, alvo.x - eu.x) - eu.a;
      if (Math.abs(Math.atan2(Math.sin(dif), Math.cos(dif))) > 0.7) return;
      alvo.acertos[c.sessionId] = (alvo.acertos[c.sessionId] || 0) + 1;
      alvo.h -= 50;
      if (alvo.h <= 0) { alvo.h = 500; alvo.k++; }
    });

    // campanha: o host simula os inimigos, o servidor repassa
    this.onMessage('inimigos', (c, m) => {
      if (c.sessionId !== this.host || !Array.isArray(m?.lista)) return;
      this.inimigos = { f: num(m.f, 0, 20), ar: num(m.ar, 0, 5), total: num(m.total, 0, 200), lista: m.lista.slice(0, 200) };
    });
    this.onMessage('acerto', (c, m) => {
      const h = this.clients.find(x => x.sessionId === this.host);
      if (h && h !== c) h.send('acerto', { id: num(m?.id, 0, 200) });
    });

    this.setSimulationInterval(() => this.broadcast('mundo', {
      host: this.host, jogadores: this.jogadores, inimigos: this.inimigos
    }), 50);
  }

  onJoin(c, o) {
    this.jogadores[c.sessionId] = {
      n: String(o.nick || 'Jogador').slice(0, 14), p: o.p === 1 ? 1 : 0,
      x: 1.5, y: 1.5, a: 0, f: 0, ar: 0, anim: '', h: 500, k: 0, on: true, ultimoTiro: 0, acertos: {}
    };
    this.host ||= c.sessionId;
  }

  escolherHost() {
    this.host = Object.keys(this.jogadores).find(id => this.jogadores[id].on) || null;
  }

  async onLeave(c, consented) {
    const j = this.jogadores[c.sessionId];
    if (!j) return;
    j.on = false;
    if (this.host === c.sessionId) this.escolherHost();
    try {
      if (consented) throw new Error('saiu');
      await this.allowReconnection(c, 30);
      j.on = true;
      this.host ||= c.sessionId;
    } catch {
      delete this.jogadores[c.sessionId];
    }
  }
}

const app = express();
app.get('/', (_, res) => res.send('Night Zero: servidor online'));
app.get('/jogo', (_, res) => res.sendFile(__dirname + '/night-zero-online.html'));
app.get('/health', (_, res) => res.json({ ok: true, uptime: process.uptime() }));

const jogo = new Server({ transport: new WebSocketTransport({ server: http.createServer(app) }) });
jogo.define('nz', NightZero).filterBy(['codigo', 'modo', 'cap']);
jogo.listen(PORT, '0.0.0.0').then(() => console.log('Ouvindo na porta ' + PORT));
