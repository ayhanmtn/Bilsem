// Dokunmatik joystick, koşma, kontrol boyutu ayarı
(()=>{
'use strict';
const Z=window.ZT;if(!Z)return;const {$,JOY,K}=Z,S=()=>Z.S;
const set=()=>{const s=S().set;if(s.joy==null)s.joy=matchMedia('(pointer:coarse)').matches;if(!(s.cs>=.7&&s.cs<=1.4))s.cs=1;return s};
const joy=$('joy'),knob=$('joyk');let pid=null;
function move(e){const r=joy.getBoundingClientRect(),R=r.width*.4;let x=(e.clientX-r.left-r.width/2)/R,y=-(e.clientY-r.top-r.height/2)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
 JOY.x=x;JOY.y=y;JOY.mag=Math.min(1,m);JOY.on=JOY.mag>.16;knob.style.transform='translate('+(x*R/(r.width/128)).toFixed(1)+'px,'+(-y*R/(r.width/128)).toFixed(1)+'px)'}
function end(){pid=null;JOY.x=JOY.y=JOY.mag=0;JOY.on=false;knob.style.transform='';joy.classList.remove('on')}
joy.addEventListener('pointerdown',e=>{e.preventDefault();if(pid!==null)return;pid=e.pointerId;try{joy.setPointerCapture(pid)}catch(_){}joy.classList.add('on');move(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===pid)move(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>joy.addEventListener(n,e=>{if(e.pointerId===pid)end()}));
joy.addEventListener('contextmenu',e=>e.preventDefault());joy.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
addEventListener('blur',()=>{end();JOY.shift=false});
const run=$('run');run.addEventListener('pointerdown',e=>{e.preventDefault();JOY.run=!JOY.run;run.classList.toggle('on',JOY.run);run.setAttribute('aria-pressed',JOY.run)});
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(e.key==='Shift')JOY.shift=true});addEventListener('keyup',e=>{if(e.key==='Shift')JOY.shift=false});
function apply(){const s=set();JOY.en=!!s.joy;document.body.classList.toggle('joy',JOY.en);if(!JOY.en)end();$('ctrl').style.setProperty('--cs',s.cs);
 document.querySelectorAll('#cjoy button').forEach(b=>b.classList.toggle('sel',(b.dataset.v==='1')===JOY.en));document.querySelectorAll('#cfly button').forEach(b=>b.classList.toggle('sel',(b.dataset.v==='1')===!!s.finv));$('csz').value=Math.round(s.cs*100);$('cszv').textContent=Math.round(s.cs*100)+'%'}
$('cjoy').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S().set.joy=b.dataset.v==='1';K.up=K.left=K.right=K.down=false;apply();Z.save()});
$('cfly').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S().set.finv=b.dataset.v==='1';apply();Z.save()});
$('csz').addEventListener('input',e=>{S().set.cs=+e.target.value/100;apply();Z.save()});
// tarayıcının kaydırma, yakınlaştırma ve metin seçme hareketleri oyunu bozmasın
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.card,.lp-card,#lobby,#sosyal'))e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());
apply();
})();
