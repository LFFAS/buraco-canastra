// Inteligência dos bots (Iniciante, Casual, Profissional)
// A dificuldade é relativa ao jogador: Iniciante = parceiro (lugar 2) joga como Profissional e os adversários como Iniciante;
// Casual e Profissional = todos no mesmo nível. Simulações e servidor (SIM) usam o mesmo nível para todos os lugares.
function lvlOf(p){const d=$('#lvl').value;return d=='ini'&&p==2&&!SIM?'pro':d}

function usable(p,top,L){
 if(top.r==2)return L=='pro'&&G.pile.length>=5;
 const t=G.teams[p%2],h=G.hands[p];
 if(L!='ini'&&t.melds.some(m=>tryMeld(m.cards.concat([top]))))return true;
 for(let i=0;i<h.length;i++)if(h[i].s==top.s&&h[i].r!=2)for(let j=i+1;j<h.length;j++)if(h[j].s==top.s&&h[j].r!=2&&tryMeld([h[i],h[j],top]))return true;
 return false}

function gain(p,cs){const t=G.teams[p%2],sc=h=>{let n=0;findRuns(h).forEach(r=>n+=r.length);h.forEach(c=>{if(c.r!=2&&t.melds.some(m=>tryMeld(m.cards.concat([c]))))n++});return n};return sc(G.hands[p].concat(cs))-sc(G.hands[p])}

function runsW(h,L){const out=findRuns(h),u=new Set(out.flat().map(c=>c.id)),rest=h.filter(c=>!u.has(c.id)),tw=rest.filter(c=>c.r==2),nn=rest.filter(c=>c.r!=2);
 if(L!='ini'&&tw.length&&h.length>(L=='pro'?5:8))for(let i=0;i<nn.length&&tw.length;i++)for(let j=i+1;j<nn.length;j++){const a=nn[i],b=nn[j];if(a.s==b.s&&tryMeld([a,b,tw[0]])){out.push([a,b,tw.shift()]);nn.splice(j,1);nn.splice(i,1);i--;break}}
 return out}

function pick(p){
 const h=G.hands[p],L=lvlOf(p),om=G.teams[1-p%2].melds,oh=Math.min(G.hands[(p+1)%4].length,G.hands[(p+3)%4].length);let b,bs=1e9;
 for(const c of h){
  let s=c.r==2?(L=='ini'?12:60):0;
  for(const d of h)if(d!=c&&d.s==c.s){const x=dist(c,d);s+=x==0?(L=='ini'?3:5):x==1?9:x==2?5:0}
  if(c.r==1)s+=3;
  if(c.r!=2&&om.some(m=>tryMeld(m.cards.concat([c]))))s+=L=='pro'?35:L=='cas'?14:0;
  s-=val(c)*(oh<=3&&L!='ini'?.9:.25);
  s+=Math.random()*(L=='ini'?9:L=='cas'?2:.8);
  if(s<bs){bs=s;b=c}
 }return b}

async function bot(p){
 const id=G.id,L=lvlOf(p),t=G.teams[p%2],z=async ms=>{await sleep(ms);return G.id==id};
 if(!await z(800))return;
 const top=G.pile[G.pile.length-1],pl=G.pile.length;let take=false;
 if(pl){const g=gain(p,G.pile),u=usable(p,top,L);
  take=L=='ini'?u&&pl<4&&Math.random()<.45:L=='cas'?(g>=3&&pl<=10)||(u&&pl<=5):g>=3||(u&&pl>=3)||(g>=2&&pl<=4)}
 if(!G.stock.length){take=pl>0&&(gain(p,G.pile)>=1||usable(p,top,L));if(!take){say(N[p]+' não pegou o lixo: a partida terminou.');end(-1);return}}
 take?takePile(p):drawStock(p);render();
 if(!await z(800))return;
 if(!(L=='ini'&&Math.random()<.25))for(let g=0;g<30;g++){
  let mv=0;const hd=()=>G.hands[p];
  if(L!='ini'||Math.random()<.5)
   for(const mi of t.melds.map((m,i)=>i).sort((a,b)=>t.melds[b].cards.length-t.melds[a].cards.length)){
    for(const c of [...hd()].sort((a,b)=>(a.r==2)-(b.r==2))){
     const m=t.melds[mi];
     if(c.r==2&&(L=='ini'||m.cards.length!=6||dirty(m)||!(t.melds.some(isClean)||hd().length>6)))continue;
     if(play(p,[c],mi)===null){mv=1;break}}
    if(mv||G.over)break}
  if(G.over)return;
  if(!mv)for(const r of runsW(hd(),L))if(play(p,r,-1)===null){mv=1;break}
  if(G.over)return;if(!mv)break;
  render();if(!await z(900))return}
 if(G.over||!G.hands[p].length)return;
 discard(p,pick(p));render();await z(500)}
