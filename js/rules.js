// Regras do jogo: jogos, canastras, compra, descarte, morto, pontuação

const val=c=>c.r==2?10:c.r==1?15:c.r>7?10:5;

const dirty=m=>m.arr.some(x=>x.w),isClean=m=>m.cards.length>=7&&!dirty(m);

const canVal=m=>m.cards.length<7?0:dirty(m)?100:m.cards.length==14?1000:m.cards.length==13?500:200;

const sortH=h=>h.sort((a,b)=>[0,1,3,2][a.s]-[0,1,3,2][b.s]||a.r-b.r),say=(m,e)=>{G.msg=m;G.e=!!e;G.n=(G.n||0)+1};

const dist=(a,b)=>{const x=Math.abs(a.r-b.r);return a.r==1||b.r==1?Math.min(x,Math.abs((a.r==1?14:a.r)-(b.r==1?14:b.r))):x};

function tryMeld(cs){
 const n=cs.length;if(n<3||n>14)return null;
 const nat=cs.filter(c=>c.r!=2),tw=cs.filter(c=>c.r==2);if(!nat.length)return null;
 const s=nat[0].s;if(nat.some(c=>c.s!=s))return null;
 const ac=nat.filter(c=>c.r==1);if(ac.length>2)return null;
 const own=tw.find(c=>c.s==s);
 for(let m=0;m<1<<ac.length;m++){
  const pos=new Map();let bad=0;
  for(const c of nat){const p=c.r==1?((m>>ac.indexOf(c))&1?14:1):c.r;if(pos.has(p))bad=1;pos.set(p,c)}
  if(bad)continue;
  const ps=[...pos.keys()],mn=Math.min(...ps),mx=Math.max(...ps);
  for(let st=Math.max(1,mx-n+1);st<=Math.min(mn,15-n);st++){
   const emp=[];for(let p=st;p<st+n;p++)if(!pos.has(p))emp.push(p);
   const h2=own&&emp.includes(2),wl=tw.filter(c=>!(h2&&c==own));
   if(wl.length>1)continue;
   const arr=[];let wi=0;
   for(let p=st;p<st+n;p++)arr.push(pos.has(p)?{c:pos.get(p),w:0}:h2&&p==2?{c:own,w:0}:{c:wl[wi++],w:1});
   return arr}
 }return null}

function findRuns(h){
 const out=[],used=new Set();
 for(let s=0;s<4;s++){
  const by={};h.filter(c=>c.s==s).forEach(c=>(by[c.r]=by[c.r]||[]).push(c));
  const pr=[];for(let p=1;p<=14;p++){const a=by[p==14?1:p]||[];pr[p]=p==14?(a[1]||a[0]):a[0]}
  let run=[];
  for(let p=1;p<=15;p++){
   if(p<=14&&pr[p])run.push(pr[p]);
   else{if(run.length>=3&&!run.some(c=>used.has(c.id))){run.forEach(c=>used.add(c.id));out.push(run)}run=[]}
  }
 }return out}

function takeMorto(p,d){const t=G.teams[p%2];(G.mortos.shift()||[]).forEach(c=>{if(!d)c.m=1;G.hands[p].push(c)});t.taken=true;sortH(G.hands[p])}

function drawStock(p){G.hands[p].push(G.stock.pop());sortH(G.hands[p]);G.phase='play';G.ev={t:'d',p};say(N[p]+' comprou do monte.')}

function takePile(p){G.hands[p].push(...G.pile);G.pile=[];sortH(G.hands[p]);G.phase='play';G.ev={t:'t',p};say(N[p]+' pegou o lixo.')}

function play(p,cs,mi){
 const t=G.teams[p%2],base=mi>=0?t.melds[mi].cards:[],all=base.concat(cs),arr=tryMeld(all);
 if(!arr)return'Jogo inválido.';
 const ms=t.melds.slice(),nm={cards:all,arr};mi>=0?ms[mi]=nm:ms.push(nm);
 const left=G.hands[p].length-cs.length;
 if(left<2&&(t.taken||!G.mortos.length)&&!ms.some(isClean))return'Para bater é preciso uma canastra limpa.';
 G.hands[p]=G.hands[p].filter(c=>!cs.includes(c));t.melds=ms;
 say(`${N[p]} baixou ${cs.length} carta${cs.length>1?'s':''}.`);
 G.ev={t:'m',p,cs};if(!left){if(t.taken||!G.mortos.length)end(p);else{takeMorto(p,1);say(N[p]+' bateu direto e pegou o morto!')}}
 return null}

function discard(p,c){
 const h=G.hands[p],t=G.teams[p%2];h.splice(h.indexOf(c),1);G.pile.push(c);
 G.ev={t:'x',p,c};say(`${N[p]} descartou ${R[c.r]}${S[c.s]}.`);
 if(!h.length){if(t.taken||!G.mortos.length){end(p);return}takeMorto(p,0);G.msg+=' Bateu e pegou o morto.'}
 if(!G.stock.length){if(G.mortos.length){G.stock=G.mortos.shift();G.ev.mr=1;G.mc=(G.mc||0)+1;G.msg+=' O morto virou o monte de compras.'}else G.msg+=' O monte acabou: só dá para pegar o lixo ou encerrar.'}
 G.nt++;G.turn=(p+1)%4;G.phase='draw';G.hands[G.turn].forEach(x=>delete x.m)}

function score(i,b){
 const t=G.teams[i];let mesa=0,can=0,hand=0,pend=0;
 t.melds.forEach(m=>{mesa+=m.cards.reduce((a,c)=>a+val(c),0);can+=canVal(m)});
 [i,i+2].forEach(q=>G.hands[q].forEach(c=>{hand+=val(c)}));
 const bat=b>=0&&b%2==i?100:0,pen=!t.taken?-100:0;
 return{mesa,can,bat,hand:-hand,pen,tot:mesa+can+bat-hand+pen}}

function end(p){G.over=true;G.endBy=p;G.sc=[0,1].map(i=>score(i,p));if(!SIM){SER.tot[0]+=G.sc[0].tot;SER.tot[1]+=G.sc[1].tot;hist();earn()}}

function tryDisc(c){
 const t=G.teams[0];
 if(G.hands[0].length==1&&(t.taken||!G.mortos.length)&&!t.melds.some(isClean))return'Para bater é preciso uma canastra limpa.';
 discard(0,c);return null}

function init(){
 let d=[],id=0;for(let k=0;k<2;k++)for(let s=0;s<4;s++)for(let r=1;r<14;r++)d.push({id:id++,s,r});
 for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
 G={t0:Date.now(),nt:0,id:Math.random(),hands:[0,1,2,3].map(()=>d.splice(0,11)),teams:[0,1].map(()=>({melds:[],taken:false})),mortos:[d.splice(0,11),d.splice(0,11)],stock:d,pile:[],turn:0,phase:'draw',over:false,sel:new Set(),msg:'Sua vez: compre do monte ou pegue o lixo.',e:0};
 busy=0;G.hands.forEach(sortH);render();if(DBG.auto&&!SIM)loop()}
