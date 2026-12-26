// Uçuş fiziği: wingsuit ve jetpack. Saf hesap; ekran ve oyun durumuna dokunmaz, tek başına test edilir.
// f: {V hız, g uçuş açısı (yukarı +), st stall mı, stT stall süresi}; pitch: +1 burun aşağı, -1 burun yukarı.
(()=>{
'use strict';
const G=9.8,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const DIVE=-1.15,CLIMB=.8;// en dik dalış ~66°, en dik tırmanış ~46°
// kanat ayarı: v0 süzülme hızı, g0 süzülme açısı, vmax tam dalış hızı
function wingSpec(level,gold){const v0=15*(1+.06*((level||1)-1))*(gold?1.15:1),g0=gold?-.1:-.225,vmax=v0*2.05,k=G*Math.sin(-g0)/(v0*v0),ke=Math.max(0,(G*Math.sin(-DIVE)-k*vmax*vmax)/((vmax-v0)*(vmax-v0)));
 return{v0,g0,vmax,k,ke,stall:v0*(gold?.5:.55),warn:v0*(gold?.66:.74)}}
const startWing=(v,vy,s)=>({V:cl(v,s.v0*.75,s.vmax),g:cl(Math.asin(cl(vy/Math.max(v,1),-1,1)),-.7,-.3),st:false,stT:0,lost:0});
function wing(f,pitch,turn,dt,s){
 // enerji: burun aşağıda yerçekimi hızlandırır, yukarıda yavaşlatır; hava direnci her zaman yavaşlatır
 const over=Math.max(0,f.V-s.v0),drag=(s.k*f.V*f.V+s.ke*over*over*(f.g<-.3?1:.35))*(1+.35*turn*turn)*(f.g>0&&!f.st?.6:1);
 f.V=cl(f.V+(-G*Math.sin(f.g)-drag)*dt,3,s.vmax*1.05);
 if(!f.st&&f.V<s.stall&&f.g>-.2){f.st=true;f.stT=0}
 if(f.st){f.stT+=dt;// taşıma gücü bitti: burun kendiliğinden düşer, hız toplanana kadar kumanda yok
  f.g+=cl((DIVE*.95-f.g)*2.2,-1.5,1.5)*dt;if(f.stT>.8&&f.V>s.v0*.85)f.st=false}
 else{const tg=pitch>0?lerp(s.g0,DIVE,pitch):lerp(s.g0,CLIMB,-pitch),r=1.25*cl(f.V/s.v0,.45,1.25);f.g+=cl((tg-f.g)*2.6,-r,r)*dt}
 const mush=f.st?4*Math.min(1,f.stT*2.5):0;
 return{h:f.V*Math.cos(f.g),y:f.V*Math.sin(f.g)-mush,ctl:f.st?.15:cl(f.V/s.v0,.5,1.1),warn:!f.st&&f.V<s.warn&&f.g>-.2}}
const JK=.02,JG=4.9;
const startJet=(v,vy)=>({V:cl(v,4,28),g:cl(Math.atan2(vy,4),-.2,1),st:false,stT:0});
function jet(f,pitch,dt){
 // motor itişi var: stall olmaz. Dalışta toplanan hız yukarı çekince yükseklik kazandırır
 const T=pitch>0?2.25+8*pitch:2.25-3.5*pitch,tg=pitch>0?lerp(.2,-1.05,pitch):lerp(.2,1.22,-pitch);
 f.V=cl(f.V+(T-JG*Math.sin(f.g)-JK*f.V*f.V)*dt,2,30);f.g+=cl((tg-f.g)*3,-1.7,1.7)*dt;
 return{h:f.V*Math.cos(f.g),y:f.V*Math.sin(f.g),ctl:1,warn:false}}
window.ZFlight={wingSpec,startWing,wing,startJet,jet};
})();
