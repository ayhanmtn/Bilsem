// Paintball: bayrak kapmaca. Saha, silahlar, robotlar, maç kuralları ve sonuç tablosu.
// Maçı odadaki bir oyuncunun cihazı (hakem) yürütür ve durumu herkese yayar; hakem ayrılırsa sıradaki devralır.
(()=>{
'use strict';
const Z=window.ZT,PB=window.ZPB;if(!Z||!PB)return;
const {$,P,K,JOY,CAM,sr}=Z,S=()=>Z.S,V3=THREE.Vector3,TAU=Math.PI*2;
const CX=74,CZ=44,HX=26,HZ=17,FEE=250,GOAL=3,BASE=22.3,RESPAWN=5,DESK={x:104,z:30};
const COL=[0xffc81e,0xe0322a],NAME=['Sarı','Kırmızı'];
const GUNS=[
 {ad:'Klasik',ic:'🔫',tx:'Dengeli. Her menzilde iyi.',dmg:20,rate:3.5,use:1,spd:42,n:1,spr:.012,rng:45},
 {ad:'Seri',ic:'⚡',tx:'Çok hızlı atar, tek vuruşu zayıftır.',dmg:9,rate:9,use:1,spd:40,n:1,spr:.045,rng:34},
 {ad:'Pompalı',ic:'💥',tx:'7 boya birden. Yakında çok güçlü.',dmg:11,rate:1.15,use:4,spd:36,n:7,spr:.085,rng:17},
 {ad:'Keskin',ic:'🎯',tx:'Yavaş ama uzaktan yarı canı götürür.',dmg:55,rate:.8,use:3,spd:75,n:1,spr:0,rng:60}];
const BOTS=['Robot Can','Robot Ece','Robot Efe','Robot Mert','Robot Ada','Robot Su'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),r1=v=>Math.round(v*10)/10,num=v=>typeof v==='number'&&isFinite(v)?v:0;
const baseX=t=>CX+(t?BASE:-BASE);
const rng=s=>()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296};
const meId=()=>Z.room?Z.room.id:'ben';
// ================= SAHA =================
const WALLS=[];
const half=[[-18.3,0,.4,2.2,1.15,'kum'],[-19,-9,.4,2.4,1.9,'tahta'],[-18.5,10,1.6,.45,1.15,'kum'],[-15,-5,1,1,1.9,'kutu'],[-14,6,.45,1.8,1.9,'tahta'],[-14.5,13.5,1,1,1.9,'kutu'],[-13.5,-13,1.6,.7,1.3,'lastik'],[-10.5,1,.8,.8,1.5,'varil'],[-10,-8.5,.4,2,1.15,'kum'],[-9,10.5,1.7,.45,1.9,'tahta'],[-6,-13.5,1,1,1.9,'kutu'],[-5.5,5.5,.7,1.5,1.3,'lastik'],[-5,-5.6,1.5,.4,1.15,'kum'],[-3,14,.8,.8,1.5,'varil']];
half.forEach(o=>{WALLS.push(o);WALLS.push([-o[0],-o[1],o[2],o[3],o[4],o[5]])});
WALLS.push([0,-2.1,3,1,2.4,'konteyner'],[0,2.1,3,1,2.4,'konteyner'],[0,-9.5,.8,1.6,1.9,'kutu'],[0,9.5,.8,1.6,1.9,'kutu']);
const G=new THREE.Group();Z.world.add(G);
function build(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#b99a62';x.fillRect(0,0,256,256);for(let i=0;i<1500;i++){x.fillStyle=['rgba(90,66,34,.2)','rgba(230,205,150,.3)','rgba(120,140,70,.22)'][i%3];x.beginPath();x.arc(Math.random()*256,Math.random()*256,1+Math.random()*4,0,7);x.fill()}
 for(let i=0;i<46;i++){x.fillStyle=['rgba(255,200,30,.55)','rgba(224,50,42,.5)','rgba(42,157,255,.45)','rgba(80,200,90,.45)'][i%4];const a=Math.random()*256,b=Math.random()*256;for(let k=0;k<6;k++){x.beginPath();x.arc(a+(Math.random()-.5)*16,b+(Math.random()-.5)*16,1+Math.random()*4,0,7);x.fill()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,5);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ*2),new THREE.MeshLambertMaterial({map:t}));fl.rotation.x=-Math.PI/2;fl.position.set(CX,.035,CZ);fl.receiveShadow=true;G.add(fl);
 [0,1].forEach(k=>{const b=new THREE.Mesh(new THREE.CircleGeometry(2.8,36),new THREE.MeshLambertMaterial({color:COL[k]}));b.rotation.x=-Math.PI/2;b.position.set(baseX(k),.05,CZ);b.receiveShadow=true;G.add(b);
  const l=new THREE.Mesh(new THREE.PlaneGeometry(.25,HZ*2),new THREE.MeshBasicMaterial({color:COL[k]}));l.rotation.x=-Math.PI/2;l.position.set(CX+(k?17:-17),.045,CZ);G.add(l)});
 const mid=new THREE.Mesh(new THREE.PlaneGeometry(.2,HZ*2),new THREE.MeshBasicMaterial({color:0xffffff}));mid.rotation.x=-Math.PI/2;mid.position.set(CX,.045,CZ);G.add(mid);
 // engeller: tür başına tek InstancedMesh
 const L={box:[],sph:[],tor:[],cyl:[]},put=(k,px,py,pz,sx,sy,sz,col,ry,rx)=>L[k].push([px,py,pz,sx,sy,sz,col,ry||0,rx||0]),R=rng(77);
 for(const [u,v,w,d,h,tp] of WALLS){const X=CX+u,Zz=CZ+v;Z.OBST.push({x:X,z:Zz,hx:w+.3,hz:d+.3,hy:h,pb:1});
  if(tp==='kum'){const n=Math.max(2,Math.round(Math.max(w,d)*2/.75));for(let r=0;r<4;r++)for(let i=0;i<n;i++){const q=((i+.5+(r%2?.22:-.1))/n*2-1)*Math.max(w,d);put('sph',X+(w>d?q:0),.15+r*.29,Zz+(w>d?0:q),w>d?.46:.36,.2,w>d?.36:.46,R()<.5?0xcdb27a:0xbda068)}}
  else if(tp==='lastik'){const nx=Math.max(1,Math.round(w*2/1.05)),nz=Math.max(1,Math.round(d*2/1.05));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let r=0;r<5;r++)put('tor',X+((i+.5)/nx*2-1)*w,.14+r*.26,Zz+((j+.5)/nz*2-1)*d,.52,.52,.62,[0x1d1d20,0x26262a,r===4?(u<0?COL[0]:COL[1]):0x1d1d20][r%3===2||r===4?2:r%2],0,Math.PI/2)}
  else if(tp==='varil'){[[-.42,-.42],[.42,-.42],[0,.42]].forEach(([a,b],i)=>{put('cyl',X+a,h*.5,Zz+b,.42,h,.42,[0x2a6ad0,0xe07a1a,0x2fa86a][i]);[.3,.7].forEach(k=>put('cyl',X+a,h*k,Zz+b,.445,.06,.445,0xe8e8e8))})}
  else if(tp==='tahta'){const n=Math.round(Math.max(w,d)*2/.42);for(let i=0;i<n;i++){const q=((i+.5)/n*2-1)*Math.max(w,d);put('box',X+(w>d?q:0),h/2+(R()-.5)*.08,Zz+(w>d?0:q),w>d?.38:.16,h,w>d?.16:.38,[0xa87642,0x96663a,0xb98450][i%3])}
   [.4,1.4].forEach(y=>[-1,1].forEach(s=>put('box',X+(w>d?0:s*.13),y,Zz+(w>d?s*.13:0),w>d?w*2:.08,.16,w>d?.08:d*2,0x6e4826)))}
  else if(tp==='kutu'){put('box',X,h/2,Zz,w*2,h,d*2,u<0?0xd9a63a:u>0?0xc4593c:0x4a86b8);[-1,1].forEach(a=>[-1,1].forEach(b=>put('box',X+a*w,h/2,Zz+b*d,.14,h+.06,.14,0x5b3b1e)));[.07,h-.05].forEach(y=>{[-1,1].forEach(a=>{put('box',X,y,Zz+a*d,w*2+.1,.14,.12,0x5b3b1e);put('box',X+a*w,y,Zz,.12,.14,d*2+.1,0x5b3b1e)})})}
  else{put('box',X,h/2,Zz,w*2,h,d*2,v<0?0x2f7fb0:0x3a9a62);for(let i=0;i<9;i++)[-1,1].forEach(s=>put('box',X+(i/8*2-1)*w*.96,h/2,Zz+s*d,.12,h*.92,.1,v<0?0x276a94:0x2f8052))}}
 // çit
 for(let i=0;i<=13;i++)[-1,1].forEach(s=>put('cyl',CX-HX+i*4,2,CZ+s*HZ,.08,4,.08,0xf0f0f0));for(let i=1;i<9;i++)[-1,1].forEach(s=>put('cyl',CX+s*HX,2,CZ-HZ+i*HZ*2/9,.08,4,.08,0xf0f0f0));
 const geo={box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(1,8,6),tor:new THREE.TorusGeometry(.72,.28,6,14),cyl:new THREE.CylinderGeometry(1,1,1,12)},o=new THREE.Object3D(),C=new THREE.Color();o.rotation.order='YXZ';
 for(const k in L){const im=new THREE.InstancedMesh(geo[k],new THREE.MeshLambertMaterial(),L[k].length);L[k].forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.set(q[3],q[4],q[5]);o.rotation.set(q[8],q[7],0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,C.setHex(q[6]))});im.frustumCulled=false;im.castShadow=im.receiveShadow=true;G.add(im)}
 const nc=document.createElement('canvas');nc.width=nc.height=64;const n=nc.getContext('2d');n.strokeStyle='rgba(255,255,255,.75)';n.lineWidth=3;n.beginPath();n.moveTo(0,0);n.lineTo(64,64);n.moveTo(64,0);n.lineTo(0,64);n.stroke();
 const net=(w,px,pz,ry)=>{const q=new THREE.CanvasTexture(nc);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.repeat.set(w*1.2,4.8);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,4),new THREE.MeshBasicMaterial({map:q,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.6}));m.position.set(px,2,pz);m.rotation.y=ry;G.add(m)};
 [-1,1].forEach(s=>{net(HX*2,CX,CZ+s*HZ,0);net(HZ*2,CX+s*HX,CZ,Math.PI/2);Z.OBST.push({x:CX,z:CZ+s*HZ,hx:HX+.3,hz:.35,hy:9,pb:2},{x:CX+s*HX,z:CZ,hx:.35,hz:HZ+.3,hy:9,pb:2})});
 // danışma kulübesi ve tabelalar
 const M=c=>new THREE.MeshLambertMaterial({color:c}),k=new THREE.Group();k.position.set(DESK.x,0,DESK.z);const bx=(w,h,d,c,X,Y,Q)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(X,Y,Q);k.add(m)};
 bx(3,1.05,.7,0x3a3a44,0,.52,0);bx(3.2,.1,.95,0xffffff,0,1.1,0);[-1.45,1.45].forEach(q=>bx(.12,3,.12,0xffffff,q,1.5,.9));[-1.45,1.45].forEach(q=>bx(.12,3,.12,0xffffff,q,1.5,-.3));bx(1.7,.14,1.8,COL[0],-.85,3.05,.3);bx(1.7,.14,1.8,COL[1],.85,3.05,.3);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1),new THREE.MeshBasicMaterial({map:Z.signTex('PAINTBALL','#22223a','#ffd23a',512,122,78),side:THREE.DoubleSide}));sg.position.set(0,3.75,.2);k.add(sg);k.rotation.y=Math.PI;Z.shadowAll(k);G.add(k);Z.OBST.push({x:DESK.x,z:DESK.z,hx:1.8,hz:.7,hy:3,pb:2});
 const bg=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.8),new THREE.MeshBasicMaterial({map:Z.signTex('PAINTBALL ↑','#e0322a','#fff',512,120,66),side:THREE.DoubleSide}));bg.position.set(108.5,2.6,3);bg.rotation.y=-Math.PI/2;G.add(bg);const pl=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.6,6),M(0x333333));pl.position.set(108.5,1.3,3);G.add(pl);
}
build();
// canlı skor panosu
const bc=document.createElement('canvas');bc.width=640;bc.height=360;const btx=new THREE.CanvasTexture(bc),bmat=new THREE.MeshBasicMaterial({map:btx}),bgeo=new THREE.PlaneGeometry(8,4.5);
[-1,1].forEach(e=>[-1,1].forEach(f=>{const m=new THREE.Mesh(bgeo,bmat);m.position.set(CX+e*(HX+.6)+f*.03,6.6,CZ);m.rotation.y=f*Math.PI/2;G.add(m)}));
let bKey='';
function drawBoard(){const R=rows(),key=JSON.stringify([st.ph,st.s,R.map(r=>[r.n,r.t,r.k,r.c])]);if(key===bKey)return;bKey=key;const x=bc.getContext('2d');x.fillStyle='#15152c';x.fillRect(0,0,640,360);x.fillStyle='#ffc81e';x.fillRect(0,0,320,92);x.fillStyle='#e0322a';x.fillRect(320,0,320,92);x.textAlign='center';x.textBaseline='middle';x.font='bold 58px sans-serif';x.fillStyle='#2a1a00';x.fillText('SARI '+st.s[0],160,48);x.fillStyle='#fff';x.fillText(st.s[1]+' KIRMIZI',480,48);x.font='bold 30px sans-serif';
 [0,1].forEach(t=>{const q=R.filter(r=>r.t===t).slice(0,6);x.fillStyle='#fff';q.forEach((r,i)=>{x.textAlign='left';x.fillText(r.n,18+t*320,124+i*40,220);x.textAlign='right';x.fillText('🚩'+r.c,302+t*320,124+i*40)})});if(!R.length){x.textAlign='center';x.fillText('Oyuncu bekleniyor',320,220)}btx.needsUpdate=true}
// ================= BAYRAKLAR, SİLAHLAR =================
const flags=[0,1].map(t=>{const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.4,8),m(0xf4f4f4));p.position.y=1.2;g.add(p);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.72,6,1),m(COL[t]));f.position.set(.6,2,0);g.add(f);
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,16,16,1,true),new THREE.MeshBasicMaterial({color:COL[t],transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));b.position.y=8;g.add(b);g.position.set(baseX(t),0,CZ);G.add(g);return{g,f,b}});
function makeGun(w){const g=new THREE.Group(),d=new THREE.MeshLambertMaterial({color:0x26262c}),q=new THREE.MeshLambertMaterial({color:[0x2a9dff,0x35b957,0xe07a1a,0xa855f7][w]}),add=(geo,m,x,y,z,rx)=>{const e=new THREE.Mesh(geo,m);e.position.set(x,y,z);if(rx)e.rotation.x=rx;g.add(e)};const len=[.55,.5,.7,1][w];
 add(new THREE.BoxGeometry(.09,.13,.4),q,0,0,0);add(new THREE.CylinderGeometry(w===2?.045:.028,w===2?.045:.028,len,10),d,0,.03,.2+len/2,Math.PI/2);add(new THREE.BoxGeometry(.06,.18,.08),d,0,-.13,-.1);add(new THREE.SphereGeometry(.11,12,10),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.8}),0,.17,.03);if(w===1)add(new THREE.BoxGeometry(.06,.24,.09),d,0,-.16,.1);if(w===3)add(new THREE.CylinderGeometry(.035,.035,.24,10),d,0,.12,.2,Math.PI/2);g.position.set(-.16,1.28,.5);return g}
PB.arms=lm=>{sr(lm.armL.sh,1.45,0,-.42);sr(lm.armR.sh,1.4,0,.12);sr(lm.armL.el,.25,0,0);sr(lm.armR.el,.35,0,0)};
function setGun(o,m,w){if(o.gunW===w)return;o.gunW=w;if(o.gun){m.remove(o.gun);o.gun=null}if(w!=null){o.gun=makeGun(w);m.add(o.gun)}}
const pbOf=o=>{const q=o&&o.p&&o.p.pb;return q&&typeof q==='object'&&(q.t===0||q.t===1)?q:null};
PB.peerGun=(o,cd)=>{const q=pbOf(o);setGun(o,o.m,q&&cd<120?clamp(q.w|0,0,3):null)};
// ================= DURUM =================
const fresh=()=>({id:'',ph:'w',r:0,s:[0,0],f:[[0,'',baseX(0),CZ,0],[0,'',baseX(1),CZ,0]],w:-1,hu:0,el:0});
let st=fresh(),host=false,noClaim=0,hidden=false,botArr=null;const bots=new Array(6).fill(null),botView=new Array(6).fill(null);
const me={t:0,hp:100,ammo:0,k:0,d:0,c:0,w:0,al:true,b:0,m:'',cool:0,inv:0,re:0,by:'',done:''};let myGun={},fire=false,shown=false,tabHold=false,hitT=0,hurtT=0,trig=false;
PB.color=()=>COL[me.t];
const myKey=()=>PB.on?{t:me.t,hp:Math.round(me.hp),al:me.al?1:0,k:me.k,d:me.d,c:me.c,w:me.w,b:me.b}:null;
PB.pres=()=>({pb:myKey(),pm:PB.on&&host&&!hidden?st:null,bt:PB.on&&host&&!hidden?botPack():null});
const botPack=()=>{let any=false;const a=bots.map(b=>b?(any=true,[r1(b.x),r1(b.z),r1(b.h),Math.max(0,Math.round(b.hp)),b.al?1:0,b.k,b.d,b.c,b.w]):0);return any?a:null};
const peers=()=>[...Z.peersMap].map(([id,o])=>({id,o,q:pbOf(o)})).filter(x=>x.q);
// yayılan duruma güvenme: biçimini denetle
function readState(v){if(!v||typeof v!=='object'||!Array.isArray(v.s)||!Array.isArray(v.f)||!'wcpe'.includes(v.ph)||typeof v.id!=='string')return null;
 return{id:v.id.slice(0,12),ph:v.ph,r:clamp(num(v.r),0,99),s:[0,1].map(i=>clamp(num(v.s[i])|0,0,GOAL)),f:[0,1].map(i=>{const q=Array.isArray(v.f[i])?v.f[i]:[];return[clamp(num(q[0])|0,0,2),String(q[1]||'').slice(0,14),clamp(num(q[2])||baseX(i),CX-HX,CX+HX),clamp(num(q[3])||CZ,CZ-HZ,CZ+HZ),num(q[4])]}),w:clamp(num(v.w)|0,-1,1),hu:v.hu?1:0,el:clamp(num(v.el),0,9999)}}
const rank={w:0,c:1,e:2,p:3};
function netState(dt){
 let best=null;for(const x of peers()){const v=readState(x.o.p.pm);if(v&&(!best||rank[v.ph]>rank[best.v.ph]||(rank[v.ph]===rank[best.v.ph]&&x.id<best.id)))best={id:x.id,v,o:x.o}}
 if(host&&PB.on&&!hidden){if(best&&(rank[best.v.ph]>rank[st.ph]||(rank[best.v.ph]===rank[st.ph]&&best.id<meId()))){host=false;bots.fill(null)}else return}
 if(best){noClaim=0;adopt(best.v);botArr=Array.isArray(best.o.p.bt)?best.o.p.bt:null;return}
 noClaim+=dt;if(noClaim<1.2)return;const ps=peers();
 if(PB.on&&!hidden&&ps.every(x=>meId()<x.id||noClaim>4)){host=true;noClaim=0;if(!st.id||(!ps.length&&st.ph==='w'))st=Object.assign(fresh(),{id:ZNet.rid(6)});
  // önceki hakemin robotlarını kaldığı yerden al
  if(botArr)botArr.slice(0,6).forEach((a,i)=>{if(Array.isArray(a)){const b=newBot(i);b.x=num(a[0])||b.x;b.z=num(a[1])||b.z;b.hp=num(a[3]);b.al=!!a[4];if(!b.al)b.re=RESPAWN;b.k=num(a[5]);b.d=num(a[6]);b.c=num(a[7]);bots[i]=b}});botArr=null}
 else if(!PB.on&&!ps.length&&noClaim>2){st=fresh();botArr=null}}
let lastPh='w',lastS=[0,0],lastF=[0,0];
function adopt(v){st=v}
// ================= HAREKET, KAMERA, ATEŞ =================
const pit=()=>clamp(-CAM.pitch-.03,-.6,.5);
function look(){if(CAM.yaw){P.h=Z.angDiff(P.h-CAM.yaw,0);CAM.yaw=0}CAM.pitch=clamp(CAM.pitch,-.5,.55);CAM.zoom=1}
function axes(){let x=0,y=0;if(JOY.en&&JOY.on){x=JOY.x;y=JOY.y}else{x=(K.right?1:0)-(K.left?1:0);y=(K.up?1:0)-(K.down?1:0);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}}return[x,y]}
PB.move=dt=>{if(PB.dead){P.moving=false;return}const [x,y]=axes(),m=Math.hypot(x,y);P.moving=m>.05;P.runs=(JOY.run||JOY.shift)&&P.en>1&&y>.3;if(P.runs)P.en=Math.max(0,P.en-17*dt);if(!P.moving)return;
 const sp=(P.runs?8:5.6)*(carrying()?.88:1),c=Math.cos(P.h),s=Math.sin(P.h);P.pos.x+=(c*y-s*x)*sp*dt;P.pos.z+=(s*y+c*x)*sp*dt};
PB.jump=()=>{if(P.en<4)return;const [x,y]=axes(),sp=P.runs?8:5.6,c=Math.cos(P.h),s=Math.sin(P.h);P.mode='air';P.chute=P.wing=P.jetOn=false;P.vel.set((c*y-s*x)*sp,7.6,(s*y+c*x)*sp);Z.beep(400,.08,'triangle')};
PB.air=dt=>{const [x,y]=axes(),c=Math.cos(P.h),s=Math.sin(P.h);P.vel.x+=(c*y-s*x)*7*dt;P.vel.z+=(s*y+c*x)*7*dt;const v=Math.hypot(P.vel.x,P.vel.z);if(v>8.2){P.vel.x*=8.2/v;P.vel.z*=8.2/v}};
const fw=new V3(),rt=new V3();
PB.cam=()=>{look();const p=pit(),c=Math.cos(p);fw.set(Math.cos(P.h)*c,Math.sin(p),Math.sin(P.h)*c);rt.set(-Math.sin(P.h),0,Math.cos(P.h));Z.camPiv.copy(P.pos).y+=1.62;Z.want.copy(Z.camPiv).addScaledVector(fw,-3.9).addScaledVector(rt,.75);Z.want.y=Math.max(.6,Z.want.y+.35);Z.wantL.copy(Z.want).addScaledVector(fw,20);return true};
const solidAt=(x,y,z)=>{if(y<.04)return 1;for(const o of Z.OBST){if(!o.pb||y>o.hy)continue;if(Math.abs(x-o.x)<o.hx-.27&&Math.abs(z-o.z)<o.hz-.27)return o}return 0};
function clear(ax,ay,az,bx,by,bz){const d=Math.hypot(bx-ax,by-ay,bz-az),n=Math.ceil(d/.4);for(let i=1;i<n;i++){const t=i/n;if(solidAt(ax+(bx-ax)*t,ay+(by-ay)*t,az+(bz-az)*t))return false}return true}
// hedefler: rakip takımın ayakta olan herkesi
function targets(t){const a=[];if(PB.on&&me.al&&me.t!==t)a.push({id:meId(),me:1,x:P.pos.x,y:P.pos.y,z:P.pos.z});for(const x of peers())if(x.q.al&&x.q.t!==t)a.push({id:x.id,x:x.o.m.position.x,y:x.o.m.position.y,z:x.o.m.position.z});
 for(let i=0;i<6;i++){const b=botAt(i);if(b&&b.al&&(i<3?0:1)!==t)a.push({id:'b'+i,x:b.x,y:0,z:b.z})}return a}
const muz=new V3(),aim=new V3(),dir=new V3();
function shoot(){
 const g=GUNS[me.w];if(me.ammo<=0){if(!trig){Z.toast('Boya mermin bitti! Üssünden doldur');Z.beep(140,.1,'square')}trig=true;me.cool=.4;return}
 me.cool=1/g.rate;me.ammo=Math.max(0,me.ammo-g.use);rt.set(-Math.sin(P.h),0,Math.cos(P.h));const p=pit(),c=Math.cos(p);fw.set(Math.cos(P.h)*c,Math.sin(p),Math.sin(P.h)*c);
 const org=Z.camera.position;muz.copy(P.pos).addScaledVector(rt,.17);muz.y+=1.32;muz.x+=Math.cos(P.h)*.55;muz.z+=Math.sin(P.h)*.55;
 aim.copy(org).addScaledVector(fw,g.rng);const T=targets(me.t);for(let d=4.2;d<g.rng;d+=.4){const x=org.x+fw.x*d,y=org.y+fw.y*d,z=org.z+fw.z*d;if(solidAt(x,y,z)||T.some(t=>Math.hypot(t.x-x,t.z-z)<.6&&y>t.y&&y<t.y+1.9)){aim.set(x,y,z);break}}
 // dokunmatikte küçük nişan yardımı
 const touch=matchMedia('(pointer:coarse)').matches;let bd=touch?.13:.045;for(const t of T){dir.set(t.x-org.x,t.y+1.05-org.y,t.z-org.z);const L=dir.length();if(L>g.rng)continue;const a=dir.angleTo(fw);if(a<bd&&clear(muz.x,muz.y,muz.z,t.x,t.y+1.05,t.z)){bd=a;aim.set(t.x,t.y+1.05,t.z)}}
 dir.copy(aim).sub(muz);const L=dir.length();if(L<.5)dir.copy(fw);dir.normalize();dir.y+=L*3/(2*g.spd*g.spd);dir.normalize();
 const seed=(Math.random()*1e9)|0;spawn(me.w,me.t,muz,dir,seed,true,null);PB.kick=1;
 if(Z.room&&Z.peersMap.size)Z.room.emit('ps',[me.w,r2(muz.x),r2(muz.y),r2(muz.z),r3(dir.x),r3(dir.y),r3(dir.z),seed,-1]);snd(me.w,1)}
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
function snd(w,v){Z.beep([330,420,150,240][w],[.06,.04,.14,.16][w],w===2?'sawtooth':'square',.05*v)}
// ---- boya topları ----
const MAXB=160,balls=[],bm=new THREE.InstancedMesh(new THREE.SphereGeometry(.085,8,6),new THREE.MeshLambertMaterial(),MAXB),MAXD=260,dm=new THREE.InstancedMesh(new THREE.CircleGeometry(1,12),new THREE.MeshBasicMaterial({transparent:true,opacity:.92,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}),MAXD),ob=new THREE.Object3D(),cc=new THREE.Color();let dn=0;
[bm,dm].forEach(m=>{m.frustumCulled=false;m.setColorAt(0,cc.setHex(0xffffff));m.count=0;G.add(m)});
function spawn(w,t,o,d,seed,own,bot){const g=GUNS[w],R=rng(seed||1);for(let i=0;i<g.n&&balls.length<MAXB;i++){const v=d.clone();v.x+=(R()-.5)*2*g.spr;v.y+=(R()-.5)*2*g.spr;v.z+=(R()-.5)*2*g.spr;v.normalize().multiplyScalar(g.spd);balls.push({p:o.clone(),v,w,t,own,bot,l:0})}}
function splat(x,y,z,nx,ny,nz,col,big){ob.position.set(x+nx*.03,y+ny*.03,z+nz*.03);ob.lookAt(x+nx,y+ny,z+nz);const s=(big?.2:.13)+Math.random()*.12;ob.scale.set(s*(.8+Math.random()*.5),s,1);ob.updateMatrix();const i=dn%MAXD;dm.setMatrixAt(i,ob.matrix);dm.setColorAt(i,cc.setHex(col));dn++;dm.count=Math.min(dn,MAXD);dm.instanceMatrix.needsUpdate=true;dm.instanceColor.needsUpdate=true}
const tmp=new V3();let hits=new Map();
function ballsUpdate(dt){
 const T=[targets(0),targets(1)];hits.clear();
 for(let i=balls.length-1;i>=0;i--){const b=balls[i],g=GUNS[b.w];let dead=false;const n=Math.max(1,Math.ceil(g.spd*dt/.3)),h=dt/n;
  for(let k=0;k<n&&!dead;k++){b.v.y-=3*h;const ox=b.p.x,oz=b.p.z;b.p.addScaledVector(b.v,h);b.l+=g.spd*h;const {x,y,z}=b.p;
   for(const t of T[b.t])if(Math.hypot(t.x-x,t.z-z)<.52&&y>t.y&&y<t.y+1.9){dead=true;Z.sparkle(tmp.set(x,y,z).clone(),COL[b.t],10,2.6,.45);if(b.own){const key=t.id+'|'+(b.bot==null?'':b.bot);hits.set(key,(hits.get(key)||0)+g.dmg*(b.bot==null?1:.55))}break}
   if(dead)break;const s=solidAt(x,y,z);if(s){dead=true;let nx=0,ny=0,nz=0;if(s===1||y>s.hy-.12)ny=1;else{const ax=s.hx-.27-Math.abs(ox-s.x),az=s.hz-.27-Math.abs(oz-s.z);if(ax<az)nx=Math.sign(ox-s.x)||1;else nz=Math.sign(oz-s.z)||1}splat(x-b.v.x*h*.5,s===1?.05:y,z-b.v.z*h*.5,nx,ny,nz,COL[b.t],b.w===3);if(Math.random()<.6)Z.sparkle(tmp.set(x,Math.max(.1,y),z).clone(),COL[b.t],5,1.8,.35)}
   if(b.l>g.rng)dead=true}
  if(dead)balls.splice(i,1)}
 bm.count=balls.length;balls.forEach((b,i)=>{ob.position.copy(b.p);ob.rotation.set(0,0,0);ob.scale.setScalar(b.w===3?1.4:1);ob.updateMatrix();bm.setMatrixAt(i,ob.matrix);bm.setColorAt(i,cc.setHex(COL[b.t]))});if(balls.length){bm.instanceMatrix.needsUpdate=true;bm.instanceColor.needsUpdate=true}
 for(const [k,d] of hits){const [to,by]=k.split('|');deal(to,d,by===''?null:+by)}}
function deal(to,d,bot){d=Math.round(d);if(bot==null){hitT=.18;Z.beep(1200,.04,'sine',.06)}if(st.ph!=='p')return;
 if(to===meId())return wound(d,bot==null?meId():'b'+bot);
 if(to[0]==='b'&&to.length===2&&host)return botHit(+to[1],d,bot==null?meId():'b'+bot);
 if(Z.room)Z.room.emit('ph',[to,d,bot==null?-1:bot])}
function nameOf(id){if(id===meId())return Z.cleanName(S().nick);if(/^b[0-5]$/.test(id))return BOTS[+id[1]];const o=Z.peersMap.get(id);return o?o.name:'?'}
function feed(by,v){const f=$('feed'),d=document.createElement('div');const b=document.createElement('b');b.textContent=nameOf(by);d.append(b,' 🎨 '+nameOf(v));f.append(d);while(f.children.length>3)f.firstChild.remove();setTimeout(()=>d.remove(),4000)}
function wound(d,by){if(!me.al||me.inv>0||!PB.on||st.ph!=='p')return;me.hp-=d;hurtT=.35;Z.beep(170,.12,'sawtooth',.06);if(me.hp>0)return;me.hp=0;me.al=false;PB.dead=true;me.d++;me.re=RESPAWN;me.by=by;fire=false;Z.releaseKeys();if(P.mode==='air'){P.mode='ground';P.pos.y=0}
 credit(by);feed(by,meId());if(Z.room)Z.room.emit('pk',[by,-1])}
function credit(by){if(by===meId()){me.k++;S().st.pbk=num(S().st.pbk)+1;Z.pop('Boyadın!')}else if(host&&/^b[0-5]$/.test(by)&&bots[+by[1]])bots[+by[1]].k++}
function bind(r){
 const okp=p=>{const o=Z.peersMap.get(p.peer),q=pbOf(o);return q?{o,q}:null};
 r.on('ps',(d,p)=>{const x=okp(p);if(!x||!Array.isArray(d)||d.length<9||!d.every(v=>typeof v==='number'&&isFinite(v)))return;const w=clamp(d[0]|0,0,3),b=d[8]|0,t=b<0?x.q.t:b<3?0:1;tmp.set(d[4],d[5],d[6]);if(tmp.lengthSq()<.5)return;spawn(w,t,new V3(d[1],d[2],d[3]),tmp.clone().normalize(),d[7]|0,false,null);const dd=Math.hypot(d[1]-P.pos.x,d[3]-P.pos.z);if(dd<45)snd(w,.6*(1-dd/45))});
 r.on('ph',(d,p)=>{const x=okp(p);if(!x||!Array.isArray(d)||typeof d[0]!=='string'||st.ph!=='p')return;const dmg=clamp(num(d[1]),0,80),b=d[2]|0,t=b<0?x.q.t:b<3?0:1,by=b<0?p.peer:'b'+clamp(b,0,5);if(d[0]===meId()){if(PB.on&&t!==me.t)wound(dmg,by)}else if(host&&/^b[0-5]$/.test(d[0])&&(+d[0][1]<3?0:1)!==t)botHit(+d[0][1],dmg,by)});
 r.on('pk',(d,p)=>{const x=okp(p);if(!x||!Array.isArray(d))return;const by=String(d[0]).slice(0,14),b=d[1]|0;credit(by);feed(by,b<0?p.peer:'b'+clamp(b,0,5))})}
let bound=null;
// ================= ROBOTLAR (yalnız hakemde çalışır) =================
const NW=HX*2,NH=HZ*2,cell=(x,z)=>clamp(Math.floor(x-(CX-HX)),0,NW-1)+clamp(Math.floor(z-(CZ-HZ)),0,NH-1)*NW,cx=i=>CX-HX+(i%NW)+.5,cz=i=>CZ-HZ+((i/NW)|0)+.5;
const free=new Uint8Array(NW*NH);for(let i=0;i<free.length;i++){const x=cx(i),z=cz(i);free[i]=Z.OBST.some(o=>o.pb&&Math.abs(x-o.x)<o.hx+.12&&Math.abs(z-o.z)<o.hz+.12)?0:1}
const flow=new Map();
function field(g){let f=flow.get(g);if(f)return f;if(flow.size>60)flow.clear();f=new Int16Array(NW*NH).fill(-1);let q=[g];f[g]=0;while(q.length){const n=[];for(const i of q){const x=i%NW;for(const [d,ok] of [[1,x<NW-1],[-1,x>0],[NW,i+NW<f.length],[-NW,i>=NW]]){const j=i+d;if(ok&&f[j]<0&&free[j]){f[j]=f[i]+1;n.push(j)}}}q=n}flow.set(g,f);return f}
function newBot(i){const t=i<3?0:1;return{i,t,x:baseX(t)+(t?1.5:-1.5),z:CZ+(i%3-1)*3,h:t?Math.PI:0,hp:100,al:true,re:0,k:0,d:0,c:0,w:[0,1,2][i%3],cool:1+Math.random(),side:(i%3-1)*8,via:true,inv:2,aimT:0}}
const botAt=i=>{if(host)return bots[i];const a=botArr&&botArr[i];return Array.isArray(a)?{x:num(a[0]),z:num(a[1]),h:num(a[2]),hp:num(a[3]),al:!!a[4],k:num(a[5])|0,d:num(a[6])|0,c:num(a[7])|0,w:clamp(num(a[8])|0,0,3)}:null};
function botHit(i,d,by){const b=bots[i];if(!b||!b.al||b.inv>0||st.ph!=='p')return;b.hp-=d;if(b.hp>0)return;b.hp=0;b.al=false;b.d++;b.re=RESPAWN;credit(by);feed(by,'b'+i);if(Z.room)Z.room.emit('pk',[by,i])}
function goTo(b,gx,gz,sp,dt){const f=field(cell(gx,gz)),c=cell(b.x,b.z),x=c%NW;let bi=-1,bv=f[c]<0?9999:f[c];for(const [d,ok] of [[1,x<NW-1],[-1,x>0],[NW,1],[-NW,1],[NW+1,x<NW-1],[NW-1,x>0],[1-NW,x<NW-1],[-NW-1,x>0]]){const j=c+d;if(!ok||j<0||j>=f.length||f[j]<0||f[j]>=bv)continue;if((d===NW+1||d===NW-1||d===1-NW||d===-NW-1)&&!(free[c+(Math.abs(d)>NW-2&&d>0?NW:-NW)]&&free[c+((d===NW+1||d===1-NW)?1:-1)]))continue;bv=f[j];bi=j}
 let tx=gx,tz=gz;if(bi>=0&&f[c]>1){tx=cx(bi);tz=cz(bi)}const dx=tx-b.x,dz=tz-b.z,d=Math.hypot(dx,dz);if(d<.05)return;const m=Math.min(d,sp*dt);b.x+=dx/d*m;b.z+=dz/d*m;b.mh=Math.atan2(dz,dx)}
function botsUpdate(dt){
 for(const b of bots){if(!b)continue;b.inv=Math.max(0,b.inv-dt);if(!b.al){if((b.re-=dt)<=0){const n=newBot(b.i);Object.assign(b,{x:n.x,z:n.z,h:n.h,hp:100,al:true,inv:2,via:true})}continue}if(st.ph!=='p')continue;
  const id='b'+b.i,ef=st.f[1-b.t],of=st.f[b.t],car=ef[1]===id;let gx,gz;
  if(car){gx=baseX(b.t);gz=CZ}else if(of[0]===1&&b.i%3!==0){gx=of[2];gz=of[3]}else if(of[0]===2&&b.i%3===1){gx=of[2];gz=of[3]}else if(ef[0]===1){gx=ef[2];gz=ef[3]+(b.i%3-1)*2}else{gx=ef[2];gz=ef[3];if(b.via&&b.side){gx=CX;gz=CZ+b.side*1.6;if(Math.hypot(b.x-gx,b.z-gz)<2.5)b.via=false}}
  gz=clamp(gz,CZ-HZ+1,CZ+HZ-1);{const c=cell(gx,gz);if(!free[c]){let best=-1,bd=1e9;for(let i=0;i<free.length;i++)if(free[i]){const d=Math.hypot(cx(i)-gx,cz(i)-gz);if(d<bd){bd=d;best=i}}gx=cx(best);gz=cz(best)}}
  let tg=null,td=22;for(const t of targets(b.t)){const d=Math.hypot(t.x-b.x,t.z-b.z);if(d<td&&clear(b.x,1.3,b.z,t.x,t.y+1.05,t.z)){td=d;tg=t}}
  goTo(b,gx,gz,car?4.3:tg?2.9:4.6,dt);b.aimT=tg?b.aimT+dt:0;const w=tg?Math.atan2(tg.z-b.z,tg.x-b.x):b.mh==null?b.h:b.mh;b.h=Z.angDiff(b.h+Z.angDiff(w,b.h)*(1-Math.exp(-dt*7)),0);
  b.cool-=dt;const g=GUNS[b.w];if(tg&&b.aimT>.5&&b.cool<=0&&td<g.rng*.9){b.cool=(1/g.rate)*(1.7+Math.random()*.9);const o=new V3(b.x+Math.cos(b.h)*.6,1.3,b.z+Math.sin(b.h)*.6),v=new V3(tg.x,tg.y+1,tg.z).sub(o);v.x+=(Math.random()-.5)*td*.13;v.y+=(Math.random()-.5)*td*.09;v.z+=(Math.random()-.5)*td*.13;v.normalize();v.y+=td*3/(2*g.spd*g.spd);v.normalize();const sd=(Math.random()*1e9)|0;spawn(b.w,b.t,o,v,sd,true,b.i);const dd=Math.hypot(o.x-P.pos.x,o.z-P.pos.z);if(dd<45)snd(b.w,.5*(1-dd/45));if(Z.room&&Z.peersMap.size)Z.room.emit('ps',[b.w,r2(o.x),1.3,r2(o.z),r3(v.x),r3(v.y),r3(v.z),sd,b.i])}}}
function viewBots(dt){const near=Math.hypot(P.pos.x-CX,P.pos.z-CZ)<140&&P.pos.y<90;for(let i=0;i<6;i++){const b=botAt(i);let v=botView[i];if(!b||!near){if(v)v.m.visible=false;continue}
  if(!v){const m=Z.makePlayer(true);m.rotation.order='YXZ';Z.shadowAll(m);m.userData.shirt.color.setHex(COL[i<3?0:1]);const tag=Z.nameSprite(BOTS[i]);m.add(tag);Z.world.add(m);v=botView[i]={m,ph:0,sp:0};m.position.set(b.x,0,b.z)}
  const m=v.m,u=m.userData,lm=u.limbs;m.visible=true;setGun(v,m,b.w);const ox=m.position.x,oz=m.position.z,k=Math.hypot(b.x-ox,b.z-oz)>6?1:1-Math.exp(-dt*(host?30:10));m.position.x+=(b.x-ox)*k;m.position.z+=(b.z-oz)*k;v.sp+=(Math.hypot(m.position.x-ox,m.position.z-oz)/Math.max(dt,.001)-v.sp)*Math.min(1,dt*10);m.rotation.y+=Z.angDiff(Math.PI/2-b.h,m.rotation.y)*Math.min(1,dt*10);Z.syncPose(1-Math.exp(-dt*10));
  if(!b.al){m.rotation.x+=(-Math.PI/2-m.rotation.x)*Math.min(1,dt*9);m.position.y=.18;continue}m.rotation.x=0;m.position.y=0;const mv=v.sp>.6;if(mv)v.ph+=dt*10;const s=Math.sin(v.ph),c=Math.cos(v.ph);sr(u.body,mv?.1:0,0,0);PB.arms(lm);sr(lm.legL.hp,mv?-s*.75:0,0,-.03);sr(lm.legR.hp,mv?s*.75:0,0,.03);sr(lm.legL.kn,mv?Math.max(0,-c)*1.1+.1:.04,0,0);sr(lm.legR.kn,mv?Math.max(0,c)*1.1+.1:.04,0,0)}}
// ================= HAKEM =================
const flagHome=t=>[0,'',baseX(t),CZ,0];let empty=0;
function units(){const a=[];if(PB.on)a.push({id:meId(),t:me.t,al:me.al,x:P.pos.x,z:P.pos.z});for(const x of peers())a.push({id:x.id,t:x.q.t,al:!!x.q.al,x:num(x.o.p.x),z:num(x.o.p.z)});bots.forEach((b,i)=>{if(b)a.push({id:'b'+i,t:b.t,al:b.al,x:b.x,z:b.z})});return a}
function referee(dt){
 const ps=peers(),h=[0,0];h[me.t]++;ps.forEach(x=>h[x.q.t]++);const want=!!(me.b||ps.some(x=>x.q.b));
 if(st.ph!=='e'){const tg=want?Math.min(3,Math.max(2,h[0],h[1])):0;[0,1].forEach(t=>{const n=Math.max(0,tg-h[t]),off=t*3;for(let i=0;i<3;i++){const has=!!bots[off+i];if(i<n&&!has)bots[off+i]=newBot(off+i);else if(i>=n&&has)bots[off+i]=null}})}
 const U=units(),cnt=[0,1].map(t=>U.filter(u=>u.t===t).length);if(h[0]&&h[1])st.hu=1;
 if(st.ph==='w'){if(cnt[0]&&cnt[1]){st.ph='c';st.r=6}}
 else if(st.ph==='c'){if(!cnt[0]||!cnt[1]){st.ph='w';st.r=0}else{tR+=dt;if(tR>=1){tR=0;st.r--;if(st.r<=0){st.ph='p';st.s=[0,0];st.f=[flagHome(0),flagHome(1)];st.el=0;tR=0}}}}
 else if(st.ph==='p'){tR+=dt;if(tR>=1){tR-=1;st.el++}
  [0,1].forEach(t=>{const f=st.f[t],near=(u,x,z,r)=>u.al&&Math.hypot(u.x-x,u.z-z)<r;
   if(f[0]===1){const c=U.find(u=>u.id===f[1]);if(!c||!c.al){st.f[t]=[2,'',c?r1(clamp(c.x,CX-HX+1,CX+HX-1)):f[2],c?r1(clamp(c.z,CZ-HZ+1,CZ+HZ-1)):f[3],20]}
    else{f[2]=r1(c.x);f[3]=r1(c.z);if(Math.hypot(c.x-baseX(1-t),c.z-CZ)<2.8){st.s[1-t]++;st.f[t]=flagHome(t);if(c.id[0]==='b'&&c.id.length===2)bots[+c.id[1]].c++;else if(c.id===meId())scored();else if(Z.room)Z.room.emit('pc',[c.id]);if(st.s[1-t]>=GOAL)finish(1-t)}}}
   else{const e=U.find(u=>u.t!==t&&near(u,f[2],f[3],1.5));if(e)st.f[t]=[1,e.id,r1(e.x),r1(e.z),0];else if(f[0]===2){f[4]=Math.max(0,f[4]-dt);if(f[4]<=0||U.some(u=>u.t===t&&near(u,f[2],f[3],1.5)))st.f[t]=flagHome(t)}}});
  if(st.ph==='p'){if(!cnt[0]||!cnt[1]){empty+=dt;if(empty>8)finish(cnt[0]?0:1)}else empty=0}
  botsUpdate(Math.min(dt,.06))}
 else if(st.ph==='e'){tR+=dt;if(tR>=1){tR=0;st.r=Math.max(0,st.r-1)}}}
let tR=0;function finish(t){if(st.ph==='e')return;st.ph='e';st.w=t;st.r=10;tR=0;empty=0}
function scored(){me.c++;S().st.pbf=num(S().st.pbf)+1;Z.pop('Bayrak getirdin!');Z.save()}
// ================= GİRİŞ, ÇIKIŞ =================
let selT=0,selG=0,endT=0;
PB.near=()=>P.mode==='ground'&&P.pos.y<1&&Math.hypot(P.pos.x-DESK.x,P.pos.z-DESK.z)<3.4;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function rows(){const a=[];if(PB.on)a.push({n:Z.cleanName(S().nick),t:me.t,k:me.k,d:me.d,c:me.c,me:1,al:me.al,id:meId()});for(const x of peers())a.push({n:x.o.name,t:x.q.t,k:num(x.q.k)|0,d:num(x.q.d)|0,c:num(x.q.c)|0,al:!!x.q.al,id:x.id});for(let i=0;i<6;i++){const b=botAt(i);if(b)a.push({n:BOTS[i],t:i<3?0:1,k:b.k,d:b.d,c:b.c,al:b.al,id:'b'+i})}return a.sort((p,q)=>q.c-p.c||q.k-p.k)}
let panKey='';
function panel(){const R=rows(),key=JSON.stringify([R.map(r=>[r.n,r.t]),selT,selG,S().coins,st.ph]);if(key===panKey)return;panKey=key;const b=$('pbteams');b.textContent='';
 [0,1].forEach(t=>{const e=E('button','pbteam '+(t?'kr':'sa')+(selT===t?' sel':''));e.setAttribute('aria-pressed',selT===t);const l=R.filter(r=>r.t===t);e.append(E('b','',NAME[t]+' takım'),E('small','',l.length?l.map(r=>r.n).join(', '):'Henüz kimse yok'));e.onclick=()=>{selT=t;panel()};b.append(e)});
 const g=$('pbguns');g.textContent='';GUNS.forEach((q,i)=>{const e=E('button','pbgun'+(selG===i?' sel':''));e.setAttribute('aria-pressed',selG===i);e.append(E('b','',q.ic+' '+q.ad),E('small','',q.tx),E('small','st2','Hasar '+(q.n>1?q.n+'×'+q.dmg:q.dmg)+' · saniyede '+String(q.rate).replace('.',',')+' atış · atış başı '+q.use+' mermi'));e.onclick=()=>{selG=i;panel()};g.append(e)});
 $('pbcoin').textContent='Altının: '+S().coins+'. Girişte 100 mermi hediye. Maç başlamadan çıkarsan 250 altın geri verilir.';$('pbok').disabled=st.ph==='e';$('pbok').textContent=st.ph==='e'?'Maç bitiyor, bekle':st.ph==='p'?'Süren maça katıl ● 250':'Sahaya gir ● 250'}
PB.openPanel=()=>{const c=[0,0];rows().forEach(r=>c[r.t]++);selT=c[0]<=c[1]?0:1;panKey='';panel();Z.releaseKeys();Z.setPaused(true);$('pbov').classList.add('show')};
const closeP=()=>{$('pbov').classList.remove('show');Z.setPaused(false)};
$('pbno').onclick=closeP;$('pbok').onclick=()=>{if(st.ph==='e')return;if(S().coins<FEE){Z.toast(FEE+' altın lazım. Meyve toplayıp pazarda sat');Z.beep(160,.15,'square');return}closeP();enter(selT,selG)};
function place(){const o=(Math.random()<.5?-1:1)*(1.6+Math.random()*2.6);P.mode='ground';P.pos.set(baseX(me.t)+(me.t?2:-2),0,CZ+o);P.vel.set(0,0,0);P.h=me.t?Math.PI:0;CAM.yaw=0;CAM.pitch=0;Z.player.rotation.x=0;Z.player.userData.yaw=Math.PI/2-P.h;Z.placePlayer();PB.cam();Z.camPos.copy(Z.want);Z.camLook.copy(Z.wantL)}
function enter(t,w){if(P.mode!=='ground'||PB.on)return;if(P.carry)Z.dropCarry();S().coins-=FEE;S().pbHold=FEE;Object.assign(me,{t,w,hp:100,ammo:100,k:0,d:0,c:0,al:true,b:0,cool:.3,inv:2,re:0,done:''});if(!Z.player.userData.shirt)return;PB.on=true;PB.dead=false;host=false;noClaim=0;fire=false;setGun(myGun,Z.player,w);document.body.classList.add('pb');place();Z.updHUD();Z.save();lastPh='';Z.toast(NAME[t]+' takımdasın!');Z.beep(660,.15,'triangle')}
function leave(msg){if(!PB.on)return;if(S().pbHold&&(st.ph==='w'||st.ph==='c')){S().coins+=S().pbHold;msg=msg||'Çıktın, 250 altının geri verildi'}S().pbHold=0;PB.on=false;PB.dead=false;host=false;fire=false;bots.fill(null);botArr=null;noClaim=0;if(!peers().length)st=fresh();setGun(myGun,Z.player,null);Z.player.visible=true;document.body.classList.remove('pb');$('pbtab').classList.remove('show');try{document.exitPointerLock&&document.pointerLockElement&&document.exitPointerLock()}catch(e){}
 P.mode='ground';P.pos.set(DESK.x+.5,0,DESK.z-2.4);P.vel.set(0,0,0);P.h=-Math.PI/2;CAM.yaw=CAM.pitch=0;Z.player.rotation.x=0;Z.placePlayer();Z.updHUD();Z.save();if(msg)Z.toast(msg)}
let sureT=0;$('pbleave').onclick=()=>{if(st.ph==='p'&&Date.now()-sureT>3000){sureT=Date.now();Z.toast('Maçtan çıkmak için bir daha bas');return}leave('Maçtan çıktın')};
$('pbgo').onclick=()=>{if(PB.on||P.mode==='down'||P.mode==='carried'||P.mode==='ride'||P.mode==='ex')return;if(P.mode==='drive')Z.dismount();if(P.carry)Z.dropCarry();$('invclose').click();P.hidden=false;P.chute=P.wing=P.jetOn=false;P.atStop=-1;P.hook=P.swing=null;P.mode='ground';P.pos.set(DESK.x,0,DESK.z-3);P.vel.set(0,0,0);P.h=Math.PI/2;CAM.yaw=CAM.pitch=0;Z.placePlayer();Z.toast('Paintball sahasına geldin')};
$('pbbot').onclick=()=>{me.b=1};
$('pbammo').onclick=()=>{if(!canAmmo())return;if(S().coins<25){Z.toast('25 altın lazım');return}S().coins-=25;me.ammo=Math.min(300,me.ammo+50);Z.beep(700,.08,'triangle');Z.updHUD();Z.save()};
const canAmmo=()=>PB.on&&me.al&&Math.hypot(P.pos.x-baseX(me.t),P.pos.z-CZ)<4.5&&me.ammo<300;
// yarım kalan girişin parasını geri ver
if(S().pbHold>0){S().coins+=Math.min(FEE,num(S().pbHold));S().pbHold=0;Z.save();Z.lobbyInfo()}
const carrying=()=>st.f.some(f=>f[0]===1&&f[1]===meId());
// ---- kontroller ----
{const b=$('pbfire');let id=null,lx=0,ly=0;b.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;lx=e.clientX;ly=e.clientY;fire=true;trig=false;try{b.setPointerCapture(id)}catch(_){}});b.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;turn(e.clientX-lx,e.clientY-ly,1);lx=e.clientX;ly=e.clientY});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,e=>{if(e.pointerId===id){id=null;fire=false}}));b.addEventListener('contextmenu',e=>e.preventDefault())}
function turn(dx,dy,k){const s=((S().set&&S().set.sens)||1)*.0068*k;CAM.yaw-=dx*s;CAM.pitch+=dy*s;if(PB.on)look()}
const cv=Z.renderer.domElement,locked=()=>document.pointerLockElement===cv;
cv.addEventListener('pointerdown',e=>{if(!PB.on||e.pointerType!=='mouse'||Z.paused)return;if(locked()){if(e.button===0){fire=true;trig=false}}else try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&locked())fire=false});document.addEventListener('mousemove',e=>{if(PB.on&&locked()&&!Z.paused){CAM.ptrs.clear();turn(e.movementX,e.movementY,.4)}});document.addEventListener('pointerlockchange',()=>{CAM.ptrs.clear();if(!locked())fire=false});
addEventListener('keydown',e=>{if(!PB.on||(e.target&&e.target.tagName==='INPUT'))return;if(e.code==='KeyF'){if(!e.repeat)trig=false;fire=true}if(e.code==='Tab'){e.preventDefault();tabHold=true}});addEventListener('keyup',e=>{if(e.code==='KeyF')fire=false;if(e.code==='Tab')tabHold=false});addEventListener('blur',()=>{fire=false;tabHold=false});
$('pbscore').onclick=()=>{shown=!shown};
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden&&host&&PB.on&&Z.room&&peers().length){host=false;noClaim=-2;Z.room.presence({pm:null,bt:null}).catch(()=>{})}});
// ================= HER KARE =================
PB.pose=dt=>{const u=Z.player.userData,lm=u.limbs;if(PB.dead){Z.player.rotation.x=-Math.PI/2;Z.player.position.y=P.pos.y+.18}else{Z.syncPose(1);u.yaw=Math.PI/2-P.h;Z.player.rotation.y=u.yaw;PB.arms(lm);sr(u.body,.04,0,0);PB.kick=Math.max(0,(PB.kick||0)-dt*7);if(myGun.gun){myGun.gun.position.z=.5-.1*PB.kick;myGun.gun.rotation.x=-pit()*.8}}Z.player.visible=PB.dead||Z.camera.position.distanceTo(Z.camPiv)>1.9};
let hudK='',tabK='';
function hud(){
 const inP=PB.on,sec=Math.floor(st.el),tm=st.ph==='p'?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):st.ph==='c'?String(Math.ceil(st.r)):st.ph==='e'?'Bitti':'Bekleniyor';
 let msg='';if(inP){if(!me.al)msg='Boyandın! '+Math.ceil(me.re)+' sn sonra üssündesin';else if(st.ph==='w')msg='Rakip takım bekleniyor. Bir arkadaşın girsin ya da robotlarla başla';else if(st.ph==='c')msg='Maç '+Math.ceil(st.r)+' saniye sonra başlıyor';else if(st.ph==='p'){const f=st.f[1-me.t],o=st.f[me.t];msg=carrying()?'🚩 Bayrak sende! Üssüne koş':o[0]===1?'⚠️ Bayrağınız çalındı: '+nameOf(o[1]):f[0]===1?'🚩 '+nameOf(f[1])+' bayrağı getiriyor, koru':o[0]===2?'Bayrağınız yerde, dokunup geri al':''}}
 const k=[inP,tm,st.s,msg,st.f[0][0],st.f[1][0],Math.ceil(me.hp),me.ammo,st.ph,me.b,canAmmo()].join('|');
 if(k!==hudK){hudK=k;$('pba').textContent=st.s[0];$('pbk').textContent=st.s[1];$('pbt').textContent=tm;$('pbfa').textContent=['🚩','🏃','⬇️'][st.f[0][0]];$('pbfk').textContent=['🚩','🏃','⬇️'][st.f[1][0]];$('pbmsg').textContent=msg;$('pbmsg').style.display=msg?'':'none';$('pbhp').textContent=Math.ceil(me.hp);$('pbam').textContent=me.ammo;$('pbam').parentNode.classList.toggle('az',me.ammo<20);$('pbbot').style.display=st.ph==='w'&&!me.b?'':'none';$('pbammo').style.display=canAmmo()?'':'none'}
 $('pbx').style.opacity=me.al?1:0;$('pbhit').style.opacity=hitT>0?1:0;$('flash').style.opacity=inP&&hurtT>0?Math.min(1,hurtT*3):$('flash').style.opacity;if(hurtT>0&&hurtT<.05)$('flash').style.opacity=0;
 const sh=inP&&(shown||tabHold||!me.al||st.ph==='e');$('pbtab').classList.toggle('show',sh);
 if(sh){const R=rows(),tk=JSON.stringify([R,st.ph,st.w,st.s]);if(tk!==tabK){tabK=tk;$('pbth').textContent=st.ph==='e'?(st.w===me.t?'🏆 Kazandınız!':NAME[st.w<0?0:st.w]+' takım kazandı')+' '+st.s[0]+' - '+st.s[1]:'Sarı '+st.s[0]+' - '+st.s[1]+' Kırmızı';[0,1].forEach(t=>{const b=$('pbl'+t);b.textContent='';const h=E('div','pbr h');['Oyuncu','🚩','🎨','💀'].forEach(x=>h.append(E('span','',x)));b.append(h);R.filter(r=>r.t===t).forEach(r=>{const e=E('div','pbr'+(r.me?' me':'')+(r.al?'':' x'));e.append(E('span','',r.n),E('span','',r.c),E('span','',r.k),E('span','',r.d));b.append(e)})})}}}
let slow=0;
let lastT=performance.now();
PB.tick=dt=>{const nw=performance.now(),rd=Math.min(.3,(nw-lastT)/1000);lastT=nw;// süreler gerçek saate göre: yavaş telefonda da geri sayım aynı hızda akar
 if(Z.room!==bound){bound=Z.room;if(bound){bind(bound);bound.on('pc',(d,p)=>{const o=Z.peersMap.get(p.peer);if(PB.on&&Array.isArray(d)&&d[0]===meId()&&o&&o.p.pm)scored()})}if(PB.on){host=false;noClaim=0}}
 netState(rd);if(Z.paused&&$('pbov').classList.contains('show')&&(slow+=dt)>.4){slow=0;panel()}
 if(PB.on){hitT-=dt;if(hurtT>0)hurtT-=dt;me.cool-=rd;me.inv=Math.max(0,me.inv-rd);
  if(st.ph!==lastPh){if(st.ph==='c'){Z.beep(520,.1,'triangle')}
   if(st.ph==='p'&&lastPh!=='p'){S().pbHold=0;if(lastPh==='c'||lastPh==='w'){Object.assign(me,{hp:100,al:true,inv:2});PB.dead=false;place();Z.pop('BAŞLA!')}Z.beep(880,.35,'triangle');Z.save()}
   if(st.ph==='e'&&me.done!==st.id){me.done=st.id;const w=st.w===me.t,c=w?(st.hu?500:300):50;S().coins+=c;if(w)S().st.pb=num(S().st.pb)+1;endT=8;fire=false;Z.updHUD();Z.save();Z.toast(w?'Kazandınız! +'+c+' altın':'Maç bitti. +50 altın');[523,659,784].forEach((f,i)=>setTimeout(()=>Z.beep(w?f:f/2,.2,'triangle'),i*140))}
   lastPh=st.ph}
  [0,1].forEach(t=>{if(st.ph==='p'&&st.s[t]>lastS[t]){Z.toast(NAME[t]+' takım bayrak getirdi! '+st.s[0]+' - '+st.s[1]);Z.beep(t===me.t?784:260,.3,'triangle');Z.sparkle(new V3(baseX(t),2,CZ),COL[t],40,5,1.2)}if(st.f[t][0]===1&&lastF[t]!==1)Z.beep(t===me.t?300:640,.15,'square',.05);lastF[t]=st.f[t][0]});lastS=st.s.slice();
  if(st.ph==='e'){endT-=rd;if(endT<=0){const w=st.w===me.t;st=Object.assign(st,{ph:'e'});leave(w?'Tebrikler, galip takımdaydın!':'İyi maçtı! Tekrar dene')}}
  if(PB.on){if(!me.al&&(me.re-=rd)<=0){Object.assign(me,{hp:100,al:true,inv:2});PB.dead=false;place()}
   if(P.mode==='swim'||P.mode==='tree'||P.mode==='drive')place();
   if(st.ph!=='p'){const lim=CX+(me.t?17.4:-17.4);P.pos.x=me.t?Math.max(P.pos.x,lim):Math.min(P.pos.x,lim)}P.pos.x=clamp(P.pos.x,CX-HX+.4,CX+HX-.4);P.pos.z=clamp(P.pos.z,CZ-HZ+.4,CZ+HZ-.4);
   P.hp=P.max;if(fire&&me.al&&!Z.paused&&st.ph==='p'&&me.cool<=0)shoot();
   if(host)referee(rd)}
  hud()}
 const near=Math.hypot(Z.camera.position.x-CX,Z.camera.position.z-CZ)<170&&Z.camera.position.y<150;G.visible=near;if(!near&&!PB.on){balls.length=0;return}
 ballsUpdate(Math.min(dt,.05));viewBots(dt);if((boardT+=dt)>.5){boardT=0;drawBoard()}
 const t=performance.now()/1000;flags.forEach((f,i)=>{const s=st.f[i];let x=s[2],z=s[3],y=0;if(s[0]===1){const id=s[1];if(id===meId()){x=P.pos.x-Math.cos(P.h)*.35;z=P.pos.z-Math.sin(P.h)*.35;y=P.pos.y+.5}else if(/^b[0-5]$/.test(id)&&botView[+id[1]]){const p=botView[+id[1]].m.position;x=p.x;z=p.z;y=.5}else{const o=Z.peersMap.get(id);if(o){x=o.m.position.x;z=o.m.position.z;y=o.m.position.y+.5}}}f.g.position.set(x,y,z);f.f.rotation.y=Math.sin(t*3+i)*.25;f.b.visible=!(s[0]===1&&s[1]===meId());f.b.material.opacity=.16+Math.sin(t*3)*.06})};
let boardT=1;
PB.dbg={get st(){return st},me,bots,balls,enter,leave,GUNS,baseX,CX,CZ,get host(){return host},setFire:v=>{fire=v},rows,field,cell,free,WALLS,Z:HZ};
})();
