// Interface: cartas, renderização, animações, cliques do jogador

async function loop(){
 const id=G.id;busy=1;render();
 while(!G.over&&(G.turn||DBG.auto)&&G.id==id)await bot(G.turn);
 if(G.id!=id)return;busy=0;
 if(!G.over){say(G.msg+' Sua vez: compre do monte ou pegue o lixo.');sfx('turn')}render()}

function act(k,a){
 if(typeof ON!='undefined'&&ON.on&&G.online)return onAct(k,a);
 if(G.over||G.turn||busy)return;
 const sel=G.hands[0].filter(c=>G.sel.has(c.id));let err=null;
 if(k=='pile'){if(G.phase=='play'&&sel.length)err=sel.length==1?tryDisc(sel[0]):'Selecione apenas 1 carta para descartar.';else if(!G.pile.length)err='O lixo está vazio.';else G.pv=!G.pv}else if(k=='take'){if(G.phase=='draw'&&G.pile.length)takePile(0);G.pv=0}else if(k=='stk'){
  if(G.phase!='draw')err='Você já comprou. Baixe jogos ou descarte.';
  else if(k=='stk'){if(G.stock.length){drawStock(0);G.pv=0}else{say('Você não pegou o lixo: a partida terminou.');end(-1)}}
  else if(!G.pile.length)err='O lixo está vazio.';
  else takePile(0)
 }else if(G.phase!='play')err='Compre uma carta primeiro.';
 else if(k=='bm'){if(!sel.length)err='Selecione as cartas que quer baixar.';else if(!(sel.length>=3&&tryMeld(sel))){const i=G.teams[0].melds.findIndex(m=>tryMeld(m.cards.concat(sel)));err=i<0?'Essas cartas não formam um jogo. Selecione 3 ou mais.':play(0,sel,i)}else err=play(0,sel,-1)}
 else if(k=='meld')err=sel.length?play(0,sel,+a):'Selecione as cartas a adicionar.';
 else if(k=='disc')err=sel.length==1?tryDisc(sel[0]):'Selecione 1 carta para descartar.';
 if(err){say(err,1);sfx('err')}else G.sel.clear();
 if(!G.over&&G.turn)loop();else render()}

const card=(c,cls='',at='')=>`<div class="c${c.s==1||c.s==2?' r':''}${c.r==2?' two':''} ${cls}" data-id="${c.id}" data-s="${c.s}" ${at} draggable="false"><u>${R[c.r]}<br>${S[c.s]}</u><i>${S[c.s]}</i><u class="b">${R[c.r]}<br>${S[c.s]}</u></div>`;

const mini=x=>`<div class="c${x.c.s==1||x.c.s==2?' r':''}${x.w?' w':''}" data-id="${x.c.id}"><u>${R[x.c.r]}<br>${S[x.c.s]}</u><i>${S[x.c.s]}</i></div>`;

function render0(){
 N.forEach((n,i)=>{const k=G.hands[i].length,s=$('#s'+i);s.className='seat'+(G.turn==i&&!G.over?' on':'');s.innerHTML=`<span class="nm">${n} · ${k}</span>`+(i?`<div class="fan">${'<div class="c bk"></div>'.repeat(Math.min(k,14))}</div>`:'')});
 [0,1].forEach(i=>{
  const t=G.teams[i],pts=t.melds.reduce((a,m)=>a+m.cards.reduce((x,c)=>x+val(c),0)+canVal(m),0);
  $('#m'+i+' h3').innerHTML=`<span>${i?'Adversários':'Sua dupla'}</span><span>Morto: ${t.taken?'pego':'disponível'} · mesa: ${pts}</span>`;
  $('#m'+i+' .ml').innerHTML=t.melds.map((m,j)=>{const n=m.cards.length,tg=n<7?'':dirty(m)?'Suja':n==14?'Mil':n==13?'500':'Limpa';
   return`<div class="meld${n>=7?' cn':''}${n>=7&&dirty(m)?' dt':''}${n==14&&!dirty(m)?' mi':''}" ${i?'':`data-a="meld" data-i="${j}"`}>${m.arr.map(mini).join('')}${tg?`<span class="tag">${tg}</span>`:''}<i class="nb">${n}</i></div>`}).join('')||'<span style="color:var(--mu)">Nenhum jogo</span>'});
 $('#stock').innerHTML=`<div class="c bk" data-a="stk">${G.stock.length}</div>`;
 const tp=G.pile[G.pile.length-1];
 $('#pile').innerHTML=(tp?card(tp,G.pl!=(G.pl=G.pile.length)?'pop':'','data-a="pile"'):'<div class="c" data-a="pile" style="opacity:.4">·</div>')+`<span>Lixo (${G.pile.length})</span>`;
 $('#hand').innerHTML=G.hands[0].map(c=>card(c,G.sel.has(c.id)?'sel':'')).join('');
 const m=$('#msg');m.textContent=G.msg;m.className=G.e?'e':'';
 document.querySelectorAll('#act button').forEach(b=>b.disabled=!!(G.turn||G.over||busy));
 const e=$('#end');e.hidden=!G.over;
 if(G.over){const [a,b]=G.sc,rows=[['Cartas na mesa','mesa'],['Canastras','can'],['Batida','bat'],['Cartas na mão','hand'],['Morto','pen']];
  e.innerHTML=`<div class="box"><h2>${a.tot>b.tot?'Sua dupla venceu!':a.tot<b.tot?'Os adversários venceram':'Empate'}</h2><table><tr><th></th><th>Sua dupla</th><th>Adversários</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${a[r[1]]}</td><td>${b[r[1]]}</td></tr>`).join('')}<tr class="t"><td>Total</td><td>${a.tot}</td><td>${b.tot}</td></tr></table><button class="p" onclick="init()">Jogar novamente</button></div>`}}

function render(){if(SIM)return;render0();extra();$('#end').hidden=true;resx();i18n();wph()}
function wph(){const t=-(performance.now()%2000)+'ms';document.querySelectorAll('.c.two u,.c.w u').forEach(u=>u.style.animationDelay=t)}

function extra(){
 N.forEach((n,i)=>{if(!i)return;const k=G.hands[i].length,s=$('#s'+i);s.className='seat'+(G.turn==i&&!G.over?' on':'');
  s.innerHTML=`<div class="av"><span>${n[0]}</span><em>${k}</em></div><div class="fan${DBG.peek?' pk':''}">${DBG.peek?G.hands[i].map(c=>card(c)).join(''):G.hands[i].slice(0,16).map(c=>`<div class="c bk${c.id>=52?' rd':''}"></div>`).join('')}</div>`});
 const p=[0,1].map(i=>G.teams[i].melds.reduce((a,m)=>a+m.cards.reduce((x,c)=>x+val(c),0)+canVal(m),0));
 $('#sc').innerHTML=`<div class="pill">nós<b>${p[0]}</b></div><div class="pill">eles<b>${p[1]}</b></div>`;
 $('#stock').innerHTML=`<div class="c bk${((G.stock[G.stock.length-1]||{}).id>=52)?' rd':''}" data-a="stk"><em class="bd">${G.stock.length}</em></div>`;
 const tp=G.pile[G.pile.length-1];
 $('#pile').innerHTML=`<div class="pw" data-a="pile">${tp?card(tp,G.pq!=(G.pq=G.pile.length)?'pop':''):'<div class="c tr"></div>'}<em class="bd">${G.pile.length}</em></div>`;
 $('#dock').classList.toggle('on',!G.turn&&!G.over&&!busy);
 if(!G.pile.length)G.pv=0;
 const T=$('#ptray');T.className=G.pv?'on':'';T.innerHTML=G.pv?G.pile.map(c=>card(c)).join('')+`<span>${G.phase=='draw'&&!G.turn?'Toque na sua mão para pegar':'Toque para fechar'}</span>`:'';
 $('#pile').classList.toggle('open',!!G.pv);fit();fitMelds();
 const s0=$('#s0');s0.className='seat'+(!G.turn&&!G.over?' on':'');s0.innerHTML=`<div class="av"><span>${N[0][0].toUpperCase()}</span><em>${G.hands[0].length}</em></div>`;$('#cx').innerHTML=G.mortos.map(()=>'<i></i>').join('');
 mark();
 [0,1].forEach(i=>{$('#mt'+i).innerHTML=G.teams[i].taken?'<small>Morto pego</small>':`<div class="mk"><b></b><b></b></div><small>${i?'Morto deles':'Seu morto'}</small>`});
 anim()}

function fit(){const h=$('#hand'),cs=[...h.children],k=cs.length;if(!k)return;
 const st0=getComputedStyle(h),w=cs[0].offsetWidth,W=h.clientWidth-parseFloat(st0.paddingLeft)-parseFloat(st0.paddingRight);
 const gs=cs.filter((c,i)=>i&&c.dataset.s!=cs[i-1].dataset.s).length,gp=12,st=k>1?Math.min(w*.8,(W-w-gs*gp)/(k-1)):0;
 cs.forEach((c,i)=>{const g=i&&c.dataset.s!=cs[i-1].dataset.s?gp:0;c.style.marginLeft=i?(st-w+g)+'px':'0';c.style.setProperty('--vw',(i<k-1?st+(cs[i+1].dataset.s!=c.dataset.s?gp:0):w)+'px')});h.classList.toggle('tight',st<w*.5)}

function mark(){
 aggr();const my=!G.turn&&!G.over,s=my&&G.phase=='play'?G.hands[0].filter(c=>G.sel.has(c.id)):[],ms=G.teams[0].melds;
 $('#mid').classList.toggle('need',my&&G.phase=='draw'&&!busy);
 $('#pile').classList.toggle('tg',s.length==1);
 if(!G.stock.length)$('#stock').innerHTML='<div class="c tr" data-a="stk"><b class="ps">Passar</b></div>';
 document.querySelectorAll('#m0 .meld').forEach(el=>{const m=ms[+el.dataset.i];el.classList.toggle('fit',!!(s.length&&m&&tryMeld(m.cards.concat(s))))});
 $('#m0').classList.toggle('hot',!!(s.length&&((s.length>=3&&tryMeld(s))||ms.some(m=>tryMeld(m.cards.concat(s))))))}

function fitMelds(){[0,1].forEach(i=>{const s=$('#m'+i),ml=s.querySelector('.ml');let k=1;s.style.setProperty('--ms',1);
 while(k>.32&&(ml.scrollHeight>s.clientHeight+1||ml.scrollWidth>ml.clientWidth+1)){k-=.04;s.style.setProperty('--ms',k.toFixed(2))}})}

let tt;

function toast(m,e){const t=$('#toast');t.textContent=tr(m);t.className='show'+(e?' e':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',e?1900:1500)}

function fl(el,s,o={}){const a=el.getBoundingClientRect(),b=s.getBoundingClientRect?s.getBoundingClientRect():s;
 el.animate([{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(${o.s||.7}) rotate(${o.r??-12}deg)`,opacity:.4},{transform:'none',opacity:1}],{duration:o.d||450,delay:o.dl||0,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})}

function gh(s,d){const a=s.getBoundingClientRect(),b=d.getBoundingClientRect(),g=document.createElement('div');
 g.className='c bk'+(Math.random()<.5?' rd':'');g.style.cssText=`position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:40;pointer-events:none`;document.body.appendChild(g);
 g.animate([{transform:'none'},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.5) rotate(20deg)`,opacity:.5}],{duration:450,easing:'ease-in'}).onfinish=()=>g.remove()}

function anim(){
 const ev=G.ev;G.ev=0;if(ev){G.ap=ev.p;sfxEv(ev)}
 if(G.tn!==G.n){G.tn=G.n;if(G.msg)toast(G.msg,G.e)}
 const sn=G.seen||(G.seen=new Set()),pp=G.pos||{},np={},nrc={},prc=G.rc||{},src=$(ev&&ev.t=='t'?'#pile':'#stock');let k=0;
 document.querySelectorAll('#hand .c').forEach(el=>{const id=el.dataset.id,r=el.getBoundingClientRect();np[id]=r.left;nrc[id]=r;
  if(!sn.has(id)){sn.add(id);fl(el,src,{dl:Math.min(k++,10)*40,d:480})}
  else if(pp[id]!=null&&Math.abs(pp[id]-r.left)>2)el.animate([{transform:`translateX(${pp[id]-r.left}px)`},{transform:'none'}],{duration:220,easing:'ease-out'})});
 G.pos=np;G.rc=nrc;
 if(ev&&ev.p){const av=$('#s'+ev.p+' .av'),pc=$('#pile .pw .c');
  if(ev.t=='d')gh($('#stock'),av);if(ev.t=='t')gh($('#pile'),av);if(ev.t=='x'&&pc)fl(pc,av,{s:.6,r:25,d:480})}
 if(ev&&!ev.p&&ev.t=='x'){const pc=$('#pile .pw .c');if(pc)fl(pc,(ev.c&&prc[ev.c.id])||$('#hand'),{s:1,r:-8,d:420})}
 const ms=G.ms||(G.ms=new Set());let j=0;
 document.querySelectorAll('#felt .meld .c').forEach(el=>{const id=el.dataset.id;if(!ms.has(id)){ms.add(id);fl(el,(!G.ap&&prc[id])||(G.ap?$('#s'+G.ap+' .av'):$('#hand')),{dl:Math.min(j++,8)*50,d:480,s:1})}});
 const cn=document.querySelectorAll('#felt .meld.cn');if(cn.length>(G.cn||0))sfx('canasta');
 if(cn.length>(G.cn||0))cn.forEach(m=>m.animate([{boxShadow:'0 0 0 0 #5be08a'},{boxShadow:'0 0 0 22px rgba(91,224,138,0)'}],{duration:800}));
 G.cn=cn.length;if(ev&&ev.mr)gh($('#cx'),$('#stock'))}
