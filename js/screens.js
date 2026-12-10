// Telas auxiliares: primeira entrada, ranking, guia e configurações
const GUIDE={pt:['Objetivo: sua dupla (você e o parceiro) precisa fazer mais pontos que a dupla adversária.','Sua vez: compre uma carta do monte ou pegue o lixo, baixe jogos se puder e descarte uma carta.','Jogo: 3 ou mais cartas seguidas do mesmo naipe. O 2 é coringa (só um por jogo).','Canastra: 7 ou mais cartas. Limpa vale 200, suja 100, limpa de 13 cartas 500 e de Ás a Ás 1000.','Morto: 11 cartas, pego por quem esvazia a mão primeiro. Para bater é preciso uma canastra limpa.','Controles: toque numa carta para selecionar (ela sobe e fica amarela). Toque no campo para baixar o jogo e no lixo para descartar. Sem carta selecionada, o lixo mostra as cartas dele.','Dinheiro: você ganha jogando e gasta na Loja com texturas e cores.'],
 en:['Goal: your team (you and your partner) must score more points than the opposing team.','Your turn: draw a card from the stock or take the discard pile, meld if you can, then discard one card.','Meld: 3 or more consecutive cards of the same suit. The 2 is wild (only one per meld).','Canasta: 7 or more cards. Clean is worth 200, dirty 100, a clean 13-card one 500 and Ace to Ace 1000.','Dead hand: 11 cards, taken by whoever empties their hand first. Going out requires a clean canasta.','Controls: tap a card to select it (it rises and turns yellow). Tap the table to meld and the discard pile to discard. With no card selected, the pile shows its cards.','Money: you earn it by playing and spend it in the Shop on textures and colors.']};
const obCheck=()=>{$('#ob1n').disabled=!$('#obn').value.trim();$('#ob2n').disabled=!$('#obc').checked};
function initOnboarding(){let ok=0;try{ok=localStorage.getItem('bk_ok')}catch(e){}
 if(ok){$('#ob').hidden=true;return}
 $('#ob').hidden=false;$('#ob1').hidden=false;$('#ob2').hidden=true;$('#obn').value=$('#nick').value;obCheck()}
$('#obn').oninput=obCheck;$('#obc').onchange=obCheck;
$('#ob1b').onclick=()=>{$('#obn').value='';obCheck();$('#obn').focus()};
$('#ob1n').onclick=()=>{$('#ob1').hidden=true;$('#ob2').hidden=false};
$('#ob2b').onclick=()=>{$('#ob2').hidden=true;$('#ob1').hidden=false};
$('#obt').onclick=e=>{e.preventDefault();$('#obterms').hidden=!$('#obterms').hidden};
$('#ob2n').onclick=()=>{const n=$('#obn').value.trim().slice(0,14);$('#nick').value=n;try{localStorage.setItem('bk_nick',n);localStorage.setItem('bk_ok','1')}catch(e){}$('#ob').hidden=true;setLang(LANG)};
$('#rank').onclick=()=>{let h=[];try{h=JSON.parse(localStorage.getItem('bk_h')||'[]')}catch(e){}const en=LANG=='en';h.sort((x,y)=>y.a-x.a);
 $('#rkl').innerHTML=h.slice(0,10).map(x=>`<li><b>${x.a}</b> <span>${en?'vs':'contra'} ${x.b}</span><em>${ago(x.t)}</em></li>`).join('')||`<li>${en?'No hands played yet.':'Nenhuma queda jogada ainda.'}</li>`;$('#rk').hidden=false;i18n()};
$('#rkx').onclick=()=>$('#rk').hidden=true;
$('#gdb').onclick=()=>{$('#gdt').innerHTML=GUIDE[LANG].map(t=>`<p>${t}</p>`).join('');$('#gd').hidden=false};
$('#gdx').onclick=()=>$('#gd').hidden=true;
$('#cfb').onclick=()=>{$('#lng').value=LANG;$('#cfg').hidden=false};
$('#cfx').onclick=()=>$('#cfg').hidden=true;
['#dup'].forEach(id=>$(id).onclick=()=>{const s=$(id+' small');s.textContent='servidor ainda não disponível';i18n();setTimeout(()=>{s.textContent='em breve';i18n()},1800)});
TR.push(['Formato','Format'],['Dificuldade','Difficulty'],['Começar','Start'],['rivais fracos','weak rivals'],['todos iguais','all equal'],['todos muito bons','all very strong']);
