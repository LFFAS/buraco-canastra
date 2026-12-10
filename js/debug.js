// Menu de debug, testes diretos e simulações de partidas

let DBG={peek:0,auto:0},uid=1000,LE;

const K=(s,r)=>({id:++uid,s,r}),seq=(s,a,b)=>{const o=[];for(let r=a;r<=b;r++)o.push(K(s,r));return o},CS=(s,...r)=>r.map(x=>K(s,x));

function mk(){G={id:Math.random(),hands:[[],[],[],[]],teams:[0,1].map(()=>({melds:[],taken:false})),mortos:[seq(3,3,13),seq(2,3,13)],stock:[K(0,5)],pile:[],turn:0,phase:'play',over:false,sel:new Set(),msg:'',e:0,ev:0,mc:0}}

const put=(t,cs)=>G.teams[t].melds.push({cards:cs,arr:tryMeld(cs)}),cv=cs=>canVal({cards:cs,arr:tryMeld(cs)});

function inv(){
 const all=[...G.hands.flat(),...G.teams.flatMap(t=>t.melds.flatMap(m=>m.cards)),...G.stock,...G.pile,...G.mortos.flat()];
 if(all.some(c=>!c))return'carta indefinida';
 if(all.length!=104||new Set(all.map(c=>c.id)).size!=104)return'cartas perdidas ou duplicadas ('+all.length+')';
 for(const t of G.teams)for(const m of t.melds){const a=tryMeld(m.cards);if(!a)return'jogo inválido na mesa';if(a.filter(x=>x.w).length>1)return'2 coringas num jogo'}
 if(2-G.mortos.length!=G.teams.filter(t=>t.taken).length+(G.mc||0))return'contagem de mortos incoerente';
 return''}

function fin(){
 const b=LE,v=c=>c.r==2?10:c.r==1?15:c.r>7?10:5;
 const sc=[0,1].map(i=>{const t=G.teams[i];let x=0;t.melds.forEach(m=>{const n=m.cards.length;x+=m.cards.reduce((a,c)=>a+v(c),0);if(n>=7)x+=m.arr.some(y=>y.w)?100:n==14?1000:n==13?500:200});
  [i,i+2].forEach(q=>G.hands[q].forEach(c=>x-=v(c)));if(!t.taken)x-=100;if(b>=0&&b%2==i)x+=100;return x});
 if(sc[0]!=G.sc[0].tot||sc[1]!=G.sc[1].tot)return'pontuação divergente ('+sc+' x '+[G.sc[0].tot,G.sc[1].tot]+')';
 if(b>=0){if(G.hands[b].length)return'bateu com cartas na mão';const t=G.teams[b%2];if(!t.melds.some(isClean))return'bateu sem canastra limpa';if(!t.taken&&G.mortos.length)return'bateu sem pegar o morto'}
 else if(G.stock.length||G.mortos.length)return'fim sem batida mas ainda havia monte ou morto';
 return''}

async function sim(la,lb){
 init();LE=undefined;let t=0,v='';
 while(!G.over&&t<900){const p=G.turn;$('#lvl').value=p%2?lb:la;await bot(p);t++;
  if(!G.over&&G.turn==p){v='turno travado (jogador '+p+')';break}
  v=inv();if(v)break}
 if(!v&&!G.over)v='partida não terminou em 900 turnos';
 if(!v)v=fin();
 return{v,t,w:G.sc[0].tot>G.sc[1].tot?0:G.sc[0].tot<G.sc[1].tot?1:-1,sc:[G.sc[0].tot,G.sc[1].tot]}}

async function tests(out){
 let n=0,f=0;const ok=(c,m)=>{n++;if(!c)f++;out((c?'✔ ':'✘ ')+m)};
 out('— Jogos e canastras —');
 ok(tryMeld(CS(0,4,5,6)),'sequência 4-5-6 do mesmo naipe é válida');
 ok(!tryMeld(CS(0,4,5,7)),'sequência com buraco é inválida');
 ok(!tryMeld([K(0,4),K(1,5),K(0,6)]),'naipes misturados são inválidos');
 let a=tryMeld([K(0,4),K(0,5),K(1,2),K(0,7)]);ok(a&&a.filter(x=>x.w).length==1,'2 de outro naipe vira coringa (máximo 1 por jogo)');
 ok(!tryMeld([K(0,4),K(0,5),K(1,2),K(2,2),K(0,8)]),'dois coringas no mesmo jogo são inválidos');
 a=tryMeld([K(0,1),K(0,2),K(0,3)]);ok(a&&!a.some(x=>x.w),'Ás-2-3 com o 2 do mesmo naipe é natural (sem coringa)');
 ok(tryMeld(CS(0,12,13,1)),'Q-K-Ás é válida (Ás alto)');
 ok(cv(seq(0,3,9))==200,'canastra limpa (7 cartas) vale 200');
 ok(cv(seq(0,3,8).concat(K(1,2)))==100,'canastra suja vale 100');
 ok(cv(seq(0,1,13))==500,'canastra limpa de 13 cartas vale 500');
 ok(cv(seq(0,1,13).concat(K(0,1)))==1000,'canastra de Ás a Ás (14 cartas, limpa) vale 1000');
 const h=Array.from({length:30},(_,i)=>K(i%4,1+(i*7)%13));sortH(h);const SO=[0,1,3,2];
 ok(h.every((c,i)=>!i||SO[h[i-1].s]<SO[c.s]||(h[i-1].s==c.s&&h[i-1].r<=c.r)),'mão ordenada por naipe e valor crescente');
 SIM=1;init();
 ok(G.hands.every(x=>x.length==11)&&G.mortos.length==2&&G.mortos.every(m=>m.length==11)&&G.stock.length==38,'distribuição: 4×11 cartas, 2 mortos de 11, monte de 38');
 out('— Pontuação —');
 mk();G.teams[0].taken=G.teams[1].taken=true;put(0,seq(0,3,9));G.hands[1]=[K(0,13)];G.hands[3]=[K(1,1)];
 let s=score(0,0),s1=score(1,0);ok(s.tot==345&&s1.tot==-25&&s1.bat==0,'batida: mesa 45 + canastra 200 + bônus 100 = '+s.tot+'; adversário −25 pelas cartas da mão');
 ok(score(0,-1).bat==0&&score(1,-1).bat==0,'fim sem batida: ninguém recebe o bônus de 100');
 G.teams[1].taken=false;ok(score(1,-1).pen==-100,'dupla que não pegou o morto perde 100');
 G.teams[1].taken=true;G.hands[3]=[];G.hands[1]=seq(3,3,13).map(c=>{c.m=1;return c});s1=score(1,-1);ok(s1.hand==-85&&s1.pen==0,'morto indireto não jogado: desconta as 11 cartas (−85)');
 out('— Monte, morto e fim de partida —');
 mk();G.hands[0]=CS(0,13,12);G.stock=[];discard(0,G.hands[0][0]);
 ok(G.stock.length==11&&G.mortos.length==1&&!G.over&&G.turn==1,'monte acabou com 2 mortos: o primeiro vira monte e o jogo continua');
 mk();G.teams[0].taken=true;G.mortos.pop();G.hands[0]=CS(0,13,12);G.stock=[];discard(0,G.hands[0][0]);
 ok(G.stock.length==11&&G.mortos.length==0&&!G.over,'uma dupla já pegou o morto: o morto restante vira monte');
 mk();G.mortos=[];G.hands[0]=CS(0,13,12);G.stock=[];discard(0,G.hands[0][0]);
 ok(!G.over&&G.stock.length==0&&G.turn==1,'sem monte e sem mortos: a partida segue só pelo lixo');
 G.hands[1]=[K(1,3),K(2,9),K(3,6)];$('#lvl').value='cas';await bot(1);
 ok(G.over&&G.sc[0].bat==0&&G.sc[1].bat==0,'jogador que não pega o lixo encerra a partida, sem bônus de batida');
 mk();G.mortos=[];G.stock=[];G.turn=1;G.phase='draw';G.pile=[K(0,7)];G.hands[1]=[K(0,5),K(0,6),K(1,9),K(2,13),K(3,3)];await bot(1);
 ok(!G.over&&G.turn==2&&G.teams[1].melds.length==1,'sem monte: quem pega o lixo joga normalmente e a partida continua');
 mk();G.hands[0]=CS(0,4,5,6);let r=play(0,G.hands[0].slice(),-1);
 ok(r===null&&G.hands[0].length==11&&G.teams[0].taken&&G.mortos.length==1&&!G.over&&!G.hands[0].some(c=>c.m),'batida direta: pega o morto na hora e continua jogando');
 mk();G.hands[0]=[K(0,13)];discard(0,G.hands[0][0]);
 ok(G.teams[0].taken&&G.hands[0].length==11&&G.hands[0].every(c=>c.m)&&G.turn==1&&!G.over,'batida indireta: pega o morto e só joga na rodada seguinte');
 mk();G.teams[0].taken=true;G.hands[0]=CS(0,4,5,6);r=play(0,G.hands[0].slice(),-1);
 ok(typeof r=='string'&&G.hands[0].length==3,'bater sem canastra limpa é bloqueado');
 mk();G.teams[0].taken=true;G.hands[0]=CS(0,4,5,6).concat(K(1,9));r=play(0,G.hands[0].slice(0,3),-1);
 ok(typeof r=='string','sem canastra limpa não dá para ficar com 1 carta (a última não pode ser descartada)');
 mk();G.teams[0].taken=true;put(0,seq(0,3,9));G.hands[0]=CS(0,10,11,12);r=play(0,G.hands[0].slice(),-1);
 ok(r===null&&G.over&&G.sc[0].bat==100&&G.sc[1].bat==0,'bater com morto pego e canastra limpa encerra com +100');
 mk();G.mortos=[];put(0,seq(0,3,9));G.hands[0]=CS(0,10,11,12);r=play(0,G.hands[0].slice(),-1);
 ok(r===null&&G.over,'sem mortos restantes, esvaziar a mão com canastra limpa encerra a partida');
 out('— Simulações completas (bots) —');
 const o={end,takeMorto,takePile,play},ST={g:0,md:0,mi:0,mc:0,dt:0,bl:0,bat:0,dry:0,cl:0,su:0,c5:0};
 takeMorto=(p,d)=>{ST[d?'md':'mi']++;return o.takeMorto(p,d)};
 takePile=p=>{if(!G.stock.length)ST.dt++;return o.takePile(p)};
 play=(p,cs,mi)=>{const x=o.play(p,cs,mi);if(typeof x=='string'&&x.includes('limpa'))ST.bl++;return x};
 end=p=>{LE=p;return o.end(p)};
 const L={ini:'Iniciante',cas:'Casual',pro:'Profissional'},win={};
 for(const [x,y,k] of [['ini','ini',4],['cas','cas',4],['pro','pro',4],['pro','ini',8],['pro','cas',8],['cas','ini',8]]){
  let wa=0,wb=0,dr=0,tt=0;
  for(let i=0;i<k;i++){const sw=i%2,q=await sim(sw?y:x,sw?x:y);ST.g++;tt+=q.t;
   if(q.v){f++;n++;out('✘ '+L[x]+' × '+L[y]+' #'+(i+1)+': '+q.v)}
   else{n++;ST[LE>=0?'bat':'dry']++;ST.mc+=G.mc||0;G.teams.forEach(t=>t.melds.forEach(m=>{const c=m.cards.length;if(c>=7){if(dirty(m))ST.su++;else if(c>=13)ST.c5++;else ST.cl++}}));
    if(q.w<0)dr++;else if((q.w==0)!=!!sw)wa++;else wb++}
   await new Promise(z=>setTimeout(z))}
  win[x+y]=wa/(wa+wb||1);out('  '+L[x]+' × '+L[y]+': '+wa+' vitórias, '+wb+' derrotas, '+dr+' empates ('+Math.round(tt/k)+' turnos/jogo)')}
 end=o.end;takeMorto=o.takeMorto;takePile=o.takePile;play=o.play;
 ok(true,ST.g+' partidas simuladas: invariantes (104 cartas, jogos válidos, mortos, pontuação) verificados a cada turno');
 out('— Cenários observados nas simulações —');
 [['batida direta (pegou o morto)',ST.md],['batida indireta',ST.mi],['morto virou monte de compras',ST.mc],['fim por monte esgotado sem mortos',ST.dry],['fim por batida',ST.bat],['lixo pego com monte vazio',ST.dt],['batida bloqueada sem canastra limpa',ST.bl],['canastra limpa',ST.cl],['canastra suja',ST.su],['canastra de 500 ou mil',ST.c5]].forEach(([t,c])=>out((c?'✔ ':'• ')+t+': '+c+'×'+(c?'':' (não ocorreu ao acaso; coberto pelos testes diretos)')));
 out('— Equilíbrio dos níveis —');
 out((win.proini>=.6?'✔ ':'⚠ ')+'Profissional vence Iniciante em '+Math.round(win.proini*100)+'% (meta ≥ 60%)');
 out((win.procas>=.5?'✔ ':'⚠ ')+'Profissional vence Casual em '+Math.round(win.procas*100)+'% (meta ≥ 50%)');
 out((win.casini>=.5?'✔ ':'⚠ ')+'Casual vence Iniciante em '+Math.round(win.casini*100)+'% (meta ≥ 50%)');
 out('');out(f?'✘ '+f+' falha(s) em '+n+' verificações':'✔ Todas as '+n+' verificações passaram')}
