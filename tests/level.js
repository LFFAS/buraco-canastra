// Uso: node tests/level.js [partidas] [nivelA] [nivelB]  (padrão: 2000 pro cas)
// Mede quanto o nível A vence do nível B (lugares alternados), usando partidas com semente fixa.
const { loadGame } = require('./load');
const [n, A, B] = [+process.argv[2] || 2000, process.argv[3] || 'pro', process.argv[4] || 'cas'];
const g = loadGame(require('path').join(__dirname, '..', 'js'));
g.run('SIM=1', 'sim');
g.ctx.__seed = x => g.seed(x);
g.run(`globalThis.__lv = async function(n,A,B){
  let w=0,l=0,bad=0;
  for(let i=0;i<n;i++){
    __seed(9000+i); init(); let t=0; const aTeam=i%2;
    while(!G.over&&t<900){const p=G.turn;$('#lvl').value=p%2==aTeam?A:B;await bot(p);t++;if(!G.over&&G.turn==p){bad++;break}}
    if(!G.over){bad++;continue}
    const a=G.sc[aTeam].tot,b=G.sc[1-aTeam].tot;if(a>b)w++;else if(a<b)l++;
  }
  return {w,l,bad}}`, 'lv');
g.ctx.__lv(n, A, B).then(r => console.log(`${A} × ${B}: ${(100 * r.w / (r.w + r.l)).toFixed(1)}% de vitórias para ${A} (${r.w}-${r.l}, travadas: ${r.bad})`));
