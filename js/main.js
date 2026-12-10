loadShop();applyEq();
try{LVL=localStorage.getItem('bk_lvl')||'cas'}catch(e){}
let FMT=0,MODE_FROM='menu';try{FMT=+localStorage.getItem('bk_fmt')||0}catch(e){}


// Ligação dos eventos e início do jogo (carrega por último)

$('#app').onclick=e=>{
 if(!G.over&&(G.turn||busy)&&e.target.closest('#pile,#ptray')){G.pv=G.pv?0:(G.pile.length?1:0);return render()}
 if(G.over||G.turn||busy)return;
 const c=e.target.closest('#hand .c');
 if(G.pv&&G.phase=='draw'&&e.target.closest('#hand'))return act('take');if(c){const i=+c.dataset.id;if(G.sel.has(i))G.sel.delete(i);else{const cur=G.hands[0].filter(x=>G.sel.has(x.id)),n=G.hands[0].find(x=>x.id==i);if(cur.length&&!(n.r==2||cur.every(x=>x.r==2||x.s==n.s)))G.sel.clear();G.sel.add(i)}sfx('tick');document.querySelectorAll('#hand .c').forEach(el=>el.classList.toggle('sel',G.sel.has(+el.dataset.id)));mark();return}
 const a=e.target.closest('[data-a]');if(a)act(a.dataset.a,a.dataset.i);else if(G.sel.size&&e.target.closest('#m0'))act('bm')};

$('#app').ondblclick=e=>{const c=e.target.closest('#hand .c');if(c&&!G.turn&&!G.over&&!busy){G.sel=new Set([+c.dataset.id]);act('disc')}};

window.onresize=()=>{if(G)render()};

try{$('#nick').value=localStorage.getItem('bk_nick')||''}catch(e){}

$('#mn').onclick=()=>$('#menu').hidden=false;

$('#dbgb').onclick=()=>$('#dbgp').hidden=!$('#dbgp').hidden;

$('#dbgp').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const k=b.dataset.d;if(k=='cash'){addCash(1000);return}DBG[k]=!DBG[k];b.classList.toggle('on',!!DBG[k]);if(k=='auto'&&DBG.auto&&!busy&&!G.over&&!G.turn)loop();else render()};

$('#tst').onclick=async()=>{const b=$('#tst'),Lg=$('#log'),o={end,takeMorto,takePile,play};b.disabled=true;Lg.hidden=false;Lg.textContent='';
 const out=s=>{Lg.textContent+=s+'\n';Lg.scrollTop=Lg.scrollHeight};SIM=1;busy=1;
 try{await tests(out)}catch(e){out('✘ erro nos testes: '+e.message)}
 finally{end=o.end;takeMorto=o.takeMorto;takePile=o.takePile;play=o.play;SIM=0;busy=0;init();b.disabled=false}};

$('#lng').onchange=()=>setLang($('#lng').value);

$('#play').onclick=()=>{N[0]=($('#nick').value.trim()||(LANG=='en'?'You':'Você')).slice(0,14);try{localStorage.setItem('bk_nick',$('#nick').value.trim())}catch(e){}MODE_FROM='menu';openMode()};

// Nova partida: escolhe formato e dificuldade (a dificuldade só muda aqui, no começo da partida)
function modeSync(){document.querySelectorAll('#mode [data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===FMT));document.querySelectorAll('#mode [data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l===LVL))}
function openMode(){modeSync();$('#menu').hidden=false;$('#mode').hidden=false}
function closeMode(){$('#mode').hidden=true;if(MODE_FROM=='res'){$('#menu').hidden=true;if(G&&G.over)buildRes()}}
$('#mode').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id=='mcx')return closeMode();
 if(b.dataset.t!=null){FMT=+b.dataset.t;modeSync();return}
 if(b.dataset.l){LVL=b.dataset.l;modeSync();return}
 try{localStorage.setItem('bk_lvl',LVL);localStorage.setItem('bk_fmt',FMT)}catch(x){}
 SER={target:FMT,tot:[0,0],round:1,started:1};$('#lvl').value=LVL;$('#mode').hidden=true;$('#menu').hidden=true;init()};









setLang((()=>{try{return localStorage.getItem('bk_lang')}catch(e){}})()||'pt');

TR.push(['Multijogador','Multiplayer'],['Verso da carta','Card back'],['Cor da mesa','Table color'],['personalizar','customize'],['melhor pontuação','best score'],['Dificuldade','Difficulty'],['Continuar','Continue'],['contra 3 bots','vs 3 bots'],['em breve','coming soon'],['servidor ainda não disponível','server not available yet'],['Testes','Tests'],['regras e simulações','rules & simulations'],['seu perfil','your profile'],['novidades','news']);

TR.push(...[["Dupla","Duo"],["Loja","Shop"],["Mesa","Table"],["Guia","Guide"],["Configurações","Settings"],["Idioma","Language"],["Equipar","Equip"],["Equipado","Equipped"],["cartas e mesa","cards & table"],["texturas e cores","textures & colors"],["seus melhores","your best"],["Frente das cartas","Card fronts"],["Textura da mesa","Table texture"],["no jogo agora","in game now"],["O ranking online chega com o servidor.","The online ranking arrives with the server."],["Qual é o seu nome?","What is your name?"],["Antes de entrar","Before you enter"],["Seguir","Continue"],["Aceitar","Accept"],["Ler os termos e a privacidade","Read the terms and privacy"],["O Buraco Canastra é para maiores de 18 anos. É de graça, não vende nada e não usa dinheiro de verdade.","Buraco Canastra is for people 18 and older. It is free, sells nothing and uses no real money."],["Tenho 18 anos ou mais e aceito os termos de uso e a política de privacidade.","I am 18 or older and I accept the terms of use and the privacy policy."],["Termos (resumo): o jogo é gratuito e não usa dinheiro real. O dinheiro do jogo é ganho jogando e só serve na loja. Seu nickname, estatísticas, compras e escolhas ficam salvos apenas no seu navegador.","Terms (summary): the game is free and uses no real money. In-game money is earned by playing and only works in the shop. Your nickname, stats, purchases and choices are saved only in your browser."],["Clássico","Classic"],["Dourado","Gold"],["Noite","Night"],["Xadrez","Checkered"],["Esmeralda","Emerald"],["Creme","Cream"],["Céu","Sky"],["Ouro","Gold"],["Verde","Green"],["Azul noite","Midnight blue"],["Vinho","Wine"],["Café","Coffee"],["Petróleo","Teal"],["Listras","Stripes"],["Liso","Plain"],["Pontos","Dots"],["Quadriculado","Grid"],["Veludo","Velvet"],["Trama","Weave"]]);TR.push(['Som','Sound'],['Volume','Volume'],['Vibração','Vibration'],['Ligado','On'],['Desligado','Off'],['Ligada','On'],['Desligada','Off']);TR.sort((a,b)=>b[0].length-a[0].length);

new MutationObserver(mrefresh).observe($('#menu'),{attributes:true,attributeFilter:['hidden']});

$('#cont').onclick=()=>{$('#menu').hidden=true;if(DBG.auto&&!busy&&!G.over&&!G.turn)loop()};



mrefresh();

$('#nw').onclick=()=>{SER.tot=[0,0];SER.round=1;init()};

initOnboarding();
init();
