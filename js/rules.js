// Regras do jogo: jogos, canastras, compra, descarte, morto, pontuação
//
// Convenções usadas em todo o código:
//   carta   = {id, s: naipe (0-3), r: valor (1=Ás ... 13=K; 2 é coringa)}
//   jogo    = {cards: [cartas], arr: [{c: carta, w: 1 se for coringa}]}  (arr está na ordem da sequência)
//   G       = estado da partida (mãos, times, monte, lixo, mortos, vez, fase...)
//   times   = G.teams[0] (jogadores 0 e 2) e G.teams[1] (jogadores 1 e 3)

// Valor de uma carta em pontos
const val = c => c.r == 2 ? 10 : c.r == 1 ? 15 : c.r > 7 ? 10 : 5;

// Um jogo é "sujo" se usa coringa; "limpo" com 7+ cartas é uma canastra limpa
const dirty = m => m.arr.some(x => x.w);
const isClean = m => m.cards.length >= 7 && !dirty(m);

// Bônus de canastra: suja 100, limpa 200, 13 cartas 500, 14 cartas (Ás a Ás) 1000
const canVal = m => {
  const n = m.cards.length;
  if (n < 7) return 0;
  if (dirty(m)) return 100;
  return n == 14 ? 1000 : n == 13 ? 500 : 200;
};

// Ordena a mão por naipe (♠ ♥ ♣ ♦) e valor
const SUIT_ORDER = [0, 1, 3, 2];
const sortH = h => h.sort((a, b) => SUIT_ORDER[a.s] - SUIT_ORDER[b.s] || a.r - b.r);

// Mensagem de status do jogo (e = true para erro)
const say = (m, e) => { G.msg = m; G.e = !!e; G.n = (G.n || 0) + 1; };

// Distância entre dois valores na sequência (o Ás conta como 1 ou 14)
const dist = (a, b) => {
  const x = Math.abs(a.r - b.r);
  if (a.r != 1 && b.r != 1) return x;
  return Math.min(x, Math.abs((a.r == 1 ? 14 : a.r) - (b.r == 1 ? 14 : b.r)));
};

// Tenta formar um jogo (sequência do mesmo naipe, no máximo 1 coringa) com as cartas.
// Retorna a lista ordenada [{c, w}] ou null se for inválido.
function tryMeld(cs) {
  const n = cs.length;
  if (n < 3 || n > 14) return null;

  const naturals = cs.filter(c => c.r != 2), twos = cs.filter(c => c.r == 2);
  if (!naturals.length) return null;

  const suit = naturals[0].s;
  if (naturals.some(c => c.s != suit)) return null;

  const aces = naturals.filter(c => c.r == 1);
  if (aces.length > 2) return null;

  // O 2 do mesmo naipe pode ocupar a posição 2 da sequência como carta natural
  const ownTwo = twos.find(c => c.s == suit);

  // Cada Ás pode valer 1 (início) ou 14 (fim): testa todas as combinações
  for (let mask = 0; mask < 1 << aces.length; mask++) {
    const pos = new Map();
    let clash = false;
    for (const c of naturals) {
      const p = c.r == 1 ? ((mask >> aces.indexOf(c)) & 1 ? 14 : 1) : c.r;
      if (pos.has(p)) clash = true;
      pos.set(p, c);
    }
    if (clash) continue;

    const ps = [...pos.keys()], lo = Math.min(...ps), hi = Math.max(...ps);
    // Posição inicial possível da sequência de n cartas
    for (let start = Math.max(1, hi - n + 1); start <= Math.min(lo, 15 - n); start++) {
      const gaps = [];
      for (let p = start; p < start + n; p++) if (!pos.has(p)) gaps.push(p);

      const ownFills2 = ownTwo && gaps.includes(2);
      const wilds = twos.filter(c => !(ownFills2 && c == ownTwo));
      if (wilds.length > 1) continue;

      const arr = [];
      let wi = 0;
      for (let p = start; p < start + n; p++) {
        if (pos.has(p)) arr.push({ c: pos.get(p), w: 0 });
        else if (ownFills2 && p == 2) arr.push({ c: ownTwo, w: 0 });
        else arr.push({ c: wilds[wi++], w: 1 });
      }
      return arr;
    }
  }
  return null;
}

// Acha sequências de 3+ cartas naturais seguidas na mão (sem coringas). Usado pelos bots.
function findRuns(h) {
  const out = [], used = new Set();
  for (let s = 0; s < 4; s++) {
    const bySuitRank = {};
    h.filter(c => c.s == s).forEach(c => (bySuitRank[c.r] = bySuitRank[c.r] || []).push(c));

    // pr[p] = carta na posição p (o Ás aparece em 1 e em 14)
    const pr = [];
    for (let p = 1; p <= 14; p++) {
      const cards = bySuitRank[p == 14 ? 1 : p] || [];
      pr[p] = p == 14 ? (cards[1] || cards[0]) : cards[0];
    }

    let run = [];
    for (let p = 1; p <= 15; p++) {
      if (p <= 14 && pr[p]) run.push(pr[p]);
      else {
        if (run.length >= 3 && !run.some(c => used.has(c.id))) {
          run.forEach(c => used.add(c.id));
          out.push(run);
        }
        run = [];
      }
    }
  }
  return out;
}

// Pega o morto (11 cartas). d = true quando a batida foi direta (as cartas já valem para jogar agora)
function takeMorto(p, d) {
  const t = G.teams[p % 2];
  (G.mortos.shift() || []).forEach(c => { if (!d) c.m = 1; G.hands[p].push(c); });
  t.taken = true;
  sortH(G.hands[p]);
}

function drawStock(p) {
  G.hands[p].push(G.stock.pop());
  sortH(G.hands[p]);
  G.phase = 'play';
  G.ev = { t: 'd', p };
  say(N[p] + ' comprou do monte.');
}

function takePile(p) {
  G.hands[p].push(...G.pile);
  G.pile = [];
  sortH(G.hands[p]);
  G.phase = 'play';
  G.ev = { t: 't', p };
  say(N[p] + ' pegou o lixo.');
}

// Baixa cartas na mesa: forma um jogo novo (mi = -1) ou acrescenta a um jogo existente (mi = índice).
// Retorna null se deu certo, ou o texto do erro.
function play(p, cs, mi) {
  const t = G.teams[p % 2];
  const base = mi >= 0 ? t.melds[mi].cards : [];
  const all = base.concat(cs), arr = tryMeld(all);
  if (!arr) return 'Jogo inválido.';

  const ms = t.melds.slice(), nm = { cards: all, arr };
  if (mi >= 0) ms[mi] = nm; else ms.push(nm);

  // Para ficar com menos de 2 cartas (bater) sem morto à espera, precisa de canastra limpa
  const left = G.hands[p].length - cs.length;
  if (left < 2 && (t.taken || !G.mortos.length) && !ms.some(isClean)) return 'Para bater é preciso uma canastra limpa.';

  G.hands[p] = G.hands[p].filter(c => !cs.includes(c));
  t.melds = ms;
  say(`${N[p]} baixou ${cs.length} carta${cs.length > 1 ? 's' : ''}.`);
  G.ev = { t: 'm', p, cs };

  if (!left) {
    if (t.taken || !G.mortos.length) end(p);
    else { takeMorto(p, 1); say(N[p] + ' bateu direto e pegou o morto!'); }
  }
  return null;
}

// Descarta uma carta no lixo e passa a vez
function discard(p, c) {
  const h = G.hands[p], t = G.teams[p % 2];
  h.splice(h.indexOf(c), 1);
  G.pile.push(c);
  G.ev = { t: 'x', p, c };
  say(`${N[p]} descartou ${R[c.r]}${S[c.s]}.`);

  if (!h.length) {
    if (t.taken || !G.mortos.length) { end(p); return; }
    takeMorto(p, 0);
    G.msg += ' Bateu e pegou o morto.';
  }

  if (!G.stock.length) {
    if (G.mortos.length) {
      G.stock = G.mortos.shift();
      G.ev.mr = 1;
      G.mc = (G.mc || 0) + 1;
      G.msg += ' O morto virou o monte de compras.';
    } else G.msg += ' O monte acabou: só dá para pegar o lixo ou encerrar.';
  }

  G.nt++;
  G.turn = (p + 1) % 4;
  G.phase = 'draw';
  G.hands[G.turn].forEach(x => delete x.m);
}

// Pontuação de um time (i = 0 ou 1; b = quem bateu, -1 se ninguém)
function score(i, b) {
  const t = G.teams[i];
  let mesa = 0, can = 0, hand = 0;
  t.melds.forEach(m => { mesa += m.cards.reduce((a, c) => a + val(c), 0); can += canVal(m); });
  [i, i + 2].forEach(q => G.hands[q].forEach(c => { hand += val(c); }));
  const bat = b >= 0 && b % 2 == i ? 100 : 0;
  const pen = !t.taken ? -100 : 0;
  return { mesa, can, bat, hand: -hand, pen, tot: mesa + can + bat - hand + pen };
}

function end(p) {
  G.over = true;
  G.endBy = p;
  G.sc = [0, 1].map(i => score(i, p));
  if (!SIM) {
    SER.tot[0] += G.sc[0].tot;
    SER.tot[1] += G.sc[1].tot;
    hist();
    earn();
  }
}

// Descarte do jogador humano (bloqueia a batida sem canastra limpa)
function tryDisc(c) {
  const t = G.teams[0];
  if (G.hands[0].length == 1 && (t.taken || !G.mortos.length) && !t.melds.some(isClean)) return 'Para bater é preciso uma canastra limpa.';
  discard(0, c);
  return null;
}

// Começa uma partida: 2 baralhos (104 cartas), 4 mãos de 11, 2 mortos de 11, o resto é o monte
function init() {
  const d = [];
  let id = 0;
  for (let k = 0; k < 2; k++) for (let s = 0; s < 4; s++) for (let r = 1; r < 14; r++) d.push({ id: id++, s, r });
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.random() * (i + 1) | 0;
    [d[i], d[j]] = [d[j], d[i]];
  }
  G = {
    t0: Date.now(), nt: 0, id: Math.random(),
    hands: [0, 1, 2, 3].map(() => d.splice(0, 11)),
    teams: [0, 1].map(() => ({ melds: [], taken: false })),
    mortos: [d.splice(0, 11), d.splice(0, 11)],
    stock: d, pile: [], turn: 0, phase: 'draw', over: false, sel: new Set(),
    msg: 'Sua vez: compre do monte ou pegue o lixo.', e: 0,
  };
  busy = 0;
  G.hands.forEach(sortH);
  render();
  if (DBG.auto && !SIM) loop();
}
