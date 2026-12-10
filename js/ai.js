// Inteligência dos bots (Iniciante 'ini', Casual 'cas', Profissional 'pro')
//
// A dificuldade é relativa ao jogador: no Iniciante, o parceiro (lugar 2) joga como Profissional
// e os adversários como Iniciante; em Casual e Profissional todos jogam no mesmo nível.
// As simulações e o servidor (SIM) usam o mesmo nível para todos os lugares.
function lvlOf(p) {
  const d = $('#lvl').value;
  return d == 'ini' && p == 2 && !SIM ? 'pro' : d;
}

// O bot consegue aproveitar a carta do topo do lixo (top)?
function usable(p, top, L) {
  if (top.r == 2) return L == 'pro' && G.pile.length >= 5;
  const t = G.teams[p % 2], h = G.hands[p];
  // Encaixa em um jogo que o time já tem na mesa (o Iniciante ignora essa opção)
  if (L != 'ini' && t.melds.some(m => tryMeld(m.cards.concat([top])))) return true;
  // Forma jogo novo com duas cartas da mão
  for (let i = 0; i < h.length; i++) {
    if (h[i].s != top.s || h[i].r == 2) continue;
    for (let j = i + 1; j < h.length; j++) {
      if (h[j].s == top.s && h[j].r != 2 && tryMeld([h[i], h[j], top])) return true;
    }
  }
  return false;
}

// Quantas cartas a mais ficariam "aproveitáveis" se o bot pegasse cs (o lixo) agora
function gain(p, cs) {
  const t = G.teams[p % 2];
  const usableCount = h => {
    let n = 0;
    findRuns(h).forEach(r => n += r.length);
    h.forEach(c => { if (c.r != 2 && t.melds.some(m => tryMeld(m.cards.concat([c])))) n++; });
    return n;
  };
  return usableCount(G.hands[p].concat(cs)) - usableCount(G.hands[p]);
}

// Sequências que o bot baixa da mão, incluindo (nos níveis acima do Iniciante) uma com coringa
function runsW(h, L) {
  const out = findRuns(h);
  const inRun = new Set(out.flat().map(c => c.id));
  const rest = h.filter(c => !inRun.has(c.id));
  const twos = rest.filter(c => c.r == 2), nat = rest.filter(c => c.r != 2);
  const minHand = L == 'pro' ? 1 : 8;   // o Profissional usa coringa cedo (só guarda se a mão estiver quase vazia)
  if (L != 'ini' && twos.length && h.length > minHand) {
    for (let i = 0; i < nat.length && twos.length; i++) {
      for (let j = i + 1; j < nat.length; j++) {
        const a = nat[i], b = nat[j];
        if (a.s == b.s && tryMeld([a, b, twos[0]])) {
          out.push([a, b, twos.shift()]);
          nat.splice(j, 1);
          nat.splice(i, 1);
          i--;
          break;
        }
      }
    }
  }
  return out;
}

// Escolhe a carta a descartar: a de MENOR pontuação (quanto maior, mais útil é guardar a carta)
function pick(p) {
  const h = G.hands[p], L = lvlOf(p);
  const oppMelds = G.teams[1 - p % 2].melds;
  const oppHand = Math.min(G.hands[(p + 1) % 4].length, G.hands[(p + 3) % 4].length);
  let best, bestScore = 1e9;
  for (const c of h) {
    let s = c.r == 2 ? (L == 'ini' ? 12 : 60) : 0;                    // coringa: guarda
    for (const d of h) {                                                // vizinhas do mesmo naipe
      if (d != c && d.s == c.s) {
        const x = dist(c, d);
        s += x == 0 ? (L == 'ini' ? 3 : 5) : x == 1 ? 9 : x == 2 ? 5 : 0;
      }
    }
    if (c.r == 1) s += 3;
    // Não entrega ao adversário uma carta que ele encaixa nos jogos dele
    if (c.r != 2 && oppMelds.some(m => tryMeld(m.cards.concat([c])))) s += L == 'pro' ? 60 : L == 'cas' ? 14 : 0;
    s -= val(c) * (oppHand <= 3 && L != 'ini' ? .9 : .25);              // adversário perto de bater: descarta pontos altos
    s += Math.random() * (L == 'ini' ? 9 : L == 'cas' ? 2 : .8);        // ruído (bots mais fracos erram mais)
    if (s < bestScore) { bestScore = s; best = c; }
  }
  return best;
}

// Joga o turno inteiro de um bot: comprar/pegar lixo, baixar jogos e descartar
async function bot(p) {
  const id = G.id, L = lvlOf(p), t = G.teams[p % 2];
  // Pausa entre as ações; retorna false se a partida mudou durante a espera (ex.: reiniciada)
  const wait = async ms => { await sleep(ms); return G.id == id; };

  if (!await wait(800)) return;

  // 1) Compra do monte ou pega o lixo?
  const top = G.pile[G.pile.length - 1], pl = G.pile.length;
  let take = false;
  if (pl) {
    const g = gain(p, G.pile), u = usable(p, top, L);
    take = L == 'ini' ? u && pl < 4 && Math.random() < .45
         : L == 'cas' ? (g >= 3 && pl <= 10) || (u && pl <= 5)
         // Profissional: também pega lixo grande (vale muitos pontos) mesmo com pouco ganho imediato
         : g >= 3 || (u && pl >= 3) || (g >= 2 && pl <= 4) || (pl >= 3 && g >= 1) || (pl >= 5 && u);
  }
  if (!G.stock.length) {
    take = pl > 0 && (gain(p, G.pile) >= 1 || usable(p, top, L));
    if (!take) { say(N[p] + ' não pegou o lixo: a partida terminou.'); end(-1); return; }
  }
  take ? takePile(p) : drawStock(p);
  render();
  if (!await wait(800)) return;

  // 2) Baixa jogos (o Iniciante às vezes pula essa etapa)
  if (!(L == 'ini' && Math.random() < .25)) for (let g = 0; g < 30; g++) {
    let moved = 0;
    const hand = () => G.hands[p];
    // 2a) Acrescenta cartas aos jogos da mesa (começando pelos maiores)
    if (L != 'ini' || Math.random() < .5) {
      const order = t.melds.map((m, i) => i).sort((a, b) => t.melds[b].cards.length - t.melds[a].cards.length);
      for (const mi of order) {
        for (const c of [...hand()].sort((a, b) => (a.r == 2) - (b.r == 2))) {
          const m = t.melds[mi];
          // Coringa só entra em jogo de 6 cartas se isso não estragar uma canastra limpa possível
          if (c.r == 2 && (L == 'ini' || m.cards.length != 6 || dirty(m) || !(t.melds.some(isClean) || hand().length > 6))) continue;
          if (play(p, [c], mi) === null) { moved = 1; break; }
        }
        if (moved || G.over) break;
      }
    }
    if (G.over) return;
    // 2b) Baixa um jogo novo da mão
    if (!moved) for (const r of runsW(hand(), L)) if (play(p, r, -1) === null) { moved = 1; break; }
    if (G.over) return;
    if (!moved) break;
    render();
    if (!await wait(900)) return;
  }

  // 3) Descarta
  if (G.over || !G.hands[p].length) return;
  discard(p, pick(p));
  render();
  await wait(500);
}
