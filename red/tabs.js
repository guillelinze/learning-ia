/* ---------- sections: the language network rests while another one is open ---------- */
const Tabs=(()=>{const L={c:Car,n:Num,p:Parque,b:Bichos},el={l:'nl',c:'nc',p:'np2',n:'nn',b:'nb'};let cur='l',was=false;
 function go(k){if(k===cur)return;const a=L[cur],b=L[k];if(a)a.hide();if(Mapa.on)Mapa.show(false);if(cur==='l'){was=!paused;if(was){paused=true;send({pause:true})}}cur=k;document.body.classList.toggle('car',k!=='l');document.body.dataset.t=k;for(const i in el)$(el[i]).setAttribute('aria-pressed',i===k);window.scrollTo(0,0);
  if(b){document.documentElement.style.setProperty('--ac',b.color);b.open()}else{if(was)play();size();dirty=true;if(Big.on)Big.show(true);else marks_();window.wakeQwen?.()}}
 for(const k in el)$(el[k]).onclick=()=>go(k);return{go,get on(){return L[cur]}}})();
