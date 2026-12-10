// Tela cheia: entra no primeiro toque ou tecla (os navegadores só permitem com um gesto do usuário) e tem botão para alternar.
const FSC=(()=>{
 const d=document,el=d.documentElement,get=()=>d.fullscreenElement||d.webkitFullscreenElement,
  can=!!(d.fullscreenEnabled||d.webkitFullscreenEnabled),
  pref=()=>{try{return localStorage.getItem('bk_fs')!=='0'}catch(e){return true}},
  set=v=>{try{localStorage.setItem('bk_fs',v?'1':'0')}catch(e){}},
  run=(f,o,a)=>{if(f)try{const r=f.call(o,a);r&&r.catch&&r.catch(()=>{})}catch(e){}};
 return{can,get,pref,set,enter:()=>run(el.requestFullscreen||el.webkitRequestFullscreen,el,{navigationUI:'hide'}),exit:()=>run(d.exitFullscreen||d.webkitExitFullscreen,d)}})();

function fsSync(){const on=!!FSC.get();
 document.querySelectorAll('.fsb').forEach(b=>{b.classList.toggle('on',on);b.title=on?'Sair da tela cheia':'Tela cheia';b.setAttribute('aria-pressed',on)})}
function fsToggle(){if(FSC.get()){FSC.set(0);FSC.exit()}else{FSC.set(1);FSC.enter()}}

if(!FSC.can)document.querySelectorAll('.fsb').forEach(b=>b.hidden=true);
else{
 document.addEventListener('click',e=>{if(e.target.closest('.fsb'))fsToggle()});
 ['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{FSC.set(!!FSC.get());fsSync()}));
 if(FSC.pref()&&!FSC.get()){
  const go=()=>{['pointerup','keydown'].forEach(e=>removeEventListener(e,go,true));if(FSC.pref()&&!FSC.get())FSC.enter()};
  ['pointerup','keydown'].forEach(e=>addEventListener(e,go,true))}
 fsSync()}
