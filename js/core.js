// Utilitários e estado global

const $=s=>document.querySelector(s),S='♠♥♦♣',R=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],N=['Você','Oeste','Parceiro','Leste'];

let G,busy=0,SIM=0;

const sleep=ms=>SIM?Promise.resolve():new Promise(r=>setTimeout(r,ms));
