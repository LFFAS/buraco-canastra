'use strict';
// Servidor do Buraco Canastra: serve o jogo (arquivos estáticos) e as salas online (WebSocket).
// As regras e os bots são os mesmos de js/rules.js e js/ai.js, rodando aqui dentro de um sandbox por sala.
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const { WebSocketServer } = require('ws');

const ROOT = path.join(__dirname, '..');
const PORT = +process.env.PORT || 3000;
const SPEED = process.env.BK_FAST ? 50 : 1; // só para testes automáticos
const SRC = ['rules.js', 'ai.js'].map(f => fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')).join('\n');
const PRE = `var SIM=1,busy=0,DBG={},SER={tot:[0,0]},__lvl='cas';let G;const N=['','','',''],S='♠♥♦♣',R=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms/__speed));const $=()=>({value:__lvl});var render=()=>{};`;
const EXPOSE = '({G:()=>G,init,tryMeld,play,discard,drawStock,takePile,end,isClean,bot,say,N,lvl:v=>{__lvl=v}})';

const LEVELS = ['ini', 'cas', 'pro'], TARGETS = [0, 1000, 2000], ORDER = [0, 2, 1, 3];
const MAX_ROOMS = 200, RATE = SPEED > 1 ? 1e9 : 40; // mensagens por janela de 10 s
const rooms = new Map();

const clean = s => String(s || '').replace(/[\u0000-\u001f<>&"'`\\]/g, '').trim().slice(0, 14);
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const humans = r => r.seats.filter(Boolean);
const online = r => humans(r).filter(p => p.connected);
const gameOn = r => r.api && r.state === 'play';

function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (;;) {
    let c = ''; for (let i = 0; i < 4; i++) c += A[Math.random() * A.length | 0];
    if (!rooms.has(c)) return c;
  }
}

function makeRoom() {
  const r = { code: newCode(), seats: [null, null, null, null], hostTok: null, state: 'lobby', target: 0, level: 'cas',
    tot: [0, 0], round: 1, hid: 0, api: null, driving: false, botSeat: -1, ready: new Set(), last: Date.now() };
  rooms.set(r.code, r);
  return r;
}

function engine(r) {
  if (r.api) return;
  const ctx = vm.createContext({ setTimeout, __speed: SPEED });
  vm.runInContext(PRE, ctx);
  vm.runInContext(SRC, ctx);
  r.api = vm.runInContext(EXPOSE, ctx);
  ctx.render = () => broadcast(r);
}

function setNames(r) {
  if (!r.api) return;
  for (let i = 0; i < 4; i++) r.api.N[i] = r.seats[i] ? r.seats[i].name : 'Bot ' + 'ABCD'[i];
}

// ---------- mensagens ----------
function roomInfo(r, me) {
  return { t: 'room', code: r.code, you: me, state: r.state, target: r.target, level: r.level, round: r.round,
    host: r.seats.findIndex(p => p && p.tok === r.hostTok),
    seats: r.seats.map(p => p ? { name: p.name, on: p.connected } : null), ready: [...r.ready] };
}
function sendRoom(r) { humans(r).forEach(p => send(p.ws, roomInfo(r, p.seat))); }

function view(r, me) {
  const G = r.api.G(), T = s => (s - me + 4) % 4, my = me % 2, vt = [my, 1 - my], N = r.api.N, over = G.over;
  const top = G.stock[G.stock.length - 1];
  return { t: 'state', hid: r.hid, names: [0, 1, 2, 3].map(v => N[(me + v) % 4]),
    hands: [0, 1, 2, 3].map(v => { const h = G.hands[(me + v) % 4]; return v === 0 || over ? h : h.length }),
    teams: vt.map(t => G.teams[t]), mortos: G.mortos.length, stock: G.stock.length, stockRed: !!(top && top.id >= 52),
    pile: G.pile, turn: T(G.turn), phase: G.phase, msg: G.msg, e: G.e, n: G.n, nt: G.nt, mc: G.mc || 0, t0: G.t0,
    ev: G.ev ? Object.assign({}, G.ev, { p: T(G.ev.p) }) : 0, over,
    endBy: over && G.endBy >= 0 ? T(G.endBy) : -1, sc: over ? vt.map(t => G.sc[t]) : null,
    ser: { target: r.target, round: r.round, tot: vt.map(t => r.tot[t]) } };
}

function settle(r) { // fim de queda: soma a série e avisa a sala (uma única vez)
  const G = r.api.G();
  if (r.state !== 'play' || !G.over) return;
  r.state = 'over';
  r.tot[0] += G.sc[0].tot; r.tot[1] += G.sc[1].tot;
  sendRoom(r);
}

function broadcast(r) {
  if (r.mute || !r.api || !r.api.G()) return;
  settle(r);
  humans(r).forEach(p => send(p.ws, view(r, p.seat)));
  r.api.G().ev = 0;
}

// ---------- fluxo da partida ----------
function startHand(r) {
  engine(r);
  setNames(r);
  r.api.lvl(r.level);
  r.mute = true; r.api.init(); r.mute = false; // init() chama render(); só avisamos os jogadores quando a mão estiver pronta
  const G = r.api.G(), s = r.hid % 4;
  r.hid++; r.state = 'play'; r.ready.clear(); r.driving = false;
  G.turn = s; G.msg = r.api.N[s] + ' começa: compra do monte ou pega o lixo.'; G.n = (G.n || 0) + 1; G.ev = 0;
  sendRoom(r); broadcast(r); drive(r);
}

async function drive(r) {
  if (r.driving || !gameOn(r)) return;
  r.driving = true;
  const hid = r.hid;
  try {
    while (gameOn(r) && r.hid === hid && !r.api.G().over) {
      const p = r.api.G().turn, pl = r.seats[p];
      if (pl && pl.connected) break;
      if (!online(r).length) break;
      if (pl) { await new Promise(x => setTimeout(x, 4000 / SPEED)); if (pl.connected || r.seats[p] !== pl) continue }
      r.botSeat = p;
      await r.api.bot(p);
      r.botSeat = -1;
      if (r.hid === hid) broadcast(r);
    }
  } catch (e) { console.error('erro no bot:', e) }
  r.driving = false; r.botSeat = -1;
}

function act(r, pl, m) {
  const G = r.api.G(), me = pl.seat, A = r.api, N = A.N;
  const bad = msg => send(pl.ws, { t: 'err', msg });
  if (!gameOn(r) || G.over) return bad('A partida não está em andamento.');
  if (G.turn !== me) return bad('Não é a sua vez.');
  if (r.botSeat === me) return bad('Aguarde: o bot está terminando a jogada.');
  const ids = Array.isArray(m.ids) ? m.ids.slice(0, 14).map(Number) : [];
  const sel = G.hands[me].filter(c => ids.includes(c.id));
  let e = null;
  if (m.k === 'take') {
    if (G.phase !== 'draw') e = 'Você já comprou. Baixe jogos ou descarte.';
    else if (!G.pile.length) e = 'O lixo está vazio.';
    else A.takePile(me);
  } else if (m.k === 'stk') {
    if (G.phase !== 'draw') e = 'Você já comprou. Baixe jogos ou descarte.';
    else if (G.stock.length) A.drawStock(me);
    else { A.say(N[me] + ' não pegou o lixo: a partida terminou.'); A.end(-1) }
  } else if (G.phase !== 'play') e = 'Compre uma carta primeiro.';
  else if (m.k === 'bm') {
    if (!sel.length) e = 'Selecione as cartas que quer baixar.';
    else if (sel.length >= 3 && A.tryMeld(sel)) e = A.play(me, sel, -1);
    else {
      const i = G.teams[me % 2].melds.findIndex(mm => A.tryMeld(mm.cards.concat(sel)));
      e = i < 0 ? 'Essas cartas não formam um jogo. Selecione 3 ou mais.' : A.play(me, sel, i);
    }
  } else if (m.k === 'meld') {
    const i = +m.i;
    if (!sel.length) e = 'Selecione as cartas a adicionar.';
    else if (!Number.isInteger(i) || !G.teams[me % 2].melds[i]) e = 'Jogo inválido.';
    else e = A.play(me, sel, i);
  } else if (m.k === 'disc') {
    if (sel.length !== 1) e = 'Selecione 1 carta para descartar.';
    else {
      const t = G.teams[me % 2];
      if (G.hands[me].length === 1 && (t.taken || !G.mortos.length) && !t.melds.some(A.isClean)) e = 'Para bater é preciso uma canastra limpa.';
      else A.discard(me, sel[0]);
    }
  } else e = 'Ação desconhecida.';
  if (e) return bad(e);
  broadcast(r);
  if (!G.over) drive(r);
}

// ---------- salas e jogadores ----------
function seatPlayer(r, pl) {
  const s = ORDER.find(i => !r.seats[i]);
  if (s == null) return false;
  r.seats[s] = pl; pl.seat = s;
  return true;
}

function dropPlayer(r, pl) {
  clearTimeout(pl.timer);
  const seat = pl.seat;
  if (r.seats[seat] === pl) r.seats[seat] = null;
  pl.seat = -1;
  if (!humans(r).length) { rooms.delete(r.code); return }
  if (r.hostTok === pl.tok) r.hostTok = humans(r)[0].tok;
  setNames(r);
  r.ready.delete(seat);
  sendRoom(r);
  if (r.api && r.api.G()) { broadcast(r); drive(r) }
}

function join(ws, m, create) {
  const tok = String(m.tok || '').slice(0, 40) || Math.random().toString(36).slice(2);
  let r = create ? null : rooms.get(String(m.code || '').toUpperCase().slice(0, 4));
  if (create) { if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'err', msg: 'Servidor cheio. Tente de novo mais tarde.' }); r = makeRoom() }
  if (!r) return send(ws, { t: 'err', msg: 'Sala não encontrada.', fatal: 1 });
  let pl = r.seats.find(p => p && p.tok === tok);
  if (pl) { // reconexão
    if (pl.ws && pl.ws !== ws) { pl.ws.removeAllListeners('close'); pl.ws.close() }
    clearTimeout(pl.timer);
  } else {
    pl = { tok, name: clean(m.name) || 'Jogador', ws: null, connected: false, seat: -1, timer: null };
    if (!seatPlayer(r, pl)) return send(ws, { t: 'err', msg: 'Sala cheia.', fatal: 1 });
    if (!r.hostTok || !humans(r).some(p => p.tok === r.hostTok)) r.hostTok = tok;
  }
  pl.ws = ws; pl.connected = true; ws.pl = pl; ws.room = r; r.last = Date.now();
  setNames(r);
  sendRoom(r);
  if (r.api && r.api.G() && r.state !== 'lobby') broadcast(r);
}

function onClose(ws) {
  const pl = ws.pl, r = ws.room;
  if (!pl || !r || pl.ws !== ws) return;
  pl.connected = false; pl.ws = null; r.last = Date.now();
  sendRoom(r);
  if (r.state === 'lobby') pl.timer = setTimeout(() => { if (!pl.connected) dropPlayer(r, pl) }, 30000);
  else drive(r);
}

function handle(ws, m) {
  if (!m || typeof m.t !== 'string') return;
  if (m.t === 'create') return join(ws, m, true);
  if (m.t === 'join') return join(ws, m, false);
  const pl = ws.pl, r = ws.room;
  if (!pl || !r || !rooms.has(r.code) || pl.ws !== ws) return;
  const host = r.hostTok === pl.tok;
  switch (m.t) {
    case 'seat': { // trocar de lugar (só em lobby, para vaga livre)
      const s = +m.seat;
      if (r.state !== 'lobby' || !Number.isInteger(s) || s < 0 || s > 3 || r.seats[s]) return;
      r.seats[pl.seat] = null; r.seats[s] = pl; pl.seat = s; setNames(r); sendRoom(r); break;
    }
    case 'cfg':
      if (!host || r.state !== 'lobby') return;
      if (TARGETS.includes(+m.target)) r.target = +m.target;
      if (LEVELS.includes(m.level)) r.level = m.level;
      sendRoom(r); break;
    case 'start': if (host && r.state === 'lobby') { r.tot = [0, 0]; r.round = 1; startHand(r) } break;
    case 'act': act(r, pl, m); break;
    case 'next':
      if (r.state !== 'over') return;
      if (r.target && Math.max(r.tot[0], r.tot[1]) >= r.target) return;
      r.ready.add(pl.seat);
      if (online(r).every(p => r.ready.has(p.seat))) { if (r.target) r.round++; startHand(r) } else sendRoom(r);
      break;
    case 'rematch':
      if (r.state !== 'over') return;
      r.state = 'lobby'; r.tot = [0, 0]; r.round = 1; r.ready.clear(); sendRoom(r); break;
    case 'leave': ws.pl = null; ws.room = null; dropPlayer(r, pl); break;
  }
}

// ---------- HTTP (arquivos do jogo) + WebSocket ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json', '.md': 'text/plain; charset=utf-8' };

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname) } catch (e) { res.writeHead(400); return res.end() }
  if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(ROOT, p));
  const rel = path.relative(ROOT, f);
  if (rel.startsWith('..') || /^(server|node_modules)([\\/]|$)|(^|[\\/])\./.test(rel)) { res.writeHead(404); return res.end('Não encontrado') }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Não encontrado') }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });
wss.on('connection', ws => {
  ws.alive = true; ws.bucket = RATE; ws.on('pong', () => ws.alive = true);
  ws.on('message', d => {
    if (--ws.bucket < 0) return;
    let m; try { m = JSON.parse(d) } catch (e) { return }
    try { handle(ws, m) } catch (e) { console.error('erro:', e) }
  });
  ws.on('close', () => onClose(ws));
  ws.on('error', () => {});
});

setInterval(() => wss.clients.forEach(ws => { ws.bucket = RATE }), 10000);
setInterval(() => { wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping() }) }, 15000);
setInterval(() => { for (const r of rooms.values()) if (!online(r).length && Date.now() - r.last > 10 * 60000) rooms.delete(r.code) }, 60000);

server.listen(PORT, () => console.log('Buraco Canastra: http://localhost:' + PORT));
module.exports = { server, rooms };
