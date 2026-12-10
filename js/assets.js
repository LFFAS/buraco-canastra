// Fundo do menu em arquivo: coloque assets/background.mp4 (ou .webm, .jpg, .png, .webp, .gif) e ele substitui o fundo animado Vice.
(()=>{const box=document.getElementById('vbg');if(!box)return;
 const use=el=>{el.className='vmedia';box.classList.add('custom');box.prepend(el)};
 const img=i=>{const T=['jpg','jpeg','png','webp','gif'];if(i>=T.length)return;const m=new Image();m.onload=()=>use(m);m.onerror=()=>img(i+1);m.src='assets/background.'+T[i]};
 const vid=i=>{const T=['mp4','webm'];if(i>=T.length)return img(0);const v=document.createElement('video');
  v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.preload='auto';
  v.oncanplay=()=>{use(v);v.play().catch(()=>{})};v.onerror=()=>vid(i+1);v.src='assets/background.'+T[i]};
 vid(0)})();
