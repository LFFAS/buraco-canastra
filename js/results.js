// Cenário de resultados: pontos, jogos na mesa, estatísticas, recompensa e próximos passos
const L2=(p,e)=>LANG=='en'?e:p;
const fmt=n=>(+n).toLocaleString(LANG=='en'?'en-US':'pt-BR');
function countUp(el,to,ms=1200){const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=fmt(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function resx(){const r=$('#res');if(!G.over){r.hidden=true;return}
 if(G.resShown)return;G.resShown=1;const g=G;setTimeout(()=>{if(G===g&&g.over)buildRes()},1100)}
function teamData(i){const t=G.teams[i];let cl=0,su=0,c5=0,mil=0,maxm=0,cards=0;
 t.melds.forEach(m=>{const n=m.cards.length;cards+=n;maxm=Math.max(maxm,n);if(n>=7){if(dirty(m))su++;else if(n==14)mil++;else if(n==13)c5++;else cl++}});
 return{t,sc:G.sc[i],cl,su,c5,mil,maxm,cards,left:[...G.hands[i],...G.hands[i+2]],nc:cl+su+c5+mil}}
function cheapest(){let b=null;for(const c in CAT)CAT[c].forEach(x=>{if(x.p>0&&!OWN[c].includes(x.id)&&(!b||x.p<b.p))b={n:x.n,p:x.p}});return b}
function buildRes(){
 const r=$('#res'),A=teamData(0),B=teamData(1),a=A.sc.tot,b=B.sc.tot,win=a>b,draw=a==b,T=SER.target,
  done=T&&Math.max(SER.tot[0],SER.tot[1])>=T,kind=draw?'draw':win?'win':'lose',
  title=draw?L2('EMPATE','DRAW'):win?L2('VITÓRIA','VICTORY'):L2('DERROTA','DEFEAT'),
  sub=T?L2(`Queda ${SER.round} · meta de ${fmt(T)} pontos`,`Hand ${SER.round} · target of ${fmt(T)} points`):L2('Partida de 1 queda','Single-hand game'),
  how=G.endBy>=0?L2(`${N[G.endBy]} bateu`,`${N[G.endBy]} went out`):L2('Monte esgotado','Stock ran out'),
  dur=Math.max(1,Math.round((Date.now()-G.t0)/1000)),P=G.earnP||{part:0,pts:0,win:0},tot=G.earn||0,ch=cheapest(),
  nm=[L2('Sua dupla','Your team'),L2('Adversários','Opponents')];
 const duel=(X,i)=>{const w=i?(!win&&!draw):win;return`<div class="rdl${w?' w':''}" data-team="${i}">${w?'<span class="cr2">♛</span>':''}<h3>${nm[i]}</h3><b class="cu" data-to="${X.sc.tot}">0</b><div class="rch"><i>${L2('Batida','Going out')} ${X.sc.bat?'+'+X.sc.bat:'—'}</i><i>${X.nc} ${L2('canastra(s)','canasta(s)')}</i><i>${L2('Morto','Dead hand')} ${X.t.taken?L2('pego','taken'):L2('não pego','not taken')}</i></div>${T?`<div class="pg"><i data-w="${Math.max(0,Math.min(100,Math.round(SER.tot[i]/T*100)))}"></i></div><small>${fmt(SER.tot[i])} / ${fmt(T)}</small>`:''}</div>`};
 const rows=[['mesa',L2('Cartas na mesa','Cards on table')],['can',L2('Canastras','Canastras')],['bat',L2('Batida','Going out')],['hand',L2('Cartas na mão','Cards in hand')],['pen',L2('Morto não pego','Dead hand not taken')]],mx=Math.max(1,...rows.flatMap(([k])=>[Math.abs(A.sc[k]),Math.abs(B.sc[k])]));
 const bar=(v,j)=>`<div class="pb"><i class="${v<0?'neg':''}" style="--w:${Math.abs(v)/mx*100}%;--d:${j*90}ms"></i><em>${fmt(v)}</em></div>`;
 const mt=X=>X.t.melds.length?X.t.melds.map(m=>`<div class="rmm${m.cards.length>=7?' cn'+(dirty(m)?' dt':'')+(m.cards.length==14&&!dirty(m)?' mi':''):''}"><div class="rm">${m.arr.map(mini).join('')}</div><small>${m.cards.length}</small></div>`).join(''):`<p class="re">${L2('Nenhum jogo baixado.','No melds on the table.')}</p>`;
 const lf=X=>X.left.length?`<div class="rm lf">${X.left.map(c=>card(c)).join('')}</div>`:`<p class="re">${L2('Mão vazia.','Empty hand.')}</p>`;
 const st=(k,v)=>`<div class="stt"><b>${v}</b><span>${k}</span></div>`,mm=s=>String(Math.floor(s/60))+':'+String(s%60).padStart(2,'0');
 const panes={
  pts:()=>`<div class="pt"><div class="pr prh"><span></span><span>${nm[0]}</span><span>${nm[1]}</span></div>${rows.map(([k,n],j)=>`<div class="pr"><span class="pl">${n}</span>${bar(A.sc[k],j)}${bar(B.sc[k],j)}</div>`).join('')}<div class="pr tot"><span class="pl">Total</span><div class="pb"><em>${fmt(a)}</em></div><div class="pb"><em>${fmt(b)}</em></div></div></div>`,
  mesa:()=>`<div class="mcols">${[A,B].map((X,i)=>`<div class="mc${RS.focus==i?' f':''}"><h4>${nm[i]}</h4>${mt(X)}<h5>${L2('Cartas que sobraram','Leftover cards')}</h5>${lf(X)}</div>`).join('')}</div>`,
  stats:()=>`<div class="sts">${st(L2('Duração','Duration'),mm(dur))}${st(L2('Turnos jogados','Turns played'),G.nt||0)}${st(L2('Como terminou','How it ended'),how)}${st(L2('Maior jogo','Longest meld'),Math.max(A.maxm,B.maxm)+' '+L2('cartas','cards'))}${st(L2('Canastras (sua dupla)','Canastras (your team)'),`${A.cl} ${L2('limpas','clean')} · ${A.su} ${L2('sujas','dirty')}${A.c5+A.mil?` · ${A.c5+A.mil} 500/1000`:''}`)}${st(L2('Canastras (adversários)','Canastras (opponents)'),`${B.cl} ${L2('limpas','clean')} · ${B.su} ${L2('sujas','dirty')}${B.c5+B.mil?` · ${B.c5+B.mil} 500/1000`:''}`)}${st(L2('Cartas baixadas','Cards melded'),`${A.cards} × ${B.cards}`)}${st(L2('Cartas que sobraram','Cards left'),`${A.left.length} × ${B.left.length}`)}</div>`};
 window.RS={tab:'pts',focus:-1};
 const bal=CASH,ratio=ch?Math.min(100,Math.round(bal/ch.p*100)):100;
 r.innerHTML=`<div class="rs"><div class="rtop"><div class="rk">${sub} · ${how}</div><h1 class="rt ${kind}">${title}</h1>${done?`<div class="rchamp">♛ ${L2('Campeã da partida','Match champion')}: ${SER.tot[0]>=SER.tot[1]?nm[0]:nm[1]}</div>`:''}</div>
 <div class="rleft"><div class="rduel">${duel(A,0)}<div class="rvs">VS</div>${duel(B,1)}</div>
 <div class="rtabs" id="rtabs"><button data-p="pts" class="on">${L2('Pontos','Points')}</button><button data-p="mesa">${L2('Jogos na mesa','Melds')}</button><button data-p="stats">${L2('Estatísticas','Stats')}</button></div><div id="rpane" class="rpane">${panes.pts()}</div></div>
 <div class="rew"><div class="rain">${Array.from({length:26},(_,i)=>`<i class="rc" style="left:${(i*37+8)%96}%;--dl:${(i%9)*.17}s;--sz:${13+(i%4)*5}px"></i>`).join('')}</div><div class="rays"></div>
  <h4>${L2('Recompensa','Reward')}</h4><div class="coinw"><div class="coin"><i>$</i><i>$</i></div></div><div class="ramt">+ $ <span id="ramt">0</span></div>
  <div class="rchips"><i style="--d:.6s">${L2('Participação','Playing')} +${P.part}</i><i style="--d:.75s">${L2('Pontos','Points')} +${P.pts}</i>${P.win?`<i style="--d:.9s">${L2('Vitória','Victory')} +${P.win}</i>`:''}</div>
  <div class="rbal"><span>${L2('Saldo','Balance')}</span><b>$ ${fmt(bal)}</b></div>
  ${ch?`<div class="rnx"><div class="pg gold"><i data-w="${ratio}"></i></div><small>${bal>=ch.p?L2(`Você já pode comprar ${ch.n}!`,`You can already buy ${ch.n}!`):L2(`Faltam $ ${fmt(ch.p-bal)} para ${ch.n}`,`$ ${fmt(ch.p-bal)} to go for ${ch.n}`)}</small></div>`:''}
  <button class="rshop" data-a="shop">${L2('Ir à Loja','Go to Shop')}</button></div>
 <div class="racts">${done?'':`<button class="pri" data-a="next">${T?L2('Próxima queda','Next hand'):L2('Jogar novamente','Play again')}</button>`}<button class="${done?'pri':''}" data-a="new">${L2('Novo desafio','New challenge')}</button><button data-a="menu">${L2('Voltar ao menu','Back to menu')}</button></div></div>`;
 r.hidden=false;
 r.querySelectorAll('.cu').forEach(el=>countUp(el,+el.dataset.to));countUp($('#ramt'),tot,1500);sfx(kind=='win'?'win':kind=='lose'?'lose':'turn');setTimeout(()=>sfx('coins'),500);
 setTimeout(()=>r.querySelectorAll('.pg i').forEach(i=>i.style.width=i.dataset.w+'%'),80);
 const setPane=p=>{RS.tab=p;$('#rpane').innerHTML=panes[p]();$('#rpane').classList.remove('pin');void $('#rpane').offsetWidth;$('#rpane').classList.add('pin');r.querySelectorAll('#rtabs button').forEach(x=>x.classList.toggle('on',x.dataset.p==p))};
 $('#rtabs').onclick=e=>{const x=e.target.closest('button');if(x)setPane(x.dataset.p)};
 r.querySelectorAll('.rdl').forEach(d=>d.onclick=()=>{RS.focus=+d.dataset.team;setPane('mesa')});
 r.onclick=e=>{const x=e.target.closest('[data-a]');if(!x)return;const k=x.dataset.a;
  if(k=='shop'){openShop('loja');return}
  if(k=='menu'){r.hidden=true;$('#menu').hidden=false}
  else if(k=='new'){r.hidden=true;if(ON.room)onRematch();else{MODE_FROM='res';openMode()}}
  else if(k=='next'){r.hidden=true;if(ON.room)onNext();else{if(SER.target)SER.round++;init()}}};
 i18n()}
