// Sons sintetizados (Web Audio) e vibração. Sem arquivos de áudio: tudo é gerado no navegador.
const AU=(()=>{const s={on:1,vib:1,vol:60};try{Object.assign(s,JSON.parse(localStorage.getItem('bk_snd')||'{}'))}catch(e){}return s})();
let AC=null,VG=1;
function actx(){if(AC)return AC;try{const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}catch(e){}return AC}
['pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>{if(AC&&AC.state=='suspended')AC.resume()},{passive:true}));
function tone(f,t0,d,type='sine',v=.25,f2){const c=AC,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*VG),t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+d+.02)}
function noise(t0,d,f,q,v){const c=AC,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.value=v*VG;s.connect(fl);fl.connect(g);g.connect(c.destination);s.start(t0)}
const SFX={
 deal:t=>noise(t,.07,3200,.9,.6),
 pile:t=>{noise(t,.18,2400,.7,.6);noise(t+.08,.12,1800,.7,.4)},
 drop:t=>{tone(150,t,.12,'sine',.55,70);noise(t,.04,1500,1,.35)},
 meld:t=>{tone(523,t,.14,'triangle',.3);tone(659,t+.09,.18,'triangle',.3)},
 add:t=>tone(587,t,.14,'triangle',.28),
 canasta:t=>[523,659,784,1046].forEach((f,i)=>{tone(f,t+i*.09,.35,'sine',.28);tone(f*2,t+i*.09,.25,'sine',.09)}),
 err:t=>{tone(150,t,.12,'square',.15);tone(120,t+.13,.14,'square',.15)},
 turn:t=>{tone(660,t,.12,'sine',.22);tone(880,t+.1,.18,'sine',.22)},
 tick:t=>tone(1500,t,.025,'square',.06),
 coin:t=>{tone(1318,t,.09,'square',.09);tone(1760,t+.06,.16,'square',.09)},
 coins:t=>{for(let i=0;i<9;i++){const k=t+i*.12;tone(1200+i*80,k,.07,'square',.08);tone(1700+i*90,k+.04,.1,'sine',.12)}},
 buy:t=>{tone(988,t,.08,'square',.09);tone(1319,t+.07,.2,'square',.09)},
 eq:t=>tone(880,t,.06,'triangle',.2),
 win:t=>{tone(180,t,.45,'sawtooth',.1,1800);[220,277,330,440,554,659,880].forEach((f,i)=>{tone(f,t+.3+i*.08,.2,'square',.1);tone(f/2,t+.3+i*.08,.2,'sawtooth',.07)});[220,277,330,440].forEach(f=>tone(f,t+.95,.9,'sawtooth',.07));tone(55,t+.3,1.5,'sine',.3)},
 lose:t=>{tone(700,t,.9,'sawtooth',.1,60);[220,208,196,165].forEach((f,i)=>tone(f,t+.2+i*.22,i==3?.8:.26,'square',.08));tone(55,t+.2,1.1,'sine',.3)}};
const VIB={deal:12,pile:[10,30,10],drop:16,meld:[18,30,18],add:14,canasta:[30,40,30,40,70],err:[60,40,60],turn:28,win:[50,60,50,60,140],lose:[120,60,120],buy:[20,30,20]};
// Sons em arquivo: coloque assets/sounds/<nome>.mp3 (ou .ogg/.wav) e ele substitui o som sintetizado daquele nome.
const SND={};
Object.keys(SFX).forEach(n=>{const ext=['mp3','ogg','wav'],next=i=>{if(i>=ext.length)return;const a=new Audio();a.preload='auto';
 a.addEventListener('canplaythrough',()=>{SND[n]=a},{once:true});a.addEventListener('error',()=>next(i+1),{once:true});a.src='assets/sounds/'+n+'.'+ext[i]};next(0)});
function sfx(n,q=1){if(typeof SIM!='undefined'&&SIM)return;
 if(AU.on&&SND[n]){try{const a=SND[n].cloneNode();a.volume=Math.min(1,q*AU.vol/75);a.play().catch(()=>{})}catch(e){}}
 else if(AU.on&&SFX[n]){const c=actx();if(c){if(c.state=='suspended')c.resume();try{VG=q*AU.vol/100*1.6;SFX[n](c.currentTime+.01)}catch(e){}}}
 if(AU.vib&&q>=1&&VIB[n]&&navigator.vibrate)try{navigator.vibrate(VIB[n])}catch(e){}}
function sfxEv(ev){const q=ev.p?.55:1;if(ev.t=='d')sfx('deal',q);else if(ev.t=='t')sfx('pile',q);else if(ev.t=='x')sfx('drop',q);else if(ev.t=='m')sfx((ev.cs&&ev.cs.length>=3)?'meld':'add',q)}
document.addEventListener('click',e=>{if(e.target.closest('button,select'))sfx('tick')},true);
const saveSnd=()=>{try{localStorage.setItem('bk_snd',JSON.stringify(AU))}catch(e){}};
$('#snd').value=AU.on?'1':'0';$('#vib').value=AU.vib?'1':'0';$('#vol').value=AU.vol;
$('#snd').onchange=()=>{AU.on=+$('#snd').value;saveSnd();sfx('eq')};
$('#vib').onchange=()=>{AU.vib=+$('#vib').value;saveSnd();sfx('buy')};
$('#vol').oninput=()=>{AU.vol=+$('#vol').value;saveSnd()};$('#vol').onchange=()=>sfx('coin');
