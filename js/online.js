// Modo online: cliente WebSocket (lobby, sala) e espelho do estado enviado pelo servidor.
// O servidor é quem aplica as regras; aqui só se mostra a mesa e se enviam as jogadas.

const ON={on:false,ws:null,room:null,url:'',tok:'',st:'',lt:-1,tries:0,leaving:0};
const oEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const oSS=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}};

ON.tok=oSS('bk_tok')||(oSS('bk_tok',Math.random().toString(36).slice(2)+Date.now().toString(36)),oSS('bk_tok'));
ON.url=(()=>{let u='';try{u=localStorage.getItem('bk_srv')||''}catch(e){}
 return u||(location.protocol.startsWith('http')?(location.protocol=='https:'?'wss://':'ws://')+location.host:'ws://localhost:3000')})();

const oName=()=>($('#nick').value.trim()||(LANG=='en'?'Player':'Jogador')).slice(0,14);
const oSend=o=>{if(ON.ws&&ON.ws.readyState==1)ON.ws.send(JSON.stringify(o))};

function oConn(){return new Promise((res,rej)=>{
 if(ON.ws&&ON.ws.readyState==1)return res();
 let ws;try{ws=new WebSocket(ON.url)}catch(e){return rej(e)}
 ON.ws=ws;const to=setTimeout(()=>{try{ws.close()}catch(e){}rej(new Error('timeout'))},6000);
 ws.onopen=()=>{clearTimeout(to);res()};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}oMsg(m)};
 ws.onerror=()=>{};
 ws.onclose=()=>{clearTimeout(to);if(ON.ws===ws){ON.ws=null;oClosed()}rej(new Error('closed'))}})}

function oClosed(){
 if(ON.leaving||!ON.room)return;
 if(++ON.tries>8){oSt(L2('Conexão perdida.','Connection lost.'));return}
 if(ON.on&&G&&G.online){say(L2('Reconectando…','Reconnecting…'),1);render()}
 setTimeout(()=>{if(!ON.room||ON.ws)return;oConn().then(()=>oSend({t:'join',code:ON.room.code,name:oName(),tok:ON.tok})).catch(()=>oClosed())},1500)}

function oSt(s){ON.st=s;if(!$('#ol').hidden)oRender()}

function oMsg(m){
 if(m.t=='room'){ON.tries=0;ON.st='';ON.room=m;oSS('bk_room',m.code);
  if(m.state=='lobby'){ON.on=false;if(G&&G.online)G.hid=-1;$('#res').hidden=true;$('#ol').hidden=false}
  if(!$('#ol').hidden)oRender();return}
 if(m.t=='state')return oState(m);
 if(m.t=='err'){
  if(m.fatal){ON.room=null;oSS('bk_room',null);oSt(L2(m.msg,m.msg=='Sala cheia.'?'Room is full.':'Room not found.'));return}
  if(ON.on&&G&&G.online&&$('#ol').hidden){say(m.msg,1);sfx('err');render()}else oSt(m.msg)}}

function oState(s){
 ON.on=true;
 if(!G||!G.online||G.hid!==s.hid){
  G={online:1,hid:s.hid,id:Math.random(),sel:new Set(),over:false,e:0,n:0,ev:0};
  $('#res').hidden=true;$('#ol').hidden=true;$('#menu').hidden=true;$('#mode').hidden=true;ON.lt=-1}
 DBG.peek=0;DBG.auto=0;busy=0;$('#dbgb').style.display='none';$('#dbgp').hidden=true;
 s.names.forEach((n,i)=>N[i]=n);
 G.hands=s.hands.map((h,i)=>Array.isArray(h)?h:Array.from({length:h},()=>({id:i,s:0,r:1})));
 G.teams=s.teams;G.mortos=Array.from({length:s.mortos},()=>[]);
 G.stock=Array.from({length:s.stock},(_,i)=>({id:i==s.stock-1&&s.stockRed?52:0}));
 G.pile=s.pile;G.turn=s.turn;G.phase=s.phase;G.e=s.e;G.n=s.n;G.nt=s.nt;G.mc=s.mc;G.t0=s.t0;G.ev=s.ev||0;
 G.msg=s.msg+(!s.over&&s.turn==0&&s.phase=='draw'?' '+L2('Sua vez: compre do monte ou pegue o lixo.','Your turn: draw from the stock or take the discard pile.'):'');
 G.sel.forEach(id=>{if(!G.hands[0].some(c=>c.id==id))G.sel.delete(id)});
 if(s.turn==0&&ON.lt!=0&&!s.over)sfx('turn');ON.lt=s.turn;
 SER.target=s.ser.target;SER.round=s.ser.round;SER.tot=s.ser.tot.slice();SER.started=1;
 if(s.over&&!G.over){G.over=true;G.sc=s.sc;G.endBy=s.endBy;try{earn();hist()}catch(e){}}
 render()}

// ---- jogadas do jogador (espelham act() de ui.js, mas quem decide é o servidor) ----
function onAct(k,a){
 if(G.over||G.turn)return;
 const sel=[...G.sel],err=m=>{say(m,1);sfx('err');render()};
 if(k=='pile'){
  if(G.phase=='play'&&sel.length){sel.length==1?oSend({t:'act',k:'disc',ids:sel}):err('Selecione apenas 1 carta para descartar.')}
  else if(!G.pile.length)err('O lixo está vazio.');else{G.pv=!G.pv;render()}return}
 if(k=='take'){G.pv=0;oSend({t:'act',k:'take'});return}
 if(k=='stk'){G.pv=0;oSend({t:'act',k:'stk'});return}
 if(G.phase!='play')return err('Compre uma carta primeiro.');
 if(k=='bm')sel.length?oSend({t:'act',k:'bm',ids:sel}):err('Selecione as cartas que quer baixar.');
 else if(k=='meld')sel.length?oSend({t:'act',k:'meld',ids:sel,i:+a}):err('Selecione as cartas a adicionar.');
 else if(k=='disc')sel.length==1?oSend({t:'act',k:'disc',ids:sel}):err('Selecione 1 carta para descartar.')}

function onNext(){oSend({t:'next'});toast(L2('Aguardando os outros jogadores…','Waiting for the other players…'))}
function onRematch(){oSend({t:'rematch'})}

// ---- sala / lobby ----
function oRender(){
 const b=$('#olb'),R=ON.room,t=L2,code=$('#olcode')?$('#olcode').value:(ON.inv||'');
 if(!R){
  b.innerHTML=`<h2>${t('Jogar Online','Play Online')}</h2><p>${t('Crie uma sala e passe o código para seus amigos. Vagas vazias são ocupadas por bots.','Create a room and share the code with your friends. Empty seats are filled by bots.')}</p>
<button class="p" id="olc">${t('Criar sala','Create room')}</button>
<div class="olj"><input id="olcode" maxlength="4" placeholder="${t('CÓDIGO','CODE')}" autocomplete="off" value="${oEsc(code)}"><button id="olj">${t('Entrar','Join')}</button></div>
<details><summary>${t('Servidor','Server')}</summary><input id="olurl" value="${oEsc(ON.url)}" autocomplete="off"></details>
<p class="nt" id="olst">${oEsc(ON.st)}</p><button id="olx">${t('Fechar','Close')}</button>`;return}
 const me=R.you,host=R.host==me,lobby=R.state=='lobby';
 const seat=i=>{const p=R.seats[i];return`<button class="olseat${i==me?' me':''}${p?'':' free'}" data-seat="${i}"${lobby?'':' disabled'}>${p?oEsc(p.name)+(R.host==i?' ★':'')+(p.on?'':' ⏳'):'Bot'}</button>`};
 const lv={ini:t('Iniciante','Beginner'),cas:'Casual',pro:t('Profissional','Expert')},tg={0:t('1 queda','1 hand'),1000:t('1000 pontos','1000 points'),2000:t('2000 pontos','2000 points')};
 b.innerHTML=`<h2>${t('Sala','Room')} <span class="olcode">${R.code}</span></h2>
<div class="olteams"><div><label>${t('Dupla A','Team A')}</label>${seat(0)}${seat(2)}</div><div><label>${t('Dupla B','Team B')}</label>${seat(1)}${seat(3)}</div></div>
${lobby&&host?`<label>${t('Formato da partida','Match format')}</label><select id="olt">${[0,1000,2000].map(v=>`<option value="${v}"${R.target==v?' selected':''}>${tg[v]}</option>`).join('')}</select>
<label>${t('Dificuldade dos bots','Bot difficulty')}</label><select id="oll">${['ini','cas','pro'].map(v=>`<option value="${v}"${R.level==v?' selected':''}>${lv[v]}</option>`).join('')}</select>
<button class="p" id="ols">${t('Iniciar partida','Start game')}</button>`
 :`<p class="nt">${lobby?t('Aguardando o anfitrião iniciar… ','Waiting for the host to start… '):t('Partida em andamento. ','Game in progress. ')}${tg[R.target]} · ${lv[R.level]}</p>`}
<button id="olv">${t('Copiar convite','Copy invite')}</button>
<p class="nt" id="olst">${oEsc(ON.st)}</p>
<div class="olr"><button id="oll2">${t('Sair da sala','Leave room')}</button><button id="olx">${t('Fechar','Close')}</button></div>`}

function oOpen(){ON.url=ON.url||'ws://localhost:3000';ON.st='';$('#ol').hidden=false;oRender()}
async function oStart(create){
 const u=$('#olurl');if(u&&u.value.trim()){ON.url=u.value.trim();try{localStorage.setItem('bk_srv',ON.url)}catch(e){}}
 const code=($('#olcode')?$('#olcode').value:'').trim().toUpperCase();
 if(!create&&code.length<4)return oSt(L2('Digite o código de 4 letras.','Enter the 4-letter code.'));
 oSt(L2('Conectando…','Connecting…'));
 try{await oConn();oSend(create?{t:'create',name:oName(),tok:ON.tok}:{t:'join',code,name:oName(),tok:ON.tok})}
 catch(e){oSt(L2('Não consegui conectar ao servidor. Ele está rodando?','Could not reach the server. Is it running?'))}}

function oInvite(){
 const c=ON.room.code,link=location.protocol.startsWith('http')?location.origin+location.pathname+'?sala='+c:c;
 (navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>oSt(L2('Convite copiado: ','Invite copied: ')+link),()=>oSt(link))}

function oLeave(quiet){
 ON.leaving=1;oSend({t:'leave'});if(ON.ws){try{ON.ws.close()}catch(e){}}
 ON.ws=null;ON.room=null;ON.on=false;ON.leaving=0;ON.st='';oSS('bk_room',null);
 $('#dbgb').style.display='';$('#ol').hidden=true;$('#res').hidden=true;
 if(!quiet){SER={target:0,tot:[0,0],round:1};_init();$('#menu').hidden=false}}

$('#onl').onclick=oOpen;
$('#ol').onclick=e=>{
 const x=e.target.closest('button');if(!x)return;
 if(x.id=='olx')$('#ol').hidden=true;
 else if(x.id=='olc')oStart(true);
 else if(x.id=='olj')oStart(false);
 else if(x.id=='ols')oSend({t:'start'});
 else if(x.id=='olv')oInvite();
 else if(x.id=='oll2')oLeave();
 else if(x.dataset.seat&&ON.room&&!ON.room.seats[+x.dataset.seat])oSend({t:'seat',seat:+x.dataset.seat})};
$('#ol').onchange=e=>{
 if(e.target.id=='olt'||e.target.id=='oll')oSend({t:'cfg',target:+$('#olt').value,level:$('#oll').value})};
$('#ol').oninput=e=>{if(e.target.id=='olcode')e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'')};

// jogar contra bots ou reiniciar a mesa local sai da sala online; o loop local nunca roda sobre uma mesa online
const _init=init;init=function(){if(ON.room)oLeave(true);return _init.apply(this,arguments)};
const _loop=loop;loop=function(){if(ON.on&&G&&G.online)return;return _loop.apply(this,arguments)};

TR.push(['com amigos','with friends']);

// convite por link (?sala=ABCD) e volta à sala depois de recarregar a página
(()=>{const m=/[?&]sala=([A-Za-z]{4})/.exec(location.search);if(m){ON.inv=m[1].toUpperCase();setTimeout(()=>{if($('#ob').hidden)oOpen()},400)}
 const rc=oSS('bk_room');if(rc&&!m)oConn().then(()=>{ON.room={code:rc};oSend({t:'join',code:rc,name:oName(),tok:ON.tok})}).catch(()=>oSS('bk_room',null))})();
