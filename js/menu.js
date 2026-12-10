// Menu inicial, idioma, personalização, histórico e placar da série

let LANG='pt',LVL='cas',SER={target:0,tot:[0,0],round:1};

const TR=[['Nova partida','New game'],['Executar testes e simulações','Run tests and simulations'],['Ver cartas dos adversários',`See opponents' cards`],['Jogar automático','Auto-play'],['Dificuldade dos bots','Bot difficulty'],['Iniciante','Beginner'],['Profissional','Expert'],['Jogar com Robôs','Play vs Bots'],['Jogar Online','Play Online'],['Em breve…','Coming soon…'],['Editar verso da carta','Edit card back'],['Editar cor da mesa','Edit table color'],['Baixar jogo','Meld'],['Descartar','Discard'],['Passar','Pass'],['Formato da partida','Match format'],['1 queda','1 hand'],['1000 pontos','1000 points'],['2000 pontos','2000 points'],['Voltar ao menu','Back to menu'],['Voltar','Back'],['Restaurar padrão','Restore default'],['Fechar','Close'],['Escolher imagem','Choose image'],['Toque na sua mão para pegar','Tap your hand to take them'],['Toque para fechar','Tap to close'],['Sua dupla venceu a partida!','Your team won the match!'],['Os adversários venceram a partida','The opponents won the match'],['Sua dupla venceu!','Your team won!'],['Os adversários venceram','The opponents won'],['Empate','Draw'],['Sua dupla','Your team'],['Adversários','Opponents'],['Cartas na mesa','Cards on table'],['Cartas na mão','Cards in hand'],['Batida','Going out'],['Morto','Dead hand'],['Jogar novamente','Play again'],['Próxima queda','Next hand'],['Queda','Hand'],['Acumulado','Total'],['meta','target'],['nós','us'],['eles','them'],['Dificuldade','Difficulty'],
['comprou do monte.','drew from the stock.'],['pegou o lixo.','took the discard pile.'],['descartou','discarded'],['baixou','melded'],[' cartas.',' cards.'],[' carta.',' card.'],['bateu direto e pegou o morto!','went out directly and took the dead hand!'],['Bateu e pegou o morto.','Went out and took the dead hand.'],[' O morto virou o monte de compras.',' The dead hand became the draw pile.'],[' O monte acabou: só dá para pegar o lixo ou encerrar.',' The stock is empty: take the discard pile or end the game.'],['não pegou o lixo: a partida terminou.',`didn't take the discard pile: game over.`],['Você não pegou o lixo: a partida terminou.',`You didn't take the discard pile: game over.`],['Sua vez: compre do monte ou pegue o lixo.','Your turn: draw from the stock or take the discard pile.'],['Você já comprou. Baixe jogos ou descarte.','You already drew. Meld or discard.'],['O lixo está vazio.','The discard pile is empty.'],['Compre uma carta primeiro.','Draw a card first.'],['Selecione as cartas que quer baixar.','Select the cards you want to meld.'],['Essas cartas não formam um jogo. Selecione 3 ou mais.',`Those cards don't form a meld. Select 3 or more.`],['Selecione as cartas a adicionar.','Select the cards to add.'],['Selecione apenas 1 carta para descartar.','Select only 1 card to discard.'],['Selecione 1 carta para descartar.','Select 1 card to discard.'],['Para bater é preciso uma canastra limpa.','You need a clean canasta to go out.'],['Jogo inválido.','Invalid meld.'],['Selecione ao menos 3 cartas.','Select at least 3 cards.']].sort((a,b)=>b[0].length-a[0].length);

const tr=s=>LANG=='en'?TR.reduce((a,[p,e])=>a.split(p).join(e),s):s;

function i18n(){const w=document.createTreeWalker($('#app'),NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentNode.closest('#log'))continue;const v=n.nodeValue;if(v!==n._t)n._o=v;const t=tr(n._o);if(t!==v)n.nodeValue=t;n._t=t}}

function setLang(l){LANG=l;document.documentElement.dataset.lang=l;const en=l=='en';N[1]=en?'West':'Oeste';N[2]=en?'Partner':'Parceiro';N[3]=en?'East':'Leste';
 N[0]=($('#nick').value.trim()||(en?'You':'Você')).slice(0,14);$('#nick').placeholder=en?'Your nickname':'Seu nickname';$('#lng').value=l;try{localStorage.setItem('bk_lang',l)}catch(e){}if(G)render();i18n();mrefresh()}

function aggr(){$('#agg').textContent=SER.target&&SER.round>1?`Queda ${SER.round} · Acumulado: nós ${SER.tot[0]} · eles ${SER.tot[1]} · meta ${SER.target}`:''}









function hist(){try{const st=JSON.parse(localStorage.getItem('bk_st')||'{"g":0,"w":0,"b":0}'),h=JSON.parse(localStorage.getItem('bk_h')||'[]'),a=G.sc[0].tot,b=G.sc[1].tot;st.g++;if(a>b)st.w++;st.b=Math.max(st.b,a);h.unshift({a,b,t:Date.now()});localStorage.setItem('bk_st',JSON.stringify(st));localStorage.setItem('bk_h',JSON.stringify(h.slice(0,30)))}catch(e){}}

function ago(t){const m=(Date.now()-t)/6e4,en=LANG=='en';if(m<2)return en?'just now':'agora';if(m<60){const n=Math.round(m);return en?n+' min ago':'há '+n+' min'}if(m<1440){const n=Math.round(m/60);return en?n+' h ago':'há '+n+' h'}const d=Math.round(m/1440);return en?d+' day'+(d>1?'s':'')+' ago':'há '+d+(d>1?' dias':' dia')}
function mrefresh(){
 const en=LANG=='en',act=!!(G&&!G.over&&(G.pile.length>0||SER.started));let st={g:0,w:0,b:0},h=[];
 try{st=JSON.parse(localStorage.getItem('bk_st')||'{"g":0,"w":0,"b":0}');h=JSON.parse(localStorage.getItem('bk_h')||'[]')}catch(e){}
 $('#cont').hidden=!act;$('#cont').classList.toggle('hl',act);$('#play').classList.toggle('hl',!act);
 $('#cs').textContent=act?(SER.target?(en?'hand ':'queda ')+SER.round:(en?'game in progress':'mesa em andamento')):'';
 $('#onow').textContent=1;$('#oplay').textContent=(act?1:0)+' '+(en?'playing':'jogando');
 $('#stl').textContent=en?`hands ${st.g} \u00b7 wins ${st.w} \u00b7 losses ${st.g-st.w} \u00b7 best ${st.b}`:`quedas ${st.g} \u00b7 vit\u00f3rias ${st.w} \u00b7 derrotas ${st.g-st.w} \u00b7 melhor ${st.b}`;
 showCash();
 const l=h[0],nk=($('#nick').value.trim()||(en?'You':'Voc\u00ea')).toUpperCase();
 $('#hl').innerHTML=l?`<b>\u265b ${l.a>l.b?(en?nk+' TOPPLED THE BOTS':nk+' DERRUBOU OS ROB\u00d4S'):(en?'THE BOTS TOPPLED '+nk:'OS ROB\u00d4S DERRUBARAM '+nk)}</b><span>${l.a} ${en?'vs':'contra'} ${l.b}</span>`:`<b>\u265b ${en?'YOUR FIRST HAND AWAITS':'SUA PRIMEIRA M\u00c3O TE ESPERA'}</b><span>${en?'Play a hand to start the feed':'Jogue uma queda para abrir o hist\u00f3rico'}</span>`;
 $('#feed').innerHTML=`<h4>${en?'WHAT HAPPENED':'O QUE ROLOU'}</h4>`+(h.slice(0,4).map(x=>`<div><i class="${x.a>x.b?'ok':'no'}">${x.a>x.b?'\u2713':'\u2717'}</i><span>${x.a>x.b?(en?'You toppled the bots.':'Voc\u00ea derrubou os rob\u00f4s.'):(en?'The bots toppled you.':'Os rob\u00f4s derrubaram voc\u00ea.')} ${x.a} / ${x.b}</span><em>${ago(x.t)}</em></div>`).join('')||`<div><span>${en?'No hands played yet.':'Nenhuma queda jogada ainda.'}</span></div>`)}
