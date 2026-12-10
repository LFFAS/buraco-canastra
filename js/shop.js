// Loja, itens equipados (Mesa) e dinheiro do jogo
const CAT={
 back:[{id:'classic',n:'Clássico',p:0,def:1,css:'repeating-linear-gradient(45deg,#1d4e89 0 4px,#173f70 4px 8px)'},
  {id:'gold',n:'Dourado',p:300,css:'repeating-linear-gradient(45deg,#d9a441 0 4px,#8a5f12 4px 8px)'},
  {id:'night',n:'Noite',p:400,css:'radial-gradient(circle at 30% 30%,#4f78d6 0 2px,transparent 3px) 0 0/14px 14px,#101a35'},
  {id:'neon',n:'Neon',p:500,css:'repeating-linear-gradient(135deg,#ff2bd6 0 3px,#2a0b3a 3px 9px)'},
  {id:'check',n:'Xadrez',p:250,css:'conic-gradient(#1b6b4a 25%,#f0e6d2 0 50%,#1b6b4a 0 75%,#f0e6d2 0) 0 0/16px 16px'},
  {id:'emerald',n:'Esmeralda',p:350,css:'repeating-linear-gradient(45deg,#0f7a55 0 4px,#0a5a3f 4px 8px)'},
  {id:'vice',n:'Vice',p:450,css:'repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 6px),linear-gradient(180deg,#ffd36b 0,#ff4fa8 45%,#5b1fa6 100%)'},
  {id:'miami',n:'Miami',p:500,css:'repeating-linear-gradient(60deg,#00e5ff 0 3px,transparent 3px 9px),repeating-linear-gradient(-60deg,#ff2e97 0 3px,transparent 3px 9px),#1a0536'},
  {id:'cyber',n:'Cibernético',p:550,css:'linear-gradient(90deg,rgba(0,229,255,.6) 1px,transparent 1px) 0 0/8px 8px,linear-gradient(rgba(0,229,255,.6) 1px,transparent 1px) 0 0/8px 8px,#0b0626'},
  {id:'ruby',n:'Rubi',p:350,css:'repeating-linear-gradient(45deg,#b3122e 0 4px,#7d0c20 4px 8px)'},
  {id:'ocean',n:'Oceano',p:350,css:'repeating-radial-gradient(circle at 50% 120%,#1c7fb0 0 4px,#14608a 4px 8px)'},
  {id:'royal',n:'Realeza',p:600,css:'radial-gradient(circle,#e5b84c 0 1.5px,transparent 2px) 0 0/10px 10px,#3b1a6b'},
  {id:'carbon',n:'Carbono',p:400,css:'repeating-linear-gradient(45deg,#15181d 0 3px,#2a3038 3px 6px)'},
  {id:'palm',n:'Palmeiral',p:300,css:'conic-gradient(#0f5a3c 25%,#0a3d29 0 50%,#0f5a3c 0 75%,#0a3d29 0) 0 0/12px 12px'}],
 front:[{id:'classic',n:'Clássico',p:0,vars:{}},
  {id:'cream',n:'Creme',p:200,vars:{'--fbg':'linear-gradient(#f7edd2,#e8d9b3)'}},
  {id:'sky',n:'Céu',p:250,vars:{'--fbg':'linear-gradient(#eaf6ff,#cfe6f7)'}},
  {id:'graphite',n:'Grafite',p:500,vars:{'--fbg':'linear-gradient(#2d323a,#1b1f25)','--fk':'#e9edf2','--fr':'#ff7a7a'}},
  {id:'gold',n:'Ouro',p:600,vars:{'--fbg':'linear-gradient(#ffe9a6,#e5b84c)','--fk':'#3a2a05','--fr':'#a3260f'}},
  {id:'vice',n:'Vice',p:450,vars:{'--fbg':'linear-gradient(#fff4fb,#ffd0ec)','--fk':'#2a0b4a','--fr':'#e0156f'}},
  {id:'mint',n:'Menta',p:200,vars:{'--fbg':'linear-gradient(#eafff5,#c8f0de)'}},
  {id:'rose',n:'Rosé',p:250,vars:{'--fbg':'linear-gradient(#fff0f3,#ffd5df)'}},
  {id:'paper',n:'Papel velho',p:300,vars:{'--fbg':'linear-gradient(#efe2c0,#d8c594)','--fk':'#3a2a14','--fr':'#8f2a1a'}},
  {id:'midnight',n:'Meia-noite',p:550,vars:{'--fbg':'linear-gradient(#1b2a52,#0e1733)','--fk':'#e8eeff','--fr':'#ff8fa3'}},
  {id:'neon',n:'Neon',p:650,vars:{'--fbg':'linear-gradient(#150a2e,#0a0418)','--fk':'#00e5ff','--fr':'#ff2e97'}}],
 felt:[{id:'green',n:'Verde',p:0,v:'#0b2d1f'},{id:'blue',n:'Azul noite',p:150,v:'#0d2b45'},{id:'wine',n:'Vinho',p:200,v:'#3a1220'},
  {id:'graph',n:'Grafite',p:200,v:'#24262c'},{id:'brown',n:'Café',p:250,v:'#3b2a12'},{id:'teal',n:'Petróleo',p:300,v:'#0b3b3f'},
  {id:'vice',n:'Vice',p:400,v:'#2a0b4a'},
  {id:'plum',n:'Ameixa',p:300,v:'#3a1747'},{id:'slate',n:'Ardósia',p:200,v:'#2c3a47'},{id:'olive',n:'Oliva',p:250,v:'#2f3a14'},
  {id:'dawn',n:'Madrugada',p:350,v:'#0a0f2e'},{id:'burnt',n:'Laranja queimado',p:300,v:'#4a2108'},
  {id:'miami',n:'Miami',p:400,v:'#0b4a5c'},{id:'violet',n:'Roxo real',p:450,v:'#2a1060'}],
 tex:[{id:'stripes',n:'Listras',p:0,v:'repeating-linear-gradient(45deg,rgba(255,255,255,.02) 0 2px,transparent 2px 6px)'},{id:'plain',n:'Liso',p:0,v:'none'},
  {id:'dots',n:'Pontos',p:150,v:'radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px) 0 0/14px 14px'},
  {id:'grid',n:'Quadriculado',p:200,v:'linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/22px 22px'},
  {id:'velvet',n:'Veludo',p:300,v:'radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.1),transparent 70%)'},
  {id:'weave',n:'Trama',p:350,v:'repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 2px,transparent 2px 4px),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 2px,transparent 2px 4px)'},
  {id:'vice',n:'Pôr do sol',p:350,v:'radial-gradient(60% 35% at 50% 100%,rgba(255,138,61,.45),transparent 70%),linear-gradient(180deg,rgba(255,46,151,0) 40%,rgba(255,46,151,.25))'},
  {id:'diamond',n:'Losangos',p:300,v:'repeating-linear-gradient(45deg,rgba(255,255,255,.04) 0 1px,transparent 1px 14px),repeating-linear-gradient(-45deg,rgba(255,255,255,.04) 0 1px,transparent 1px 14px)'},
  {id:'spot',n:'Holofote',p:350,v:'radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.14),transparent 65%)'},
  {id:'scan',n:'Linhas CRT',p:250,v:'repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px)'},
  {id:'aurora',n:'Aurora',p:450,v:'linear-gradient(120deg,rgba(0,229,255,.18),transparent 40%,rgba(255,46,151,.18) 80%)'},
  {id:'stars',n:'Estrelas',p:400,v:'radial-gradient(rgba(255,255,255,.35) 1px,transparent 1.5px) 7px 11px/37px 41px,radial-gradient(rgba(255,255,255,.2) 1px,transparent 1.5px) 0 0/23px 29px'}]};
const CN={back:'Verso da carta',front:'Frente das cartas',felt:'Cor da mesa',tex:'Textura da mesa'};
let OWN,EQ,CASH=0,SH={mode:'mesa',tab:0};
const item=(c,id)=>CAT[c].find(x=>x.id==id)||CAT[c][0];
function loadShop(){try{OWN=JSON.parse(localStorage.getItem('bk_own')||'null');EQ=JSON.parse(localStorage.getItem('bk_eq')||'null');CASH=+localStorage.getItem('bk_cash')||0}catch(e){}
 OWN=OWN||{back:['classic'],front:['classic'],felt:['green'],tex:['stripes','plain']};EQ=EQ||{back:'classic',front:'classic',felt:'green',tex:'stripes'}}
function saveShop(){try{localStorage.setItem('bk_own',JSON.stringify(OWN));localStorage.setItem('bk_eq',JSON.stringify(EQ));localStorage.setItem('bk_cash',CASH)}catch(e){}}
function applyEq(){const r=document.documentElement,b=item('back',EQ.back),f=item('front',EQ.front);
 if(b.def){r.style.removeProperty('--back');r.classList.remove('cb')}else{r.style.setProperty('--back',b.css);r.classList.add('cb')}
 ['--fbg','--fk','--fr'].forEach(k=>r.style.removeProperty(k));Object.entries(f.vars||{}).forEach(([k,v])=>r.style.setProperty(k,v));
 r.style.setProperty('--felt',item('felt',EQ.felt).v);r.style.setProperty('--tex',item('tex',EQ.tex).v)}
function showCash(){const t=CASH.toLocaleString(LANG=='en'?'en-US':'pt-BR');['#cash','#shcash'].forEach(s=>{const e=$(s);if(e)e.textContent=t})}
function addCash(n){CASH+=n;saveShop();showCash();if(!$('#shop').hidden)shopRender()}
function earn(){const a=G.sc[0].tot,w=a>G.sc[1].tot,P={part:10,pts:Math.round(Math.max(0,a)/4),win:w?50:0};G.earnP=P;G.earn=P.part+P.pts+P.win;addCash(G.earn)}
function pvw(c,x){
 if(c=='back')return`<div class="c bk" style="background:${x.css};width:54px;height:78px"></div>`;
 if(c=='front')return`<div class="pf2" style="${Object.entries(x.vars||{}).map(([k,v])=>k+':'+v).join(';')}"><div class="c"><u>A<br>♠</u></div><div class="c r"><u>K<br>♥</u></div></div>`;
 if(c=='felt')return`<div class="sw2" style="background:${x.v}"></div>`;
 return`<div class="sw2" style="background:${x.v},var(--felt)"></div>`}
function shopRender(){
 const m=SH.mode,cats=m=='mesa'?[['back'],['front'],['felt','tex']]:[['back'],['front'],['felt'],['tex']],nm=m=='mesa'?['Verso da carta','Frente das cartas','Mesa']:['Verso da carta','Frente das cartas','Cor da mesa','Textura da mesa'],cur=cats[SH.tab]||cats[0];
 $('#shtitle').textContent=m=='mesa'?'Mesa':'Loja';
 $('#shtabs').innerHTML=cats.map((c,i)=>`<button data-t="${i}" class="${i==SH.tab?'on':''}">${pvw(c[0],item(c[0],EQ[c[0]]))}<span>${nm[i]}</span></button>`).join('');
 $('#shgrid').innerHTML=cur.map(c=>`${cur.length>1?`<h4>${CN[c]}</h4>`:''}<div class="g">${CAT[c].filter(x=>m=='loja'||OWN[c].includes(x.id)).map(x=>{const own=OWN[c].includes(x.id),eq=EQ[c]==x.id;return`<div class="it${eq?' eq':''}">${pvw(c,x)}<b>${x.n}</b>${own?`<button data-a="eq" data-c="${c}" data-i="${x.id}"${eq?' disabled':''}>${eq?'Equipado':'Equipar'}</button>`:`<button class="buy" data-a="buy" data-c="${c}" data-i="${x.id}"${CASH<x.p?' disabled':''}>$ ${x.p}</button>`}</div>`}).join('')}</div>`).join('');
 showCash()}
function openShop(m){SH.mode=m;SH.tab=0;$('#shop').hidden=false;shopRender();i18n()}
$('#mesa').onclick=()=>openShop('mesa');
$('#loja').onclick=()=>openShop('loja');
$('#shx').onclick=()=>$('#shop').hidden=true;
$('#shop').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.t!=null){SH.tab=+b.dataset.t;shopRender();i18n();return}
 const c=b.dataset.c,i=b.dataset.i;
 if(b.dataset.a=='eq'){sfx('eq');EQ[c]=i;applyEq();saveShop();shopRender();i18n()}
 else if(b.dataset.a=='buy'){const x=item(c,i);if(CASH>=x.p){sfx('buy');CASH-=x.p;OWN[c].push(i);saveShop();shopRender();i18n()}}};
TR.push(['Cibernético','Cyber'],['Rubi','Ruby'],['Oceano','Ocean'],['Realeza','Royalty'],['Carbono','Carbon'],['Palmeiral','Palm grove'],['Menta','Mint'],['Papel velho','Old paper'],['Meia-noite','Midnight'],['Ameixa','Plum'],['Ardósia','Slate'],['Oliva','Olive'],['Madrugada','Late night'],['Laranja queimado','Burnt orange'],['Roxo real','Royal purple'],['Losangos','Diamonds'],['Holofote','Spotlight'],['Linhas CRT','CRT lines'],['Estrelas','Stars']);
