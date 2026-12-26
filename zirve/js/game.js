if(!window.THREE)window.__err('3B motor çalıştırılamadı. Dosyayı Chrome ile açmayı dene.');
if(window.THREE){
const $=id=>document.getElementById(id);
const V3=THREE.Vector3;
const H=1200,R=1.2;
const rAt=y=>1.95-1.0*Math.max(0,Math.min(1,y/H));
const ZONES=[
 {name:'Orman',from:0,enemy:'monkey',item:'muz',proj:['banana','banana','mango','avocado'],bark:['#6b4a2f','#4a3220','#8a6440'],leaf:0x2e6b34,skyT:0x3d8fe0,skyB:0xcfe9ff,fog:0xbfe3ff,rate:1.9,part:[0xfff6a0,.08,.3]},
 {name:'Buz',from:200,enemy:'penguin',item:'balik',proj:['fish','fish','icefish'],bark:['#9cc9e8','#cfeaff','#6fa8d0'],leaf:0xdff3ff,skyT:0x7fb0e0,skyB:0xf2f8ff,fog:0xe8f4ff,rate:1.65,slip:2.4,part:[0xffffff,.2,2.2]},
 {name:'Gökyüzü',from:400,enemy:'eagle',item:'f16',proj:['cone','cone','bigcone'],bark:['#8a7a9a','#5a4a6a','#a89ab8'],leaf:0x7a9ad8,skyT:0x070a30,skyB:0x6a7ae0,fog:0x8a9ae0,rate:1.4,wind:1,rain:'bilye',part:[0xe0e8ff,.1,.4]},
 {name:'Uzay',from:600,enemy:'alien',item:'ufo',proj:['laser','laser','plasma'],bark:['#5a6a7a','#3a4a5a','#8a9aaa'],leaf:0x5affc8,skyT:0x000008,skyB:0x0a0a30,fog:0x0a0a26,rate:1.35,lowg:1,part:[0x9fe8ff,.06,.2]},
 {name:'Asteroit',from:800,enemy:'dragon',item:'kristal',proj:['fire','fire','bigfire'],bark:['#4a3a3a','#2a1e1e','#6a5050'],leaf:0xff7a4a,skyT:0x05030f,skyB:0x2a1a3a,fog:0x1a1028,rate:1.25,lowg:1,rain:'meteor',part:[0xffb08a,.12,.6]},
 {name:'Galaksi',from:1000,enemy:'alien',item:'yildiz',proj:['laser','plasma','plasma'],bark:['#6a3a8a','#3a1a5a','#a86ad0'],leaf:0xff6ad0,skyT:0x1a0530,skyB:0x5a1a7a,fog:0x2a0a40,rate:1.1,lowg:1,wind:1,rain:'meteor',part:[0xffb0f0,.1,.5]}
];
const KINDS={
 ufo:{name:'Uzaylı aracı',sizes:['Küçük uzaylı aracı','Orta uzaylı aracı','Dev uzaylı aracı'],price:[25,55,110],col:'#7dffc8',ic:'U'},
 kristal:{name:'Kristal',sizes:['Küçük kristal','Orta kristal','Dev kristal'],price:[40,90,180],col:'#c8a0ff',ic:'K'},
 yildiz:{name:'Yıldız taşı',sizes:['Küçük yıldız taşı','Orta yıldız taşı','Dev yıldız taşı'],price:[60,130,260],col:'#ff9ae0',ic:'Y'},
 muz:{name:'Muz',sizes:['Küçük muz','Orta muz','Dev muz'],price:[1,3,6],col:'#ffe14d',ic:'M'},
 balik:{name:'Balık',sizes:['Küçük balık','Orta balık','Dev balık'],price:[3,7,15],col:'#8fc8ee',ic:'B'},
 f16:{name:'F-16 maketi',sizes:['Küçük F-16','Orta F-16','Büyük F-16'],price:[10,22,45],col:'#aab4c0',ic:'F'}};
const KIND_IDS=['muz','balik','f16','ufo','kristal','yildiz'],SIZE_SC=[.75,1.15,1.7],CAPS=[30,60,120,250];
const cap=()=>CAPS[Math.min(3,S.up.bag||0)];
const bagCount=()=>KIND_IDS.reduce((a,k)=>a+S.bag[k][0]+S.bag[k][1]+S.bag[k][2],0);
const bagValue=()=>KIND_IDS.reduce((a,k)=>a+[0,1,2].reduce((b,z)=>b+S.bag[k][z]*KINDS[k].price[z],0),0);
const HAIRS=[{id:'daginik',name:'Dağınık',cost:0},{id:'kisa',name:'Kısa',cost:10},{id:'uzun',name:'Uzun',cost:20},{id:'atkuyrugu',name:'At kuyruğu',cost:20},{id:'mohawk',name:'Mohikan',cost:30},{id:'sivri',name:'Diken diken',cost:30},{id:'afro',name:'Afro',cost:35},{id:'kel',name:'Kel',cost:5}];
const HCOLS=[0x2a1a10,0x5a3418,0xe8c25a,0xb8441a,0xeeeeee,0x2a7dff,0xff6ab4,0x3ad06a];
const zoneAt=y=>{let z=0;for(let i=0;i<ZONES.length;i++)if(y>=ZONES[i].from)z=i;return z};
const STOPS=[];for(let y=40;y<H;y+=40)STOPS.push(y);
const cullList=[];const cull=(o,y)=>{o.userData.cy=y;cullList.push(o);return o};
const PROJ={
 banana:{dmg:10,spd:9,col:0xffe14d,size:.35,kb:0},
 mango:{dmg:14,spd:8,col:0xff9a2e,size:.4,kb:0,wobble:1},
 avocado:{dmg:20,spd:7,col:0x3f7a2a,size:.45,kb:3},
 fish:{dmg:12,spd:9,col:0x8fb4c8,size:.4,kb:0},
 icefish:{dmg:8,spd:8,col:0x7fe0ff,size:.42,kb:0,freeze:1.1},
 fire:{dmg:16,spd:11,col:0xff6a1a,size:.42,kb:0,glow:1},
 bigfire:{dmg:26,spd:8,col:0xff3a0a,size:.6,kb:2,glow:1},
 cone:{dmg:14,spd:11,col:0x6a4a2a,size:.35,kb:0},
 bigcone:{dmg:24,spd:9,col:0x5a3a1a,size:.5,kb:2.5},
 laser:{dmg:14,spd:13,col:0x5aff5a,size:.32,glow:1},
 plasma:{dmg:24,spd:9,col:0xc85aff,size:.55,glow:1,kb:2}
};
const PB=window.ZPB={on:false};// kuralları js/paintball.js içinde
const PAZAR_POS={x:3,z:-14},KUAFOR_POS={x:-13,z:-5};
const SHOP_POS={x:10,z:7},LIFT_POS={x:-6.5,z:5},EX_POS={x:16,z:-4};
const MATS=[{type:'sinav',name:'Şınav',x:EX_POS.x,z:EX_POS.z+2},{type:'mekik',name:'Mekik',x:EX_POS.x,z:EX_POS.z-2}];
const BANDS=[[100,116],[215,231],[290,306],[425,441],[565,581],[705,721],[905,921],[1085,1101]].map(([y0,y1])=>({y0,y1,br:[]}));
const bandAt=y=>BANDS.find(b=>y>=b.y0&&y<b.y1)||null;
const INV=[
 {id:'tavuk',name:'Tavuk',ic:'T',col:'#f4e2c0',use:'Ye: +30 can'},
 {id:'yumurta',name:'Yumurta',ic:'O',col:'#f6e7c6',use:'Ye: +15 can, +15 enerji'},
 {id:'tuy',name:'Tüy',ic:'~',col:'#ffffff'},
 {id:'icecek',name:'Enerji içeceği',ic:'⚡',col:'#7dff5a',use:'İç: +70 enerji'},
 {id:'muz',name:'Muz',ic:'M',col:'#ffe14d',use:'Ye: +30 enerji'}];
const TRADES=[
 {give:{tavuk:1},get:{icecek:1},txt:'1 tavuk → 1 enerji içeceği'},
 {give:{yumurta:2},get:{icecek:1},txt:'2 yumurta → 1 enerji içeceği'},
 {give:{tuy:3},get:{muz:1},txt:'3 tüy → 1 muz'},
 {give:{tavuk:3},get:{icecek:4},txt:'3 tavuk → 4 enerji içeceği'},
 {give:{tavuk:2},coins:15,txt:'2 tavuk → 15 altın'},
 {give:{tuy:5},coins:6,txt:'5 tüy → 6 altın'}];
const ITEMS=[
 {id:'glove',name:'Özel eldiven',desc:'Buzda kayma, rüzgâr ve geri itilme azalır',max:2,cost:[20,45],col:'#7fd0ff',ic:'E'},
 {id:'helmet',name:'Kask',desc:'Her seviye hasarı %20 azaltır',max:2,cost:[25,50],col:'#c9c9c9',ic:'K'},
 {id:'stamina',name:'Enerji deposu',desc:'En yüksek enerji +30',max:3,cost:[20,40,70],col:'#7dff5a',ic:'⚡'},
 {id:'chute',name:'Büyük paraşüt',desc:'Daha yavaş düşer, daha hızlı süzülür',max:2,cost:[25,50],col:'#2a9dff',ic:'P'},
 {id:'heart',name:'Ekstra kalp',desc:'En yüksek can +25',max:2,cost:[30,55],col:'#ff4d6a',ic:'♥'},
 {id:'bag',name:'Büyük sırt çantası',desc:'Daha çok taşı: 30 → 60 → 120 → 250',max:3,cost:[25,80,200],col:'#c8813a',ic:'Ç'}
];
const FOODS=[
 {id:'banana',name:'Muz',desc:'+30 enerji',cost:4,col:'#ffe14d',ic:'M'},
 {id:'drink',name:'Enerji içeceği',desc:'+70 enerji',cost:9,col:'#7dff5a',ic:'⚡'},
 {id:'apple',name:'Elma',desc:'+25 can',cost:5,col:'#ff4d4d',ic:'E'},
 {id:'honey',name:'Bal kavanozu',desc:'Can ve enerji tamamen dolar',cost:20,col:'#ffb31a',ic:'B'},
 {id:'bar',name:'Protein bar',desc:'45 sn hızlı tırmanış, yarı enerji',cost:15,col:'#a0632a',ic:'P'},
 {id:'soup',name:'Sıcak çorba',desc:'45 sn buzda kaymaz, donmazsın',cost:12,col:'#ff7a3d',ic:'Ç'}
];
const SHOES=[
 {lvl:1,name:'Kanvas tırmanış ayakkabısı',desc:'+%25 hız, %10 az enerji',cost:15,col:'#ff8a3d'},
 {lvl:2,name:'Pro tırmanış ayakkabısı',desc:'+%50 hız, %20 az enerji',cost:35,col:'#ff5a8a'},
 {lvl:3,name:'Altın ayakkabı',desc:'+%75 hız, %30 az enerji',cost:65,col:'#ffc83d'}
];
const SHIRTS=[
 {id:'blue',name:'Mavi klasik',desc:'Senin ilk tişörtün',cost:0,col:0x2f6fd6},
 {id:'red',name:'Kırmızı hız tişörtü',desc:'+%10 tırmanış hızı',cost:20,col:0xe0322a,spd:.1},
 {id:'camo',name:'Kamuflaj tişört',desc:'Düşmanlar %15 daha az atış yapar',cost:25,col:0x4a6a2a,hide:.15},
 {id:'green',name:'Yeşil enerji tişörtü',desc:'%15 daha az enerji harcarsın',cost:25,col:0x2fb84a,eco:.15},
 {id:'star',name:'Mor yıldız tişörtü',desc:'%25 şansla topladığın şey çift gelir',cost:30,col:0x7a3ad0,luck:.25},
 {id:'gold',name:'Altın şampiyon tişörtü',desc:'Hepsinden biraz',cost:70,col:0xffc83d,spd:.1,hide:.1,luck:.2,eco:.1}
];
const BONUS={bag:'Altın kesesi +15',heart:'Kalp +30 can',shield:'Kalkan! 8 sn hasar yok',magnet:'Mıknatıs! Altınlar sana gelir',rocket:'Roket! 6 sn süper tırmanış',energy:'Enerji yıldızı +60'};
const freshS=()=>({coins:0,up:{shoe:0,glove:0,helmet:0,fireboot:0,heart:0,chute:0,stamina:0,bag:0},bag:{muz:[0,0,0],balik:[0,0,0],f16:[0,0,0],ufo:[0,0,0],kristal:[0,0,0],yildiz:[0,0,0]},hair:{s:'daginik',c:0x2a1a10},hairs:['daginik'],st:{},mis:[],arena:false,own:{},lv:{},pots:{},pets:[],pet:null,petInv:[],act:[],dex:{},puid:0,set:{vol:.8,music:true,q:'auto',sens:1},cos:{},cosOwn:[],ins:0,revive:false,shirts:['blue'],wear:'blue',cp:0,best:0,wins:0,kas:0,nick:'',inv:{tavuk:0,yumurta:0,tuy:0,icecek:0,muz:0}});
let S=freshS();
try{const sv=ZSave.read();if(sv&&typeof sv.coins==='number'){S=Object.assign(freshS(),sv);S.up=Object.assign(freshS().up,sv.up||{});S.inv=Object.assign(freshS().inv,sv.inv||{});S.bag=Object.assign(freshS().bag,sv.bag||{});KIND_IDS.forEach(k=>{if(!Array.isArray(S.bag[k]))S.bag[k]=[0,0,0]});S.hair=Object.assign(freshS().hair,sv.hair||{});if(!Array.isArray(S.hairs))S.hairs=['daginik'];if(!S.st||typeof S.st!=='object')S.st={};if(!Array.isArray(S.mis))S.mis=[];['own','lv','pots','cos'].forEach(k=>{if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))S[k]={}});['pets','cosOwn','petInv','act'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[]});if(!S.dex||typeof S.dex!=='object')S.dex={};S.set=Object.assign({vol:.8,music:true,q:'auto',sens:1},S.set&&typeof S.set==='object'?S.set:{})}}catch(e){}
function save(){return ZSave.write(S)}
const XB=id=>(S.sk&&+S.sk[id])||0;// yetenek puanı
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>S);
const shirt=()=>SHIRTS.find(x=>x.id===S.wear)||SHIRTS[0];

// ---------- ses ----------
let ac=null;
let master=null;function audioOut(){if(!ac)return null;if(!master){master=ac.createGain();master.connect(ac.destination)}master.gain.value=(S.set&&S.set.vol!=null?S.set.vol:.8);return master}
function beep(f,d,type,vol){try{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type||'square';o.frequency.value=f;g.gain.value=vol||.05;o.connect(g);g.connect(audioOut());const t=ac.currentTime;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)}catch(e){}}

// ---------- sahne ----------
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false})}catch(e){window.__err('Bu cihazda 3B grafik (WebGL) açılamadı.');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(60,1,.1,700);
const hemi=new THREE.HemisphereLight(0xffffff,0x445533,.85);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4e0,1.0);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:120});sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;
scene.add(sun);scene.add(sun.target);
const shadowAll=o=>o.traverse(m=>{if(m.isMesh)m.castShadow=true});
function resize(){const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?72:60;camera.updateProjectionMatrix()}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,300));if(window.visualViewport)visualViewport.addEventListener('resize',resize);resize();
const M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const world=new THREE.Group();scene.add(world);
const polar=(a,r,y,o)=>o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);
function faceOut(o,a){o.rotation.y=-a+Math.PI/2}
const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const rnd=(a,b)=>a+Math.random()*(b-a);
let L=ZONES[0]; // makeEnemy uyumluluğu

function barkTexture(cols){
 const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');
 x.fillStyle=cols[0];x.fillRect(0,0,128,256);
 for(let i=0;i<140;i++){x.fillStyle=cols[1+(i%2)];const w=10+Math.random()*26,h=6+Math.random()*14;x.globalAlpha=.55;x.fillRect(Math.random()*128,Math.random()*256,w,h)}
 x.globalAlpha=.8;x.strokeStyle='rgba(0,0,0,.35)';for(let i=0;i<40;i++){x.beginPath();const px=Math.random()*128,py=Math.random()*256;x.moveTo(px,py);x.lineTo(px+Math.random()*20-10,py+10+Math.random()*20);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}



function groundTexture(lv){
 const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
 if(lv===0){x.fillStyle='#3f8a2c';x.fillRect(0,0,N,N);
  const greens=['#2f6f22','#4da336','#5fbf3f','#3a7d28','#6fd04a','#2a5f1d','#7ddc55'];
  for(let i=0;i<14000;i++){const px=Math.random()*N,py=Math.random()*N,l=6+Math.random()*16,a=-Math.PI/2+(Math.random()-.5)*1.2;
   x.strokeStyle=greens[(Math.random()*greens.length)|0];x.lineWidth=1+Math.random()*1.6;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*l*.5+(Math.random()-.5)*4,py+Math.sin(a)*l*.5,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}}
 else if(lv===1){x.fillStyle='#eef5fb';x.fillRect(0,0,N,N);
  for(let i=0;i<5000;i++){x.fillStyle=Math.random()<.5?'rgba(170,200,230,.35)':'rgba(255,255,255,.9)';const r=Math.random()*3;x.beginPath();x.arc(Math.random()*N,Math.random()*N,r,0,7);x.fill()}}
 else{x.fillStyle='#2a1410';x.fillRect(0,0,N,N);
  for(let i=0;i<900;i++){x.fillStyle=['#3a1c14','#1c0c08','#4a2618'][i%3];const r=3+Math.random()*14;x.beginPath();x.arc(Math.random()*N,Math.random()*N,r,0,7);x.fill()}
  x.strokeStyle='#ff5a0a';x.lineWidth=2;for(let i=0;i<40;i++){let px=Math.random()*N,py=Math.random()*N;x.beginPath();x.moveTo(px,py);for(let k=0;k<5;k++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*40;x.lineTo(px,py)}x.stroke()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(70,70);t.anisotropy=renderer.capabilities.getMaxAnisotropy?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;return t;
}
function makeGrass(lv){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0,.035,0,0,0,.42,0, 0,0,-.035,0,0,.035,0,.42,0],3));g.computeVertexNormals();
 const n=lv===0?14000:5000,mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 const im=new THREE.InstancedMesh(g,mat,n),o=new THREE.Object3D(),c=new THREE.Color();
 const pal=lv===0?[0x3f8f2a,0x56b33a,0x6fcf4a,0x2f7020,0x80dd5a]:[0xe8f2fa,0xcfe2f2,0xffffff];
 for(let i=0;i<n;i++){let a,d,gx,gz,tries=0;do{a=Math.random()*Math.PI*2;d=Math.sqrt(Math.random())*(lv===0?22.5:34);gx=Math.cos(a)*d;gz=Math.sin(a)*d;tries++}while(tries<8&&((lv===0&&d>13&&(Math.abs(gx)<2.4||(gz<0&&Math.abs(gz)>0&&Math.abs(gx)<2.4)||(Math.abs(gz)<2.4&&gx<0)||(Math.abs(gx)<2.4)))||(gx>18&&Math.abs(gz)<3.3)||(Math.abs(gx-16)<2.6&&Math.abs(gz+4)<3.8)||(Math.abs(gx-10)<2.8&&Math.abs(gz-7)<2.4)||(Math.hypot(gx+6.5,gz-5)<2.2)||(Math.hypot(gx-3,gz+14)<3)||(Math.hypot(gx+13,gz+5)<2.6)));
  o.position.set(gx,0,gz);o.rotation.set((Math.random()-.5)*.5,Math.random()*3,(Math.random()-.5)*.5);const s=.6+Math.random()*.9;o.scale.set(s,s*(lv===0?1:.6),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);
  c.set(pal[(Math.random()*pal.length)|0]);im.setColorAt(i,c)}
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;return im;
}

function makeTrampoline(){
 const g=new THREE.Group();
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,10,32),new THREE.MeshPhongMaterial({color:0x2a9dff,shininess:60}));rim.rotation.x=Math.PI/2;rim.position.y=.75;g.add(rim);
 const mat=new THREE.Mesh(new THREE.CircleGeometry(1.42,32),new THREE.MeshPhongMaterial({color:0x111418,shininess:20,side:THREE.DoubleSide}));mat.rotation.x=-Math.PI/2;mat.position.y=.72;g.add(mat);
 const dot=new THREE.Mesh(new THREE.RingGeometry(.4,.55,24),new THREE.MeshBasicMaterial({color:0xffc83d,side:THREE.DoubleSide}));dot.rotation.x=-Math.PI/2;dot.position.y=.73;g.add(dot);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const l=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.75,6),M(0x555555));l.position.set(Math.cos(a)*1.35,.37,Math.sin(a)*1.35);g.add(l)}
 g.userData.mat=mat;g.userData.dot=dot;shadowAll(g);return g;
}
function makeHoopRing(){const m=new THREE.Mesh(new THREE.TorusGeometry(1.1,.09,8,32),new THREE.MeshPhongMaterial({color:0xff3a8a,emissive:0x661033,shininess:80}));m.rotation.x=Math.PI/2;return m}

// ---------- karakterler ----------
function makePlayer(lite){
 const g=new THREE.Group(),SG=lite?8:16,musc=[],lids=[];
 const SM=(c,r,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.8:r,metalness:0},o||{}));
 const skin=SM(0xe9b48a,.55),shirt=SM(0x2f6fd6,.85),pants=SM(0x2c3e66,.9),hairM=SM(0x2a1a10,.6),white=SM(0xf6f4f0,.35),dark=SM(0x151515,.4),lipM=SM(0xb8645a,.45),irisM=SM(0x6a4220,.3),skinD=SM(0xd89c74,.6);
 const body=new THREE.Group();body.position.y=.86;g.add(body);
 const add=(par,geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(sx)m.scale.set(sx,sy,sz);par.add(m);return m};
 const mus=m=>{m.userData.s0=m.scale.clone();musc.push(m);return m};
 const sph=(r,a,b)=>new THREE.SphereGeometry(r,a||SG,b||Math.max(6,SG*.75|0));
 // kalça ve kemer
 add(body,sph(.16),pants,0,.02,0,1.12,.72,.78);
 const belt=add(body,new THREE.TorusGeometry(.163,.022,6,24),SM(0x3a2414,.5),0,.1,0,1.08,1,.76);belt.rotation.x=Math.PI/2;
 add(body,new THREE.BoxGeometry(.055,.042,.02),SM(0xd0b060,.3,{metalness:.8}),0,.1,.128);
 // gövde: bel incelir, göğüs ve omuz genişler
 const prof=[[.001,.08],[.152,.08],[.146,.15],[.138,.23],[.15,.31],[.175,.4],[.188,.48],[.18,.54],[.14,.59],[.07,.625],[.001,.63]].map(q=>new THREE.Vector2(q[0],q[1]));
 add(body,new THREE.LatheGeometry(prof,lite?10:22),shirt,0,0,0,1.2,1,.68);
 [-1,1].forEach(sd=>{mus(add(body,sph(.085),shirt,sd*.075,.46,.088,1.15,.72,.5));mus(add(body,sph(.07),shirt,sd*.115,.575,-.015,1.25,.5,.9))});
 if(!lite){const col=add(body,new THREE.TorusGeometry(.062,.016,6,18),shirt,0,.615,.005);col.rotation.x=Math.PI/2;
  add(body,new THREE.BoxGeometry(.2,.012,.01),SM(0x2459b8,.85),0,.2,.1)}
 add(body,new THREE.CylinderGeometry(.05,.06,.14,SG),skin,0,.665,0);
 // kafa (7,3 kafa boyu oran)
 const head=new THREE.Group();head.position.y=.69;head.scale.setScalar(.88);body.add(head);
 add(head,sph(.135,lite?12:24,lite?10:18),skin,0,.135,-.005,.9,1.06,1);
 add(head,sph(.1),skin,0,.068,.018,.84,.72,.92);
 add(head,sph(.034),skin,0,.03,.086,1.2,.9,1);
 // saç (setHair bunu yeniden kurar)
 add(head,new THREE.SphereGeometry(.142,20,14,0,Math.PI*2,0,Math.PI*.55),hairM,0,.15,-.01,.96,1.05,1.04).rotation.x=-.25;
 add(head,sph(.13),hairM,0,.12,-.05,.95,1,.8);
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(head,sph(.05,8,6),hairM,Math.cos(a)*.08,.25+Math.random()*.02,Math.sin(a)*.07-.02,1.2,.7,1.2)}
 // yüz
 [-1,1].forEach(sd=>{
  add(head,sph(.021,lite?8:14,lite?6:10),white,sd*.046,.135,.112,1,.78,.55);
  add(head,new THREE.BoxGeometry(.05,.011,.014),hairM,sd*.047,.164,.121).rotation.z=-sd*.12;
  add(head,sph(.033,10,8),skin,sd*.121,.12,0,.36,1,.75);
  if(!lite){add(head,new THREE.CircleGeometry(.0105,16),irisM,sd*.046,.135,.1245);add(head,new THREE.CircleGeometry(.0052,12),dark,sd*.046,.135,.1252);
   add(head,sph(.0028,6,4),new THREE.MeshBasicMaterial({color:0xffffff}),sd*.046+.004,.139,.126);
   add(head,new THREE.SphereGeometry(.023,14,8,0,Math.PI*2,0,Math.PI*.42),skin,sd*.046,.136,.112,1.06,.82,.6);
   const lid=add(head,sph(.0225,12,8),skin,sd*.046,.135,.112,1.06,.84,.6);lid.visible=false;lids.push(lid);
   add(head,sph(.032,10,8),skin,sd*.062,.105,.09,1.2,.6,.7);
   const hx=add(head,new THREE.TorusGeometry(.022,.006,6,14,Math.PI*1.4),skinD,sd*.125,.122,.002);hx.rotation.set(0,sd*Math.PI/2,-.6);
   add(head,sph(.01,6,5),skinD,sd*.014,.089,.136,1,.7,1)}});
 const nb=add(head,new THREE.BoxGeometry(.022,.052,.03),skin,0,.116,.127);nb.rotation.x=-.28;
 add(head,sph(.02,10,8),skin,0,.093,.142,1.1,.9,1);
 add(head,sph(.022,12,8),lipM,0,.063,.122,1.25,.34,.5);add(head,sph(.022,12,8),lipM,0,.052,.12,1.1,.42,.55);
 add(head,new THREE.BoxGeometry(.038,.003,.006),SM(0x6a2a20,.5),0,.058,.129);
 // sırt çantası
 const pack=new THREE.Group();pack.position.set(0,.36,-.145);body.add(pack);
 add(pack,new THREE.BoxGeometry(.28,.34,.13),SM(0x9a5a22,.9),0,0,-.04);
 add(pack,new THREE.SphereGeometry(.14,12,8,0,Math.PI*2,0,Math.PI/2),SM(0x9a5a22,.9),0,.17,-.04,1,.45,.48);
 add(pack,new THREE.BoxGeometry(.2,.12,.05),SM(0x7a4218,.9),0,-.07,-.12);
 add(pack,new THREE.BoxGeometry(.05,.012,.012),SM(0xd0d0d0,.3,{metalness:.7}),0,-.02,-.15);
 [-1,1].forEach(sd=>{const st=add(body,new THREE.BoxGeometry(.04,.36,.02),SM(0x5a3412,.8),sd*.1,.4,.13);st.rotation.x=-.08;
  add(body,new THREE.BoxGeometry(.04,.02,.2),SM(0x5a3412,.8),sd*.1,.585,0)});
 const helmet=add(head,new THREE.SphereGeometry(.16,18,12,0,Math.PI*2,0,Math.PI/2),SM(0xd8d8d8,.3,{metalness:.3}),0,.16,0,1,1.05,1.08);helmet.visible=false;
 const gloveMat=SM(0xe9b48a,.55),shoeMat=SM(0x5a3a20,.6),soleMat=SM(0xf2f2f2,.6);
 const limbs={};
 function arm(n,x){const sd=x<0?1:-1;
  const sh=new THREE.Group();sh.position.set(x,.565,0);body.add(sh);
  mus(add(sh,sph(.076),shirt,0,.01,0,1.05,1,1));
  add(sh,new THREE.CylinderGeometry(.075,.066,.15,SG),shirt,0,.07,0);
  add(sh,new THREE.CylinderGeometry(.05,.043,.3,SG),skin,0,.15,0);
  mus(add(sh,sph(.046),skin,0,.16,.022,.9,1.7,.85));mus(add(sh,sph(.042),skin,0,.14,-.02,.9,1.8,.8));
  const el=new THREE.Group();el.position.y=.3;sh.add(el);
  add(el,sph(.044),skin);
  add(el,new THREE.CylinderGeometry(.045,.033,.25,SG),skin,0,.125,0);
  mus(add(el,sph(.042),skin,0,.07,.004,1,1.7,.9));
  const hand=new THREE.Group();hand.position.y=.265;el.add(hand);
  add(hand,new THREE.BoxGeometry(.072,.082,.032),gloveMat,0,.01,0);
  for(let f=0;f<4;f++){const fx=-.026+f*.0175,fl=f===1||f===2?.032:.027;const p1=add(hand,new THREE.CylinderGeometry(.0085,.008,fl,6),gloveMat,fx,.065,.004);p1.rotation.x=.2;
   if(!lite){const p2=add(hand,new THREE.CylinderGeometry(.0078,.007,fl*.85,6),gloveMat,fx,.093,.014);p2.rotation.x=.55}}
  const th=add(hand,new THREE.CylinderGeometry(.01,.009,.045,6),gloveMat,sd*.042,.02,.016);th.rotation.z=sd*.7;
  limbs[n]={sh,el,hand}}
 function leg(n,x){
  const hp=new THREE.Group();hp.position.set(x,.86,0);g.add(hp);
  add(hp,new THREE.CylinderGeometry(.086,.062,.42,SG),pants,0,-.2,0);
  mus(add(hp,sph(.07),pants,0,-.15,.022,1,2,.9));
  const kn=new THREE.Group();kn.position.y=-.4;hp.add(kn);
  add(kn,sph(.062),pants);
  add(kn,new THREE.CylinderGeometry(.06,.046,.36,SG),pants,0,-.18,0);
  mus(add(kn,sph(.052),pants,0,-.1,-.024,.95,1.8,1));
  add(kn,new THREE.CylinderGeometry(.056,.06,.05,SG),SM(0x24324f,.9),0,-.34,0);
  const foot=new THREE.Group();foot.position.set(0,-.4,.03);kn.add(foot);
  add(foot,new THREE.BoxGeometry(.105,.07,.22),shoeMat,0,0,0);
  add(foot,sph(.056,12,8),shoeMat,0,-.005,.11,1,.65,1.1);
  add(foot,new THREE.BoxGeometry(.112,.03,.27),soleMat,0,-.045,.02);
  if(!lite){add(foot,new THREE.BoxGeometry(.06,.008,.1),white,0,.037,.04);for(let k=0;k<3;k++)add(foot,new THREE.BoxGeometry(.07,.006,.008),white,0,.04,.01+k*.03)}
  add(foot,new THREE.CylinderGeometry(.058,.06,.06,12),shoeMat,0,.04,-.05);
  limbs[n]={hp,kn,ft:foot}}
 arm('armL',-.235);arm('armR',.235);leg('legL',-.095);leg('legR',.095);
 g.userData={limbs,helmet,gloveMat,shoeMat,skin,shirt,body,head,pack,yaw:0,land:0,musc,lids,blinkT:rnd(1,4)};
 return bakeRigid(g,{skip:head});
}

function makeEnemy(type){
 const g=new THREE.Group();let arm;
 if(type==='monkey'){
  const fur=M(0x6b3f1f),face=M(0xe0b07a);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),fur);b.scale.set(1,1.2,.9);g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.38,14,10),fur);h.position.y=.8;g.add(h);
  const f=new THREE.Mesh(new THREE.SphereGeometry(.26,12,8),face);f.position.set(0,.75,.22);f.scale.z=.6;g.add(f);
  [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),face);e.position.set(s*.38,.85,0);g.add(e);
   const eye=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),M(0x111111));eye.position.set(s*.1,.85,.36);g.add(eye)});
  const t=new THREE.Mesh(new THREE.TorusGeometry(.35,.06,6,12,Math.PI*1.4),fur);t.position.set(0,-.4,-.35);g.add(t);
  arm=new THREE.Mesh(new THREE.BoxGeometry(.14,.6,.14),fur);
 }else if(type==='penguin'){
  const blk=M(0x1b1e26),wht=M(0xf5f5f5),org=M(0xff9a1a);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),blk);b.scale.set(.9,1.3,.85);g.add(b);
  const bl=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),wht);bl.scale.set(.85,1.15,.5);bl.position.z=.22;g.add(bl);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.33,14,10),blk);h.position.y=.8;g.add(h);
  const bk=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,8),org);bk.rotation.x=Math.PI/2;bk.position.set(0,.76,.36);g.add(bk);
  [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),wht);e.position.set(s*.13,.88,.27);g.add(e)});
  arm=new THREE.Mesh(new THREE.BoxGeometry(.1,.55,.25),blk);
 }else{
  const red=M(0xc0281a),yel=M(0xffd23a,{emissive:0x664400}),wing=M(0x7a1410,{side:THREE.DoubleSide});
  const b=new THREE.Mesh(new THREE.SphereGeometry(.55,14,10),red);b.scale.set(1,.9,1.3);g.add(b);
  const h=new THREE.Mesh(new THREE.BoxGeometry(.5,.4,.6),red);h.position.set(0,.6,.4);g.add(h);
  [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),yel);e.position.set(s*.16,.7,.7);g.add(e);
   const hn=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,6),M(0xeeddbb));hn.position.set(s*.16,.95,.3);g.add(hn);
   const w=new THREE.Mesh(batWing(s),wing);w.position.set(s*.3,.2,-.05);w.rotation.y=s*.2;g.add(w);g.userData['w'+s]=w});
  arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.4,.12),red);
 }
 const ap=new THREE.Group();ap.position.set(.45,.3,0);arm.position.y=.25;ap.add(arm);g.add(ap);g.userData.arm=ap;
 // dal
 const br=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.2,6),M(0x5a3a20));br.rotation.z=Math.PI/2;br.position.set(0,-.75,0);
 g.userData.branch=br;
 return g;
}
function grad(geo,c1,c2,axis){const a=geo.attributes.position,cols=[];const A=new THREE.Color(c1),B=new THREE.Color(c2);geo.computeBoundingBox();const bb=geo.boundingBox,lo=bb.min[axis],hi=bb.max[axis];
 for(let i=0;i<a.count;i++){const t=(a['get'+axis.toUpperCase()](i)-lo)/(hi-lo||1);const c=B.clone().lerp(A,t);cols.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));return geo}
function makeFish(ice){
 const g=new THREE.Group(),inner=new THREE.Group();inner.rotation.z=-Math.PI/2;g.add(inner);
 const bg=grad(new THREE.SphereGeometry(.25,20,14),ice?0x2a6f9a:0x2f5670,ice?0xdff6ff:0xe6ecef,'y');
 const body=new THREE.Mesh(bg,new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x888888}));body.scale.set(1.75,.62,.4);inner.add(body);
 const stripe=new THREE.Mesh(new THREE.SphereGeometry(.251,20,6,0,Math.PI*2,Math.PI*.47,Math.PI*.06),new THREE.MeshPhongMaterial({color:ice?0x9fe8ff:0xd98b6a,shininess:60}));stripe.scale.copy(body.scale);inner.add(stripe);
 const finM=new THREE.MeshPhongMaterial({color:ice?0x7fc6e8:0x5a7f96,side:THREE.DoubleSide,transparent:true,opacity:.85,shininess:40});
 const ts=new THREE.Shape();ts.moveTo(0,0);ts.quadraticCurveTo(-.15,.12,-.3,.24);ts.quadraticCurveTo(-.2,.05,-.24,0);ts.quadraticCurveTo(-.2,-.05,-.3,-.24);ts.quadraticCurveTo(-.15,-.12,0,0);
 const tail=new THREE.Group();tail.position.x=-.4;inner.add(tail);tail.add(new THREE.Mesh(new THREE.ShapeGeometry(ts,8),finM));
 const ds=new THREE.Shape();ds.moveTo(.12,0);ds.quadraticCurveTo(0,.16,-.16,.12);ds.lineTo(-.2,0);ds.lineTo(.12,0);
 const dorsal=new THREE.Mesh(new THREE.ShapeGeometry(ds,6),finM);dorsal.position.y=.13;inner.add(dorsal);
 const bel=new THREE.Mesh(new THREE.ShapeGeometry(ds,6),finM);bel.rotation.x=Math.PI;bel.scale.set(.6,.6,1);bel.position.set(-.12,-.12,0);inner.add(bel);
 [-1,1].forEach(sd=>{const pf=new THREE.Mesh(new THREE.ShapeGeometry(ds,4),finM);pf.scale.set(.45,.5,1);pf.position.set(.16,-.04,sd*.09);pf.rotation.set(sd*.5,0,-.6);inner.add(pf);
  const e=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),new THREE.MeshPhongMaterial({color:0xf4f1d0,shininess:100}));e.position.set(.3,.04,sd*.075);inner.add(e);
  const pu=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),new THREE.MeshPhongMaterial({color:0x080808,shininess:120}));pu.position.set(.315,.045,sd*.1);inner.add(pu);
  const gill=new THREE.Mesh(new THREE.TorusGeometry(.1,.006,4,10,Math.PI*.7),M(0x203040));gill.position.set(.2,0,sd*.085);gill.rotation.z=Math.PI*.65;inner.add(gill)});
 const mouth=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),M(0x6a3030));mouth.position.set(.43,-.02,0);mouth.scale.set(.5,.6,1.4);inner.add(mouth);
 if(ice){const sh=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshPhongMaterial({color:0xcff4ff,transparent:true,opacity:.32,shininess:120,specular:0xffffff,flatShading:true}));sh.scale.set(1.45,.75,.7);inner.add(sh)}
 g.userData={tail,fish:1};return g;
}
function makeProj(type){
 const p=PROJ[type];let m;
 if(type==='banana'){m=new THREE.Group();
  const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.3,.12,0),new THREE.Vector3(0,-.22,0),new THREE.Vector3(.3,.12,0));
  const tg=new THREE.TubeGeometry(curve,20,.085,8,false);
  const pos=tg.attributes.position,n=new THREE.Vector3(),cp=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){n.fromBufferAttribute(pos,i);let best=1,bt=0;for(let k=0;k<=20;k++){curve.getPoint(k/20,cp);const d=cp.distanceTo(n);if(d<best){best=d;bt=k/20}}curve.getPoint(bt,cp);const f=.35+.65*Math.sin(Math.PI*bt);n.sub(cp).multiplyScalar(f).add(cp);pos.setXYZ(i,n.x,n.y,n.z)}
  tg.computeVertexNormals();
  m.add(new THREE.Mesh(tg,new THREE.MeshPhongMaterial({color:0xf3d23c,shininess:35,flatShading:false})));
  const tip=M(0x4a3518);[[-.3,.12],[.3,.12]].forEach(([x,y],i)=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.08,6),tip);t.position.set(x+(i?.02:-.02),y+.03,0);t.rotation.z=i?-.7:.7;m.add(t)})}
 else if(type==='fish'||type==='icefish'){m=makeFish(type==='icefish')}
 else if(type==='mango'){m=new THREE.Group();
  const mg=grad(new THREE.SphereGeometry(.26,18,14),0xd6402a,0xf4b330,'y');
  const b=new THREE.Mesh(mg,new THREE.MeshPhongMaterial({vertexColors:true,shininess:45}));b.scale.set(.85,1.15,.8);b.rotation.z=.25;m.add(b);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.015,.02,.08,6),M(0x4a3518));st.position.set(-.07,.3,0);m.add(st);
  const ls=new THREE.Shape();ls.moveTo(0,0);ls.quadraticCurveTo(.08,.06,.22,0);ls.quadraticCurveTo(.08,-.06,0,0);
  const lf=new THREE.Mesh(new THREE.ShapeGeometry(ls,6),new THREE.MeshPhongMaterial({color:0x2f7a2a,side:THREE.DoubleSide}));lf.position.set(-.06,.33,0);lf.rotation.z=.4;m.add(lf)}
 else if(type==='avocado'){m=new THREE.Group();
  const pts=[];for(let i=0;i<=16;i++){const t=i/16,y=-.42+t*.84;const r=t<.55?Math.sin(Math.PI*t/1.1)*.3+.02:.29*Math.cos((t-.55)/.45*Math.PI/2)*.75+.05;pts.push(new THREE.Vector2(Math.max(.01,r),y))}
  pts[0].x=.01;pts[16].x=.01;
  const lg=new THREE.LatheGeometry(pts,18);const pa=lg.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);const k=1+(Math.sin(v.x*60)*Math.sin(v.y*55)*Math.sin(v.z*58))*.035;pa.setXYZ(i,v.x*k,v.y,v.z*k)}lg.computeVertexNormals();
  m.add(new THREE.Mesh(lg,new THREE.MeshPhongMaterial({color:0x2c4219,shininess:25,specular:0x333333})));
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.025,.06,6),M(0x4a3518));st.position.y=-.45;m.add(st)}
 else if(p.glow){m=new THREE.Group();
  m.add(new THREE.Mesh(new THREE.SphereGeometry(p.size*.7,12,10),new THREE.MeshBasicMaterial({color:0xfff2a0})));
  const mid=new THREE.Mesh(new THREE.SphereGeometry(p.size,12,10),new THREE.MeshBasicMaterial({color:p.col,transparent:true,opacity:.75}));m.add(mid);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(p.size*1.6,10,8),new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.28,depthWrite:false}));m.add(halo);
  m.userData.halo=halo;m.userData.fire=1}
 else{m=new THREE.Mesh(new THREE.SphereGeometry(p.size,12,10),M(p.col))}
 return m;
}


function makeEagle(){
 const g=new THREE.Group();const br=new THREE.MeshStandardMaterial({color:0x5a3a1e,roughness:.8}),wh=new THREE.MeshStandardMaterial({color:0xf4f0e8,roughness:.7}),yl=M(0xffb21a);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),br);b.scale.set(.85,1,1.3);g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.28,14,10),wh);h.position.set(0,.5,.35);g.add(h);
 const bk=new THREE.Mesh(new THREE.ConeGeometry(.08,.25,8),yl);bk.rotation.x=Math.PI/2+.4;bk.position.set(0,.46,.66);g.add(bk);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),M(0x111111));e.position.set(s*.13,.58,.55);g.add(e);
  const ws=new THREE.Shape();ws.moveTo(0,0);ws.quadraticCurveTo(.6,.35,1.5,.15);ws.lineTo(1.35,-.05);ws.lineTo(1.1,.0);ws.lineTo(.95,-.12);ws.lineTo(.7,-.05);ws.lineTo(.5,-.18);ws.quadraticCurveTo(.2,-.2,0,-.15);
  const w=new THREE.Mesh(new THREE.ShapeGeometry(ws,8),new THREE.MeshStandardMaterial({color:0x4a2e16,roughness:.85,side:THREE.DoubleSide}));
  const wg=new THREE.Group();wg.position.set(s*.3,.15,0);w.rotation.x=-Math.PI/2;if(s<0)w.scale.x=-1;wg.add(w);g.add(wg);g.userData['w'+s]=wg});
 const tl=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,6,1,true),wh);tl.rotation.x=-Math.PI/2;tl.position.set(0,-.05,-.75);tl.scale.y=.4;g.add(tl);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.35,.08),yl);const ap=new THREE.Group();ap.position.set(.2,-.3,.2);arm.position.y=.15;ap.add(arm);g.add(ap);g.userData.arm=ap;
 const brn=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.2,6),M(0x5a3a20));brn.rotation.z=Math.PI/2;g.userData.branch=brn;
 return g;
}

function makeAlien(){
 const g=new THREE.Group(),G=new THREE.MeshStandardMaterial({color:0x5ad06a,roughness:.5}),B=new THREE.MeshBasicMaterial({color:0x050505});
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(.55,.65,.12,24),new THREE.MeshStandardMaterial({color:0xaab4c0,metalness:.7,roughness:.3}));disc.position.y=-.45;g.add(disc);
 for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:[0xff4d6a,0xffe14d,0x5aff5a][i%3]}));const a=i/6*Math.PI*2;l.position.set(Math.cos(a)*.6,-.45,Math.sin(a)*.6);g.add(l)}
 const b=new THREE.Mesh(new THREE.SphereGeometry(.28,14,10),G);b.scale.set(.8,1.1,.7);g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),G);h.scale.set(1,1.15,.95);h.position.y=.52;g.add(h);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),B);e.scale.set(.75,1.15,.4);e.position.set(s*.13,.55,.27);e.rotation.z=s*.4;g.add(e);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.3,5),G);an.position.set(s*.12,.95,0);an.rotation.z=-s*.35;g.add(an);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),new THREE.MeshBasicMaterial({color:0xffe14d}));tip.position.set(s*.17,1.1,0);g.add(tip)});
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.07,.35,.07),G);const ap=new THREE.Group();ap.position.set(.25,.1,0);arm.position.y=.15;ap.add(arm);g.add(ap);g.userData.arm=ap;
 const brn=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.2,6),M(0x8a9aaa));brn.rotation.z=Math.PI/2;g.userData.branch=brn;
 return g;
}
function makePineCone(sz){
 const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x7a5230,roughness:.9,flatShading:true});
 for(let i=0;i<6;i++){const r=sz*(.55+.45*Math.sin((i+.5)/6*Math.PI)),c=new THREE.Mesh(new THREE.ConeGeometry(r,sz*.5,8),m);c.position.y=sz*(.9-i*.32);c.rotation.y=i*.4;g.add(c)}
 g.userData.cone=1;return g;
}
const makeProjX=t=>t.indexOf('cone')>=0?makePineCone(PROJ[t].size*1.3):makeProj(t);
const makeEnemyX=t=>t==='eagle'?makeEagle():t==='alien'?makeAlien():makeEnemy(t);
function addGear(pl){
 // paraşüt
 const chute=new THREE.Group();chute.position.y=0;pl.add(chute);
 const cols=[0xff4d4d,0xffffff,0x2a9dff,0xffffff,0xffc83d,0xffffff,0x2fb84a,0xffffff];
 const can=new THREE.Group();can.position.y=2.75;chute.add(can);
 for(let i=0;i<8;i++){const g=new THREE.SphereGeometry(1.6,4,8,i*Math.PI/4,Math.PI/4,0,Math.PI*.42);
  can.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:cols[i],side:THREE.DoubleSide})))}
 const lp=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=1.6*Math.sin(Math.PI*.42),yy=2.75+1.6*Math.cos(Math.PI*.42);
  lp.push(Math.cos(a)*rr,yy,Math.sin(a)*rr, (Math.cos(a)>0?.2:-.2),1.75,0)}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
 chute.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x333333})));
 chute.visible=false;chute.scale.setScalar(.01);
 // kalkan balonu
 const sh=new THREE.Mesh(new THREE.SphereGeometry(1.15,18,14),new THREE.MeshPhongMaterial({color:0x4ab0ff,transparent:true,opacity:.25,shininess:120,emissive:0x1a4a88,depthWrite:false}));
 sh.position.y=1.05;sh.visible=false;pl.add(sh);
 pl.userData.chute=chute;pl.userData.bubble=sh;
}

function makeBonus(type){
 const g=new THREE.Group(),in_=new THREE.Group();g.add(in_);
 if(type==='bag'){const b=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),new THREE.MeshPhongMaterial({color:0xc89b4a,shininess:15}));b.scale.y=.9;in_.add(b);
  const nk=new THREE.Mesh(new THREE.CylinderGeometry(.1,.16,.18,10),new THREE.MeshPhongMaterial({color:0xb08038}));nk.position.y=.42;in_.add(nk);
  const tie=new THREE.Mesh(new THREE.TorusGeometry(.12,.03,6,12),M(0x8a2a1a));tie.rotation.x=Math.PI/2;tie.position.y=.38;in_.add(tie);
  const cn=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.04,16),M(0xffc83d,{emissive:0x664400}));cn.rotation.x=Math.PI/2;cn.position.z=.4;in_.add(cn)}
 else if(type==='heart'){const m=new THREE.MeshPhongMaterial({color:0xff2d55,emissive:0x660a1a,shininess:80});
  [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.26,14,10),m);b.position.set(s*.19,.12,0);in_.add(b)});
  const c=new THREE.Mesh(new THREE.ConeGeometry(.4,.55,14),m);c.rotation.z=Math.PI;c.position.y=-.25;c.scale.z=.65;in_.add(c)}
 else if(type==='shield'){in_.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.3,0),new THREE.MeshPhongMaterial({color:0x4ab0ff,emissive:0x1a5aa8,flatShading:true,shininess:100})));
  in_.add(new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),new THREE.MeshPhongMaterial({color:0x9fd8ff,transparent:true,opacity:.3,depthWrite:false})))}
 else if(type==='magnet'){const u=new THREE.Mesh(new THREE.TorusGeometry(.3,.11,8,16,Math.PI),new THREE.MeshPhongMaterial({color:0xe0262a,shininess:60}));u.rotation.z=Math.PI;in_.add(u);
  [-1,1].forEach(s=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.18,10),new THREE.MeshPhongMaterial({color:0xdddddd,shininess:100}));t.position.set(s*.3,.09,0);in_.add(t)})}
 else{const b=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.6,12),new THREE.MeshPhongMaterial({color:0xeeeeee,shininess:80}));in_.add(b);
  const n=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,12),M(0xff3a2a));n.position.y=.45;in_.add(n);
  [0,1,2].forEach(i=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.03,.22,.2),M(0xff3a2a));const a=i*Math.PI*2/3;f.position.set(Math.cos(a)*.16,-.22,Math.sin(a)*.16);f.rotation.y=-a;in_.add(f)});
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.12,.35,10),new THREE.MeshBasicMaterial({color:0xffa020}));fl.rotation.z=Math.PI;fl.position.y=-.45;in_.add(fl)}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.04,6,32),new THREE.MeshBasicMaterial({color:0xfff1a0,transparent:true,opacity:.7}));g.add(ring);
 g.userData={in_,ring};return g;
}


function makeShopHouse(){
 const g=new THREE.Group();g.position.set(SHOP_POS.x,0,SHOP_POS.z);
 const base=new THREE.Mesh(new THREE.BoxGeometry(4.2,2.4,3.2),new THREE.MeshLambertMaterial({color:0xf3e1c0}));base.position.y=1.2;g.add(base);
 const door=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,.06),M(0x7a4a22));door.position.set(0,.85,1.62);g.add(door);
 const cols=[0xe0322a,0xffffff];for(let i=0;i<8;i++){const rf=new THREE.Mesh(new THREE.ConeGeometry(3.4,1.8,8,1,false,i*Math.PI/4,Math.PI/4),M(cols[i%2]));rf.position.y=3.3;rf.rotation.y=Math.PI/8;g.add(rf)}
 const aw=new THREE.Mesh(new THREE.BoxGeometry(4.4,.12,1.2),M(0xe0322a));aw.position.set(0,2.2,2.1);aw.rotation.x=.35;g.add(aw);
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#c23a8a';x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='bold 72px sans-serif';x.textAlign='center';x.fillText('MAĞAZA',256,92);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(0,2.0,2.72);g.add(sg);
 [[-1.4,0xff4d4d],[-1.0,0xffb31a],[1.0,0x4a6a2a],[1.4,0x7a3ad0]].forEach(([dx,col])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.32),M(col));b.position.set(dx,.95,1.95);g.add(b)});
 const tb=new THREE.Mesh(new THREE.BoxGeometry(3.6,.1,.7),M(0x9a6a3a));tb.position.set(0,.78,1.95);g.add(tb);
 const ring=new THREE.Mesh(new THREE.RingGeometry(3.6,4.1,40),new THREE.MeshBasicMaterial({color:0xffc83d,transparent:true,opacity:.6,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
 return g;
}

function makeBottle(){
 const g=new THREE.Group();
 const b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.34,14),new THREE.MeshPhongMaterial({color:0x7dff5a,emissive:0x1f7a10,shininess:100,transparent:true,opacity:.9}));g.add(b);
 const n=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,.1,12),new THREE.MeshPhongMaterial({color:0x7dff5a,emissive:0x1f7a10}));n.position.y=.21;g.add(n);
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.06,12),M(0xffffff));c.position.y=.28;g.add(c);
 const l=new THREE.Mesh(new THREE.BoxGeometry(.02,.16,.27),M(0xffe14d,{emissive:0x664400}));l.position.x=.0;l.rotation.y=Math.PI/2;l.scale.set(1,1,.5);l.position.z=.12;g.add(l);
 return g;
}

// ---------- dünya ----------
let itemIM={},items=[],marbles=[],flyJet=null,kuaforPole=null,chickens=[],nextRing,rocket,smoke=[],pops=[],peersMap=new Map(),room=null,player,enemies=[],enemyZone=-1,projs=[],coins=[],coinIM,bottles=[],bonuses=[],hollows=[],lavas=[],stopObjs=[],tramps=[],hoops=[],particles,sky,stars,fires=[],fwParts=[];
const P={pt:{},fuel:9,jetOn:false,wing:false,dbl:false,cdHook:0,cdShield:0,hook:null,a:Math.PI/2,y:0,pos:new V3(),vel:new V3(),h:0,chute:false,chuteK:0,hp:100,max:100,en:100,enMax:100,frozen:0,inv:0,phase:0,alive:true,shield:0,magnet:0,rocket:0,food:0,warm:0,spicy:0,hidden:false,center:new V3(),prevY:0,moving:false,atStop:-1,climbing:false,wind:0,windDir:1,windT:6,tiredT:0};
let running=false,paused=true,shake=0,camA=Math.PI/2,curZone=-1,startTime=0;
const camPos=new V3(0,3,12),camLook=new V3(0,4,0);

function makeSkyDome(){
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(ZONES[0].skyT)},b:{value:new THREE.Color(ZONES[0].skyB)}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){float h=clamp(normalize(p).y*1.4+.2,0.,1.);gl_FragColor=vec4(mix(b,a,h),1.);}'});
 const s=new THREE.Mesh(new THREE.SphereGeometry(500,32,20),m);s.renderOrder=-1;return s;
}
function trunkSegment(z,from,to){
 const tex=barkTexture(z.bark);const len=to-from;tex.repeat.set(3,len/7);
 const mat=new THREE.MeshLambertMaterial({map:tex,emissive:z.name==='Buz'?0x1a3550:z.name==='Gökyüzü'?0x15102a:0});
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rAt(to),rAt(from),len,32,1,true),mat);m.position.y=from+len/2;m.castShadow=true;m.receiveShadow=true;return m;
}
const groundG=new THREE.Group(),arenaG=new THREE.Group();
function moveFrom(n0,grp){world.children.slice(n0).forEach(c=>grp.add(c))}
function buildWorld(){
 world.add(groundG);world.add(arenaG);const n0=world.children.length;
 sky=makeSkyDome();scene.add(sky);
 // yıldızlar
 {const n=600,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*Math.PI*2,v=Math.acos(Math.random()*.9+.1);p[i*3]=Math.sin(v)*Math.cos(u)*480;p[i*3+1]=Math.cos(v)*480;p[i*3+2]=Math.sin(v)*Math.sin(u)*480}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));stars=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));scene.add(stars)}
 scene.fog=new THREE.Fog(ZONES[0].fog,50,260);
 // zemin
 const gg=new THREE.CircleGeometry(220,48);{const q=gg.attributes.position,uv=gg.attributes.uv;for(let i=0;i<q.count;i++){if(q.getX(i)>115){q.setX(i,115);uv.setXY(i,(115/220+1)/2,(q.getY(i)/220+1)/2)}}}const gr=new THREE.Mesh(gg,new THREE.MeshLambertMaterial({map:groundTexture(0)}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;world.add(gr);
 const gs=makeGrass(0);gs.receiveShadow=true;gs.frustumCulled=false;world.add(gs);grassIM=gs;
 // uzak dağlar
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2+Math.random()*.2,d=170+Math.random()*40,h=35+Math.random()*55;if(Math.cos(a)>.45)continue;
  const mt=new THREE.Mesh(new THREE.ConeGeometry(28+Math.random()*22,h,7),new THREE.MeshLambertMaterial({color:0x6f9a6a,flatShading:true}));mt.position.set(Math.cos(a)*d,h/2-2,Math.sin(a)*d);world.add(mt);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(9,h*.25,7),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}));cap.position.set(mt.position.x,h-2-h*.125,mt.position.z);world.add(cap)}
 // çevre ağaçları
 for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,d=26+Math.random()*90,h=8+Math.random()*16;{const tx=Math.cos(a)*d,tz=Math.sin(a)*d;if(tx>14||Math.hypot(tx-RANCH.x,tz-RANCH.z)<13||(d>19&&d<52))continue}
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,h,8),M(0x5a3a20));t.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d);t.castShadow=true;world.add(t);
  for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(3.2-k*.8,3.5,9),M([0x2e6b34,0x357a3a,0x2a5f2e][k]));c.position.set(t.position.x,h-1+k*1.8,t.position.z);c.castShadow=true;world.add(c)}}
 // mağaza, asansör
 const sh=makeShopHouse();shadowAll(sh);world.add(sh);
 buildPad();buildGym();buildChickens();
 moveFrom(n0,groundG);world.add(rocket);smoke.forEach(q=>world.add(q.m));
 // gövde: bölge bölge
 ZONES.forEach((z,i)=>{const to=i<ZONES.length-1?ZONES[i+1].from:H;world.add(trunkSegment(z,z.from-(i?0:1),to))});
 // geçiş halkaları (bölge sınırında yosun/buz/kül)
 ZONES.forEach((z,i)=>{if(!i)return;const r=new THREE.Mesh(new THREE.TorusGeometry(rAt(z.from)+.05,.25,8,32),M(z.leaf));r.rotation.x=Math.PI/2;r.position.y=z.from;world.add(r)});
 // kökler
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2+Math.random()*.3;const rt=new THREE.Mesh(new THREE.CylinderGeometry(.18,.55,3.2,8),M(0x4a3220));
  rt.position.set(Math.cos(a)*(rAt(0)+.7),.45,Math.sin(a)*(rAt(0)+.7));rt.rotation.set(0,0,0);rt.lookAt(Math.cos(a)*9,-1.5,Math.sin(a)*9);rt.rotateX(Math.PI/2);rt.castShadow=true;world.add(rt)}
 // dal kütükleri ve yapraklar
 for(let y=5;y<H;y+=3+Math.random()*5){const a=Math.random()*Math.PI*2,z=ZONES[zoneAt(y)],len=.8+Math.random()*1.8;
  const g=new THREE.Group();polar(a,rAt(y),y,g);g.rotation.y=-a;
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.06,.16,len,6),M(z.name==='Buz'?0x7a9ab0:zoneAt(y)>=3?0x5a5a6a:0x4a3020));s.rotation.z=-Math.PI/2+.25;s.position.x=len/2;g.add(s);
  if(Math.random()<.7){const lf=new THREE.Mesh(new THREE.SphereGeometry(.45+Math.random()*.4,8,6),M(z.leaf));lf.position.set(len,.25,0);lf.scale.set(1.3,.6,1);g.add(lf)}
  shadowAll(g);world.add(cull(g,y))}
 // kovuklar
 for(let y=14;y<H-6;y+=20+Math.random()*12){if(STOPS.some(s=>Math.abs(s-y)<5)||BANDS.some(b=>y>b.y0-3&&y<b.y1+2))continue;const a=Math.random()*Math.PI*2,rr=rAt(y),z=ZONES[zoneAt(y)];
  const hole=new THREE.Mesh(new THREE.CircleGeometry(.55,24),new THREE.MeshBasicMaterial({color:0x120904}));hole.scale.y=1.6;polar(a,rr+.03,y+1,hole);faceOut(hole,a);world.add(cull(hole,y));
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.56,.14,8,24),M(z.name==='Buz'?0x8ab8d8:0x5a3a20));rim.scale.y=1.6;polar(a,rr+.05,y+1,rim);faceOut(rim,a);world.add(cull(rim,y));
  hollows.push({a,y})}
 buildBands();
 // dinlenme durakları
 STOPS.forEach((y,i)=>{const g=makeStop(y,i);world.add(cull(g,y));stopObjs.push(g)});
 // zirve
 {const top=new THREE.Group();top.position.y=H;
  const tr=new THREE.Group();tr.position.y=0;
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.6,.25,.9,20,1,true),new THREE.MeshPhongMaterial({color:0xffc83d,emissive:0x553300,shininess:120,side:THREE.DoubleSide}));cup.position.y=1.6;tr.add(cup);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,.6,10),new THREE.MeshPhongMaterial({color:0xffc83d,emissive:0x553300,shininess:120}));st.position.y=.9;tr.add(st);
  const bs=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.7),M(0x3a2414));bs.position.y=.5;tr.add(bs);
  tr.position.set(0,0,4.5);top.add(tr);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,5,6),M(0xdddddd));pole.position.set(0,2.5,-4.5);top.add(pole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(2,1.1),M(0xff3a2a,{side:THREE.DoubleSide}));flag.position.set(1,4.4,-4.5);top.add(flag);
  shadowAll(top);world.add(top)}
 // bulut katmanları
 {const geo=new THREE.SphereGeometry(1,8,6),cm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x5a6478,transparent:true,opacity:.93}),per=46,o=new THREE.Object3D();
  [110,240,400,540].forEach(ly=>{const im=new THREE.InstancedMesh(geo,cm,per*4);let k=0;for(let i=0;i<per;i++){const a=Math.random()*Math.PI*2,d=16+Math.random()*110,cy=ly+rnd(-8,8);
   for(let j=0;j<4;j++){o.position.set(Math.cos(a)*d+rnd(-4,4),cy+rnd(-1,1.5),Math.sin(a)*d+rnd(-4,4));const q=rnd(3,6);o.scale.set(q*1.5,q*.55,q);o.updateMatrix();im.setMatrixAt(k++,o.matrix)}}
   im.frustumCulled=false;world.add(cull(im,ly))})}
 buildSpace();{const n1=world.children.length;buildVillage();buildRing();buildTraffic();moveFrom(n1,groundG)}
 buildItems();{const n2=world.children.length;buildPazar();buildKuafor();buildVehicles();buildSea();moveFrom(n2,groundG)}{const n3=world.children.length;buildArena();moveFrom(n3,arenaG);groundG.add(groundPortal)}
 // enerji şişeleri
 for(let y=8;y<H-4;y+=9+Math.random()*8){const a=Math.random()*Math.PI*2,r=rAt(y)+.5;const m=makeBottle();m.position.set(Math.cos(a)*r,y,Math.sin(a)*r);world.add(cull(m,y));bottles.push({m,pos:m.position.clone(),got:false,t:0})}
 // havadaki bonuslar
 const types=['bag','heart','shield','magnet','rocket','energy','bag','energy'];
 for(let i=0;i<90;i++){const type=types[i%types.length],y=rnd(10,H-10),a=Math.random()*Math.PI*2,d=rnd(5,9);
  const m=type==='energy'?makeEnergyStar():makeBonus(type);m.position.set(Math.cos(a)*d,y,Math.sin(a)*d);world.add(m);bonuses.push({m,type,pos:m.position.clone(),got:false,t:0})}
 // parçacıklar
 const n=360,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*44;pos[i*3+1]=(Math.random()-.5)*44;pos[i*3+2]=(Math.random()-.5)*44}
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 particles=new THREE.Points(pg,new THREE.PointsMaterial({color:0xfff6a0,size:.1,transparent:true,opacity:.7,depthWrite:false}));world.add(particles);
 // oyuncu
 player=makePlayer();player.rotation.order='YXZ';addGear(player);addFlyGear(player);shadowAll(player);player.userData.bubble.castShadow=false;player.userData.chute.traverse(m=>m.castShadow=false);world.add(player);applyLooks();
}

function buildSpace(){
 const mk=(r,col,x,y,z,em)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,24),new THREE.MeshLambertMaterial({color:col,emissive:em||0,fog:false}));m.position.set(x,y,z);world.add(m);return m};
 const pl=mk(70,0xd8a060,-330,900,-260,0x2a1a08);
 const ring=new THREE.Mesh(new THREE.RingGeometry(95,140,64),new THREE.MeshBasicMaterial({color:0xe8c890,transparent:true,opacity:.55,side:THREE.DoubleSide,fog:false}));ring.position.copy(pl.position);ring.rotation.set(1.2,.3,.2);world.add(ring);
 const moon=mk(28,0xcfcfd8,260,720,210,0x202028);
 for(let i=0;i<14;i++){const c=new THREE.Mesh(new THREE.CircleGeometry(rnd(2,6),16),new THREE.MeshBasicMaterial({color:0x9a9aa8,fog:false}));const v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();c.position.copy(moon.position).addScaledVector(v,28.2);c.lookAt(moon.position.clone().addScaledVector(v,60));world.add(c)}
 mk(40,0x3a7ad0,320,1150,-300,0x0a1a3a);
 // asteroitler (süzülen kayalar)
 const rg=new THREE.DodecahedronGeometry(1,0),rm=new THREE.MeshLambertMaterial({color:0x6a5a50,flatShading:true});
 const im=new THREE.InstancedMesh(rg,rm,160),o=new THREE.Object3D();
 for(let i=0;i<160;i++){const a=Math.random()*Math.PI*2,d=rnd(12,90),y=rnd(800,1000);o.position.set(Math.cos(a)*d,y,Math.sin(a)*d);o.rotation.set(Math.random()*3,Math.random()*3,0);const sc=rnd(.6,4);o.scale.set(sc,sc*rnd(.6,1),sc*rnd(.6,1.2));o.updateMatrix();im.setMatrixAt(i,o.matrix)}
 im.frustumCulled=false;world.add(im);
 // galaksi bulutsusu
 const nb=new THREE.Group();[[0xff6ad0,-120,1080,-90,90],[0x6a8aff,110,1120,60,110],[0xc85aff,0,1180,140,80]].forEach(([c,x,y,z,r])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.12,depthWrite:false,fog:false}));m.position.set(x,y,z);nb.add(m)});world.add(nb);
}
function makeEnergyStar(){
 const g=new THREE.Group(),in_=new THREE.Group();g.add(in_);
 const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.18:.45,a=i/10*Math.PI*2+Math.PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
 const st=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2}),new THREE.MeshPhongMaterial({color:0x7dff5a,emissive:0x2a8a10,shininess:90}));st.position.z=-.06;in_.add(st);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.04,6,32),new THREE.MeshBasicMaterial({color:0xc8ff8a,transparent:true,opacity:.7}));g.add(ring);
 g.userData={in_,ring};return g;
}
let stopTex=null;
function makeStop(y,i){
 const g=new THREE.Group();g.position.y=y;const r0=rAt(y),R2=r0+2.5,z=ZONES[zoneAt(y)];
 // tahta platform
 const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.fillStyle='#a8763e';x.fillRect(0,0,256,256);
 for(let k=0;k<16;k++){x.fillStyle=k%2?'#9a6a36':'#b5834a';x.fillRect(0,k*16,256,15);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,k*16+15,256,1)}
 const tx=stopTex||(stopTex=new THREE.CanvasTexture(c));tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(2,2);
 const pl=new THREE.Mesh(new THREE.CylinderGeometry(R2,R2,.25,40),new THREE.MeshLambertMaterial({map:tx}));pl.position.y=-.13;pl.receiveShadow=true;pl.castShadow=true;g.add(pl);
 const under=new THREE.Mesh(new THREE.ConeGeometry(R2,1.6,40,1,true),M(0x6a4a2a,{side:THREE.DoubleSide}));under.position.y=-1.05;under.rotation.x=Math.PI;g.add(under);
 // korkuluk
 for(let k=0;k<20;k++){const a=k/20*Math.PI*2;if(Math.abs(angDiff(a,Math.PI/2))<.35)continue;const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.9,6),M(0x6a4422));polar(a,R2-.1,.45,p);g.add(p)}
 const rail=new THREE.Mesh(new THREE.TorusGeometry(R2-.1,.05,6,48,Math.PI*2-.7),M(0x6a4422));rail.rotation.x=Math.PI/2;rail.rotation.z=Math.PI/2+.35;rail.position.y=.9;g.add(rail);
 // kamp ateşi
 const fa=Math.PI/2+1.3,fx=Math.cos(fa)*(r0+1.4),fz=Math.sin(fa)*(r0+1.4);
 for(let k=0;k<4;k++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.6,6),M(0x4a2a14));lg.position.set(fx,.08,fz);lg.rotation.set(Math.PI/2,k*Math.PI/4,0);g.add(lg)}
 const fl=new THREE.Group();fl.position.set(fx,.12,fz);
 [[.22,.6,0xff6a1a],[.15,.45,0xffc83d],[.08,.3,0xfff6c0]].forEach(([r,h,c])=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9}));f.position.y=h/2;fl.add(f)});
 g.add(fl);fires.push(fl);
 // bank
 const ba=Math.PI/2-1.25,bx=Math.cos(ba)*(r0+1.5),bz=Math.sin(ba)*(r0+1.5);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.2,.08,.4),M(0x8a5a2a));seat.position.set(bx,.45,bz);seat.rotation.y=-ba;g.add(seat);
 const back=new THREE.Mesh(new THREE.BoxGeometry(1.2,.4,.06),M(0x8a5a2a));back.position.set(Math.cos(ba)*(r0+1.72),.7,Math.sin(ba)*(r0+1.72));back.rotation.y=-ba+Math.PI/2;faceOut(back,ba);g.add(back);
 [-.5,.5].forEach(o=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.45,.35),M(0x5a3a1a));const a=ba+o/(r0+1.5);l.position.set(Math.cos(a)*(r0+1.5),.22,Math.sin(a)*(r0+1.5));l.rotation.y=-ba;g.add(l)});
 // fener
 const la=Math.PI/2+.6,lp=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.6,6),M(0x333333));polar(la,R2-.35,.8,lp);g.add(lp);
 const lb=new THREE.Mesh(new THREE.BoxGeometry(.22,.3,.22),new THREE.MeshBasicMaterial({color:0xffe08a}));polar(la,R2-.35,1.72,lb);g.add(lb);
 // tabela
 const cc=document.createElement('canvas');cc.width=512;cc.height=192;const cx=cc.getContext('2d');cx.fillStyle='#5a3a1a';cx.fillRect(0,0,512,192);cx.fillStyle='#ffc83d';cx.fillRect(10,10,492,172);
 cx.fillStyle='#2a1a00';cx.textAlign='center';cx.font='bold 56px sans-serif';cx.fillText('DURAK '+(i+1),256,82);cx.font='bold 46px sans-serif';cx.fillText(y+' m · '+z.name,256,148);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cc)}));
 const sa=Math.PI/2-.55;polar(sa,r0+.06,2.1,sg);faceOut(sg,sa);g.add(sg);
 // tezgâh
 const ka=Math.PI/2+2.4,kx=Math.cos(ka)*(r0+1.4),kz=Math.sin(ka)*(r0+1.4);
 const cnt=new THREE.Mesh(new THREE.BoxGeometry(1.2,.8,.5),M(0xc23a8a));cnt.position.set(kx,.4,kz);cnt.rotation.y=-ka+Math.PI/2;g.add(cnt);
 const aw=new THREE.Mesh(new THREE.BoxGeometry(1.4,.08,.8),M(0xffffff));aw.position.set(kx,1.55,kz);aw.rotation.y=-ka+Math.PI/2;g.add(aw);
 g.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=true});
 return g;
}

// ---------- yeni yapılar ----------
function signTex(txt,bg,fg,w,h,fs){const c=document.createElement('canvas');c.width=w||512;c.height=h||128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.font='bold '+(fs||64)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,c.width/2,c.height/2+4);return new THREE.CanvasTexture(c)}
function makeRocket(){
 const g=new THREE.Group(),W=new THREE.MeshStandardMaterial({color:0xf2f2f2,roughness:.35,metalness:.2}),Rd=new THREE.MeshStandardMaterial({color:0xe0322a,roughness:.4});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.48,.55,3,24),W);body.position.y=2.1;g.add(body);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.25,24),Rd);band.position.y=2.6;g.add(band);
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.48,1.2,24),Rd);nose.position.y=4.2;g.add(nose);
 const win=new THREE.Mesh(new THREE.CircleGeometry(.2,20),new THREE.MeshStandardMaterial({color:0x5ac8ff,emissive:0x1a5a88,roughness:.1}));win.position.set(0,3.1,.5);g.add(win);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.21,.035,8,20),new THREE.MeshStandardMaterial({color:0x999999,metalness:.8,roughness:.3}));rim.position.set(0,3.1,.5);g.add(rim);
 for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,.7),Rd);const a=i/3*Math.PI*2;f.position.set(Math.sin(a)*.6,.95,Math.cos(a)*.6);f.rotation.y=a;g.add(f)}
 const noz=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,.35,16),new THREE.MeshStandardMaterial({color:0x444444,metalness:.7,roughness:.4}));noz.position.y=.48;g.add(noz);
 const fl=new THREE.Group();fl.position.y=.3;[[.38,1.6,0xff5a1a,.85],[.26,1.1,0xffc83d,.9],[.14,.7,0xffffff,.95]].forEach(([r,h,c,o])=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,14),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=Math.PI;m.position.y=-h/2;fl.add(m)});
 fl.visible=false;g.add(fl);
 // tutunma halkası
 const hd=new THREE.Mesh(new THREE.TorusGeometry(.14,.03,6,14),new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.6,roughness:.3}));hd.position.set(0,3.4,.56);g.add(hd);
 g.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=true});g.userData.flame=fl;return g;
}
function buildPad(){
 const g=new THREE.Group();g.position.set(LIFT_POS.x,0,LIFT_POS.z);
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.8,2,.3,32),M(0x8a8a8a));pad.position.y=.15;pad.receiveShadow=true;g.add(pad);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.5,.07,8,40),new THREE.MeshBasicMaterial({color:0xffc83d}));ring.rotation.x=Math.PI/2;ring.position.y=.31;g.add(ring);
 const ta=Math.atan2(-LIFT_POS.z,-LIFT_POS.x);const tw=new THREE.Group();tw.position.set(Math.cos(ta)*1.7,0,Math.sin(ta)*1.7);
 for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.1,5.5,.1),M(0xd04a2a));p.position.set((i%2)*.6-.3,2.75,(i>1?.3:-.3));tw.add(p)}
 for(let y=.6;y<5.5;y+=.8){const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.7),M(0xd04a2a));b.position.y=y;tw.add(b)}
 g.add(tw);
 const stx=signTex('ROKET','#e0322a','#fff',512,128,72);[0,Math.PI].forEach(k=>{const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:stx}));sg.position.set(tw.position.x,6,tw.position.z);sg.rotation.y=Math.PI/2-(ta+Math.PI)+k;g.add(sg)});
 shadowAll(g);world.add(g);
 rocket=makeRocket();rocket.position.set(LIFT_POS.x,.3,LIFT_POS.z);rocket.rotation.y=Math.PI/2-Math.atan2(LIFT_POS.z,LIFT_POS.x);world.add(rocket);rocket.userData.state='idle';
 // duman havuzu
 const sm=new THREE.SphereGeometry(.5,8,6);for(let i=0;i<70;i++){const m=new THREE.Mesh(sm,new THREE.MeshLambertMaterial({color:0xdddddd,transparent:true,opacity:0,depthWrite:false}));m.visible=false;world.add(m);smoke.push({m,t:9,v:new V3()})}
}
function puff(pos,spread,up){const s=smoke.find(q=>q.t>=1.6);if(!s)return;s.t=0;s.m.visible=true;s.m.position.copy(pos);s.v.set(rnd(-1,1)*spread,up,rnd(-1,1)*spread);s.m.scale.setScalar(.6)}
function smokeUpdate(dt){for(const s of smoke){if(s.t>=1.6){if(s.m.visible)s.m.visible=false;continue}s.t+=dt;s.m.position.addScaledVector(s.v,dt);s.v.multiplyScalar(1-dt*1.5);s.m.scale.setScalar(.6+s.t*1.8);s.m.material.opacity=Math.max(0,.7*(1-s.t/1.6))}}
function buildGym(){
 const g=new THREE.Group();g.position.set(EX_POS.x,0,EX_POS.z);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(4.6,.08,7),M(0x6a6a72));floor.position.y=.04;floor.receiveShadow=true;g.add(floor);
 [2,-2].forEach((z,i)=>{const mat=new THREE.Mesh(new THREE.BoxGeometry(1.1,.06,2.3),M(i?0x2a9dff:0xe0322a));mat.position.set(0,.11,z);mat.receiveShadow=true;g.add(mat);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.4),new THREE.MeshBasicMaterial({map:signTex(i?'MEKİK':'ŞINAV',i?'#2a9dff':'#e0322a','#fff',384,128,64),side:THREE.DoubleSide}));const zz=z+Math.sign(z)*1.45;sg.position.set(0,.75,zz);sg.rotation.y=-Math.PI/2;g.add(sg);
  const pst=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.55,6),M(0x333333));pst.position.set(.05,.28,zz);g.add(pst)});
 // barfiks ve dambıl rafı (süs)
 [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.6,10),M(0x333333));p.position.set(1.8,1.3,s*.9);g.add(p)});
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2,10),new THREE.MeshStandardMaterial({color:0xcccccc,metalness:.8,roughness:.3}));bar.rotation.x=Math.PI/2;bar.position.set(1.8,2.55,0);g.add(bar);
 const rack=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,1.6),M(0x3a3a3a));rack.position.set(1.8,.3,-2.6);g.add(rack);
 for(let k=0;k<3;k++){const db=new THREE.Group();const h=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.4,8),M(0x999999));h.rotation.x=Math.PI/2;db.add(h);[-.18,.18].forEach(z=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,12),M(0x222222));w.rotation.x=Math.PI/2;w.position.z=z;db.add(w)});db.position.set(1.8,.68,-3.1+k*.5);g.add(db)}
 const big=new THREE.Mesh(new THREE.PlaneGeometry(3,.7),new THREE.MeshBasicMaterial({map:signTex('SPOR ALANI','#8a3ad0','#fff',768,160,84),side:THREE.DoubleSide}));big.position.set(2.6,2.6,0);big.rotation.y=-Math.PI/2;g.add(big);
 [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.6,8),M(0x333333));p.position.set(2.65,1.3,s*1.4);g.add(p)});
 shadowAll(g);world.add(g);
}
function makeChicken(){
 const g=new THREE.Group(),W=new THREE.MeshStandardMaterial({color:0xfaf6ee,roughness:.9}),Rd=new THREE.MeshStandardMaterial({color:0xd8282a,roughness:.6}),Y=new THREE.MeshStandardMaterial({color:0xf2a71a,roughness:.6});
 const body=new THREE.Group();body.position.y=.38;g.add(body);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.26,14,10),W);b.scale.set(.9,.85,1.25);body.add(b);
 for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,6),W);t.position.set((i-1.5)*.06,.12+i%2*.04,-.3);t.rotation.x=-.9;body.add(t)}
 [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshStandardMaterial({color:0xeee8da,roughness:.9}));w.scale.set(.35,.7,1.1);w.position.set(s*.22,.02,-.02);body.add(w);body.userData['w'+s]=w});
 const head=new THREE.Group();head.position.set(0,.2,.26);body.add(head);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),W);hd.position.y=.1;head.add(hd);
 for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),Rd);c.position.set(0,.22,-.02+i*.05);head.add(c)}
 const bk=new THREE.Mesh(new THREE.ConeGeometry(.035,.1,8),Y);bk.rotation.x=Math.PI/2;bk.position.set(0,.09,.14);head.add(bk);
 const wt=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),Rd);wt.position.set(0,.02,.1);wt.scale.y=1.5;head.add(wt);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.018,6,6),new THREE.MeshBasicMaterial({color:0x111111}));e.position.set(s*.07,.13,.07);head.add(e)});
 const legs=[];[-1,1].forEach(s=>{const lg=new THREE.Group();lg.position.set(s*.08,.24,0);const l=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.22,5),Y);l.position.y=-.11;lg.add(l);
  for(let k=-1;k<=1;k++){const t=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.08),Y);t.position.set(k*.025,-.22,.03);t.rotation.y=k*.4;lg.add(t)}g.add(lg);legs.push(lg)});
 g.userData={body,head,legs};g.traverse(m=>{if(m.isMesh)m.castShadow=true});return bakeRigid(g);
}
function chickenSpot(){for(let k=0;k<40;k++){const a=Math.random()*Math.PI*2,d=rnd(6,30),x=Math.cos(a)*d,z=Math.sin(a)*d;
 if(Math.hypot(x-SHOP_POS.x,z-SHOP_POS.z)<5||Math.hypot(x-PAZAR_POS.x,z-PAZAR_POS.z)<5||Math.hypot(x-KUAFOR_POS.x,z-KUAFOR_POS.z)<4.5||Math.hypot(x-LIFT_POS.x,z-LIFT_POS.z)<3.5||Math.hypot(x-EX_POS.x,z-EX_POS.z)<5)continue;return [x,z]}return [12,12]}
function buildChickens(){for(let i=0;i<12;i++){const m=makeChicken(),[x,z]=chickenSpot();m.position.set(x,0,z);world.add(m);chickens.push({m,h:Math.random()*6,t:rnd(1,3),peck:0,alive:true,rt:0,ph:Math.random()*6,run:0})}}
function chickenUpdate(dt,now){
 if(P.pos.y>30&&!(P.carry&&P.carry.kind==='chicken'))return;
 for(const c of chickens){
  if(c.held){const u=c.m.userData;u.legs[0].rotation.x=Math.sin(now*20)*.5;u.legs[1].rotation.x=-Math.sin(now*20)*.5;u.head.rotation.x=Math.sin(now*5)*.3;const fl=Math.sin(now*25)*.4;u.body.userData['w-1'].rotation.z=fl;u.body.userData['w1'].rotation.z=-fl;continue}
  if(!c.alive){c.rt-=dt;if(c.rt<=0){const [x,z]=chickenSpot();c.m.position.set(x,0,z);c.m.visible=true;c.alive=true;c.m.scale.setScalar(1)}continue}
  const dx=c.m.position.x-P.pos.x,dz=c.m.position.z-P.pos.z,d=Math.hypot(dx,dz);
  if(P.mode==='ground'&&d<3.5){c.run=1.2;c.h=Math.atan2(dz,dx)+rnd(-.5,.5)}
  c.t-=dt;if(c.t<=0){c.t=rnd(1.5,4);if(Math.random()<.4){c.peck=rnd(1,2.2)}else c.h+=rnd(-1.6,1.6)}
  c.run=Math.max(0,c.run-dt);const sp=c.run>0?3.4:(c.peck>0?0:.7);c.peck=Math.max(0,c.peck-dt);
  c.m.position.x+=Math.cos(c.h)*sp*dt;c.m.position.z+=Math.sin(c.h)*sp*dt;
  const rr=Math.hypot(c.m.position.x,c.m.position.z);if(rr>34||rr<3.2){c.h+=Math.PI;c.m.position.x*=rr>34?34/rr:3.2/rr;c.m.position.z*=rr>34?34/rr:3.2/rr}
  if(Math.hypot(c.m.position.x-SHOP_POS.x,c.m.position.z-SHOP_POS.z)<3.2)c.h+=Math.PI*dt*4;
  c.m.rotation.y+=angDiff(Math.PI/2-c.h,c.m.rotation.y)*Math.min(1,dt*8);
  c.ph+=dt*(sp>0?sp*6:0);const u=c.m.userData,s=Math.sin(c.ph);
  u.legs[0].rotation.x=s*.7*(sp>0);u.legs[1].rotation.x=-s*.7*(sp>0);
  u.body.position.y=.38+Math.abs(s)*.03*(sp>0);
  u.head.rotation.x=c.peck>0?.9+Math.sin(now*18)*.35:Math.sin(now*3+c.ph)*.1;u.head.position.z=.26+(sp>0?Math.sin(c.ph*2)*.03:0);
  const fl=c.run>0?Math.sin(now*30)*.6:0;u.body.userData['w-1'].rotation.z=fl;u.body.userData['w1'].rotation.z=-fl;
 }
}
function nearChicken(){if(P.mode!=='ground')return null;let b=null,bd=1.6;for(const c of chickens){if(!c.alive||c.held)continue;const d=Math.hypot(c.m.position.x-P.pos.x,c.m.position.z-P.pos.z);if(d<bd){bd=d;b=c}}return b}
function huntChicken(c){
 c.held=false;c.alive=false;c.rt=25;c.m.visible=false;const p=c.m.position.clone().add(new V3(0,.5,0));sparkle(p,0xffffff,40,4,1.4);sparkle(p,0xffe0c0,14,3,1);
 const tuy=1+Math.floor(Math.random()*3),egg=Math.random()<.4?1:0;S.inv.tavuk++;S.inv.tuy+=tuy;S.inv.yumurta+=egg;
 toast('+1 tavuk, +'+tuy+' tüy'+(egg?', +1 yumurta':''));beep(520,.08,'square');setTimeout(()=>beep(780,.1,'triangle'),80);P.huntAnim=.4;updBag();save();
}
function buildBands(){
 const spikeGeo=new THREE.ConeGeometry(.06,.35,5);spikeGeo.rotateZ(-Math.PI/2);
 BANDS.forEach(b=>{
  const z=ZONES[zoneAt(b.y0)],len=b.y1-b.y0;
  const tex=barkTexture(['#1f2a14','#2e3a1a','#141a0c']);tex.repeat.set(3,len/6);
  const cyl=new THREE.Mesh(new THREE.CylinderGeometry(rAt(b.y1)+.05,rAt(b.y0)+.05,len,32,1,true),new THREE.MeshLambertMaterial({map:tex}));cyl.position.y=b.y0+len/2;world.add(cyl);
  [b.y0,b.y1].forEach(y=>{const t=new THREE.Mesh(new THREE.TorusGeometry(rAt(y)+.08,.12,8,32),M(0x3a2a10));t.rotation.x=Math.PI/2;t.position.y=y;world.add(t)});
  const n=Math.floor(len*9),im=new THREE.InstancedMesh(spikeGeo,M(0xc8c0a0),n),o=new THREE.Object3D();
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,y=b.y0+Math.random()*len,r=rAt(y)+.12;o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.rotation.set(0,-a,rnd(-.3,.3));o.updateMatrix();im.setMatrixAt(i,o.matrix)}
  im.frustumCulled=false;world.add(im);
  let a=Math.random()*Math.PI*2;
  for(let y=b.y0+1.8;y<b.y1-.6;y+=2.6){a+=(Math.random()<.5?-1:1)*rnd(.7,1.4);const g=new THREE.Group();polar(a,rAt(y+1.9),y+1.9,g);g.rotation.y=-a;
   const br=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,1.2,8),M(0x5a3a20));br.rotation.z=-Math.PI/2;br.position.x=.6;g.add(br);
   const grip=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.3,8),M(0xc8a060));grip.rotation.z=-Math.PI/2;grip.position.x=.55;g.add(grip);
   const lf=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),M(z.leaf));lf.position.set(1.15,.08,0);lf.scale.set(1,.6,1);g.add(lf);
   shadowAll(g);world.add(cull(g,y));b.br.push({y,a})}
 });
 nextRing=new THREE.Mesh(new THREE.TorusGeometry(.42,.06,8,28),new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.9}));nextRing.visible=false;world.add(nextRing);
}
function snapBand(b){let bi=-1;for(let k=0;k<b.br.length;k++)if(b.br[k].y<=P.y+.2)bi=k;P.bi=bi;P.biBand=b;P.y=bi>=0?b.br[bi].y:b.y0;if(bi>=0)P.a=b.br[bi].a}
function sparkle(pos,col,n,spd,life,grp){
 const pa=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pa.set([pos.x,pos.y,pos.z],i*3);vel.push(new V3(Math.random()-.5,Math.random()*.8,Math.random()-.5).normalize().multiplyScalar(rnd(spd*.4,spd)))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pa,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:.14,transparent:true,depthWrite:false}));(grp||world).add(pts);fwParts.push({pts,vel,t:0,life:life||1,grav:2});
}
function pop(txt){const e=$('pop');e.textContent=txt;e.style.transition='none';e.style.opacity=1;e.style.transform='translate(-50%,10px)';requestAnimationFrame(()=>{e.style.transition='opacity .8s .3s,transform 1.1s';e.style.opacity=0;e.style.transform='translate(-50%,-40px)'})}
function applyMuscle(u,k){k=Math.max(0,Math.min(100,k||0));const lm=u.limbs;u.body.scale.x=u.body.scale.z=1+k*.0018;(u.musc||[]).forEach(m=>{m.scale.copy(m.userData.s0).multiplyScalar(1+k*.0042)});
 ['armL','armR'].forEach(n=>lm[n].sh.scale.set(1+k*.0045,1,1+k*.0045));['legL','legR'].forEach(n=>lm[n].hp.scale.set(1+k*.0022,1,1+k*.0022))}
function updBag(){const n=Object.values(S.inv).reduce((a,b)=>a+b,0);$('bagn').textContent=n}
function renderInv(){
 const pl=POTS.filter(x=>S.pots[x.id]>0).map(x=>'<div class="invrow"><div class="ic" style="background:#c85aff">🧪</div><div class="tx"><b>'+x.name+'</b><small>'+x.desc+'</small></div><div class="cnt">'+S.pots[x.id]+'</div><button class="buy" data-pot="'+x.id+'">İç</button></div>').join('');
 $('invlist').innerHTML=pl+INV.map(it=>{const n=S.inv[it.id]||0;return '<div class="invrow"><div class="ic" style="background:'+it.col+'">'+it.ic+'</div><div class="tx"><b>'+it.name+'</b><small>'+(it.use||'Takas malzemesi')+'</small></div><div class="cnt">'+n+'</div>'+(it.use?'<button class="buy" data-use="'+it.id+'" '+(n?'':'disabled')+'>Kullan</button>':'')+'</div>'}).join('');
}
$('invlist').addEventListener('click',e=>{{const pb3=e.target.closest('[data-pot]');if(pb3){drinkPot(pb3.dataset.pot);renderInv();return}}const b=e.target.closest('[data-use]');if(!b||b.disabled)return;const id=b.dataset.use;if(!S.inv[id])return;S.inv[id]--;
 ({tavuk:()=>P.hp=Math.min(P.max,P.hp+30),yumurta:()=>{P.hp=Math.min(P.max,P.hp+15);P.en=Math.min(P.enMax,P.en+15)},icecek:()=>P.en=Math.min(P.enMax,P.en+70),muz:()=>P.en=Math.min(P.enMax,P.en+30)})[id]();
 beep(700,.1,'triangle');renderInv();updBag();updHUD();save()});
$('bag').addEventListener('click',()=>{if(!running)return;paused=true;releaseKeys();renderInv();$('invov').classList.add('show')});
$('invclose').onclick=()=>{$('invov').classList.remove('show');paused=false;last=performance.now()};

// ---------- toplanan şeyler (muz, balık, F-16) ----------
function mergeGeo(parts){const pos=[],nor=[],col=[],C=new THREE.Color();
 parts.forEach(([g,c])=>{const n=g.index?g.toNonIndexed():g;if(!n.attributes.normal)n.computeVertexNormals();const p=n.attributes.position,q=n.attributes.normal;C.setHex(c);
  for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(q.getX(i),q.getY(i),q.getZ(i));col.push(C.r,C.g,C.b)}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeBoundingSphere();return g}
function bananaGeo(){
 const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.3,.12,0),new THREE.Vector3(0,-.22,0),new THREE.Vector3(.3,.12,0));
 const tg=new THREE.TubeGeometry(curve,18,.085,8,false),pos=tg.attributes.position,n=new V3(),cp=new V3();
 for(let i=0;i<pos.count;i++){n.fromBufferAttribute(pos,i);let best=1,bt=0;for(let k=0;k<=18;k++){curve.getPoint(k/18,cp);const d=cp.distanceTo(n);if(d<best){best=d;bt=k/18}}curve.getPoint(bt,cp);const f=.35+.65*Math.sin(Math.PI*bt);n.sub(cp).multiplyScalar(f).add(cp);pos.setXYZ(i,n.x,n.y,n.z)}
 tg.computeVertexNormals();
 const t1=new THREE.CylinderGeometry(.02,.03,.08,6);t1.rotateZ(.7);t1.translate(-.32,.15,0);const t2=new THREE.CylinderGeometry(.02,.03,.08,6);t2.rotateZ(-.7);t2.translate(.32,.15,0);
 return mergeGeo([[tg,0xf3d23c],[t1,0x4a3518],[t2,0x4a3518]]);
}
function fishGeo(){
 const b=new THREE.SphereGeometry(.25,16,12);b.scale(1.75,.62,.42);
 const back=new THREE.SphereGeometry(.252,16,12,0,Math.PI*2,0,Math.PI*.42);back.scale(1.75,.62,.42);
 const ts=new THREE.Shape();ts.moveTo(0,0);ts.quadraticCurveTo(-.15,.12,-.3,.24);ts.quadraticCurveTo(-.2,.05,-.24,0);ts.quadraticCurveTo(-.2,-.05,-.3,-.24);ts.quadraticCurveTo(-.15,-.12,0,0);
 const tail=new THREE.ShapeGeometry(ts,6);tail.translate(-.4,0,0);
 const ds=new THREE.Shape();ds.moveTo(.12,0);ds.quadraticCurveTo(0,.16,-.16,.12);ds.lineTo(-.2,0);ds.lineTo(.12,0);const dor=new THREE.ShapeGeometry(ds,5);dor.translate(0,.13,0);
 const e1=new THREE.SphereGeometry(.04,8,6);e1.translate(.3,.04,.08);const e2=new THREE.SphereGeometry(.04,8,6);e2.translate(.3,.04,-.08);
 const p1=new THREE.SphereGeometry(.022,6,5);p1.translate(.32,.045,.105);const p2=new THREE.SphereGeometry(.022,6,5);p2.translate(.32,.045,-.105);
 return mergeGeo([[b,0xdfe8ee],[back,0x3a6a8a],[tail,0x5a8fae],[dor,0x5a8fae],[e1,0xffffff],[e2,0xffffff],[p1,0x111111],[p2,0x111111]]);
}
function jetGeo(){
 const G=0x8d96a0,D=0x5d646c;
 const f=new THREE.CylinderGeometry(.075,.09,1,12);f.rotateX(Math.PI/2);
 const nose=new THREE.ConeGeometry(.075,.32,12);nose.rotateX(Math.PI/2);nose.translate(0,0,.66);
 const can=new THREE.SphereGeometry(.07,12,8,0,Math.PI*2,0,Math.PI/2);can.scale(1,1,2.4);can.translate(0,.06,.3);
 const ws=new THREE.Shape();ws.moveTo(0,.25);ws.lineTo(.52,-.18);ws.lineTo(.52,-.26);ws.lineTo(0,-.24);ws.lineTo(-.52,-.26);ws.lineTo(-.52,-.18);ws.lineTo(0,.25);
 const w=new THREE.ShapeGeometry(ws);w.rotateX(-Math.PI/2);w.translate(0,-.01,-.02);
 const ts=new THREE.Shape();ts.moveTo(0,0);ts.lineTo(-.26,0);ts.lineTo(-.34,.3);ts.lineTo(-.22,.3);ts.lineTo(0,0);
 const fin=new THREE.ShapeGeometry(ts);fin.rotateY(Math.PI/2);fin.translate(0,.06,-.24);
 const hs=new THREE.Shape();hs.moveTo(0,0);hs.lineTo(.24,-.16);hs.lineTo(.24,-.2);hs.lineTo(-.24,-.2);hs.lineTo(-.24,-.16);hs.lineTo(0,0);
 const st=new THREE.ShapeGeometry(hs);st.rotateX(-Math.PI/2);st.translate(0,0,-.36);
 const noz=new THREE.CylinderGeometry(.07,.06,.1,10);noz.rotateX(Math.PI/2);noz.translate(0,0,-.54);
 const intake=new THREE.BoxGeometry(.11,.07,.18);intake.translate(0,-.08,.12);
 const stripe=new THREE.CylinderGeometry(.092,.092,.05,12);stripe.rotateX(Math.PI/2);stripe.translate(0,0,-.1);
 return mergeGeo([[f,G],[nose,D],[can,0x3a7ad0],[w,G],[fin,G],[st,G],[noz,0x333333],[intake,D],[stripe,0xd0282a]]);
}

function ufoGeo(){
 const d=new THREE.SphereGeometry(.3,20,10);d.scale(1.5,.32,1.5);
 const dome=new THREE.SphereGeometry(.17,16,10,0,Math.PI*2,0,Math.PI/2);dome.translate(0,.06,0);
 const rim=new THREE.TorusGeometry(.42,.03,6,24);rim.rotateX(Math.PI/2);
 const parts=[[d,0xaab4c0],[dome,0x5affc8],[rim,0x6a7480]];
 for(let i=0;i<6;i++){const l=new THREE.SphereGeometry(.035,6,5);const a=i/6*Math.PI*2;l.translate(Math.cos(a)*.38,-.03,Math.sin(a)*.38);parts.push([l,[0xff4d6a,0xffe14d,0x5aff5a][i%3]])}
 const al=new THREE.SphereGeometry(.07,10,8);al.translate(0,.12,0);parts.push([al,0x5ad06a]);
 return mergeGeo(parts);
}
function crystalGeo(){
 const a=new THREE.OctahedronGeometry(.22,0);a.scale(.8,1.8,.8);
 const b=new THREE.OctahedronGeometry(.13,0);b.scale(.8,1.6,.8);b.rotateZ(.5);b.translate(.16,-.1,0);
 const c=new THREE.OctahedronGeometry(.11,0);c.scale(.8,1.5,.8);c.rotateZ(-.6);c.translate(-.14,-.12,.04);
 return mergeGeo([[a,0xc8a0ff],[b,0x8ae8ff],[c,0xff9ae0]]);
}
function starGeo(){
 const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.12:.3,a=i/10*Math.PI*2+Math.PI/2;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
 const g=new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1});g.translate(0,0,-.04);
 const core=new THREE.SphereGeometry(.07,8,6);core.translate(0,0,.07);
 return mergeGeo([[g,0xffc0f0],[core,0xffffff]]);
}
const ITEM_GEO={};
function buildItems(){
 ITEM_GEO.muz=bananaGeo();ITEM_GEO.balik=fishGeo();ITEM_GEO.f16=jetGeo();ITEM_GEO.ufo=ufoGeo();ITEM_GEO.kristal=crystalGeo();ITEM_GEO.yildiz=starGeo();
 const add=(x,y,z,ground)=>{const kind=ZONES[zoneAt(y)].item,r=Math.random(),size=r<.6?0:r<.9?1:2;items.push({kind,size,pos:new V3(x,y,z),home:new V3(x,y,z),got:false,ground,t:0,idx:0,ph:Math.random()*6})};
 for(let y=3;y<H-2;y+=1.1+Math.random()*1.1){if(Math.random()<.25)continue;const a=Math.random()*Math.PI*2,r=rAt(y)+.5;add(Math.cos(a)*r,y,Math.sin(a)*r,false)}
 for(let k=0;k<16;k++){const y0=rnd(20,H-30),a0=Math.random()*Math.PI*2,r=rnd(5,8);for(let i=0;i<10;i++){const a=a0+i*.34;add(Math.cos(a)*r,y0-i*1.5,Math.sin(a)*r,false)}}
 for(let i=0;i<24;i++){const a=Math.random()*Math.PI*2,d=rnd(4,28);add(Math.cos(a)*d,.6,Math.sin(a)*d,true)}
 KIND_IDS.forEach(k=>{const list=items.filter(it=>it.kind===k);list.forEach((it,i)=>it.idx=i);
  const im=new THREE.InstancedMesh(ITEM_GEO[k],new THREE.MeshPhongMaterial({vertexColors:true,shininess:k==='f16'?80:40,side:THREE.DoubleSide}),Math.max(1,list.length));
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=true;world.add(im);itemIM[k]=im;if(k==='kristal'||k==='yildiz'||k==='ufo'){im.material.emissive=new THREE.Color(k==='ufo'?0x0a3a2a:k==='kristal'?0x2a1a4a:0x4a1a3a)}
  const o=new THREE.Object3D();list.forEach(it=>{o.position.copy(it.pos);o.rotation.set(0,Math.random()*6,0);o.scale.setScalar(SIZE_SC[it.size]);o.updateMatrix();im.setMatrixAt(it.idx,o.matrix)});im.instanceMatrix.needsUpdate=true});
}
let fullT=0;
function itemsUpdate(dt,now,sh){
 const full=bagCount()>=cap();
 for(const it of items){
  if(it.got){if(it.ground){it.t-=dt;if(it.t<=0){it.got=false;it.pos.copy(it.home)}else continue}else{it.t-=dt;if(it.t<=0){it.got=false;it.pos.copy(it.home)}else continue}}
  if(Math.abs(it.pos.y-P.pos.y)>30)continue;
  const d=it.pos.distanceTo(P.center),reach=(.95+it.size*.25)*(pot('dev')?1.8:1);
  const mr=P.magnet>0?7:own('magnet2')?3+.5*(lvl('magnet2')-1):0;
  if(mr&&d<mr&&!full){tmp.copy(P.center).sub(it.pos).normalize();it.pos.addScaledVector(tmp,Math.min(d,14*dt))}
  if(d<reach){
   if(full){if(now-fullT>3){fullT=now;toast('Çantan doldu! Yerdeki Pazar\'da sat');beep(160,.15,'square')}}
   else{it.got=true;it.t=it.ground?25:90;let n=(Math.random()<(sh.luck||0)+.02*XB('sans'))?2:1;const pb2=(it.kind==='muz'?petBonus('muz'):it.kind==='balik'?petBonus('balik'):0);if(Math.random()<pb2)n++;if(pot('sans')&&it.size<2&&Math.random()<.35)it.size++;S.bag[it.kind][it.size]+=n;S.st.c=S.st.c||{};S.st.c[it.kind]=(S.st.c[it.kind]||0)+n;
    const K=KINDS[it.kind];pop('+'+n+' '+K.sizes[it.size]+'  ● '+K.price[it.size]*n);beep(900+it.size*250,.07,'triangle',.05);sparkle(it.pos,[0xffe14d,0x8fd8ff,0xc8d0ff,0x7dffc8,0xc8a0ff,0xff9ae0][KIND_IDS.indexOf(it.kind)],8+it.size*6,2.2,.5);
continue}}
 }
}
// ---------- bilye yağmuru ve uçan F-16 ----------
const marbleGeo=new THREE.SphereGeometry(.12,12,10),marbleMats=[0xff4d6a,0x4ab0ff,0x7dff5a,0xffc83d,0xc85aff,0xffffff].map(c=>new THREE.MeshPhongMaterial({color:c,shininess:140,specular:0xffffff,transparent:true,opacity:.88}));
let marbleT=0,marbleWarned=false,cullT=0;
const meteorMat=new THREE.MeshLambertMaterial({color:0x6a4030,emissive:0x8a2a08,flatShading:true}),meteorGeo=new THREE.DodecahedronGeometry(.28,0);let meteorWarned=false;
function marblesUpdate(dt,now,Z){
 const active=!BS&&!!Z.rain&&P.pos.y<H-2&&P.mode!=='down'&&P.alive&&P.mode!=='ride';const met=Z.rain==='meteor';
 if(active&&!met&&!marbleWarned){marbleWarned=true;toast('Bilye yağmuru! Kask takarsan daha az acıtır')}
 if(active&&met&&!meteorWarned){meteorWarned=true;toast('Meteor yağmuru! Kask ve kalkan işe yarar')}
 if(active){marbleT-=dt;if(marbleT<=0){marbleT=rnd(.18,.4);if(marbles.length<40){const m=met?new THREE.Mesh(meteorGeo,meteorMat):new THREE.Mesh(marbleGeo,marbleMats[(Math.random()*6)|0]);m.userData.dmg=met?10:5;
  const aim=Math.random()<.3;m.position.set(P.center.x+(aim?rnd(-.4,.4):rnd(-4,4)),P.center.y+rnd(12,18),P.center.z+(aim?rnd(-.4,.4):rnd(-4,4)));world.add(m);marbles.push({m,vy:-rnd(4,8)})}}}
 for(let i=marbles.length-1;i>=0;i--){const b=marbles[i];b.vy-=12*dt;b.m.position.y+=b.vy*dt;b.m.rotation.x+=dt*8;
  if(b.m.userData.dmg>5&&Math.random()<dt*20)puff(b.m.position.clone(),.2,1);
  if(!P.hidden&&P.atStop<0&&b.m.position.distanceTo(P.center)<.6){hurt(b.m.userData.dmg,0,0);beep(1400,.04,'square',.05);world.remove(b.m);marbles.splice(i,1);continue}
  if(b.m.position.y<P.pos.y-8||b.m.position.y<-1){world.remove(b.m);marbles.splice(i,1)}}
}
let jetT=6;
function jetFly(dt,Z){
 if(!flyJet){flyJet=new THREE.Mesh(ITEM_GEO.f16,new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,side:THREE.DoubleSide}));flyJet.scale.setScalar(9);flyJet.visible=false;world.add(flyJet)}
 const j=flyJet;
 if(j.visible){j.position.addScaledVector(j.userData.v,dt);if(Math.random()<.9)puff(j.position.clone().addScaledVector(j.userData.v,-.12),.3,0);if(j.position.distanceTo(P.pos)>220)j.visible=false;return}
 if(Z.rain!=='bilye')return;jetT-=dt;if(jetT>0)return;jetT=rnd(16,28);
 const a=Math.random()*Math.PI*2,y=P.pos.y+rnd(12,28),from=new V3(Math.cos(a)*200,y,Math.sin(a)*200),to=new V3(-Math.cos(a)*200+rnd(-40,40),y+rnd(-5,5),-Math.sin(a)*200+rnd(-40,40));
 j.position.copy(from);j.userData.v=to.clone().sub(from).normalize().multiplyScalar(85);j.lookAt(to);j.visible=true;beep(70,1.6,'sawtooth',.04);toast('Gerçek bir F-16 geçti!');
}

// ---------- Ege köyü, deniz, palmiyeler ----------
const OBST=[];// {x,z,hx,hz,hy,a} engeller (evler; a = y dönüşü)
function obLocal(o,x,z){const dx=x-o.x,dz=z-o.z;if(!o.a)return [dx,dz];const c=Math.cos(o.a),sn=Math.sin(o.a);return [dx*c-dz*sn,dx*sn+dz*c]}
function obWorld(o,lx,lz){if(!o.a)return [o.x+lx,o.z+lz];const c=Math.cos(o.a),sn=Math.sin(o.a);return [o.x+lx*c+lz*sn,o.z-lx*sn+lz*c]}
function obInside(x,y,z,pad){for(const o of OBST){if(y>o.hy+.3||y<(o.ylo||-99))continue;const q=obLocal(o,x,z);if(Math.abs(q[0])<o.hx+pad&&Math.abs(q[1])<o.hz+pad)return true}return false}
const vehicles=[];
function stoneTex(base,line){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let r=0;r<10;r++)for(let k=0;k<6;k++){const w=36+Math.random()*16,h=22+Math.random()*6,px=k*44+(r%2)*20+Math.random()*4,py=r*26;x.fillStyle='rgba(0,0,0,'+(Math.random()*.06)+')';x.fillRect(px,py,w,h);x.strokeStyle=line;x.lineWidth=2;x.strokeRect(px,py,w,h)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function cobbleTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#8a8478';x.fillRect(0,0,256,256);
 for(let i=0;i<420;i++){const px=Math.random()*256,py=Math.random()*256,r=5+Math.random()*7;x.fillStyle=['#b8b0a0','#a8a090','#c8c0b0','#9a9282'][i%4];x.beginPath();x.ellipse(px,py,r,r*.8,Math.random()*3,0,7);x.fill();x.strokeStyle='rgba(60,55,50,.5)';x.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function makePalm(h){
 const g=new THREE.Group(),tm=new THREE.MeshLambertMaterial({color:0x8a6a44});let x=0,y=0,lean=rnd(.08,.2);
 for(let i=0;i<8;i++){const seg=new THREE.Mesh(new THREE.CylinderGeometry(.16-i*.008,.19-i*.008,h/8+.05,8),tm);x+=lean*i*.12;seg.position.set(x,y+h/16,0);seg.rotation.z=-lean*.6;g.add(seg);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.18-i*.008,.025,4,10),M(0x6a4a2a));ring.rotation.x=Math.PI/2;ring.position.set(x,y+h/8,0);g.add(ring);y+=h/8}
 const top=new V3(x,y,0),lm=new THREE.MeshLambertMaterial({color:0x3a8a3a,side:THREE.DoubleSide});
 const ls=new THREE.Shape();ls.moveTo(0,0);ls.quadraticCurveTo(1.2,.35,2.6,0);ls.quadraticCurveTo(1.2,-.35,0,0);
 for(let i=0;i<8;i++){const lg=new THREE.ShapeGeometry(ls,10),pa=lg.attributes.position;for(let k=0;k<pa.count;k++){const px=pa.getX(k);pa.setZ(k,-px*px*.12)}lg.rotateX(-Math.PI/2);lg.computeVertexNormals();
  const leaf=new THREE.Mesh(lg,lm);leaf.position.copy(top);leaf.rotation.y=i/8*Math.PI*2+Math.random()*.3;leaf.rotation.z=.25;g.add(leaf)}
 for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),M(0x6a4a1a));c.position.set(top.x+Math.cos(i*1.6)*.18,top.y-.15,Math.sin(i*1.6)*.18);g.add(c)}
 shadowAll(g);return g}
function makeOlivePot(){const g=new THREE.Group();const pot=new THREE.Mesh(new THREE.CylinderGeometry(.45,.32,.8,14),M(0xb8643a));pot.position.y=.4;g.add(pot);
 const tr=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,1.1,6),M(0x6a5a40));tr.position.y=1.3;g.add(tr);
 for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(.38,8,6),M(0x6a8a5a));c.position.set(rnd(-.3,.3),1.9+rnd(-.1,.3),rnd(-.3,.3));c.scale.y=.8;g.add(c)}shadowAll(g);return g}
function buildVillage(){
 const wall=stoneTex('#efe9dc','rgba(150,135,110,.55)');wall.repeat.set(2,1.5);
 const cob=cobbleTex();cob.repeat.set(26,3);
 // yol: merkezden köye asfalt
 const road=new THREE.Mesh(new THREE.PlaneGeometry(24,6),M(0x4a4a4e));road.rotation.x=-Math.PI/2;road.position.set(31,.02,0);road.receiveShadow=true;world.add(road);
 for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(2,.2),M(0xffffff));d.rotation.x=-Math.PI/2;d.position.set(21+i*4,.03,0);world.add(d)}
 const st=new THREE.Mesh(new THREE.PlaneGeometry(64,7),new THREE.MeshLambertMaterial({map:cob}));st.rotation.x=-Math.PI/2;st.position.set(75,.03,0);st.receiveShadow=true;world.add(st);
 // evler
 const flowers=[];let hx=46;
 const shutterCols=[0x7a5a3a,0x4a7aa8,0x5a8a9a,0x8a6a4a];
 while(hx<100){[-1,1].forEach(side=>{
  const w=rnd(6.5,9),d=6,h=rnd(5,7.5),cx=hx+w/2,cz=side*(3.5+d/2);
  const g=new THREE.Group();g.position.set(cx,0,cz);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({map:wall,color:0xffffff}));b.position.y=h/2;b.receiveShadow=true;g.add(b);
  const cor=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.25,d+.2),M(0xd8d0c0));cor.position.y=h+.1;g.add(cor);
  if(Math.random()<.6){for(let k=0;k<4;k++){const t=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,w,6,1,false,0,Math.PI),M(0xc0663a));t.rotation.z=Math.PI/2;t.position.set(0,h+.25,-side*(d/2-.3-k*.32));g.add(t)}}
  const fz=-side*(d/2+.02),sc=shutterCols[(Math.random()*4)|0];
  // kemerli ahşap kapı
  const dx=rnd(-w/2+1.2,-.5);const door=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.1,.12),M(0x7a4a26));door.position.set(dx,1.05,fz);g.add(door);
  const arch=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.12,16,1,false,0,Math.PI),M(0x7a4a26));arch.rotation.x=Math.PI/2;arch.rotation.z=Math.PI/2;arch.position.set(dx,2.1,fz);g.add(arch);
  for(let k=-1;k<=1;k++){const pl=new THREE.Mesh(new THREE.BoxGeometry(.03,2,.14),M(0x5a3418));pl.position.set(dx+k*.3,1.05,fz);g.add(pl)}
  const frame=new THREE.Mesh(new THREE.BoxGeometry(1.5,.2,.2),M(0xcfc4b0));frame.position.set(dx,2.75,fz);g.add(frame);
  // panjurlu pencereler
  for(let k=0;k<2;k++){const wx=w/2-1.4-k*2.2;if(wx<dx+1.2)continue;[1.6,h-1.6].forEach(wy=>{if(wy<1.4)return;
   const gl=new THREE.Mesh(new THREE.BoxGeometry(.8,1.1,.08),M(0x2a3a4a));gl.position.set(wx,wy,fz);g.add(gl);
   [-1,1].forEach(q=>{const sh=new THREE.Mesh(new THREE.BoxGeometry(.42,1.15,.1),M(sc));sh.position.set(wx+q*.66,wy,fz-side*.02);g.add(sh)})})}
  // begonvil
  const fx=rnd(-w/2+.5,w/2-.5);for(let k=0;k<60;k++){flowers.push(new V3(cx+fx+rnd(-1.4,1.4),rnd(1,h+.4)*(k%3?1:.8),cz+fz+(-side)*rnd(.05,.45)))}
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,h,6),M(0x5a4030));stem.position.set(fx,h/2,fz-side*.15);g.add(stem);
  shadowAll(g);world.add(g);OBST.push({x:cx,z:cz,hx:w/2+.3,hz:d/2+.3,hy:h});
  if(Math.random()<.7){const pot=makeOlivePot();pot.position.set(cx+rnd(-w/2+.8,w/2-.8),0,cz+fz*1.1-side*.9);world.add(pot)}
 });hx+=rnd(7.5,10)}
 // begonvil çiçekleri (tek instanced)
 {const fg=new THREE.SphereGeometry(.13,6,5),im=new THREE.InstancedMesh(fg,new THREE.MeshLambertMaterial(),flowers.length),o=new THREE.Object3D(),c=new THREE.Color();
  flowers.forEach((p,i)=>{o.position.copy(p);o.scale.setScalar(rnd(.7,1.4));o.updateMatrix();im.setMatrixAt(i,o.matrix);c.set([0xd8287a,0xe8409a,0xb8186a,0xf06aa8,0x4a8a3a][i%5]);im.setColorAt(i,c)});
  im.frustumCulled=false;world.add(im)}
 // sokak sonu: alçak taş duvar ve deniz
 const sw=new THREE.Mesh(new THREE.BoxGeometry(.6,.9,10),new THREE.MeshLambertMaterial({map:wall}));sw.position.set(106,.45,-7);world.add(sw);
 const sw2=sw.clone();sw2.position.z=7;world.add(sw2);
 const sand=new THREE.Mesh(new THREE.PlaneGeometry(12,300),M(0xc4b080));sand.rotation.x=-Math.PI/2;sand.position.set(109,.025,0);sand.receiveShadow=true;world.add(sand);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,600,1,1),new THREE.MeshPhongMaterial({color:0x2a8ac8,shininess:120,specular:0xbfe8ff,transparent:true,opacity:.95}));sea.rotation.x=-Math.PI/2;sea.position.set(315,.04,0);world.add(sea);seaMesh=sea;
 const foam=new THREE.Mesh(new THREE.PlaneGeometry(1.2,300),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));foam.rotation.x=-Math.PI/2;foam.position.set(115.4,.05,0);world.add(foam);seaFoam=foam;
 // tekneler
 for(let i=0;i<3;i++){const bt=new THREE.Group();const hull=new THREE.Mesh(new THREE.BoxGeometry(1.4,.5,4),M([0xffffff,0x2a6ad0,0xe0322a][i]));hull.position.y=.25;bt.add(hull);const ms=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,4,6),M(0x8a6a44));ms.position.y=2.4;bt.add(ms);
  const sl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.6),new THREE.MeshLambertMaterial({color:0xfff6e8,side:THREE.DoubleSide}));sl.position.set(0,2.6,.5);sl.rotation.y=Math.PI/2;bt.add(sl);bt.position.set(rnd(135,190),.1,rnd(-60,60));bt.rotation.y=Math.random()*3;world.add(bt);boats.push(bt)}
 // palmiyeler
 for(let i=0;i<14;i++){const p=makePalm(rnd(6,9.5));p.position.set(rnd(104,112),0,rnd(-60,60));p.rotation.y=Math.random()*6;world.add(p)}
 [[17,6.5],[17,-6.5],[40,6],[40,-6],[-18,16],[8,20],[-24,-14]].forEach(([x,z])=>{const p=makePalm(rnd(6,8.5));p.position.set(x,0,z);p.rotation.y=Math.random()*6;world.add(p)});
 // at çiftliği: çit
 const fc=RANCH;for(let i=0;i<28;i++){const a=i/28*Math.PI*2;const post=new THREE.Mesh(new THREE.BoxGeometry(.15,1.2,.15),M(0x8a5a2a));post.position.set(fc.x+Math.cos(a)*fc.r,.6,fc.z+Math.sin(a)*fc.r);world.add(post);
  if(i%7===0)continue;const a2=(i+1)/28*Math.PI*2,mx=(Math.cos(a)+Math.cos(a2))/2*fc.r,mz=(Math.sin(a)+Math.sin(a2))/2*fc.r,len=2*fc.r*Math.sin(Math.PI/28);
  [.45,.95].forEach(y=>{const rl=new THREE.Mesh(new THREE.BoxGeometry(len,.1,.08),M(0xa86a3a));rl.position.set(fc.x+mx,y,fc.z+mz);rl.rotation.y=-(a+a2)/2+Math.PI/2;world.add(rl)})}
 const hay=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,1,14),M(0xd8b860));hay.rotation.z=Math.PI/2;hay.position.set(fc.x+5,.8,fc.z-3);world.add(hay);
 const sgn=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:signTex('AT ÇİFTLİĞİ','#8a5a2a','#fff',512,128,60),side:THREE.DoubleSide}));sgn.position.set(fc.x+fc.r*.75,1.9,fc.z-fc.r*.75);sgn.rotation.y=Math.PI/4;world.add(sgn);
 const sg2=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.65),new THREE.MeshBasicMaterial({map:signTex('EGE KÖYÜ →','#2a6ad0','#fff',512,120,62),side:THREE.DoubleSide}));sg2.position.set(22,2.6,-3.6);sg2.rotation.y=-Math.PI/2;world.add(sg2);
 const sp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),M(0x333333));sp.position.set(22,1.2,-3.6);world.add(sp);
}
let seaMesh=null,seaFoam=null;const boats=[];
// ---------- 360° halka köy ----------
const RING_R=34,SVC=[];
const nearSvc=(t,rr)=>P.mode==='ground'&&SVC.some(o=>o.t===t&&Math.hypot(P.pos.x-o.x,P.pos.z-o.z)<(rr||3.4));
const nearestSvc=t=>{let b=null,bd=1e9;SVC.forEach(o=>{if(o.t!==t)return;const d=Math.hypot(P.pos.x-o.x,P.pos.z-o.z);if(d<bd){bd=d;b=o}});return b};
let ringEggs=[];
function buildRing(){
 const unit=new THREE.BoxGeometry(1,1,1),prism=new THREE.CylinderGeometry(1,1,1,3);prism.rotateX(-Math.PI/2);prism.rotateY(Math.PI/2);prism.translate(0,.5,0);prism.scale(1,1/1.5,1/1.732);
 const BK={wall:{p:[],n:[],u:[],c:[]},flat:{p:[],n:[],u:[],c:[]},glass:{p:[],n:[],u:[],c:[]}};
 const tmpM=new THREE.Matrix4(),tm2=new THREE.Matrix4(),C=new THREE.Color();
 function put(bk,geo,m,col){const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);const pa=g.attributes.position.array,na=g.attributes.normal.array;C.set(col);const B=BK[bk];
  for(let i=0;i<pa.length;i+=3){const x=pa[i],y=pa[i+1],z=pa[i+2],nx=na[i],ny=na[i+1],nz=na[i+2];B.p.push(x,y,z);B.n.push(nx,ny,nz);B.c.push(C.r,C.g,C.b);
   if(Math.abs(ny)>.5)B.u.push(x/2.2,z/2.2);else if(Math.abs(nx)>Math.abs(nz))B.u.push(z/2.2,y/2.2);else B.u.push(x/2.2,y/2.2)}}
 function box(bk,H,w,h,d,x,y,z,col,rx){tm2.makeTranslation(x,y,z);if(rx){tm2.multiply(new THREE.Matrix4().makeRotationX(rx))}tm2.multiply(new THREE.Matrix4().makeScale(w,h,d));tmpM.multiplyMatrices(H,tm2);put(bk,unit,tmpM,col)}
 function roof(H,w,h,d,y,col){tm2.makeTranslation(0,y,0);tm2.multiply(new THREE.Matrix4().makeScale(w,h,d));tmpM.multiplyMatrices(H,tm2);put('flat',prism,tmpM,col)}
 const WALLC=[0xffffff,0xf8f0e0,0xfff4dc,0xe8f0f8,0xf6e2c8,0xffffff,0xeef4ea];
 const SHUT=[0x4a7aa8,0x5a8a9a,0x7a5a3a,0x3a8a6a,0x2a5a9a];
 function house(a,side,o){// side: 1 dış, -1 iç
  o=o||{};const w=o.w||rnd(6.4,8),d=o.d||6,h=o.h||rnd(4.8,7.6),r=side>0?RING_R+3.5+1.6+d/2:RING_R-3.5-1.2-d/2;
  const px=Math.cos(a)*r,pz=Math.sin(a)*r,dir=side>0?[-Math.cos(a),-Math.sin(a)]:[Math.cos(a),Math.sin(a)],rot=Math.atan2(dir[0],dir[1]);
  const H=new THREE.Matrix4().makeTranslation(px,0,pz).multiply(new THREE.Matrix4().makeRotationY(rot));
  const wc=o.wc||WALLC[(Math.random()*WALLC.length)|0],sc=SHUT[(Math.random()*SHUT.length)|0];
  if(!o.shop){box('wall',H,w+.12,.55,d+.12,0,.275,0,0xc8bca8);box('wall',H,w,h,d,0,h/2,0,wc)}
  else{const T=.22,sw=w/2-1.5;box('wall',H,w,h,T,0,h/2,-d/2+T/2,wc);[-1,1].forEach(q=>{box('wall',H,T,h,d,q*(w/2-T/2),h/2,0,wc);box('wall',H,sw,h,T,q*(1.5+sw/2),h/2,d/2-T/2,wc);box('flat',H,.14,2.75,.34,q*1.5,1.375,d/2-T/2,o.aw||0x7a4a26)});box('wall',H,3,h-2.7,T,0,2.7+(h-2.7)/2,d/2-T/2,wc);box('flat',H,3.1,.14,.34,0,2.72,d/2-T/2,o.aw||0x7a4a26);
   box('flat',H,w-.3,.06,d-.3,0,.045,0,0xb8895a);for(let k=0;k<6;k++)box('flat',H,w-.3,.062,.03,0,.047,-d/2+.6+k*1.05,0x8f6538);box('flat',H,w-.3,.1,d-.3,0,3.45,0,0xf4ead6);box('flat',H,2.2,.03,1.5,0,.085,1.1,o.aw||0xc23a3a);box('flat',H,1.8,.032,1.1,0,.087,1.1,0xf4e6c8);
   box('flat',H,4.2,.95,.7,0,.5,-d/2+2,0x8a5a2e);box('flat',H,4.4,.08,.86,0,1.0,-d/2+2,0xe8d2a4);box('flat',H,4.2,.14,.02,0,.75,-d/2+2.36,o.aw||0xd0282a);box('flat',H,.5,.32,.4,1.55,1.2,-d/2+2,0x3a3f48);box('flat',H,.34,.2,.03,1.55,1.32,-d/2+2.22,0x9fe8c8);
   const GC=[0xe0322a,0xffc83d,0x2fa86a,0x2a9dff,0xff8a3d,0xa855f7,0xf4f0e6,0xff6aa8];[.95,1.65,2.35].forEach((y,r)=>{box('flat',H,w-1.2,.06,.42,0,y,-d/2+.45,0x9a6a3a);for(let k=0;k<11;k++){const gh=rnd(.2,.42);box('flat',H,rnd(.24,.42),gh,.28,-(w-1.7)/2+k*(w-1.7)/10,y+.03+gh/2,-d/2+.45,GC[(k*3+r*2+(w*7|0))%8])}});
   [-1,1].forEach(q=>{box('flat',H,.45,.5,2.6,q*(w/2-.5),.3,.6,0xa8743e);for(let k=0;k<5;k++)box('flat',H,.32,.24,.36,q*(w/2-.5),.67,-.4+k*.5,GC[(k+(q>0?3:0))%8])});box('glass',H,.5,.08,.5,0,3.36,-.2,0xfff2c0)}
  box('flat',H,w+.3,.24,d+.3,0,h+.1,0,0xd8d0c0);
  if(o.pitch!==false&&(o.pitch||Math.random()<.55))roof(H,w+.4,1.5,d+.5,h+.2,0xb8562e);else{box('flat',H,w+.3,.45,.2,0,h+.4,d/2+.05,0xe8e0d0);box('flat',H,w+.3,.45,.2,0,h+.4,-d/2-.05,0xe8e0d0)}
  const fz=d/2+.04,dx=o.shop?-w/2+1.1:rnd(-w/2+1.1,-.4);
  if(!o.shop)box('flat',H,1.15,2.15,.1,dx,1.12,fz,o.door||0x7a4a26);if(!o.shop){box('flat',H,1.45,.2,.16,dx,2.3,fz,0xcfc4b0);box('flat',H,.08,.08,.14,dx+.38,1.1,fz+.05,0xd8b848)}
  if(o.shop){[-1,1].forEach(q=>{const gw=w/2-2.3;box('glass',H,gw,1.4,.06,q*(1.9+gw/2),1.6,fz,0x2c4450);box('flat',H,gw+.2,.1,.14,q*(1.9+gw/2),2.35,fz+.02,0xe8e0d0);box('flat',H,gw+.2,.1,.2,q*(1.9+gw/2),.86,fz+.04,0xe8e0d0);box('flat',H,.05,1.4,.09,q*(1.9+gw/2),1.6,fz+.01,0xe8e0d0)});
   box('flat',H,w-1,.08,1.5,.3,3.05,fz+.72,o.aw||0xd0282a,.32);for(let k=0;k<5;k++)box('flat',H,(w-1)/10,.085,1.51,.3-(w-1)/2+(w-1)/10*(k*2+.5),3.052,fz+.72,0xffffff,.32)}
  else{for(let k=0;k<2;k++){const wx=w/2-1.2-k*2;if(wx<dx+1.1)continue;[1.55,h-1.5].forEach(wy=>{if(wy<1.4||(wy<2&&h<5))return;box('glass',H,.78,1.05,.06,wx,wy,fz,0x2a3a4a);
   box('flat',H,.4,1.1,.08,wx-.62,wy,fz+.02,sc);box('flat',H,.4,1.1,.08,wx+.62,wy,fz+.02,sc);box('flat',H,1,.08,.2,wx,wy-.58,fz+.06,0xe8e0d0)})}}
  if(h>6&&!o.shop&&Math.random()<.5){box('flat',H,2.2,.12,.8,w/2-2.2,h-2.4,fz+.4,0xd8d0c0);box('flat',H,2.2,.5,.04,w/2-2.2,h-2.1,fz+.78,0x333333)}
  for(let k=0;k<2;k++){const wx=(k?1:-1)*w/4;box('glass',H,.78,1,.06,wx,h-1.6,-d/2-.04,0x2a3a4a);box('flat',H,.4,1.05,.08,wx-.6,h-1.6,-d/2-.06,sc);box('flat',H,.4,1.05,.08,wx+.6,h-1.6,-d/2-.06,sc)}
  // yan pencereler
  [-1,1].forEach(sd=>{box('glass',H,.06,.9,.7,sd*(w/2+.03),h-1.6,0,0x2a3a4a);box('flat',H,.08,.96,.24,sd*(w/2+.05),h-1.6,.5,sc);box('flat',H,.08,.96,.24,sd*(w/2+.05),h-1.6,-.5,sc)});
  if(!o.shop)OBST.push({x:px,z:pz,hx:w/2+.3,hz:d/2+.3,hy:h+1.5,a:rot});
  else{OBST.push({x:px,z:pz,hx:w/2+.3,hz:d/2+.3,hy:h+1.5,ylo:3.3,a:rot});const wo=(lx,lz,hx,hz,hy)=>{const q=obWorld({x:px,z:pz,a:rot},lx,lz);OBST.push({x:q[0],z:q[1],hx,hz,hy,a:rot,wall:1})},sw=w/2-1.5;
   wo(0,-d/2+.1,w/2+.25,.34,3.4);[-1,1].forEach(q=>{wo(q*(w/2-.35),0,.6,d/2+.25,3.4);wo(q*(1.5+sw/2),d/2-.1,sw/2+.22,.34,3.4)});wo(0,-d/2+1.5,2.4,1.1,1.1)}
  const fr=side>0?r-d/2-1.3:r+d/2+1.3;return {px,pz,rot,w,h,d,H,fx:Math.cos(a)*fr,fz:Math.sin(a)*fr,fzLocal:fz}}
 // yol, kaldırım, şeritler
 const asph=new THREE.MeshStandardMaterial({color:0x46464c,roughness:.92});
 const road=new THREE.Mesh(new THREE.RingGeometry(RING_R-3.5,RING_R+3.5,128,1),asph);road.rotation.x=-Math.PI/2;road.position.y=.024;road.receiveShadow=true;world.add(road);
 const cob=cobbleTex();cob.repeat.set(1,1);const curbM=new THREE.MeshLambertMaterial({color:0xcfc8b8});
 [[RING_R-5.2,RING_R-3.5],[RING_R+3.5,RING_R+5.4]].forEach(([a,b])=>{const sw=new THREE.Mesh(new THREE.RingGeometry(a,b,128,1),curbM);sw.rotation.x=-Math.PI/2;sw.position.y=.05;sw.receiveShadow=true;world.add(sw)});
 {const n=64,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.18,1.6),new THREE.MeshBasicMaterial({color:0xf4f0e0}),n),o=new THREE.Object3D();for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.position.set(Math.cos(a)*RING_R,.034,Math.sin(a)*RING_R);o.rotation.set(-Math.PI/2,0,-a);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;world.add(im)}
 // bağlantı yolları (90°,180°,270°)
 [Math.PI/2,Math.PI,-Math.PI/2].forEach(a=>{const len=RING_R-3.5-13,mid=13+len/2;const sp=new THREE.Mesh(new THREE.PlaneGeometry(4.4,len),asph);sp.rotation.set(-Math.PI/2,0,Math.PI/2-a);sp.position.set(Math.cos(a)*mid,.023,Math.sin(a)*mid);sp.receiveShadow=true;world.add(sp)});
 // hizmet binaları ve evler
 const signs=[];
 function sign(txt,bg,fg,hh,info,wd){const m=new THREE.Mesh(new THREE.PlaneGeometry(wd||3.2,.8),new THREE.MeshBasicMaterial({map:signTex(txt,bg,fg,768,192,76)}));const v=new V3(0,hh,info.fzLocal+.12).applyMatrix4(info.H);m.position.copy(v);m.rotation.y=info.rot;world.add(m);signs.push(m)}
 const SERV=[
  {t:'egg',a:80*Math.PI/180,side:1,name:'YUMURTA EVİ',bg:'#a855f7',aw:0xa855f7,wc:0xfff0ff},
  {t:'smith',a:107*Math.PI/180,side:-1,name:'DEMİRCİ',bg:'#4a4a52',aw:0x3a3a42,wc:0xd8d0c8},
  {t:'pazar',a:192*Math.PI/180,side:1,name:'PAZAR ŞUBESİ',bg:'#e0802a',aw:0xe0802a},
  {t:'shop',a:258*Math.PI/180,side:-1,name:'MAĞAZA',bg:'#d0282a',aw:0xd0282a},
  {t:'gym',a:283*Math.PI/180,side:1,name:'SPOR PARKI',bg:'#8a3ad0'},
  {t:'kuafor',a:-24*Math.PI/180,side:-1,name:'KUAFÖR',bg:'#e8409a',aw:0xe8409a,wc:0xfff0f6},
  {t:'deco',a:24*Math.PI/180,side:-1,name:'KAHVE',bg:'#6a4a2a',aw:0x6a4a2a},
  {t:'deco',a:170*Math.PI/180,side:-1,name:'FIRIN',bg:'#c8862a',aw:0xc8862a},
  {t:'deco',a:225*Math.PI/180,side:1,name:'ÇİÇEKÇİ',bg:'#2fa86a',aw:0x2fa86a},
  {t:'deco',a:315*Math.PI/180,side:1,name:'BAKKAL',bg:'#2a6ad0',aw:0x2a6ad0},
  {t:'deco',a:60*Math.PI/180,side:-1,name:'DONDURMA',bg:'#ff6aa8',aw:0xff6aa8}];
 const used={1:[],[-1]:[]};
 SERV.forEach(sv=>{used[sv.side].push(sv.a);if(sv.t==='gym'){const r=RING_R+3.5+5.5,cx=Math.cos(sv.a)*r,cz=Math.sin(sv.a)*r;
   const fl=new THREE.Mesh(new THREE.BoxGeometry(6,.08,7),M(0x6a6a72));fl.position.set(cx,.04,cz);fl.receiveShadow=true;world.add(fl);
   [2,-2].forEach((z,i)=>{const mt=new THREE.Mesh(new THREE.BoxGeometry(1.1,.06,2.3),M(i?0x2a9dff:0xe0322a));mt.position.set(cx,.11,cz+z);world.add(mt);MATS.push({type:i?'mekik':'sinav',name:i?'Mekik':'Şınav',x:cx,z:cz+z})});
   [-1,1].forEach(q=>{const pp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.6,10),M(0x333333));pp.position.set(cx+2.2,1.3,cz+q*.9);world.add(pp)});
   const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2,10),new THREE.MeshStandardMaterial({color:0xcccccc,metalness:.8,roughness:.3}));bar.rotation.x=Math.PI/2;bar.position.set(cx+2.2,2.55,cz);world.add(bar);
   const sg=new THREE.Mesh(new THREE.PlaneGeometry(3,.7),new THREE.MeshBasicMaterial({map:signTex(sv.name,sv.bg,'#fff',768,160,80),side:THREE.DoubleSide}));sg.position.set(cx-Math.cos(sv.a)*3.2,2.4,cz-Math.sin(sv.a)*3.2);sg.rotation.y=Math.atan2(-Math.cos(sv.a),-Math.sin(sv.a));world.add(sg);
   [-1.4,1.4].forEach(q=>{const pp=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2,8),M(0x333333));const off=new V3(q,0,0).applyAxisAngle(new V3(0,1,0),sg.rotation.y);pp.position.set(sg.position.x+off.x,1.1,sg.position.z+off.z);world.add(pp)});return}
  const info=house(sv.a,sv.side,{shop:true,w:8.4,d:7,h:sv.t==='egg'?7:5.6,aw:sv.aw,wc:sv.wc,pitch:sv.t==='egg'});
  sign(sv.name,sv.bg,'#fff',3.75,info,Math.min(6.4,info.w-.6));
  {const q=obWorld({x:info.px,z:info.pz,a:info.rot},0,-info.d/2+1.12),q2=obWorld({x:info.px,z:info.pz,a:info.rot},0,-info.d/2+3.2);addSeller(sv.t==='deco'?sv.name:sv.t,q[0],.07,q[1],info.rot);if(sv.t==='deco')DECOS.push({x:q2[0],z:q2[1],name:sv.name});else SVC.push({t:sv.t,x:q2[0],z:q2[1],bx:info.px,bz:info.pz})}
  if(sv.t!=='deco')SVC.push({t:sv.t,x:info.fx,z:info.fz,bx:info.px,bz:info.pz,name:sv.name});
  if(sv.t==='egg'){Object.keys(EGGS).forEach((eid,i)=>{const e=eggMesh(eid);const off=[-3.5,-2.3,2.3,3.5][i];const v=new V3(off,0,info.fzLocal+2.2).applyMatrix4(info.H);
    const ped=new THREE.Mesh(new THREE.CylinderGeometry(.4,.48,.8,16),new THREE.MeshStandardMaterial({color:0xf0e8ff,roughness:.4}));ped.position.set(v.x,.4,v.z);ped.castShadow=true;world.add(ped);
    e.position.set(v.x,1.35,v.z);world.add(e);const gl=new THREE.Mesh(new THREE.RingGeometry(.42,.6,24),new THREE.MeshBasicMaterial({color:EGGS[eid].hex[1],transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));gl.rotation.x=-Math.PI/2;gl.position.set(v.x,.82,v.z);world.add(gl);ringEggs.push({e,ph:i});
    OBST.push({x:v.x,z:v.z,hx:.5,hz:.5,hy:1.9})});
   const fx=new V3(0,0,info.fzLocal+2.2).applyMatrix4(info.H);SVC.push({t:'egg',x:fx.x,z:fx.z,bx:info.px,bz:info.pz})}
  if(sv.t==='smith'){const v=new V3(2.4,0,info.fzLocal+1.1).applyMatrix4(info.H);const anv=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(.9,.25,.4),new THREE.MeshStandardMaterial({color:0x3a3a40,metalness:.8,roughness:.35}));top.position.y=.85;anv.add(top);
   const horn=new THREE.Mesh(new THREE.ConeGeometry(.14,.5,10),top.material);horn.rotation.z=Math.PI/2;horn.position.set(.65,.85,0);anv.add(horn);const st=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,.72,10),M(0x6a4a2a));st.position.y=.36;anv.add(st);
   anv.position.set(v.x,0,v.z);anv.rotation.y=info.rot;shadowAll(anv);world.add(anv);const fire=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:0xff7a1a}));const v2=new V3(-2.4,.5,info.fzLocal+.5).applyMatrix4(info.H);fire.position.copy(v2);world.add(fire);ringEggs.push({fire})}
 });
 // sıradan evler: dış halka ve iç halka
 const free=(side,a,gap)=>!used[side].some(u=>Math.abs(angDiff(a,u))<gap);
 const blocked=(a,side)=>{const c=[0,Math.PI/2,Math.PI,-Math.PI/2];if(c.some(q=>Math.abs(angDiff(a,q))<(side>0?.13:.3)))return true;if(side>0&&a>2.2&&a<2.85)return true;if(side>0&&Math.abs(angDiff(a,0))<.3)return true;return false};
 for(let a=0;a<Math.PI*2-.01;a+=.2){const aa=a>Math.PI?a-Math.PI*2:a;if(!blocked(aa,1)&&free(1,aa,.2))house(aa,1)}
 for(let a=.15;a<Math.PI*2-.01;a+=.32){const aa=a>Math.PI?a-Math.PI*2:a;if(blocked(aa,-1)||!free(-1,aa,.3))continue;let ok=true;for(const [x,z] of [[17,6.5],[17,-6.5],[8,20],[-18,16],[-24,-14]]){const rr=RING_R-3.5-1.2-3;if(Math.hypot(Math.cos(aa)*rr-x,Math.sin(aa)*rr-z)<5)ok=false}if(ok)house(aa,-1)}
 const wallT=stoneTex('#ffffff','rgba(150,135,110,.45)');wallT.repeat.set(1,1);
 const mats={wall:new THREE.MeshLambertMaterial({map:wallT,vertexColors:true}),flat:new THREE.MeshLambertMaterial({vertexColors:true}),glass:new THREE.MeshPhongMaterial({vertexColors:true,shininess:120,specular:0x8aa8c8})};
 Object.entries(BK).forEach(([k,B])=>{if(!B.p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mats[k]);m.castShadow=k!=='glass';m.receiveShadow=true;m.frustumCulled=false;m.userData.ringMat=k;world.add(m);ringMeshes.push(m)});
 // sokak lambaları, banklar, saksılar (instanced)
 {const pts=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2+.03;[RING_R-4.4,RING_R+4.5].forEach(rr=>{if(CROSS.some(c=>Math.abs(angDiff(a,c.a))<.055)||SERV.some(v=>(v.side>0)===(rr>RING_R)&&Math.abs(angDiff(a,v.a))<.09)||Math.abs(angDiff(a,0))<.12&&rr>RING_R)return;pts.push([Math.cos(a)*rr,Math.sin(a)*rr])})}
  const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.09,3.6,6),new THREE.MeshStandardMaterial({color:0x2a2a30,metalness:.6,roughness:.4}),pts.length),
   bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:0xfff4d0,emissive:0xffd880,emissiveIntensity:.6}),pts.length),o=new THREE.Object3D();
  pts.forEach(([x,z],i)=>{o.position.set(x,1.8,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();pole.setMatrixAt(i,o.matrix);o.position.y=3.7;o.updateMatrix();bulb.setMatrixAt(i,o.matrix)});
  pole.frustumCulled=bulb.frustumCulled=false;world.add(pole);world.add(bulb);lampBulbs=bulb}
 {const n=16,seat=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,.1,.5),new THREE.MeshLambertMaterial({color:0x9a6a3a}),n),back=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,.45,.08),new THREE.MeshLambertMaterial({color:0x9a6a3a}),n),leg=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.45,.4),new THREE.MeshLambertMaterial({color:0x2a2a30}),n),o=new THREE.Object3D();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.13,rr=RING_R+4.75;if(SERV.some(v=>v.side>0&&Math.abs(angDiff(a,v.a))<.12)||CROSS.some(c=>Math.abs(angDiff(a,c.a))<.07))continue;const yaw=Math.atan2(-Math.cos(a),-Math.sin(a));o.rotation.set(0,yaw,0);o.position.set(Math.cos(a)*rr,.47,Math.sin(a)*rr);o.updateMatrix();seat.setMatrixAt(i,o.matrix);
   const bk=new V3(0,.72,-.24).applyAxisAngle(new V3(0,1,0),yaw);o.position.set(Math.cos(a)*rr+bk.x,.72,Math.sin(a)*rr+bk.z);o.updateMatrix();back.setMatrixAt(i,o.matrix);o.position.set(Math.cos(a)*rr,.22,Math.sin(a)*rr);o.updateMatrix();leg.setMatrixAt(i,o.matrix)}
  [seat,back,leg].forEach(m=>{m.frustumCulled=false;m.castShadow=true;world.add(m)})}
 {const n=40,pot=new THREE.InstancedMesh(new THREE.CylinderGeometry(.42,.32,.6,10),new THREE.MeshLambertMaterial({color:0xb8643a}),n),bush=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.55,1),new THREE.MeshLambertMaterial({color:0x4a8a3a,flatShading:true}),n),fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,5,4),new THREE.MeshLambertMaterial(),n*5),o=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.07,rr=i%2?RING_R-4.6:RING_R+5;if(SERV.some(v=>(v.side>0)===!(i%2)&&Math.abs(angDiff(a,v.a))<.085)||CROSS.some(c=>Math.abs(angDiff(a,c.a))<.06))continue;o.rotation.set(0,Math.random()*6,0);o.scale.set(1,1,1);o.position.set(Math.cos(a)*rr,.3,Math.sin(a)*rr);o.updateMatrix();pot.setMatrixAt(i,o.matrix);
   o.position.y=.95;o.scale.set(1,.8,1);o.updateMatrix();bush.setMatrixAt(i,o.matrix);for(let k=0;k<5;k++){o.position.set(Math.cos(a)*rr+rnd(-.4,.4),rnd(1,1.3),Math.sin(a)*rr+rnd(-.4,.4));o.scale.set(1,1,1);o.updateMatrix();fl.setMatrixAt(i*5+k,o.matrix);c.set([0xd8287a,0xffc83d,0xffffff,0xe8409a,0x9a5ad0][(i+k)%5]);fl.setColorAt(i*5+k,c)}}
  [pot,bush,fl].forEach(m=>{m.frustumCulled=false;world.add(m)})}
 // halkanın yanında birkaç palmiye
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.33;if(Math.abs(angDiff(a,2.5))<.4)continue;const p=makePalm(rnd(6,8.5));const rr=RING_R+5.9;p.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);world.add(p)}
 // yön tabelası merkezde
 const ds=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.7),new THREE.MeshBasicMaterial({map:signTex('HALKA YOL · 360° KÖY','#2a6ad0','#fff',768,160,60),side:THREE.DoubleSide}));ds.position.set(0,2.6,-RING_R+5.6);world.add(ds);
}
let lampBulbs=null;const ringMeshes=[];

const RANCH={x:-40,z:28,r:10};
// ---------- araçlar ----------
function makeCar(col){
 const TLM=new THREE.MeshStandardMaterial({color:0xd0282a,emissive:0x4a0808}),RVM=new THREE.MeshStandardMaterial({color:0xdddddd,emissive:0x111111});
 const g=new THREE.Group(),B=new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.25}),GL=new THREE.MeshStandardMaterial({color:0x1a2a3a,roughness:.1,metalness:.4,transparent:true,opacity:.55}),K=new THREE.MeshStandardMaterial({color:0x151515,roughness:.7});
 const bd=new THREE.Group();g.add(bd);const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);bd.add(m);return m};
 add(new THREE.BoxGeometry(1.75,.55,3.7),B,0,.62,0);
 const hood=add(new THREE.BoxGeometry(1.7,.25,1.1),B,0,.95,1.15);hood.rotation.x=.12;
 add(new THREE.BoxGeometry(1.6,.95,1.9),GL,0,1.38,-.25);
 add(new THREE.BoxGeometry(1.62,.1,1.7),B,0,1.9,-.35);
 [[-.78,.85],[.78,.85],[-.78,-1.15],[.78,-1.15]].forEach(([x,z])=>add(new THREE.BoxGeometry(.08,.97,.1),B,x,1.38,z));
 add(new THREE.BoxGeometry(1.78,.18,.2),K,0,.42,1.86);add(new THREE.BoxGeometry(1.78,.18,.2),K,0,.42,-1.86);
 [-.6,.6].forEach(x=>{const hl=add(new THREE.SphereGeometry(.17,12,8),new THREE.MeshStandardMaterial({color:0xf4f8ff,emissive:0x8a9aaa,roughness:.1}),x,.78,1.83);hl.scale.set(1.3,.7,.4);
  const tl=add(new THREE.BoxGeometry(.32,.14,.05),TLM,x,.8,-1.86);add(new THREE.BoxGeometry(.14,.1,.05),RVM,x*.62,.8,-1.865)});
 add(new THREE.BoxGeometry(.7,.16,.05),K,0,.62,1.88);
 const pl=add(new THREE.PlaneGeometry(.55,.14),new THREE.MeshBasicMaterial({map:signTex('ZİRVE 47','#ffffff','#111',256,64,40)}),0,.45,1.97);
 const sw=add(new THREE.TorusGeometry(.17,.025,6,16),K,-.38,1.0,.42);sw.rotation.x=-.9;
 const seat=add(new THREE.BoxGeometry(.55,.15,.55),new THREE.MeshStandardMaterial({color:0xd8cfc0}),-.38,.6,-.1);
 add(new THREE.BoxGeometry(.55,.7,.12),new THREE.MeshStandardMaterial({color:0xd8cfc0}),-.38,.98,-.4);
 // aynalar, kapılar, kollar, iç mekân
 [-1,1].forEach(sd=>{const arm=add(new THREE.BoxGeometry(.18,.05,.06),K,sd*.95,1.02,.72);const mr=add(new THREE.BoxGeometry(.06,.16,.24),B,sd*1.04,1.06,.72);const mg=add(new THREE.PlaneGeometry(.2,.13),new THREE.MeshStandardMaterial({color:0xcfe4ff,metalness:.9,roughness:.05}),sd*1.04,1.06,.59);mg.rotation.y=Math.PI;
  add(new THREE.BoxGeometry(.02,.5,.02),K,sd*.885,.66,.62);add(new THREE.BoxGeometry(.02,.5,.02),K,sd*.885,.66,-.55);add(new THREE.BoxGeometry(.02,.5,.02),K,sd*.885,.66,-1.5);add(new THREE.BoxGeometry(.02,.02,2.1),K,sd*.885,.4,-.45);
  add(new THREE.BoxGeometry(.04,.04,.18),new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.9,roughness:.2}),sd*.89,.82,.4);add(new THREE.BoxGeometry(.04,.04,.18),new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.9,roughness:.2}),sd*.89,.82,-.72);
  const arch=add(new THREE.CylinderGeometry(.46,.46,.06,16,1,true,0,Math.PI),K,sd*.88,.38,1.15);arch.rotation.z=Math.PI/2;arch.rotation.y=sd>0?0:Math.PI;const arch2=arch.clone();arch2.position.z=-1.2;bd.add(arch2)});
 add(new THREE.BoxGeometry(1.5,.22,.35),new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.8}),0,.93,.62);
 add(new THREE.BoxGeometry(.3,.08,.02),new THREE.MeshBasicMaterial({color:0x5ad0ff}),-.38,1.0,.45);
 add(new THREE.BoxGeometry(.55,.15,.55),new THREE.MeshStandardMaterial({color:0xd8cfc0}),.38,.6,-.1);add(new THREE.BoxGeometry(.55,.7,.12),new THREE.MeshStandardMaterial({color:0xd8cfc0}),.38,.98,-.4);
 add(new THREE.BoxGeometry(1.4,.18,.55),new THREE.MeshStandardMaterial({color:0xc8bfb0}),0,.62,-1.0);add(new THREE.BoxGeometry(1.4,.6,.12),new THREE.MeshStandardMaterial({color:0xc8bfb0}),0,.95,-1.3);
 add(new THREE.BoxGeometry(1.5,.05,.04),new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.9,roughness:.2}),0,.62,1.9);
 const wheels=[];[[-.86,1.15,1],[.86,1.15,1],[-.86,-1.2,0],[.86,-1.2,0]].forEach(([x,z,f])=>{const piv=new THREE.Group();piv.position.set(x,.36,z);g.add(piv);
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.26,18),K);w.rotation.z=Math.PI/2;piv.add(w);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.27,10),new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.8,roughness:.25}));hub.rotation.z=Math.PI/2;piv.add(hub);
  for(let k=0;k<5;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.28,.04,.04),K);sp.position.x=x<0?-.14:.14;sp.rotation.x=k/5*Math.PI;const sg=new THREE.Group();sg.add(sp);piv.add(sg);w.userData.sp=(w.userData.sp||[]).concat(sg)}
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.22,.03,6,18),new THREE.MeshStandardMaterial({color:0xe8ecf0,metalness:.9,roughness:.2}));rim.rotation.y=Math.PI/2;rim.position.x=x<0?-.135:.135;piv.add(rim);
  wheels.push({piv,w,hub,front:f})});
 shadowAll(g);g.userData={type:'car',wheels,bd,TLM,RVM,seat:new V3(-.38,.36,-.1),max:22,acc:9,brk:20,rev:7,wb:2.35,turn:1.6,r:.36,col};return bakeRigid(g);
}
function buildVehicles(){
 const add=(m,x,z,h,home)=>{m.position.set(x,0,z);const v={m,type:m.userData.type,h,speed:0,home:home||null,wt:0,busy:false};m.rotation.y=Math.PI/2-h;world.add(m);vehicles.push(v);return v};
 add(makeCar(0xa8d4ee),26,4.2,0);add(makeCar(0xf2f2f2),27,-4.2,0);add(makeCar(0xd0282a),92,1.6,Math.PI);add(makeCar(0x2fb84a),-20,22,1);
 add(makeBike(0x2a9dff),13,12.5,0);add(makeBike(0xff5a8a),14.5,12.5,0);add(makeBike(0xffc83d),60,2,0);add(makeBike(0x7a3ad0),-8,-18,2);
 [0x8a5a2a,0x3a2418,0xe8e0d0,0x6a4a3a].forEach((c,i)=>{const a=i/4*Math.PI*2;add(makeHorse(c),RANCH.x+Math.cos(a)*5,RANCH.z+Math.sin(a)*5,Math.random()*6,{x:RANCH.x,z:RANCH.z})});
}
function vehBlocked(x,z,rad){
 if(Math.hypot(x,z)<rAt(0)+.8+rad)return true;
 for(const o of OBST){const q=obLocal(o,x,z);if(Math.abs(q[0])<o.hx+rad*.6&&Math.abs(q[1])<o.hz+rad*.6)return true}
 for(const B of [[SHOP_POS,2.6,2.1],[PAZAR_POS,2.4,2.4],[KUAFOR_POS,2.2,2.2],[LIFT_POS,1.6,1.6]])if(Math.abs(x-B[0].x)<B[1]+rad*.5&&Math.abs(z-B[0].z)<B[2]+rad*.5)return true;
 if(x>111.5)return true;if(Math.hypot(x,z)>150)return true;if(NCARS.length&&npcBlock(x,z,rad*.8))return true;return false;
}
function vehAnim(v,dt){
 const u=v.m.userData;
 if(v.type==='car'){const sa=v.sa!=null?v.sa:(v.steer||0)*.45;u.wheels.forEach(w=>{w.w.rotation.x+=v.speed*dt/u.r;w.hub.rotation.x=w.w.rotation.x;if(w.front)w.piv.rotation.y=-sa});
  const ac=v.accl||0;v.pit=(v.pit||0)+((-ac*.006)-(v.pit||0))*Math.min(1,dt*6);v.rol=(v.rol||0)+((-sa*v.speed*.012)-(v.rol||0))*Math.min(1,dt*6);if(u.bd){u.bd.rotation.x=Math.max(-.06,Math.min(.06,v.pit));u.bd.rotation.z=Math.max(-.07,Math.min(.07,v.rol));u.bd.position.y=Math.sin(performance.now()/90)*.006*Math.min(1,Math.abs(v.speed)/6)}
  if(u.TLM){const br=v.brake?1:0,rv=v.rev?1:0;u.TLM.emissive.setHex(br?0xff1a1a:0x4a0808);u.TLM.emissiveIntensity=br?1.4:1;u.RVM.emissive.setHex(rv?0xffffff:0x111111)}}
 else if(v.type==='bike'){u.wheels.forEach(w=>{w.w.rotation.x+=v.speed*dt/u.r});v.fs=(v.fs||0)+((v.steer||0)*-.42/(1+Math.abs(v.speed)*.12)-(v.fs||0))*Math.min(1,dt*8);u.fork.rotation.y=v.fs;if(v.speed>.1)u.crank.rotation.x+=v.speed*dt*1.15}
 else{const sp=Math.abs(v.speed);u.ph+=dt*(sp>.3?3+sp*.55:0);const gal=Math.min(1,sp/6);
  u.legs.forEach(l=>{const s=Math.sin(u.ph+l.ph);l.up.rotation.x=s*(.25+.45*gal);l.kn.rotation.x=Math.max(0,-Math.cos(u.ph+l.ph))*(.4+.6*gal)});
  u.body.position.y=1.25+Math.abs(Math.sin(u.ph))*.08*gal;u.body.rotation.x=Math.sin(u.ph)*.04*gal;
  v.gz=(v.gz||0)+((v.graze?1.25:0)-(v.gz||0))*Math.min(1,dt*2.5);u.neckG.rotation.x=v.gz>.02?v.gz:Math.sin(u.ph*.5)*.08;u.tail.rotation.z=Math.sin(performance.now()/300)*.2}
}
function vehiclesUpdate(dt){
 if(P.pos.y>40&&P.mode!=='drive')return;
 for(const v of vehicles){if(v===P.veh)continue;
  if(v.type==='horse'){v.wt-=dt;const home=v.home||{x:v.m.position.x,z:v.m.position.z};
   if(v.wt<=0){v.wt=rnd(2,6);v.graze=Math.random()<.45;v.tsp=v.graze?0:rnd(.8,1.8);const dx=home.x-v.m.position.x,dz=home.z-v.m.position.z;if(Math.hypot(dx,dz)>7)v.h=Math.atan2(dz,dx);else v.h+=rnd(-1.5,1.5)}
   v.speed+=((v.tsp||0)-v.speed)*Math.min(1,dt*2);const nx=v.m.position.x+Math.cos(v.h)*v.speed*dt,nz=v.m.position.z+Math.sin(v.h)*v.speed*dt;
   if(!vehBlocked(nx,nz,.8)){v.m.position.x=nx;v.m.position.z=nz}else v.h+=Math.PI*.5;
   v.m.rotation.y+=angDiff(Math.PI/2-v.h,v.m.rotation.y)*Math.min(1,dt*3)}
  else v.speed=0;
  vehAnim(v,dt)}
}
const nearVehicle=()=>{if(P.mode!=='ground'||P.pos.y>1||P.carry)return null;let b=null,bd=2.8;for(const v of vehicles){if(v===P.veh)continue;const d=Math.hypot(v.m.position.x-P.pos.x,v.m.position.z-P.pos.z);if(d<bd){bd=d;b=v}}return b};
const VNAME={car:'Arabaya bin',bike:'Bisiklete bin',horse:'Ata bin'};
function mount(v){P.mode='drive';P.veh=v;v.speed=0;v.sa=0;v.stopT=0;v.graze=false;releaseKeys();P.h=v.h;toast({car:'Arabadasın! ▲ gaz, ▼ fren/geri, ◀ ▶ direksiyon',bike:'Bisiklettesin! ▲ pedal çevir',horse:'Ata bindin! ▲ dörtnala koş'}[v.type]);beep(500,.1,'triangle');if(v.type==='car'){beep(110,.4,'sawtooth',.04)}}
function dismount(){const v=P.veh;if(!v)return;P.mode='ground';v.speed=0;v.ln=0;v.m.rotation.z=0;player.rotation.z=0;const sx=Math.cos(v.h+Math.PI/2)*1.6,sz=Math.sin(v.h+Math.PI/2)*1.6;P.pos.set(v.m.position.x-sx,0,v.m.position.z-sz);P.h=v.h;player.userData.yaw=Math.PI/2-P.h;if(v.type==='horse')v.home={x:v.m.position.x,z:v.m.position.z};P.veh=null;player.rotation.x=0;placePlayer();beep(400,.08,'triangle')}
const sv=new V3();
function driveUpdate(dt){
 const v=P.veh,u=v.m.userData;
 const s0=v.speed,mx=u.max*(P.food>0?1.15:1);v.brake=false;v.rev=false;
 if(K.up&&!K.down){if(v.speed<-.05){v.speed=Math.min(0,v.speed+u.brk*dt);v.brake=true}else v.speed=Math.min(mx,v.speed+u.acc*(1-Math.max(0,v.speed)/mx*.55)*dt);v.stopT=0}
 else if(K.down){if(v.speed>.05){v.speed=Math.max(0,v.speed-u.brk*dt);v.brake=true;v.stopT=0}else{v.stopT=(v.stopT||0)+dt;if(v.stopT<.3){v.speed=0;v.brake=true}else{v.speed=Math.max(-u.rev,v.speed-u.acc*.55*dt);v.rev=true}}}
 else{const dr=(v.type==='car'?3.2:5)*dt;v.speed=v.speed>0?Math.max(0,v.speed-dr):Math.min(0,v.speed+dr);v.stopT=0}
 v.accl=(v.speed-s0)/Math.max(dt,.001);
 v.steer=(K.right?1:0)-(K.left?1:0);
 if(v.type==='car'){const lim=.55/(1+Math.abs(v.speed)/14);v.sa=(v.sa||0)+(v.steer*lim-(v.sa||0))*Math.min(1,dt*7);v.h+=v.speed/u.wb*Math.tan(v.sa)*dt}
 else v.h+=v.steer*u.turn*Math.min(1,Math.abs(v.speed)/4+.15)*Math.sign(v.speed||1)*dt;
 const nx=v.m.position.x+Math.cos(v.h)*v.speed*dt,nz=v.m.position.z+Math.sin(v.h)*v.speed*dt,rad=v.type==='car'?1.5:.7;
 if(!vehBlocked(nx,nz,rad)){if(v.type!=='horse')redCheck(v.m.position.x,v.m.position.z,nx,nz);v.m.position.x=nx;v.m.position.z=nz;S.st=S.st||{};S.st.drive=(S.st.drive||0)+Math.abs(v.speed)*dt}else{if(Math.abs(v.speed)>8){shake=.3;beep(90,.15,'square',.06)}v.speed*=-.25}
 v.m.rotation.y=Math.PI/2-v.h;if(v.type==='bike'){v.ln=(v.ln||0)+(v.steer*Math.min(.26,Math.abs(v.speed)*.03)-(v.ln||0))*Math.min(1,dt*6);v.m.rotation.order='YXZ';v.m.rotation.z=v.ln}v.m.updateMatrixWorld(true);
 vehAnim(v,dt);P.h=v.h;
 sv.copy(u.seat);v.m.localToWorld(sv);P.pos.copy(sv);P.center.copy(P.pos).y+=.7;
 const pu=player.userData,lm=pu.limbs,t=performance.now()/1000;PK=1-Math.exp(-dt*12);
 player.position.copy(P.pos);player.position.y-=.86-.45;player.rotation.set(0,v.m.rotation.y,0);
 if(v.type==='car'){sr(pu.body,-.05,0,0);sr(pu.head,0,Math.sin(t*.5)*.2,0);sr(lm.armL.sh,1.25,0,-.1);sr(lm.armR.sh,1.25,0,.1);sr(lm.armL.el,.5,0,0);sr(lm.armR.el,.5,0,0);sr(lm.legL.hp,-1.45,0,-.08);sr(lm.legR.hp,-1.45,0,.08);sr(lm.legL.kn,1.4,0,0);sr(lm.legR.kn,1.4,0,0)}
 else if(v.type==='bike'){const c=u.crank.rotation.x,py=.36,pz=-.06;player.rotation.z=v.ln||0;sr(pu.body,.42,0,0);sr(pu.head,-.38,Math.sin(t*.6)*.15,0);const st=(v.fs||0)*.35;sr(lm.armL.sh,1.86+st,0,-.06);sr(lm.armR.sh,1.86-st,0,.06);sr(lm.armL.el,-.42,0,0);sr(lm.armR.el,-.42,0,0);
  const hy=u.seat.y-.41+.86,hz=u.seat.z;[['legL',-1],['legR',1]].forEach(([n,s])=>legIK(lm[n].hp,lm[n].kn,hy,hz,py+Math.cos(c)*s*.17+.06,pz+Math.sin(c)*s*.17-.03,s*.03));if(lm.legL.ft){lm.legL.ft.rotation.x=lm.legR.ft.rotation.x=.25}}
 else{const b=Math.abs(Math.sin(u.ph))*.08*Math.min(1,v.speed/6);player.position.y+=b+.05;sr(pu.body,.12*Math.min(1,v.speed/6),0,0);sr(pu.head,-.2,0,0);sr(lm.armL.sh,2.35,0,-.1);sr(lm.armR.sh,2.35,0,.1);sr(lm.armL.el,-.75,0,0);sr(lm.armR.el,-.75,0,0);sr(lm.legL.hp,-.75,0,-.5);sr(lm.legR.hp,-.75,0,.5);sr(lm.legL.kn,1.0,0,0);sr(lm.legR.kn,1.0,0,0)}
}

// ---------- platform fiziği ve arena ----------
const PLATS=[];const ARENA={x:0,z:0};const GPORTAL={x:8,z:-9};let arenaT=0,arenaNear=false;
const platMat=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.15,emissive:e||0});
function addPlat(o){o.cx=o.x;o.cz=o.z;o.cy=o.y;o.dx=0;o.dz=0;o.dy=0;
 const th=o.th||.5,geo=o.r?new THREE.CylinderGeometry(o.r,o.r*.92,th,40):new THREE.BoxGeometry(o.hx*2,th,o.hz*2);
 o.m=new THREE.Mesh(geo,o.mat||platMat(o.col||0x8a7aa8,o.em));o.m.position.set(o.x,o.y-th/2,o.z);o.m.receiveShadow=true;o.m.castShadow=true;world.add(o.m);
 if(!o.r&&!o.noEdge){const e=new THREE.Mesh(new THREE.BoxGeometry(o.hx*2+.06,.08,o.hz*2+.06),new THREE.MeshBasicMaterial({color:o.edge||0xffe14d}));e.position.y=th/2;o.m.add(e)}
 PLATS.push(o);return o}
function platUpdate(t){for(const p of PLATS){const ox=p.cx,oz=p.cz,oy=p.cy;if(p.mv){const v=Math.sin(t*p.mv.spd+p.mv.ph)*p.mv.amp;p.cx=p.x+(p.mv.ax==='x'?v:0);p.cz=p.z+(p.mv.ax==='z'?v:0);p.cy=p.y+(p.mv.ax==='y'?v:0);p.m.position.set(p.cx,p.cy-(p.th||.5)/2,p.cz)}p.dx=p.cx-ox;p.dz=p.cz-oz;p.dy=p.cy-oy}}
const onPlat=(p,x,z,pad)=>{const dx=x-p.cx,dz=z-p.cz;return p.r?Math.hypot(dx,dz)<p.r+pad:Math.abs(dx)<p.hx+pad&&Math.abs(dz)<p.hz+pad};
function supportAt(x,z,y){let best=null;for(const p of PLATS){if(Math.abs(p.cy-y)<.4&&onPlat(p,x,z,.12)){if(!best||p.cy>best.cy)best=p}}return best}
const COURSES={};
function buildCourse(id,name,dir,count,size,gap,rise,movers,col){
 const fx=Math.cos(dir),fz=Math.sin(dir),sx=-fz,sz=fx,y0=H;const pads=[];
 const st=addPlat({x:fx*13.6,z:fz*13.6,y:y0,hx:Math.abs(fx)>.5?1.9:1.6,hz:Math.abs(fx)>.5?1.6:1.9,col:0x2fa86a,edge:0xffffff,role:'start',course:id});
 let x=fx*13.6,z=fz*13.6,y=y0;
 for(let i=0;i<count;i++){x+=fx*gap;z+=fz*gap;const wob=Math.sin(i*.9)*(id==='zor'?1.6:1.1);y=y0+(rise>0?Math.min(i*rise,6):Math.sin(i*1.3)*.8);
  const mv=movers.includes(i)?{ax:id==='zor'&&i%2?'y':(Math.abs(fx)>.5?'z':'x'),amp:id==='zor'&&i%2?1:1.6,spd:1.3+i*.04,ph:i}:null;
  pads.push(addPlat({x:x+sx*wob,z:z+sz*wob,y,hx:size,hz:size,col:mv?0xff7a3d:col,mv,course:id}))}
 x+=fx*(gap+.6);z+=fz*(gap+.6);
 const fin=addPlat({x,z,y,hx:2,hz:2,col:0xffc83d,edge:0xffffff,role:'finish',course:id});
 const arch=new THREE.Group();arch.position.set(x,y,z);arch.rotation.y=-dir-Math.PI/2;
 [-1.8,1.8].forEach(k=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,3,8),M(0xffffff));p.position.set(k,1.5,0);arch.add(p)});
 const bn=new THREE.Mesh(new THREE.PlaneGeometry(3.8,.7),new THREE.MeshBasicMaterial({map:signTex('BİTİŞ','#e0322a','#fff',512,96,64),side:THREE.DoubleSide}));bn.position.y=2.9;arch.add(bn);world.add(arch);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.6),new THREE.MeshBasicMaterial({map:signTex(name,'#2fa86a','#fff',512,118,52),side:THREE.DoubleSide}));sg.position.set(fx*11.6,H+2.1,fz*11.6);sg.rotation.y=-dir-Math.PI/2;world.add(sg);
 COURSES[id]={id,name,start:st,finish:fin,pads,dir};
}
function buildArena(){
 // plaza
 const tc=document.createElement('canvas');tc.width=tc.height=256;const x=tc.getContext('2d');x.fillStyle='#e8e4f0';x.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#d8d0e8':'#f2eef8';x.fillRect(i*32+1,j*32+1,30,30)}
 const tt=new THREE.CanvasTexture(tc);tt.wrapS=tt.wrapT=THREE.RepeatWrapping;tt.repeat.set(5,5);
 addPlat({x:0,z:0,y:H,r:12.2,th:1.2,mat:new THREE.MeshStandardMaterial({map:tt,roughness:.4}),role:'plaza'});
 const rim=new THREE.Mesh(new THREE.TorusGeometry(12.2,.15,8,64),new THREE.MeshBasicMaterial({color:0xffc83d}));rim.rotation.x=Math.PI/2;rim.position.y=H;world.add(rim);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.4,6),M(0x333344));l.position.set(Math.cos(a)*11.6,H+.7,Math.sin(a)*11.6);world.add(l);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:[0xff6ad0,0x7dffc8,0xffe14d][i%3]}));b.position.set(Math.cos(a)*11.6,H+1.45,Math.sin(a)*11.6);world.add(b)}
 const under=new THREE.Mesh(new THREE.ConeGeometry(12,14,40,1,true),new THREE.MeshLambertMaterial({color:0x6a5a8a,side:THREE.DoubleSide}));under.position.y=H-8.2;under.rotation.x=Math.PI;world.add(under);
 const big=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:signTex('ZİRVE ARENASI','#4a3aa8','#ffe14d',1024,190,110),side:THREE.DoubleSide}));big.position.set(0,H+5.2,-6);world.add(big);
 [-3.3,3.3].forEach(k=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,5.2,8),M(0x333344));p.position.set(k,H+2.6,-6);world.add(p)});
 // portal
 const pg=new THREE.Group();pg.position.set(-6,H,5);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.14,10,40),new THREE.MeshBasicMaterial({color:0x5ad0ff}));ring.position.y=1.5;pg.add(ring);
 const film=new THREE.Mesh(new THREE.CircleGeometry(1.1,32),new THREE.MeshBasicMaterial({color:0x8ae8ff,transparent:true,opacity:.45,side:THREE.DoubleSide}));film.position.y=1.5;pg.add(film);
 const pt=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.45),new THREE.MeshBasicMaterial({map:signTex('YERE IŞINLAN','#2a6ad0','#fff',512,96,54),side:THREE.DoubleSide}));pt.position.y=3.1;pg.add(pt);world.add(pg);arenaPortal=pg;
 // görev panosu
 const bd=new THREE.Group();bd.position.set(6,H,5);const board=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.6,.12),M(0x8a5a2a));board.position.y=1.6;bd.add(board);
 const bt=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.4),new THREE.MeshBasicMaterial({map:signTex('GÖREVLER','#f6ecd0','#5a3418',512,320,90)}));bt.position.set(0,1.6,.07);bd.add(bt);
 [-1,1].forEach(k=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),M(0x6a4422));l.position.set(k*1.1,.4,0);bd.add(l)});bd.rotation.y=Math.PI*1.1;world.add(bd);
 // parkurlar
 buildCourse('kolay','1v1 YARIŞ',0,12,.95,3.1,0,[5,9],0x7a9ad8);
 buildCourse('orta','ORTA PARKUR',Math.PI/2,14,.8,3.2,.42,[4,8,11],0x9a7ad8);
 buildCourse('zor','ZOR PARKUR',-Math.PI/2,16,.6,3.4,0,[3,6,9,12,14],0xd87a9a);
 // hayatta kalma
 addPlat({x:-14.2,z:0,y:H,hx:2.3,hz:1.2,col:0x8a8aa8,role:'bridge'});
 const sv=addPlat({x:-24.5,z:0,y:H,r:8,th:.8,col:0x3a2a5a,role:'surv'});
 const ssg=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.6),new THREE.MeshBasicMaterial({map:signTex('HAYATTA KAL','#e0322a','#fff',512,110,58),side:THREE.DoubleSide}));ssg.position.set(-15.5,H+2.4,0);ssg.rotation.y=Math.PI/2;world.add(ssg);
 SURV.bar1=new THREE.Mesh(new THREE.BoxGeometry(16,.35,.35),new THREE.MeshStandardMaterial({color:0xffc83d,emissive:0x4a3000}));SURV.bar1.position.set(-24.5,H+.45,0);world.add(SURV.bar1);
 SURV.bar2=new THREE.Mesh(new THREE.BoxGeometry(8,.5,.5),new THREE.MeshStandardMaterial({color:0xe0322a,emissive:0x3a0000}));SURV.bar2.geometry.translate(4,0,0);SURV.bar2.position.set(-24.5,H+1.15,0);world.add(SURV.bar2);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,1.8,16),M(0x333344));hub.position.set(-24.5,H+.9,0);world.add(hub);
 // yerdeki arena portalı
 const gp=new THREE.Group();gp.position.set(GPORTAL.x,0,GPORTAL.z);const gr=new THREE.Mesh(new THREE.TorusGeometry(1.2,.14,10,40),new THREE.MeshBasicMaterial({color:0xc85aff}));gr.position.y=1.5;gp.add(gr);
 const gf=new THREE.Mesh(new THREE.CircleGeometry(1.1,32),new THREE.MeshBasicMaterial({color:0xe0a0ff,transparent:true,opacity:.45,side:THREE.DoubleSide}));gf.position.y=1.5;gp.add(gf);
 const gt=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.45),new THREE.MeshBasicMaterial({map:signTex('ARENA PORTALI','#7a3ad0','#fff',512,96,52),side:THREE.DoubleSide}));gt.position.y=3.1;gp.add(gt);gp.rotation.y=Math.atan2(-GPORTAL.x,-GPORTAL.z);world.add(gp);groundPortal=gp;
}
let arenaPortal=null,groundPortal=null;
const SURV={on:false,t:0,a1:0,a2:0,bar1:null,bar2:null};
const inArena=()=>P.pos.y>H-1.5&&Math.hypot(P.pos.x,P.pos.z)<70;
const PLAZA_SPAWN=()=>{P.mode='ground';P.pos.set(7,H,-2);P.h=Math.PI;P.vel.set(0,0,0);P.chute=false;placePlayer();player.userData.yaw=Math.PI/2-P.h};
function ginfo(t){const e=$('ginfo');if(!t){e.style.display='none';return}e.style.display='block';e.textContent=t}
// yarış
let RACE=null,PARK=null,bot=null;
function makeBot(){const m=makePlayer();m.rotation.order='YXZ';m.userData.shirt.color.setHex(0xe0322a);setHair(m.userData,'mohawk',0x2a7dff);shadowAll(m);m.add(nameSprite('Robot Rakip'));world.add(m);return m}
function startRace(){const c=COURSES.kolay;if(!bot)bot=makeBot();bot.visible=true;
 RACE={t:-3,seg:-1,bt:0,T:.7,from:new V3(),fall:0,done:false,botDone:false};
 P.pos.set(c.start.cx-1,H,c.start.cz-.8);P.h=c.dir;player.userData.yaw=Math.PI/2-P.h;bot.position.set(c.start.cx-1,H,c.start.cz+.8);bot.rotation.y=Math.PI/2-c.dir;releaseKeys();
 pop('3');beep(440,.15,'triangle');setTimeout(()=>{pop('2');beep(440,.15,'triangle')},1000);setTimeout(()=>{pop('1');beep(440,.15,'triangle')},2000);setTimeout(()=>{pop('BAŞLA!');beep(880,.3,'triangle')},3000)}
function raceUpdate(dt){
 const c=COURSES.kolay;RACE.t+=dt;
 if(RACE.t<0){ginfo('Yarış başlıyor: '+Math.ceil(-RACE.t));return}
 ginfo('1v1 Yarış · '+RACE.t.toFixed(1)+' sn');
 // robot
 const pts=[c.start,...c.pads,c.finish];const u=bot.userData,lm=u.limbs;PK=1-Math.exp(-dt*12);
 if(!RACE.botDone){
  if(RACE.fall>0){RACE.fall-=dt;bot.position.y-=dt*14;if(RACE.fall<=0){RACE.seg=-1;bot.position.set(c.start.cx,H,c.start.cz+.8)}}
  else{if(RACE.seg<0||RACE.bt>=RACE.T){RACE.seg++;RACE.bt=0;RACE.T=rnd(.62,.82);RACE.from.copy(bot.position);if(RACE.seg>=pts.length-1){RACE.botDone=true;RACE.seg=pts.length-1}
    else if(RACE.seg>0&&Math.random()<.06){RACE.fall=1.2;toast('Robot rakip düştü!')}}
   if(!RACE.botDone&&RACE.fall<=0){RACE.bt+=dt;const q=Math.min(1,RACE.bt/RACE.T),tg=pts[RACE.seg+1];bot.position.x=RACE.from.x+(tg.cx-RACE.from.x)*q;bot.position.z=RACE.from.z+(tg.cz-RACE.from.z)*q;bot.position.y=RACE.from.y+(tg.cy-RACE.from.y)*q+Math.sin(q*Math.PI)*1.3;
    bot.rotation.y=Math.PI/2-Math.atan2(tg.cz-RACE.from.z,tg.cx-RACE.from.x);const s=Math.sin(q*Math.PI*2);sr(lm.legL.hp,-s*.8,0,0);sr(lm.legR.hp,s*.8,0,0);sr(lm.armL.sh,Math.PI+s*.8,0,.1);sr(lm.armR.sh,Math.PI-s*.8,0,-.1)}}
  if(RACE.botDone&&!RACE.done){RACE.done=true;endRace(false)}}
}
function endRace(won){ginfo('');const t=RACE.t;RACE=null;setTimeout(()=>{if(bot)bot.visible=false},2500);
 if(won){S.st.race=(S.st.race||0)+1;for(let k=0;k<4;k++)setTimeout(()=>fwAt(new V3(COURSES.kolay.finish.cx,H+6,COURSES.kolay.finish.cz)),k*300);grantRandomReward(2,'1v1 yarışı kazandın! ('+t.toFixed(1)+' sn)')}
 else{toast('Robot rakip kazandı! Tekrar dene');beep(200,.4,'sawtooth',.05)}save()}
function startPark(id){const c=COURSES[id];PARK={id,t:0};P.pos.set(c.start.cx,H,c.start.cz);P.h=c.dir;player.userData.yaw=Math.PI/2-P.h;toast(c.name+' başladı! Bitişe ulaş');beep(660,.12,'triangle')}
function onLand(p){
 if(p.role==='finish'){
  if(RACE&&p.course==='kolay'&&RACE.t>0&&!RACE.done){RACE.done=true;endRace(true)}
  else if(PARK&&PARK.id===p.course){const t=PARK.t,id=PARK.id;PARK=null;ginfo('');S.st.park=(S.st.park||0)+1;S.st.pk=S.st.pk||{};const first=!S.st.pk[id];S.st.pk[id]=1;
   fwAt(new V3(p.cx,H+6,p.cz));grantRandomReward(id==='zor'?3:2,COURSES[id].name+' bitti! '+t.toFixed(1)+' sn'+(first?' · ilk kez!':''));save()}}
}
function startSurv(){SURV.on=true;SURV.t=0;SURV.a1=0;SURV.a2=Math.PI;P.pos.set(-24.5+4,H,0);P.h=Math.PI;player.userData.yaw=Math.PI/2-P.h;toast('40 saniye platformda kal! Sarı çubuğun üstünden zıpla');beep(660,.15,'triangle')}
function survUpdate(dt){
 SURV.t+=dt;const sp=.7+SURV.t*.035;SURV.a1+=sp*dt;SURV.a2-=(.45+SURV.t*.02)*dt;
 SURV.bar1.rotation.y=SURV.a1;SURV.bar2.rotation.y=SURV.a2;
 ginfo('Hayatta kal · '+Math.max(0,40-SURV.t).toFixed(0)+' sn');
 const dx=P.pos.x+24.5,dz=P.pos.z,dist=Math.hypot(dx,dz);
 if(P.pos.y>H-.2&&P.pos.y<H+.75&&dist<8.2){const c1=Math.cos(SURV.a1),s1=Math.sin(SURV.a1);const perp=dx*s1+dz*c1;if(Math.abs(perp)<.45)knock(Math.sign(perp)||1,s1,c1)}
 if(P.pos.y<H+1.6){const c2=Math.cos(SURV.a2),s2=Math.sin(SURV.a2);const along=dx*c2-dz*s2,perp=dx*s2+dz*c2;if(along>0&&along<8.2&&Math.abs(perp)<.55)knock(Math.sign(perp)||1,s2,c2)}
 if(SURV.t>=40){SURV.on=false;ginfo('');S.st.surv=(S.st.surv||0)+1;fwAt(new V3(-24.5,H+6,0));grantRandomReward(3,'Hayatta kaldın!');save()}
}
function knock(sg,s,c){if(P.mode!=='ground'&&P.mode!=='air')return;if(P.inv>0)return;P.inv=.6;P.mode='air';P.vel.set(sg*s*9,6,sg*c*9);shake=.4;beep(150,.2,'square',.07);toast('Çubuk vurdu!')}
function arenaFail(msg){toast(msg);if(SURV.on){SURV.on=false;ginfo('')}
 if(RACE){const c=COURSES.kolay;P.mode='ground';P.pos.set(c.start.cx,H,c.start.cz);P.vel.set(0,0,0);P.h=c.dir;placePlayer();return}
 if(PARK){const c=COURSES[PARK.id];P.mode='ground';P.pos.set(c.start.cx,H,c.start.cz);P.vel.set(0,0,0);P.h=c.dir;placePlayer();return}
 PLAZA_SPAWN()}
function arenaUpdate(dt,now){
 arenaNear=P.pos.y>H-80;if(!arenaNear&&!RACE)return;
 platUpdate(now);
 if(arenaPortal)arenaPortal.children[0].rotation.z+=dt;
 if(RACE)raceUpdate(dt);if(PARK){PARK.t+=dt;ginfo(COURSES[PARK.id].name+' · '+PARK.t.toFixed(1)+' sn')}if(SURV.on)survUpdate(dt);
 if(P.mode==='air'&&P.pos.y<H-6&&P.pos.y>H-40&&Math.hypot(P.pos.x,P.pos.z)<70&&!P.chute&&!P.wing&&!P.jetOn)arenaFail(SURV.on?'Platformdan düştün! Kaybettin':'Düştün! Başa dönüyorsun');
}
function grantRandomReward(tier,title){const roll=Math.random()+tier*.12;let txt,col;
 if(roll>1.25&&!S.cosOwn.includes('maura')&&Math.random()<.15){S.cosOwn.push('maura');txt='MİTİK: Galaksi aurası! (Kozmetik\'ten kuşan)';col=RAR[5][1]}
 else if(roll>.95){const opts=COS.filter(c=>!S.cosOwn.includes(c.id)&&!c.minWins&&c.price<=900);if(opts.length){const c=opts[(Math.random()*opts.length)|0];S.cosOwn.push(c.id);txt=RAR[rarOf(c.price)][0]+' kozmetik: '+c.name+'!';col=RAR[rarOf(c.price)][1]}else{S.coins+=250;txt='+250 altın';col=RAR[3][1]}}
 else if(roll>.6){const p=POTS[(Math.random()*POTS.length)|0];S.pots[p.id]=(S.pots[p.id]||0)+1;const c=40+tier*30;S.coins+=c;txt='Nadir ödül: '+p.name+' + '+c+' altın';col=RAR[1][1]}
 else{const c=50+tier*40;S.coins+=c;txt='+'+c+' altın';col=RAR[0][1]}
 save();showReward(title,txt,col)}
function showReward(title,txt,col){paused=true;releaseKeys();showMsg(title,txt,'Harika!',()=>{paused=false;last=performance.now()});const t=$('msgt');t.style.color=col||'';setTimeout(()=>t.style.color='',8000);beep(784,.15,'triangle');setTimeout(()=>beep(1175,.2,'triangle'),150)}
function fwAt(pos){const n=60,pa=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pa.set([pos.x,pos.y,pos.z],i*3);vel.push(new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(rnd(5,9)))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pa,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({color:[0xff3a5a,0xffc83d,0x5ad0ff,0x7dff5a,0xc85aff][(Math.random()*5)|0],size:.4,transparent:true,depthWrite:false}));world.add(pts);fwParts.push({pts,vel,t:0,life:1.8});beep(rnd(600,1200),.2,'triangle',.04)}
// görevler
const MISSIONS=[
 {id:'m1',txt:'100 muz topla',goal:100,val:()=>((S.st.c||{}).muz||0),rw:60},
 {id:'m2',txt:'40 balık topla',goal:40,val:()=>((S.st.c||{}).balik||0),rw:90},
 {id:'m3',txt:'15 F-16 maketi topla',goal:15,val:()=>((S.st.c||{}).f16||0),rw:140},
 {id:'m4',txt:'Uzaya ulaş (600 m)',goal:600,val:()=>S.best||0,rw:150},
 {id:'m5',txt:'10 uzaylı aracı topla',goal:10,val:()=>((S.st.c||{}).ufo||0),rw:200},
 {id:'m6',txt:'Zirveye çık (1200 m)',goal:1,val:()=>S.wins||0,rw:300},
 {id:'m7',txt:'1v1 yarış kazan',goal:1,val:()=>S.st.race||0,rw:200},
 {id:'m8',txt:'Hayatta kalmayı kazan',goal:1,val:()=>S.st.surv||0,rw:200},
 {id:'m9',txt:'3 parkur bitir',goal:3,val:()=>S.st.park||0,rw:150},
 {id:'m10',txt:'Araç ya da atla 1000 m yol git',goal:1000,val:()=>Math.floor(S.st.drive||0),rw:80}];
function renderMis(){$('mislist').innerHTML=MISSIONS.map(m=>{const v=Math.min(m.goal,m.val()),done=v>=m.goal,cl=S.mis.includes(m.id);
 return '<div class="misrow"><div><b>'+m.txt+'</b> <small style="opacity:.8">'+v+'/'+m.goal+' · ödül ● '+m.rw+'</small></div><button class="buy" data-mis="'+m.id+'" '+(done&&!cl?'':'disabled')+'>'+(cl?'Alındı':done?'Ödülü al':'Devam')+'</button><div class="pb"><i style="width:'+(v/m.goal*100)+'%"></i></div></div>'}).join('')}
$('mislist').addEventListener('click',e=>{const b=e.target.closest('[data-mis]');if(!b||b.disabled)return;const m=MISSIONS.find(x=>x.id===b.dataset.mis);if(S.mis.includes(m.id)||m.val()<m.goal)return;S.mis.push(m.id);S.coins+=m.rw;pop('+● '+m.rw);beep(988,.12,'triangle');renderMis();updHUD();save()});
function openMis(){paused=true;releaseKeys();renderMis();$('invov').classList.remove('show');$('misov').classList.add('show')}
$('misbtn').onclick=openMis;$('misclose').onclick=()=>{$('misov').classList.remove('show');paused=false;last=performance.now()};
let misT=0,misSeen={};function misCheck(dt){misT-=dt;if(misT>0)return;misT=1;MISSIONS.forEach(m=>{if(!S.mis.includes(m.id)&&m.val()>=m.goal&&!misSeen[m.id]){misSeen[m.id]=1;toast('Görev tamam: '+m.txt+' · ödül Çanta > Görevler')}})}
function arenaState(){
 if(P.mode!=='ground')return null;
 if(Math.hypot(P.pos.x-arenaPortal.position.x,P.pos.z-arenaPortal.position.z)<2.2)return['Yere ışınlan','ride'];
 if(Math.hypot(P.pos.x-6,P.pos.z-5)<2.4)return['Görevler','shop'];
 if(RACE||PARK||SURV.on)return['Zıpla','jump'];
 const sp=supportAt(P.pos.x,P.pos.z,P.pos.y);
 if(sp&&sp.role==='start')return sp.course==='kolay'?['1v1 Yarış','kick']:['Parkuru başlat','ex'];
 if(sp&&sp.role==='bridge')return['Hayatta kal','kick'];
 return['Zıpla','jump'];
}
function arenaAct(){
 if(P.mode!=='ground')return false;
 if(Math.hypot(P.pos.x-arenaPortal.position.x,P.pos.z-arenaPortal.position.z)<2.2){P.pos.set(SHOP_POS.x-2,0,SHOP_POS.z+5);P.h=-Math.PI/2;player.userData.yaw=Math.PI/2-P.h;placePlayer();sparkle(P.center.clone(),0x8ae8ff,40,3,1);toast('Yere ışınlandın');return true}
 if(Math.hypot(P.pos.x-6,P.pos.z-5)<2.4){openMis();return true}
 if(!(RACE||PARK||SURV.on)){const sp=supportAt(P.pos.x,P.pos.z,P.pos.y);
  if(sp&&sp.role==='start'){if(sp.course==='kolay')startRace();else startPark(sp.course);return true}
  if(sp&&sp.role==='bridge'){startSurv();return true}}
 groundJump();return true;
}
function groundJump(){P.mode='air';P.chute=false;const sp=P.moving?(P.runs?8.2:5.8)*(1+.03*XB('hiz')):1.5;P.vel.set(Math.cos(P.h)*sp,7.6*(1+.03*XB('ziplama')),Math.sin(P.h)*sp);jumpAt=performance.now();beep(400,.08,'triangle')}

// ---------- ZİRVE SHOP ----------
const RAR=[['Sıradan','#999999'],['Nadir','#35B957'],['Çok nadir','#3985ED'],['Epik','#A855F7'],['Efsanevi','#EFA92C'],['Mitik','#E53C48']];
const rarOf=p=>p>=2000?5:p>=750?4:p>=300?3:p>=100?2:p>=30?1:0;
const CATS=[['food','🍔','Yiyecek'],['shoe','👟','Ayakkabı'],['cloth','👕','Kıyafet'],['gear','🎒','Ekipman'],['pot','🧪','İksirler'],['pet','🥚','Yumurta ve petler'],['cos','👑','Kozmetik'],['smith','⚒️','Demirci'],['trade','🔄','Takas']];
const GEAR2=[
 {id:'jetpack',name:'Jetpack',desc:'9 saniye uç. Yerde ve tırmanırken yakıt kendiliğinden dolar',price:47,ab:'jet'},
 {id:'wingsuit',name:'Wingsuit',desc:'Havada kolları geriye aç, çok uzağa süzül',price:60},
 {id:'hook',name:'Kanca tabancası',desc:'Kancayı yukarı at, 15 m yüksel. 30 sn bekleme',price:150,minY:120,ab:'hook'},
 {id:'magnet2',name:'Altın mıknatısı',desc:'Yakındaki toplanabilirleri her zaman kendine çeker',price:120,minY:360},
 {id:'shieldgen',name:'Enerji kalkanı',desc:'Dokununca 15 sn hiçbir saldırı işlemez. 60 sn bekleme',price:100,minY:360,ab:'shield'},
 {id:'wings',name:'Altın kanatlar',desc:'Havada çift zıpla ve çok uzun süzül',price:1500,minY:640},
 {id:'gjet',name:'Efsanevi altın jetpack',desc:'Jetpack uçuş süresi +%50',price:1200,minY:0,special:1}];
const CONS=[{id:'fuel',name:'Jet yakıtı',desc:'Jetpack deposunu hemen doldurur',price:8},{id:'ins',name:'Çanta sigortası',desc:'Bayılınca çantandan eşya kaybetmezsin (1 kullanım)',price:40}];
const SHOE2=[{id:'iceboot',name:'Çivili buz botu',desc:'Buz bölgesinde hiç kaymazsın',price:85,minY:240}];
const POTS=[
 {id:'hiz',name:'Hız iksiri',desc:'60 sn iki kat hızlı tırmanış ve koşu',price:25,dur:60},
 {id:'gorunmez',name:'Görünmezlik iksiri',desc:'30 sn düşmanlar seni göremez',price:35,dur:30},
 {id:'dev',name:'Devleşme iksiri',desc:'30 sn dev ol, uzaktan topla, itilme yok',price:45,dur:30},
 {id:'kucuk',name:'Küçülme iksiri',desc:'30 sn küçül, atılanlar daha zor isabet eder',price:30,dur:30},
 {id:'sans',name:'Şans iksiri',desc:'60 sn daha büyük ve nadir eşyalar',price:40,dur:60},
 {id:'zengin',name:'Zenginlik iksiri',desc:'120 sn pazarda iki kat kazanç',price:60,dur:120},
 {id:'sonsuz',name:'Sonsuz enerji',desc:'30 sn hiç enerji harcamazsın',price:50,dur:30},
 {id:'canlan',name:'Canlanma iksiri',desc:'Bayılınca bir kez yerinde dirilirsin',price:80,dur:0}];
const COS=[
 {id:'gozluk',slot:'face',name:'Güneş gözlüğü',desc:'Havalı siyah gözlük',price:60},
 {id:'maske',slot:'face',name:'Kahraman maskesi',desc:'Kırmızı göz maskesi',price:90},
 {id:'pelerin',slot:'back',name:'Kırmızı pelerin',desc:'Rüzgârda dalgalanan pelerin',price:150},
 {id:'tyildiz',slot:'trail',name:'Yıldız izi',desc:'Yürürken arkanda yıldızlar kalır',price:200},
 {id:'tates',slot:'trail',name:'Ateş izi',desc:'Arkanda kıvılcımlar',price:350,minY:560},
 {id:'tac',slot:'head',name:'Zirve tacı',desc:'Prestij: zirveye 1 kez çıkanlara',price:300,minWins:1},
 {id:'gaura',slot:'aura',name:'Altın aura',desc:'Prestij: ayaklarının altında altın halka',price:400,minWins:2},
 {id:'ppelerin',slot:'back',name:'Prestij pelerini',desc:'Prestij: mor-altın pelerin',price:750,minWins:3},
 {id:'kpelerin',slot:'back',name:'Kozmik pelerin',desc:'Gizemli tüccara özel, yıldızlı pelerin',price:900,merchant:1},
 {id:'maura',slot:'aura',name:'Mitik galaksi aurası',desc:'Gizemli tüccara özel, dönen galaksi',price:2500,merchant:1}];
const SMITH={hook:{base:45,name:'Kanca tabancası',txt:'+1 m yükselme, -2 sn bekleme'},jetpack:{base:20,name:'Jetpack',txt:'+0,6 sn uçuş'},wingsuit:{base:25,name:'Wingsuit',txt:'+%6 süzülme hızı'},magnet2:{base:40,name:'Altın mıknatısı',txt:'+0,5 m çekim'},shieldgen:{base:35,name:'Enerji kalkanı',txt:'+1 sn koruma'},wings:{base:300,name:'Altın kanatlar',txt:'+%5 süzülme'}};
const own=id=>!!S.own[id];const lvl=id=>S.lv[id]||1;
const lockTxt=it=>it.minY&&(S.best||0)<it.minY?'🔒 '+it.minY+' m\'ye ulaşınca açılır':it.minWins&&(S.wins||0)<it.minWins?'🔒 '+it.minWins+' kez zirveye çıkmalısın':'';
function dayDeals(){const d=new Date(),seed=d.getFullYear()*372+d.getMonth()*31+d.getDate();const pool=[...GEAR2.filter(g=>!g.special),...POTS,...COS.filter(c=>!c.merchant&&!c.minWins)];const a=pool[seed%pool.length],b=pool[(seed*7+3)%pool.length];return [a,b===a?pool[(seed+1)%pool.length]:b]}
const dealPrice=it=>{if(it.id==='gjet')return 900;return dayDeals().some(d=>d.id===it.id)?Math.round(it.price*.75):it.price};
const setKasif=()=>own('hook')&&own('jetpack')&&own('wingsuit');
const setUzay=()=>!!S.cos.aura&&S.act.some(u=>{const pi=S.petInv.find(q=>q.u===u);return pi&&PETDEF[pi.id].egg==='efsane'});
const jetMax=()=>(9+.6*(lvl('jetpack')-1)+(setKasif()?2:0))*(own('gjet')?1.5:1);
let shopCat=null,shopTitle='';
const merchantStop=()=>{const n=Math.max(1,Math.min(STOPS.length,Math.floor((S.best||40)/40)));return Math.floor(Date.now()/300000)%n};
function card(it,priceShown,btns,extra){const rr=rarOf(it.price),[rn,rc]=RAR[it.rar!=null?it.rar:rr];const lk=lockTxt(it);
 return '<div class="zcard" style="border-left-color:'+rc+'"><div><b>'+it.name+'</b><span class="rl" style="color:'+rc+'">'+rn+'</span><small>'+it.desc+(extra||'')+'</small>'+(lk?'<span class="lock">'+lk+'</span>':'')+'</div><div class="btns">'+(lk?'':btns)+'</div></div>'}
const pb=(txt,act,id,dis)=>'<button class="buy" data-za="'+act+'" data-id="'+id+'" '+(dis?'disabled':'')+'>'+txt+'</button>';
const priceTxt=it=>{const dp=dealPrice(it);return dp<it.price?'<s>'+it.price+'</s> ● '+dp:'● '+it.price};
function renderShop(){
 $('zcoins').textContent=S.coins;const B=$('zbody');
 if(!shopCat){
  const [d1,d2]=dayDeals(),gj=GEAR2.find(g=>g.id==='gjet');
  let h='<div class="deal"><div><b>⭐ Günün özel ürünü: '+gj.name+'</b><small>+%50 uçuş süresi · <s>1200 altın</s> → 900 altın</small></div>'+(own('gjet')?'<b>Sende</b>':pb('● 900','buy','gjet',S.coins<900))+'</div>';
  h+='<div class="deal" style="border-color:#35B957;background:rgba(53,185,87,.18)"><div><b>Günlük fırsatlar · %25 indirim</b><small>'+d1.name+' ● '+dealPrice(d1)+' · '+d2.name+' ● '+dealPrice(d2)+'</small></div></div>';
  const atMerchant=P.mode==='tree'&&P.atStop===merchantStop();
  h+='<div class="zs-grid">'+CATS.map(([id,e,n])=>'<button data-cat="'+id+'"><span>'+e+'</span>'+n+'</button>').join('')+'</div>';
  if(atMerchant)h+='<div class="zs-grid" style="grid-template-columns:1fr"><button class="hot" data-cat="merchant"><span>🔮</span>Gizemli tüccar burada!</button></div>';
  const sets=[];if(setKasif())sets.push('Kaşif seti: +%10 tırmanış, +2 sn jet');if(setUzay())sets.push('Kozmik set: pazarda +%15');
  $('zsub').textContent=shopTitle+(sets.length?' · Set bonusu: '+sets.join(', '):'');B.innerHTML=h;return}
 const back='<button class="zback" data-cat="">← Kategoriler</button> ';let h='';
 const cat=CATS.find(c=>c[0]===shopCat);$('zsub').textContent=cat?cat[1]+' '+cat[2]:'🔮 Gizemli tüccar';
 if(shopCat==='food')h=FOODS.map(f=>card({...f},0,pb('● '+f.cost,'food',f.id,S.coins<f.cost))).join('');
 else if(shopCat==='shoe'){h=SHOES.map((x,i)=>{const ow=S.up.shoe>=x.lvl,lk=S.up.shoe<x.lvl-1;return card({name:x.name,desc:x.desc+(lk?' (önce bir öncekini al)':''),price:x.cost},0,ow?'<b>Sende</b>':pb('● '+x.cost,'shoe',i,lk||S.coins<x.cost))}).join('');
  h+=SHOE2.map(x=>card(x,0,own(x.id)?'<b>Sende</b>':pb(priceTxt(x),'perm',x.id,S.coins<dealPrice(x)))).join('')}
 else if(shopCat==='cloth'){h=SHIRTS.map(x=>{const ow=S.shirts.includes(x.id),on=S.wear===x.id;return card({name:x.name,desc:x.desc,price:x.cost},0,on?'<b>Giyili</b>':ow?pb('Giy','shirt',x.id):pb('● '+x.cost,'shirt',x.id,S.coins<x.cost))}).join('')+'<p style="font-size:13px;opacity:.8">Saç için yerdeki Kuaför\'e git.</p>'}
 else if(shopCat==='gear'){
  h=ITEMS.map(it=>{const lv=S.up[it.id],mx=lv>=it.max,c=it.cost[Math.min(lv,it.max-1)];return card({name:it.name,desc:it.desc+' ('+lv+'/'+it.max+')',price:c},0,mx?'<b>Tamam</b>':pb('● '+c,'gear',it.id,S.coins<c))}).join('');
  h+=GEAR2.filter(g=>!g.special||own(g.id)).map(g=>card(g,0,own(g.id)?'<b>Sende</b>':pb(priceTxt(g),'perm',g.id,S.coins<dealPrice(g)))).join('');
  h+=CONS.map(c=>card(c,0,pb('● '+c.price,'cons',c.id,S.coins<c.price),c.id==='ins'?' · Sende: '+(S.ins||0):'')).join('');
  h='<p style="font-size:13px;opacity:.85">Kaşif seti (kanca + jetpack + wingsuit): +%10 tırmanış ve +2 sn jet. '+(setKasif()?'<b style="color:#7dff5a">Aktif</b>':'')+'</p>'+h}
 else if(shopCat==='pot')h=POTS.map(x=>{const n=S.pots[x.id]||0;return card(x,0,pb(priceTxt(x),'pot',x.id,S.coins<dealPrice(x))+(n?pb('İç ('+n+')','drink',x.id):''))}).join('');
 else if(shopCat==='pet')h=petShopHTML();
 else if(shopCat==='cos'||shopCat==='merchant'){const list=shopCat==='merchant'?COS.filter(c=>c.merchant):COS.filter(c=>!c.merchant||S.cosOwn.includes(c.id));
  h=(shopCat==='cos'?'<p style="font-size:13px;opacity:.85">Prestij ürünleri zirveye çıktıkça açılır. Şu an: '+(S.wins||0)+' zirve.</p>':'<p style="font-size:13px;opacity:.85">Tüccar her 5 dakikada başka bir durağa geçer.</p>')+list.map(x=>{const ow=S.cosOwn.includes(x.id),on=S.cos[x.slot]===x.id;return card(x,0,on?pb('Çıkar','cosoff',x.id):ow?pb('Kuşan','coson',x.id):pb(priceTxt(x),'buycos',x.id,S.coins<dealPrice(x)))}).join('');
  if(shopCat==='merchant')h+=POTS.slice(0,4).map(x=>card({...x,name:x.name+' (tüccar indirimi)',price:Math.round(x.price*.6)},0,pb('● '+Math.round(x.price*.6),'mpot',x.id,S.coins<Math.round(x.price*.6)))).join('')}
 else if(shopCat==='smith'){const ids=Object.keys(SMITH).filter(own);
  h=ids.length?ids.map(id=>{const L=lvl(id),c=Math.round(SMITH[id].base*L);return card({name:SMITH[id].name+' · Sv '+L+'/10',desc:SMITH[id].txt,price:c},0,L>=10?'<b>Usta</b>':pb('Geliştir ● '+c,'smith',id,S.coins<c))}).join(''):'<p>Önce Ekipman\'dan kanca, jetpack, wingsuit, mıknatıs, kalkan ya da kanat al. Demirci onları 10. seviyeye kadar geliştirir.</p>'}
 else if(shopCat==='trade'){h='<p style="font-size:14px;opacity:.85">Çantanda: '+INV.map(i=>i.name+' '+(S.inv[i.id]||0)).join(' · ')+'</p>'+TRADES.map((t,i)=>{const ok=Object.entries(t.give).every(([k,v])=>(S.inv[k]||0)>=v);return card({name:t.txt,desc:t.coins?'Altına çevir':'Çantana eklenir',price:5},0,pb('Takas','trade',i,!ok))}).join('');
  h+='<p style="font-size:13px;opacity:.75;text-align:left">Oyuncular arası alım-satım: güvenli bir sunucu doğrulaması gerektirdiği için henüz yok. Muz, balık ve diğerlerini yerdeki Pazar\'da satabilirsin.</p>'}
 B.innerHTML=back+h;
}
function payFor(it){const c=dealPrice(it);if(S.coins<c)return false;S.coins-=c;return true}
$('zbody').addEventListener('click',e=>{const c=e.target.closest('[data-cat]');if(c){shopCat=c.dataset.cat||null;renderShop();$('zbody').scrollTop=0;return}
 const b=e.target.closest('[data-za]');if(!b||b.disabled)return;const a=b.dataset.za,id=b.dataset.id;
 const find=(L)=>L.find(x=>x.id===id);let ok=true;
 if(a==='food'){const f=find(FOODS);if(S.coins<f.cost)return;S.coins-=f.cost;({banana:()=>P.en=Math.min(P.enMax,P.en+30),drink:()=>P.en=Math.min(P.enMax,P.en+70),apple:()=>P.hp=Math.min(P.max,P.hp+25),honey:()=>{P.hp=P.max;P.en=P.enMax},bar:()=>P.food=45,soup:()=>P.warm=45})[f.id]();toast(f.name+' · afiyet olsun!')}
 else if(a==='shoe'){const x=SHOES[+id];if(S.coins<x.cost)return;S.coins-=x.cost;S.up.shoe=Math.max(S.up.shoe,x.lvl)}
 else if(a==='shirt'){const x=SHIRTS.find(q=>q.id===id);if(!S.shirts.includes(x.id)){if(S.coins<x.cost)return;S.coins-=x.cost;S.shirts.push(x.id)}S.wear=x.id}
 else if(a==='gear'){const it=ITEMS.find(i=>i.id===id),lv=S.up[it.id];if(lv>=it.max)return;const c=it.cost[lv];if(S.coins<c)return;S.coins-=c;S.up[it.id]++;if(it.id==='heart')P.hp+=25;if(it.id==='stamina')P.en+=30}
 else if(a==='perm'){const it=find(GEAR2)||find(SHOE2);if(own(id)||lockTxt(it)||!payFor(it))return;S.own[id]=1;if(id==='jetpack'||id==='gjet')P.fuel=jetMax();toast(it.name+' senin! '+(it.ab?'Sağdaki düğmeden kullan':id==='wingsuit'?'Havadayken Wingsuit düğmesine bas':''))}
 else if(a==='cons'){const it=find(CONS);if(S.coins<it.price)return;S.coins-=it.price;if(id==='fuel'){P.fuel=jetMax();toast('Jet deposu doldu')}else{S.ins=(S.ins||0)+1;toast('Çantan sigortalı')}}
 else if(a==='pot'){const it=find(POTS);if(!payFor(it))return;S.pots[id]=(S.pots[id]||0)+1;toast(it.name+' çantada. İç düğmesiyle kullan')}
 else if(a==='mpot'){const it=find(POTS),c=Math.round(it.price*.6);if(S.coins<c)return;S.coins-=c;S.pots[id]=(S.pots[id]||0)+1}
 else if(a==='drink'){drinkPot(id)}
 else if(a==='buycos'){const it=find(COS);if(S.cosOwn.includes(id)||lockTxt(it)||!payFor(it))return;S.cosOwn.push(id);S.cos[it.slot]=id;applyCos(player.userData,S.cos)}
 else if(a==='coson'){const it=find(COS);S.cos[it.slot]=id;applyCos(player.userData,S.cos)}else if(a==='cosoff'){const it=find(COS);S.cos[it.slot]=null;applyCos(player.userData,S.cos)}
 else if(a==='smith'){const L=lvl(id),c=Math.round(SMITH[id].base*L);if(L>=10||S.coins<c)return;S.coins-=c;S.lv[id]=L+1;toast(SMITH[id].name+' seviye '+(L+1)+'!');sparkle(P.center.clone(),0xffc83d,24,3,.8)}
 else if(a==='trade'){const t=TRADES[+id];if(!Object.entries(t.give).every(([k2,v])=>(S.inv[k2]||0)>=v))return;Object.entries(t.give).forEach(([k2,v])=>S.inv[k2]-=v);if(t.get)Object.entries(t.get).forEach(([k2,v])=>S.inv[k2]=(S.inv[k2]||0)+v);if(t.coins)S.coins+=t.coins;toast('Takas tamam!');updBag()}
 else ok=false;
 if(ok){beep(880,.12,'triangle',.06);applyLooks();renderShop();updHUD();renderAbil();save()}
});
function openShop(title){paused=true;releaseKeys();shopTitle=title||'';shopCat=null;renderShop();$('zshop').classList.add('show');beep(660,.15,'triangle')}
$('zclose').onclick=()=>{$('zshop').classList.remove('show');paused=false;last=performance.now()};
// iksirler
function drinkPot(id){if(!(S.pots[id]>0))return;S.pots[id]--;const it=POTS.find(x=>x.id===id);
 if(id==='canlan'){S.revive=true;toast('Canlanma iksiri hazır: bayılırsan dirileceksin')}else{P.pt[id]=it.dur;if(id==='gorunmez')setGhost(true);toast(it.name+' etkisi başladı!')}
 sparkle(P.center.clone(),0xc85aff,24,2.5,.8);beep(700,.1,'triangle');save()}
const pot=id=>(P.pt[id]||0)>0;
// yetenek düğmeleri
function renderAbil(){const list=[];if(own('hook'))list.push(['hook','⚓','Kanca']);if(own('jetpack')||own('gjet'))list.push(['jet','🚀','Jet']);if(own('shieldgen'))list.push(['shield','🛡️','Kalkan']);
 $('abil').innerHTML=list.map(([id,e,n])=>'<button data-ab="'+id+'"><b>'+e+'</b>'+n+'<i></i></button>').join('')}
function abilHUD(){const bs=$('abil').querySelectorAll('button');bs.forEach(b=>{const id=b.dataset.ab,i=b.querySelector('i');let f=0,on=false;
 if(id==='hook')f=Math.max(0,P.cdHook)/hookCd();else if(id==='shield')f=Math.max(0,P.cdShield)/60;else{f=1-P.fuel/jetMax();on=P.jetOn}
 i.style.height=(Math.min(1,f)*100)+'%';b.classList.toggle('on',on)})}
const hookCd=()=>Math.max(10,30-2*(lvl('hook')-1));
function useAbil(id){if(PB.on)return;if(!running||paused||!P.alive||P.mode==='down'||P.mode==='carried'||P.mode==='ride'||P.mode==='ex'||P.mode==='drive')return;
 if(id==='shield'){if(P.cdShield>0)return;P.shield=15+(lvl('shieldgen')-1);P.cdShield=60;toast('Enerji kalkanı açık!');beep(500,.3,'sine',.06);return}
 if(id==='hook'){if(P.cdHook>0){toast('Kanca '+Math.ceil(P.cdHook)+' sn sonra hazır');return}
  if(P.mode==='tree'&&!P.hidden&&P.y<H-2){const up=Math.min(H-.5,P.y+15+(lvl('hook')-1));P.hook={t:0,y0:P.y,y1:up};P.cdHook=hookCd();P.atStop=-1;P.bi=null;P.swing=null;beep(900,.08,'square');toast('Kanca!')}
  else if(P.mode==='air'&&trunkDist()<3&&P.pos.y<H-2){grabTree(P.pos.y);const up=Math.min(H-.5,P.y+12);P.hook={t:0,y0:P.y,y1:up};P.cdHook=hookCd();beep(900,.08,'square')}
  else toast('Kancayı ağaçtayken kullan');return}
 if(id==='jet'){if(P.jetOn){P.jetOn=false;return}if(P.fuel<.5){toast('Jet yakıtı bitti, biraz bekle');return}
  if(P.mode==='tree'){P.mode='air';P.atStop=-1;P.h=P.a;P.pos.x+=Math.cos(P.a)*.8;P.pos.z+=Math.sin(P.a)*.8;P.vel.set(Math.cos(P.a)*3,2,Math.sin(P.a)*3);jumpAt=performance.now()}
  else if(P.mode==='ground'){P.mode='air';P.pos.y+=.05;P.vel.set(0,3,0);jumpAt=performance.now()}
  P.chute=false;P.wing=false;P.jetOn=true;P.att=.3;if(!P.jHint){P.jHint=1;toast(flyHint(true))}beep(160,.5,'sawtooth',.05)}}
$('abil').addEventListener('click',e=>{const b=e.target.closest('[data-ab]');if(b)useAbil(b.dataset.ab)});
$('abil').addEventListener('touchstart',e=>{const b=e.target.closest('[data-ab]');if(b){e.preventDefault();useAbil(b.dataset.ab)}},{passive:false});
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(e.repeat)return;if(e.code==='KeyJ')useAbil('jet');if(e.code==='KeyH')useAbil('hook');if(e.code==='KeyK')useAbil('shield')});
// ---------- yumurtalar ve petler ----------
const RBON={0:.05,1:.10,3:.15,4:.20,5:.25};
const EGGS={
 orman:{name:'Orman yumurtası',price:100,minY:0,c1:'#8ae05a',c2:'#2f7d32',hex:[0x8ae05a,0x2f7d32],bonus:'muz',pets:[['sincap',50],['tavsan',30],['maymun',15],['altinmaymun',5]]},
 buz:{name:'Buz yumurtası',price:300,minY:240,c1:'#e8f6ff',c2:'#4a90c8',hex:[0xe8f6ff,0x4a90c8],bonus:'balik',pets:[['fok',50],['penguen',30],['kutupayisi',15],['buzejderha',5]]},
 gok:{name:'Gökyüzü yumurtası',price:750,minY:440,c1:'#dfe4ff',c2:'#4a3aa8',hex:[0xdfe4ff,0x4a3aa8],bonus:'climb',pets:[['papagan',50],['baykus',30],['kartal',15],['anka',5]]},
 efsane:{name:'Efsanevi yumurta',price:2000,minY:560,c1:'#ffe08a',c2:'#a855f7',hex:[0xffe08a,0xa855f7],bonus:'energy',pets:[['minirobot',50],['kristalkurt',30],['ejderha',15],['altinejderha',4],['kozmikejderha',1]]}};
const PCT2RAR={50:0,30:1,15:3,5:4,4:4,1:5};
const PETDEF={};Object.entries(EGGS).forEach(([eid,E])=>E.pets.forEach(([id,pc])=>PETDEF[id]={id,egg:eid,pc,rar:PCT2RAR[pc]}));
Object.assign(PETDEF.sincap,{name:'Sincap'});Object.assign(PETDEF.tavsan,{name:'Tavşan'});Object.assign(PETDEF.maymun,{name:'Maymun'});Object.assign(PETDEF.altinmaymun,{name:'Altın maymun'});
Object.assign(PETDEF.fok,{name:'Fok'});Object.assign(PETDEF.penguen,{name:'Penguen'});Object.assign(PETDEF.kutupayisi,{name:'Kutup ayısı'});Object.assign(PETDEF.buzejderha,{name:'Buz ejderhası'});
Object.assign(PETDEF.papagan,{name:'Papağan'});Object.assign(PETDEF.baykus,{name:'Baykuş'});Object.assign(PETDEF.kartal,{name:'Kartal'});Object.assign(PETDEF.anka,{name:'Anka kuşu'});
Object.assign(PETDEF.minirobot,{name:'Mini robot'});Object.assign(PETDEF.kristalkurt,{name:'Kristal kurt'});Object.assign(PETDEF.ejderha,{name:'Ejderha'});Object.assign(PETDEF.altinejderha,{name:'Altın ejderha'});Object.assign(PETDEF.kozmikejderha,{name:'Kozmik ejderha'});
const BONTXT={muz:'muz toplama',balik:'balık toplama',climb:'tırmanış hızı',energy:'enerji tasarrufu'};
const petPct=pi=>RBON[PETDEF[pi.id].rar]*(pi.sh?1.25:1);
const petBonus=type=>{let b=0;S.act.forEach(u=>{const pi=S.petInv.find(q=>q.u===u);if(pi&&EGGS[PETDEF[pi.id].egg].bonus===type)b+=petPct(pi)});return Math.min(.4,b)};
function tintModel(m,col,k,em){const C=new THREE.Color(col);m.traverse(q=>{if(q.isMesh&&q.material){q.material=q.material.clone();if(q.material.color&&q.material.type!=='MeshBasicMaterial'){q.material.color.lerp(C,k)}if(em&&q.material.emissive)q.material.emissive=new THREE.Color(em)}})}
function critter(o){const g=new THREE.Group(),B=new THREE.MeshStandardMaterial({color:o.col,roughness:.65}),W=new THREE.MeshStandardMaterial({color:o.belly||0xffffff,roughness:.7}),K=new THREE.MeshBasicMaterial({color:0x111111});
 const sz=o.sz||1;const body=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),B);body.scale.set(1,.9,o.long||1.3);body.position.y=.3;g.add(body);
 const bl=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),W);bl.scale.set(.9,.8,1.1);bl.position.set(0,.25,.06);g.add(bl);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),B);head.position.set(0,.5,.22);g.add(head);
 if(o.snout){const sn=new THREE.Mesh(new THREE.ConeGeometry(.08,.2,10),B);sn.rotation.x=Math.PI/2;sn.position.set(0,.46,.42);g.add(sn)}
 [-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.032,8,6),K);e.position.set(sd*.07,.54,.36);g.add(e);const hl=new THREE.Mesh(new THREE.SphereGeometry(.01,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));hl.position.set(sd*.07+.01,.555,.39);g.add(hl);
  let ear;if(o.ear==='long'){ear=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.04,.22,4,8):new THREE.CylinderGeometry(.04,.04,.28,8),B);ear.position.set(sd*.07,.74,.18);ear.rotation.z=-sd*.15}
  else if(o.ear==='round'){ear=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),B);ear.position.set(sd*.12,.64,.18)}else{ear=new THREE.Mesh(new THREE.ConeGeometry(.05,.13,6),B);ear.position.set(sd*.09,.68,.2)}g.add(ear);
  [.12,-.12].forEach(z=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.035,.18,6),B);l.position.set(sd*.1,.1,z);g.add(l)})});
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.025,6,5),new THREE.MeshBasicMaterial({color:o.nose||0x3a2020}));nose.position.set(0,.49,o.snout?.52:.38);g.add(nose);
 if(o.tail==='bushy'){const t=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),B);t.scale.set(.8,1.6,.8);t.position.set(0,.5,-.3);t.rotation.x=-.4;g.add(t)}else if(o.tail==='puff'){const t=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),W);t.position.set(0,.33,-.3);g.add(t)}else if(o.tail==='long'){const t=new THREE.Mesh(new THREE.ConeGeometry(.06,.4,8),B);t.rotation.x=-1.9;t.position.set(0,.35,-.42);g.add(t)}
 if(o.spikes){const cm=new THREE.MeshStandardMaterial({color:0x8ae8ff,emissive:0x1a5a7a,transparent:true,opacity:.85,roughness:.1});for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.04,.16,5),cm);c.position.set(0,.5,.08-i*.1);g.add(c)}}
 g.scale.setScalar(sz*1.25);return g}
function bird(o){const g=new THREE.Group(),B=new THREE.MeshStandardMaterial({color:o.col,roughness:.6,emissive:o.em||0}),Wm=new THREE.MeshStandardMaterial({color:o.wing||o.col,roughness:.6,side:THREE.DoubleSide,emissive:o.em||0});
 const b=new THREE.Mesh(new THREE.SphereGeometry(.18,14,10),B);b.scale.set(.85,1,1.2);b.position.y=.35;g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),B);h.position.set(0,.55,.1);g.add(h);
 const bk=new THREE.Mesh(new THREE.ConeGeometry(.04,.12,8),new THREE.MeshStandardMaterial({color:o.beak||0xffb21a}));bk.rotation.x=Math.PI/2+.3;bk.position.set(0,.52,.25);g.add(bk);
 const es=o.owl?.05:.025;[-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(es,8,6),new THREE.MeshBasicMaterial({color:o.owl?0xffd23a:0x111111}));e.position.set(sd*.06,.58,.2);g.add(e);if(o.owl){const pu=new THREE.Mesh(new THREE.SphereGeometry(.025,6,5),new THREE.MeshBasicMaterial({color:0x111111}));pu.position.set(sd*.06,.58,.24);g.add(pu)}
  const ws=new THREE.Shape();ws.moveTo(0,0);ws.quadraticCurveTo(.25,.12,.42,-.05);ws.lineTo(.3,-.12);ws.quadraticCurveTo(.15,-.1,0,-.08);const wg=new THREE.Group();wg.position.set(sd*.12,.42,0);const w=new THREE.Mesh(new THREE.ShapeGeometry(ws,6),Wm);w.rotation.x=-Math.PI/2;if(sd<0)w.scale.x=-1;wg.add(w);g.add(wg);g.userData['w'+sd]=wg});
 const tl=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,6,1,true),Wm);tl.rotation.x=-Math.PI/2+.3;tl.position.set(0,.33,-.28);g.add(tl);
 if(o.crest){for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.025,.14,5),Wm);c.position.set(0,.68+i*.01,.06-i*.06);c.rotation.x=-.5;g.add(c)}}
 g.scale.setScalar(1.3);return g}
function makePetModel(id,sh){let m;
 switch(id){
  case 'sincap':m=critter({col:0xb8682a,belly:0xf2d2a8,ear:'pointy',tail:'bushy',sz:.8});break;
  case 'tavsan':m=critter({col:0xf4f0ea,belly:0xffffff,ear:'long',tail:'puff',nose:0xff8aa8});break;
  case 'maymun':case 'altinmaymun':m=makeEnemy('monkey');m.scale.setScalar(.5);if(id==='altinmaymun')tintModel(m,0xffc83d,.75,0x3a2a00);break;
  case 'fok':m=critter({col:0x8a96a0,belly:0xc8d0d8,ear:'round',tail:'none',long:1.9,sz:.9});break;
  case 'penguen':m=makeEnemy('penguin');m.scale.setScalar(.5);break;
  case 'kutupayisi':m=critter({col:0xf4f6f8,belly:0xffffff,ear:'round',tail:'puff',sz:1.3,snout:1,nose:0x111111});break;
  case 'buzejderha':case 'ejderha':case 'altinejderha':case 'kozmikejderha':m=makeEnemy('dragon');m.scale.setScalar(.5);
   if(id==='buzejderha')tintModel(m,0x8ad8ff,.8,0x0a2a4a);if(id==='altinejderha')tintModel(m,0xffc83d,.85,0x4a3000);if(id==='kozmikejderha')tintModel(m,0x6a2ad0,.85,0x2a0a5a);break;
  case 'papagan':m=bird({col:0xe0322a,wing:0x2a7dff,crest:1});break;
  case 'baykus':m=bird({col:0x8a6a44,wing:0x6a4a2a,owl:1,beak:0x3a2a1a});break;
  case 'kartal':m=makeEagle();m.scale.setScalar(.55);break;
  case 'anka':m=bird({col:0xff7a1a,wing:0xffc83d,em:0x6a2000,crest:1,beak:0xffe14d});break;
  case 'kristalkurt':m=critter({col:0x6ad0e8,belly:0xc8f4ff,ear:'pointy',tail:'long',long:1.5,snout:1,spikes:1,sz:1.05});tintModel(m,0x6ad0e8,0,0x0a3a4a);break;
  default:{m=new THREE.Group();const Mt=new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.7,roughness:.3});const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,.36),Mt);b.position.y=.42;m.add(b);
   const h=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),Mt);h.position.y=.78;m.add(h);const v=new THREE.Mesh(new THREE.BoxGeometry(.26,.08,.05),new THREE.MeshBasicMaterial({color:0x5ad0ff}));v.position.set(0,.8,.18);m.add(v);
   const an=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.2,5),Mt);an.position.y=1.02;m.add(an);const tp=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xff4d6a}));tp.position.y=1.14;m.add(tp);
   const th=new THREE.Mesh(new THREE.ConeGeometry(.16,.28,10),new THREE.MeshBasicMaterial({color:0x5ad0ff,transparent:true,opacity:.6}));th.position.y=.1;th.rotation.x=Math.PI;m.add(th)}}
 const rar=PETDEF[id]?PETDEF[id].rar:0;
 if(rar>=4||sh){const gl=new THREE.Mesh(new THREE.SphereGeometry(.55,14,10),new THREE.MeshBasicMaterial({color:sh?0xfff6a0:RAR_HEX[rar],transparent:true,opacity:.16,depthWrite:false}));gl.position.y=.45;m.add(gl);m.userData.glow=gl}
 if(sh)tintModel(m,0xfff6c0,.15,0x2a2410);
 m.traverse(q=>{if(q.isMesh)q.castShadow=true});m.userData.fly=['kartal','papagan','baykus','anka','minirobot','buzejderha','ejderha','altinejderha','kozmikejderha'].includes(id);m.userData.pid=id;m.userData.sh=sh;m.userData.rar=rar;return m}
const RAR_HEX=[0x999999,0x35B957,0x3985ED,0xA855F7,0xEFA92C,0xE53C48];
let petMeshes=[];
function migratePets(){if(!Array.isArray(S.pets)||!S.pets.length)return;const map={maymun:'maymun',penguen:'penguen',kartal:'kartal',ejderha:'ejderha',robot:'minirobot'},ref={tavuk:75,uzayli:600};let refund=0;
 S.pets.forEach(id=>{if(map[id]){S.puid=(S.puid||0)+1;S.petInv.push({u:S.puid,id:map[id],sh:0});S.dex[map[id]]=1}else if(ref[id])refund+=ref[id]});S.pets=[];S.pet=null;S.coins+=refund;if(S.act.length===0)S.act=S.petInv.slice(0,2).map(q=>q.u);if(refund)setTimeout(()=>toast('Eski tavuk/uzaylı petlerin için '+refund+' altın iade edildi'),3000);save()}
function refreshPets(){petMeshes.forEach(m=>world.remove(m));petMeshes=[];S.act=S.act.filter(u=>S.petInv.some(q=>q.u===u)).slice(0,2);
 S.act.forEach((u,i)=>{const pi=S.petInv.find(q=>q.u===u);const m=makePetModel(pi.id,pi.sh);m.position.copy(P.pos);m.userData.slot=i;world.add(m);petMeshes.push(m)})}
let txLock=false,hatch=null,petTab='eggs';
const hatchScene=new THREE.Scene();hatchScene.add(new THREE.HemisphereLight(0xffffff,0x6a5a8a,1.0));{const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(3,6,8);hatchScene.add(dl)}
function rollPet(eid){const E=EGGS[eid];let r=Math.random()*100;for(const [id,pc] of E.pets){if(r<pc)return id;r-=pc}return E.pets[0][0]}
function buyEggs(eid,n){
 const E=EGGS[eid];if(txLock||hatch)return;if((S.best||0)<E.minY){toast('Bu yumurta '+E.minY+' m\'de açılır');return}
 const cost=E.price*n;if(S.coins<cost){toast(cost+' altın lazım');return}
 txLock=true;try{S.coins-=cost;const res=[];for(let i=0;i<n;i++){const id=rollPet(eid);S.puid=(S.puid||0)+1;const pi={u:S.puid,id,sh:0};S.petInv.push(pi);const isNew=!S.dex[id];S.dex[id]=1;res.push({eid,pi,isNew})}
  if(S.act.length<2)res.forEach(x=>{if(S.act.length<2)S.act.push(x.pi.u)});save();startHatch(res)}finally{txLock=false}
 updHUD();
}
function eggMesh(eid){const E=EGGS[eid];const pts=[];for(let i=0;i<=16;i++){const t=i/16,a=t*Math.PI;const r=Math.sin(a)*(t<.5?.36:.36-(t-.5)*.12);pts.push(new THREE.Vector2(Math.max(.001,r),-Math.cos(a)*.5))}
 const geo=new THREE.LatheGeometry(pts,28);const pa=geo.attributes.position,cols=[],c1=new THREE.Color(E.hex[0]),c2=new THREE.Color(E.hex[1]);
 for(let i=0;i<pa.count;i++){const y=pa.getY(i),x=pa.getX(i),z=pa.getZ(i);const spot=Math.sin(x*18)*Math.sin(y*16)*Math.sin(z*17)>.35;const c=spot?c2.clone():c1.clone().lerp(c2,(y+.5)*.35);cols.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));const m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x666666}));m.castShadow=true;return m}
function startHatch(res){paused=true;releaseKeys();$('zshop').classList.remove('show');$('hatch').style.display='flex';$('hres').style.opacity=0;$('hok').style.display='none';$('hskip').style.display='inline-block';
 const fwd=new V3();camera.getWorldDirection(fwd);const right=new V3().crossVectors(fwd,new V3(0,1,0)).normalize();
 hatch={t:0,res,objs:res.map((x,i)=>{const e=eggMesh(x.eid);const off=(i-(res.length-1)/2)*1.3;e.position.copy(camera.position).addScaledVector(fwd,3.4).addScaledVector(right,off);e.position.y-=.25;hatchScene.add(e);return {e,pet:null,base:e.position.clone(),rays:null}}),fwd,done:false};
 {const bd=new THREE.Mesh(new THREE.PlaneGeometry(60,40),new THREE.MeshBasicMaterial({color:0x0a0820,transparent:true,opacity:.72,depthWrite:false}));bd.position.copy(camera.position).addScaledVector(fwd,8);bd.lookAt(camera.position);hatchScene.add(bd);hatch.bd=bd}
 beep(300,.2,'triangle')}
function hatchUpdate(dt){if(!hatch)return;const H2=hatch;H2.t+=dt;const t=H2.t;
 H2.objs.forEach((o,i)=>{const x=H2.res[i];const rar=PETDEF[x.pi.id].rar;
  if(t<1.5){const w=Math.sin(t*(10+t*14))*Math.min(.5,t*.35);o.e.rotation.z=w;o.e.position.y=o.base.y+Math.abs(Math.sin(t*12))*.05*t;if(Math.random()<dt*3)beep(200+t*200,.05,'square',.03)}
  else if(t<1.8){const k=(t-1.5)/.3;o.e.scale.set(1+k*.2,1-k*.25,1+k*.2)}
  else if(!o.pet){hatchScene.remove(o.e);const pm=makePetModel(x.pi.id,x.pi.sh);const bx=new THREE.Box3().setFromObject(pm),bs=new V3();bx.getSize(bs);const fit=1.5/Math.max(bs.x,bs.y,bs.z,.01);pm.position.copy(o.base);pm.position.y-=.45;o.ps=pm.scale.x*fit;pm.scale.setScalar(o.ps*.01);pm.lookAt(camera.position.x,pm.position.y,camera.position.z);hatchScene.add(pm);o.pet=pm;
   const rays=new THREE.Group();for(let k=0;k<(rar?8:0);k++){const ry=new THREE.Mesh(new THREE.PlaneGeometry(.12,1.1+rar*.12),new THREE.MeshBasicMaterial({color:RAR_HEX[rar],transparent:true,opacity:.22+rar*.05,depthWrite:false,side:THREE.DoubleSide}));const hold=new THREE.Group();hold.add(ry);ry.position.y=.75+rar*.06;hold.rotation.z=k/8*Math.PI*2;rays.add(hold)}
   rays.position.copy(o.base).addScaledVector(H2.fwd,.6);rays.lookAt(camera.position);hatchScene.add(rays);o.rays=rays;sparkle(o.base.clone(),RAR_HEX[rar],30+rar*12,3+rar,1.2,hatchScene);
   {const fs=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),new THREE.MeshBasicMaterial({color:rar?RAR_HEX[rar]:0xffffff,transparent:true,opacity:.9,depthWrite:false}));fs.position.copy(o.base);hatchScene.add(fs);o.fs=fs}beep(600+rar*150,.25,'triangle');if(rar>=4)setTimeout(()=>beep(1200,.4,'triangle'),200)}
  if(o.fs){const q=Math.min(1,(t-1.8)/.35);o.fs.scale.setScalar(1+q*3);o.fs.material.opacity=.9*(1-q);if(q>=1){hatchScene.remove(o.fs);o.fs=null}}
  if(o.pet){const k=Math.min(1,(t-1.8)/.4);o.pet.scale.setScalar(o.ps*(k<1?k*1.15:1));o.pet.rotation.y+=dt*1.2;if(o.rays)o.rays.rotation.z+=dt*.8}});
 if(t>2.3&&!H2.done){H2.done=true;showHatchResult()}}
function showHatchResult(){const H2=hatch;const best=H2.res.reduce((a,x)=>PETDEF[x.pi.id].rar>PETDEF[a.pi.id].rar?x:a,H2.res[0]);const rr=PETDEF[best.pi.id].rar;
 $('hres').style.borderColor=RAR[rr][1];$('hres').innerHTML='';const tt=document.createElement('div');tt.textContent=H2.res.map(x=>PETDEF[x.pi.id].name+(x.isNew?' (yeni!)':'')).join(' · ');$('hres').appendChild(tt);
 const sm=document.createElement('small');sm.textContent=H2.res.map(x=>RAR[PETDEF[x.pi.id].rar][0]+' +%'+Math.round(petPct(x.pi)*100)+' '+BONTXT[EGGS[PETDEF[x.pi.id].egg].bonus]).join(' · ');sm.style.color=RAR[rr][1];$('hres').appendChild(sm);
 $('hres').style.opacity=1;$('hok').style.display='inline-block';$('hskip').style.display='none'}
function endHatch(){if(!hatch)return;hatch.objs.forEach(o=>{hatchScene.remove(o.e);if(o.pet)hatchScene.remove(o.pet);if(o.rays)hatchScene.remove(o.rays);if(o.fs)hatchScene.remove(o.fs)});if(hatch.bd)hatchScene.remove(hatch.bd);hatch=null;$('hatch').style.display='none';refreshPets();paused=false;last=performance.now();save()}
$('hskip').onclick=()=>{if(!hatch)return;hatch.t=Math.max(hatch.t,1.81);hatchUpdate(.01);hatch.t=2.3;hatchUpdate(.01)};
$('hok').onclick=endHatch;
function equipBest(){const sorted=[...S.petInv].sort((a,b)=>petPct(b)-petPct(a));S.act=sorted.slice(0,2).map(q=>q.u);refreshPets();save()}
function petShopHTML(){
 let h='<div class="ptabs"><button data-pt="eggs" class="'+(petTab==='eggs'?'sel':'')+'">Yumurtalar</button><button data-pt="mine" class="'+(petTab==='mine'?'sel':'')+'">Petlerim ('+S.petInv.length+')</button><button data-pt="dex" class="'+(petTab==='dex'?'sel':'')+'">Koleksiyon '+Object.keys(S.dex).length+'/'+Object.keys(PETDEF).length+'</button></div>';
 if(petTab==='eggs'){h+='<p style="font-size:13px;opacity:.85;text-align:left">Yumurtalar yalnızca oyunda kazanılan altınla açılır. Olasılıklar gerçek oranlardır.</p>';
  h+=Object.entries(EGGS).map(([eid,E])=>{const lk=(S.best||0)<E.minY;const odds=E.pets.map(([id,pc])=>{const rr=PETDEF[id].rar;return '<span style="border-color:'+RAR[rr][1]+';color:'+RAR[rr][1]+'">'+PETDEF[id].name+' %'+pc+'</span>'}).join('');
   return '<div class="eggcard"><div class="egg" style="background:radial-gradient(circle at 35% 30%,'+E.c1+','+E.c2+')"></div><div><b>'+E.name+'</b><small style="display:block;opacity:.85">Bonus: '+BONTXT[E.bonus]+(lk?' · <span class="lock">🔒 '+E.minY+' m\'ye ulaşınca açılır</span>':'')+'</small></div><div class="btns" style="display:flex;flex-direction:column;gap:4px">'+(lk?'':pb('Aç ● '+E.price,'egg1',eid,S.coins<E.price||txLock)+pb('3\'lü ● '+E.price*3,'egg3',eid,S.coins<E.price*3||txLock))+'</div><div class="odds">'+odds+'</div></div>'}).join('')}
 else if(petTab==='mine'){h+='<p style="text-align:left;font-size:14px">Aktif: <b>'+S.act.length+'/2</b> · Bonus: muz +%'+Math.round(petBonus('muz')*100)+', balık +%'+Math.round(petBonus('balik')*100)+', tırmanış +%'+Math.round(petBonus('climb')*100)+', enerji +%'+Math.round(petBonus('energy')*100)+' <small style="opacity:.75">(her biri en fazla %40)</small></p>'+(S.petInv.length?pb('En iyilerini kuşan','best','x'):'');
  const groups={};S.petInv.forEach(pi=>{const k=pi.id+'|'+pi.sh;(groups[k]=groups[k]||[]).push(pi)});
  h+=Object.entries(groups).sort((a,b)=>petPct(b[1][0])-petPct(a[1][0])).map(([k,list])=>{const pi=list[0],d=PETDEF[pi.id],act=list.filter(q=>S.act.includes(q.u)).length,free=list.find(q=>!S.act.includes(q.u));
   const it={name:(pi.sh?'✨ Parlak ':'')+d.name+' ×'+list.length,desc:'+%'+Math.round(petPct(pi)*100)+' '+BONTXT[EGGS[d.egg].bonus]+(act?' · aktif '+act:''),price:0,rar:d.rar};
   let btn='';if(free&&S.act.length<2)btn+=pb('Kuşan','pon',free.u);if(act)btn+=pb('Çıkar','poff',list.find(q=>S.act.includes(q.u)).u);if(!pi.sh&&list.length>=3)btn+=pb('3\'ü birleştir ✨','merge',pi.id);
   return card(it,0,btn)}).join('')||'<p>Henüz petin yok. Yumurtalar sekmesinden bir yumurta aç.</p>'}
 else{h+='<div class="dex">'+Object.values(PETDEF).map(d=>{const got=S.dex[d.id];return '<div style="border-color:'+RAR[d.rar][1]+'">'+(got?d.name:'???')+'<br><span style="color:'+RAR[d.rar][1]+'">'+RAR[d.rar][0]+'</span></div>'}).join('')+'</div>'}
 return h}
$('zbody').addEventListener('click',e=>{const t=e.target.closest('[data-pt]');if(t){petTab=t.dataset.pt;renderShop();return}
 const b=e.target.closest('[data-za]');if(!b||b.disabled)return;const a=b.dataset.za,id=b.dataset.id;
 if(a==='egg1'||a==='egg3'){b.disabled=true;buyEggs(id,a==='egg3'?3:1);return}
 if(a==='pon'){const u=+id;if(S.act.length<2&&!S.act.includes(u)){S.act.push(u);refreshPets();save();renderShop()}return}
 if(a==='poff'){S.act=S.act.filter(q=>q!==+id);refreshPets();save();renderShop();return}
 if(a==='best'){equipBest();renderShop();return}
 if(a==='merge'){if(txLock)return;const list=S.petInv.filter(q=>q.id===id&&!q.sh);if(list.length<3)return;txLock=true;try{const rm=list.slice(0,3).map(q=>q.u);S.petInv=S.petInv.filter(q=>!rm.includes(q.u));S.act=S.act.filter(u=>!rm.includes(u));S.puid=(S.puid||0)+1;const pi={u:S.puid,id,sh:1};S.petInv.push(pi);if(S.act.length<2)S.act.push(pi.u);save()}finally{txLock=false}
  refreshPets();renderShop();toast('✨ Parlak '+PETDEF[id].name+' oluştu! Bonusu %25 daha güçlü');sparkle(P.center.clone(),0xfff6a0,40,3,1);beep(988,.2,'triangle');return}
});
function petFollow(m,owner,yaw,dt,t,mode){const fl=m.userData.fly;const sd=(m.userData.slot||0)?1:-1;const off=new V3(sd*.9,0,-.9).applyAxisAngle(new V3(0,1,0),yaw);
 const tgt=owner.clone().add(off);if(mode==='tree'){const a=Math.atan2(owner.z,owner.x);tgt.set(owner.x+Math.cos(a+.5*sd)*.9,owner.y+.6,owner.z+Math.sin(a+.5*sd)*.9)}
 if(fl)tgt.y+=1.6+Math.sin(t*3)*.25;else if(mode!=='tree')tgt.y=owner.y+Math.abs(Math.sin(t*8))*.15*(m.position.distanceTo(tgt)>.3?1:0);
 m.position.lerp(tgt,Math.min(1,dt*(mode==='tree'||mode==='air'||mode==='drive'||mode==='ride'?8:4)));m.rotation.y+=angDiff(yaw,m.rotation.y)*Math.min(1,dt*5);if(m.userData.glow)m.userData.glow.scale.setScalar(1+Math.sin(t*4)*.12);
 const w1=m.userData.w1||(m.userData.body&&m.userData.body.userData.w1);if(m.userData.w1){const f=Math.sin(t*10)*.5;m.userData['w-1'].rotation.z=f;m.userData.w1.rotation.z=-f}}
// kozmetik
function applyCos(u,cos){if(!u.cosG){u.cosG={};}
 ['head','face','back','aura'].forEach(sl=>{if(u.cosG[sl]){u.cosG[sl].parent.remove(u.cosG[sl]);u.cosG[sl]=null}});
 cos=cos||{};const G=(par,sl)=>{const g=new THREE.Group();par.add(g);u.cosG[sl]=g;return g};
 const gold=new THREE.MeshStandardMaterial({color:0xffc83d,metalness:.8,roughness:.25,emissive:0x332000});
 if(cos.head==='tac'){const g=G(u.head,'head');const band=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.07,20,1,true),gold);band.position.y=.3;g.add(band);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const sp=new THREE.Mesh(new THREE.ConeGeometry(.03,.09,5),gold);sp.position.set(Math.cos(a)*.15,.37,Math.sin(a)*.15);g.add(sp);const gm=new THREE.Mesh(new THREE.SphereGeometry(.018,6,5),new THREE.MeshBasicMaterial({color:[0xe53c48,0x3985ed,0x35b957][i%3]}));gm.position.set(Math.cos(a)*.152,.3,Math.sin(a)*.152);g.add(gm)}}
 if(cos.face==='gozluk'){const g=G(u.head,'face');const K=new THREE.MeshStandardMaterial({color:0x111111,roughness:.1,metalness:.5});[-1,1].forEach(sd=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.075,.045,.02),K);l.position.set(sd*.05,.14,.135);g.add(l)});const br=new THREE.Mesh(new THREE.BoxGeometry(.18,.012,.012),K);br.position.set(0,.155,.135);g.add(br)}
 if(cos.face==='maske'){const g=G(u.head,'face');const m=new THREE.Mesh(new THREE.TorusGeometry(.135,.03,6,20,Math.PI),new THREE.MeshStandardMaterial({color:0xe0322a}));m.rotation.set(Math.PI/2,0,0);m.scale.set(1,1.05,.4);m.position.set(0,.15,.02);g.add(m)}
 if(cos.back){const g=G(u.body,'back');const col={pelerin:0xd0282a,ppelerin:0x7a3ad0,kpelerin:0x1a1050}[cos.back];const cm=new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.8,emissive:cos.back==='kpelerin'?0x10083a:0});
  const geo=new THREE.PlaneGeometry(.5,.95,4,8);geo.translate(0,-.47,0);const c=new THREE.Mesh(geo,cm);c.position.set(0,.62,-.2);c.rotation.x=.12;g.add(c);u.cape=c;
  if(cos.back==='ppelerin'){const tr=new THREE.Mesh(new THREE.BoxGeometry(.52,.05,.02),gold);tr.position.set(0,-.9,0);c.add(tr)}
  if(cos.back==='kpelerin'){for(let i=0;i<14;i++){const st=new THREE.Mesh(new THREE.SphereGeometry(.012,5,4),new THREE.MeshBasicMaterial({color:0xffffff}));st.position.set(rnd(-.22,.22),rnd(-.9,-.05),-.01);c.add(st)}}}
 else u.cape=null;
 if(cos.aura){const g=G(u.body,'aura');g.position.y=-.84;const col=cos.aura==='gaura'?0xffc83d:0xc85aff;const rg=new THREE.Mesh(new THREE.TorusGeometry(.55,.04,8,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85}));rg.rotation.x=Math.PI/2;g.add(rg);
  const dk=new THREE.Mesh(new THREE.CircleGeometry(.55,32),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));dk.rotation.x=-Math.PI/2;g.add(dk);
  if(cos.aura==='maura'){for(let i=0;i<12;i++){const st=new THREE.Mesh(new THREE.SphereGeometry(.03,6,5),new THREE.MeshBasicMaterial({color:[0xff9ae0,0x8ae8ff,0xffffff][i%3]}));const a=i/12*Math.PI*2;st.position.set(Math.cos(a)*.45,.05+Math.sin(i)*.05,Math.sin(a)*.45);g.add(st)}}u.auraG=g}else u.auraG=null;
 u.cosKey=JSON.stringify(cos);
}
let trailT=0;
function cosUpdate(u,dt,t,moving,pos){if(u.auraG)u.auraG.rotation.y+=dt*1.5;if(u.cape){u.cape.rotation.x=.12+(moving?.5:0)+Math.sin(t*6)*.06}}
// jetpack/kanat görselleri
function addFlyGear(pl){const u=pl.userData,body=u.body;
 const jp=new THREE.Group();jp.position.set(0,.4,-.27);const Mt=new THREE.MeshStandardMaterial({color:0xcfd4da,metalness:.8,roughness:.3});
 [-1,1].forEach(sd=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.42,12),Mt);c.position.x=sd*.09;jp.add(c);const n=new THREE.Mesh(new THREE.ConeGeometry(.07,.12,12),new THREE.MeshStandardMaterial({color:0x444444}));n.position.set(sd*.09,-.27,0);n.rotation.x=Math.PI;jp.add(n);const tp=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:0xe0322a}));tp.position.set(sd*.09,.21,0);jp.add(tp)});
 const fl=new THREE.Group();[-1,1].forEach(sd=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.07,.5,10),new THREE.MeshBasicMaterial({color:0xffa020,transparent:true,opacity:.85}));f.position.set(sd*.09,-.58,0);f.rotation.x=Math.PI;fl.add(f);const f2=new THREE.Mesh(new THREE.ConeGeometry(.04,.3,8),new THREE.MeshBasicMaterial({color:0xfff6c0}));f2.position.set(sd*.09,-.48,0);f2.rotation.x=Math.PI;fl.add(f2)});
 jp.add(fl);jp.visible=false;fl.visible=false;body.add(jp);u.jet=jp;u.jetFl=fl;
 // wingsuit zarı
 const wm=new THREE.MeshStandardMaterial({color:0xff7a1a,side:THREE.DoubleSide,roughness:.7});const ws=new THREE.Group();
 [-1,1].forEach(sd=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([sd*.25,.58,0, sd*.32,-.05,0, sd*.12,-.02,0, sd*.25,.58,0, sd*.62,-.15,0, sd*.32,-.05,0],3));g.computeVertexNormals();ws.add(new THREE.Mesh(g,wm))});
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([-.12,-.02,0,.12,-.02,0,0,-.85,0],3));lg.computeVertexNormals();ws.add(new THREE.Mesh(lg,wm));ws.visible=false;body.add(ws);u.ws=ws;
 // altın kanatlar
 const gw=new THREE.Group();gw.position.set(0,.5,-.22);const fm=new THREE.MeshStandardMaterial({color:0xffd86a,metalness:.6,roughness:.35,side:THREE.DoubleSide,emissive:0x3a2a00});
 [-1,1].forEach(sd=>{const wg=new THREE.Group();for(let i=0;i<5;i++){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.25,.12,.75-i*.08,0);sh.quadraticCurveTo(.25,-.06,0,0);const f=new THREE.Mesh(new THREE.ShapeGeometry(sh,6),fm);f.rotation.z=.6-i*.28;f.position.y=-i*.02;f.scale.x=sd;wg.add(f)}gw.add(wg);gw.userData['w'+sd]=wg});
 gw.visible=false;body.add(gw);u.gw=gw;}
// ---------- pazar ----------
function buildPazar(){
 const g=new THREE.Group();g.position.set(PAZAR_POS.x,0,PAZAR_POS.z);g.rotation.y=Math.atan2(-PAZAR_POS.x,-PAZAR_POS.z);
 const fl=new THREE.Mesh(new THREE.BoxGeometry(5.4,.1,3.2),M(0xb08a5a));fl.position.y=.05;fl.receiveShadow=true;g.add(fl);
 const tb=new THREE.Mesh(new THREE.BoxGeometry(4.6,.9,1.1),M(0x8a5a2a));tb.position.set(0,.45,.6);g.add(tb);
 [[-2.2,-1.2],[2.2,-1.2],[-2.2,1.2],[2.2,1.2]].forEach(([x,z])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.8,8),M(0x6a4422));p.position.set(x,1.4,z);g.add(p)});
 for(let i=0;i<10;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(.56,.08,3),M(i%2?0xffe14d:0x2fa84a));st.position.set(-2.52+i*.56,2.9,0);st.rotation.x=-.12;g.add(st)}
 const crates=[[-1.5,'muz'],[0,'balik'],[1.5,'f16']];
 crates.forEach(([x,k])=>{const c=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.8),M(0xc8945a));c.position.set(x,1.08,.6);g.add(c);
  for(let i=0;i<6;i++){const m=new THREE.Mesh(ITEM_GEO[k],new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide}));m.position.set(x+rnd(-.35,.35),1.32,.6+rnd(-.22,.22));m.rotation.y=Math.random()*6;m.scale.setScalar(k==='f16'?.7:.9);g.add(m)}});
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshBasicMaterial({map:signTex('PAZAR','#2fa84a','#fff',512,128,80)}));sg.position.set(0,3.4,1.55);g.add(sg);
 const pr=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.4),new THREE.MeshBasicMaterial({map:signTex('Muz · Balık · F-16','#fff6d0','#2a1a00',640,110,58)}));pr.position.set(0,.55,1.16);g.add(pr);
 shadowAll(g);world.add(g);
}
function buildKuafor(){
 const g=new THREE.Group();g.position.set(KUAFOR_POS.x,0,KUAFOR_POS.z);g.rotation.y=Math.atan2(-KUAFOR_POS.x,-KUAFOR_POS.z);
 const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.7,3),new THREE.MeshLambertMaterial({color:0xf4f6fb}));b.position.y=1.35;g.add(b);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(3.9,.25,3.3),M(0x2a5ad0));roof.position.y=2.8;g.add(roof);
 const door=new THREE.Mesh(new THREE.BoxGeometry(1,1.8,.06),M(0x2a5ad0));door.position.set(-.8,.9,1.52);g.add(door);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1),new THREE.MeshPhongMaterial({color:0x9fd8ff,emissive:0x1a3a5a,shininess:120}));win.position.set(.8,1.5,1.52);g.add(win);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.6),new THREE.MeshBasicMaterial({map:signTex('KUAFÖR','#ff6ab4','#fff',512,128,74)}));sg.position.set(0,3.3,1.2);g.add(sg);
 const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');for(let i=-8;i<24;i++){x.fillStyle=['#e0322a','#ffffff','#2a5ad0','#ffffff'][((i%4)+4)%4];x.beginPath();x.moveTo(0,i*16);x.lineTo(64,i*16-32);x.lineTo(64,i*16-16);x.lineTo(0,i*16+16);x.fill()}
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1.2,16),new THREE.MeshPhongMaterial({map:new THREE.CanvasTexture(c),shininess:80}));pole.position.set(1.95,1.5,1.35);g.add(pole);kuaforPole=pole;
 [0.85,2.15].forEach(y=>{const cap=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshPhongMaterial({color:0xdddddd,shininess:100}));cap.position.set(1.95,y,1.35);g.add(cap)});
 shadowAll(g);world.add(g);
}
const nearPazar=()=>P.mode==='ground'&&(Math.hypot(P.pos.x-PAZAR_POS.x,P.pos.z-PAZAR_POS.z)<4.3||nearSvc('pazar'));
const nearKuafor=()=>P.mode==='ground'&&(Math.hypot(P.pos.x-KUAFOR_POS.x,P.pos.z-KUAFOR_POS.z)<3.8||nearSvc('kuafor'));
const nearEgg=()=>nearSvc('egg',3.8),nearSmith=()=>nearSvc('smith');
function renderSell(){
 $('scoins').textContent=S.coins;$('sbag').textContent=bagCount()+'/'+cap();
 let h='';KIND_IDS.forEach(k=>{const K=KINDS[k];[0,1,2].forEach(z=>{const n=S.bag[k][z];if(!n)return;
  h+='<div class="sellrow"><div class="ic" style="background:'+K.col+'">'+K.ic+'</div><div><b>'+K.sizes[z]+'</b><small>tanesi ● '+K.price[z]+' · '+n+' adet</small></div><b style="color:var(--gold)">● '+(n*K.price[z])+'</b><button class="buy" data-sk="'+k+'" data-sz="'+z+'">Sat</button></div>'})});
 $('selllist').innerHTML=h||'<p>Çantan boş. Ağaçta muz, balık ve F-16 topla, sonra buraya gel.</p>';
 $('sellall').disabled=!bagCount();$('sellall').textContent=bagCount()?'Hepsini sat · ● '+bagValue():'Hepsini sat';
}
function sellSome(k,z){const n=S.bag[k][z];if(!n)return 0;const v=Math.round(n*KINDS[k].price[z]*(pot('zengin')?2:1)*(setUzay()?1.15:1));S.bag[k][z]=0;S.coins+=v;return v}
$('selllist').addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(!b)return;const v=sellSome(b.dataset.sk,+b.dataset.sz);if(v){pop('+● '+v);beep(988,.1,'triangle');sparkle(P.center.clone(),0xffc83d,20,3,.8)}renderSell();updHUD();save()});
$('sellall').onclick=()=>{let v=0;KIND_IDS.forEach(k=>[0,1,2].forEach(z=>v+=sellSome(k,z)));if(v){pop('+● '+v);beep(784,.1,'triangle');setTimeout(()=>beep(1175,.15,'triangle'),100);sparkle(P.center.clone(),0xffc83d,40,4,1)}renderSell();updHUD();save()};
function openSell(){paused=true;releaseKeys();renderSell();$('sellov').classList.add('show');beep(660,.12,'triangle')}
$('sellclose').onclick=()=>{$('sellov').classList.remove('show');paused=false;last=performance.now()};
$('tpbtn').onclick=()=>{if(S.coins<5){toast('5 altın lazım');return}if(P.mode==='down'||P.mode==='carried'||P.mode==='ride'||P.mode==='ex')return;if(P.carry)dropCarry();S.coins-=5;
 P.mode='ground';P.hidden=false;P.chute=false;P.atStop=-1;P.vel.set(0,0,0);const a=Math.atan2(PAZAR_POS.z,PAZAR_POS.x);P.pos.set(PAZAR_POS.x-Math.cos(a)*3.2,0,PAZAR_POS.z-Math.sin(a)*3.2);P.h=a;player.userData.yaw=Math.PI/2-P.h;placePlayer();
 $('invov').classList.remove('show');paused=false;last=performance.now();sparkle(P.center.clone(),0x8fd8ff,40,3,1);toast('Pazara ışınlandın!');save()};
// ---------- kuaför ----------
function setHair(u,style,col){
 const head=u.head;
 if(!u.hairG){const brow=head.children.find(m=>m.isMesh&&m.geometry.type==='BoxGeometry'&&m.material.color&&m.material.color.getHex()===0x2a1a10);u.hairM=brow?brow.material:new THREE.MeshStandardMaterial({color:col,roughness:.6});
  head.children.filter(m=>m.isMesh&&m.material===u.hairM&&m.geometry.type==='SphereGeometry').forEach(m=>head.remove(m));u.hairG=new THREE.Group();head.add(u.hairG)}
 const g=u.hairG;while(g.children.length)g.remove(g.children[0]);u.hairM.color.setHex(col);const hm=u.hairM;u.hairS=style;u.hairC=col;
 const add=(geo,x,y,z,sx,sy,sz,rx)=>{const m=new THREE.Mesh(geo,hm);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);if(rx)m.rotation.x=rx;m.castShadow=true;g.add(m);return m};
 const capM=()=>add(new THREE.SphereGeometry(.142,20,14,0,Math.PI*2,0,Math.PI*.55),0,.15,-.01,.96,1.05,1.04,-.25);
 const back=()=>add(new THREE.SphereGeometry(.13,16,12),0,.12,-.05,.95,1,.8);
 if(style==='kel')return;
 if(style==='kisa'){add(new THREE.SphereGeometry(.14,20,14,0,Math.PI*2,0,Math.PI*.5),0,.15,-.005,.97,1,1.02,-.2);return}
 if(style==='uzun'){capM();back();add(new THREE.BoxGeometry(.27,.34,.1),0,-.03,-.1);[-1,1].forEach(sd=>add(new THREE.BoxGeometry(.05,.28,.13),sd*.13,0,-.02));return}
 if(style==='mohawk'){for(let i=0;i<6;i++){const c=add(new THREE.ConeGeometry(.04,.17,6),0,.27-Math.abs(i-2.5)*.015,.1-i*.045);c.rotation.x=-.35+i*.12}return}
 if(style==='atkuyrugu'){capM();back();add(new THREE.SphereGeometry(.05,10,8),0,.17,-.15);const p=add(new THREE.CylinderGeometry(.045,.02,.32,10),0,.03,-.2);p.rotation.x=.35;return}
 if(style==='afro'){add(new THREE.SphereGeometry(.23,18,14),0,.2,-.03,1,.95,1);return}
 if(style==='sivri'){capM();for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const c=add(new THREE.ConeGeometry(.045,.2,6),Math.cos(a)*.08,.27,Math.sin(a)*.07-.02);c.rotation.set(Math.sin(a)*.7,0,-Math.cos(a)*.7)}return}
 capM();back();for(let i=0;i<7;i++){const a=i/7*Math.PI*2;add(new THREE.SphereGeometry(.05,8,6),Math.cos(a)*.08,.255,Math.sin(a)*.07-.02,1.2,.7,1.2)}
}
let hTry={s:'daginik',c:0x2a1a10};
const hexs=n=>'#'+n.toString(16).padStart(6,'0');
function hairCost(){let c=0;if(!S.hairs.includes(hTry.s))c+=HAIRS.find(h=>h.id===hTry.s).cost;if(hTry.c!==S.hair.c)c+=8;return c}
function renderHair(){
 $('hcoins').textContent=S.coins;
 $('hstyles').innerHTML=HAIRS.map(h=>'<button data-hs="'+h.id+'" class="'+(hTry.s===h.id?'on':'')+'">'+h.name+'<small>'+(S.hairs.includes(h.id)?'sende':'● '+h.cost)+'</small></button>').join('');
 $('hcols').innerHTML=HCOLS.map(c=>'<button data-hc="'+c+'" class="'+(hTry.c===c?'on':'')+'" style="background:'+hexs(c)+'" aria-label="renk"></button>').join('');
 const c=hairCost();$('hbuy').textContent=c?'Bu saçı al · ● '+c:(hTry.s===S.hair.s&&hTry.c===S.hair.c?'Şu anki saçın':'Bu saça geç');$('hbuy').disabled=S.coins<c;
}
$('hstyles').addEventListener('click',e=>{const b=e.target.closest('[data-hs]');if(!b)return;hTry.s=b.dataset.hs;setHair(player.userData,hTry.s,hTry.c);renderHair();beep(700,.05,'triangle')});
$('hcols').addEventListener('click',e=>{const b=e.target.closest('[data-hc]');if(!b)return;hTry.c=+b.dataset.hc;setHair(player.userData,hTry.s,hTry.c);renderHair();beep(800,.05,'triangle')});
$('hbuy').onclick=()=>{const c=hairCost();if(S.coins<c)return;S.coins-=c;if(!S.hairs.includes(hTry.s))S.hairs.push(hTry.s);S.hair={s:hTry.s,c:hTry.c};save();renderHair();updHUD();toast('Yeni saçın çok yakıştı!');beep(988,.12,'triangle');sparkle(P.center.clone().add(new V3(0,.7,0)),0xff6ab4,30,2.5,.9)};
function openHair(){paused=true;releaseKeys();P.barber=true;{const kp0=Math.hypot(P.pos.x-KUAFOR_POS.x,P.pos.z-KUAFOR_POS.z)<3.8?null:nearestSvc('kuafor');const kp=kp0?{x:kp0.bx,z:kp0.bz}:KUAFOR_POS;P.h=Math.atan2(P.pos.z-kp.z,P.pos.x-kp.x);const yw=Math.PI/2-P.h;player.userData.yaw=yw;player.rotation.set(0,yw,0);player.position.copy(P.pos);if(P.mode==='ground'){P.moving=false;for(let i=0;i<30;i++)poseFree(.05)}}hTry={s:S.hair.s,c:S.hair.c};renderHair();$('hairov').classList.add('show');beep(660,.12,'triangle')}
$('hclose').onclick=()=>{setHair(player.userData,S.hair.s,S.hair.c);$('hairov').classList.remove('show');P.barber=false;paused=false;last=performance.now()};
function setGhost(on){player.traverse(m=>{if(m.isMesh&&m.material&&!m.userData.keepOp){if(on){m.userData.op0=m.material.opacity;m.material.transparent=true;m.material.opacity=.3}else if(m.userData.op0!=null){m.material.opacity=m.userData.op0;m.material.transparent=m.userData.op0<1;m.userData.op0=null}}})}
function applyLooks(){
 if(!player)return;const u=player.userData;
 u.helmet.visible=S.up.helmet>0;u.helmet.material.color.set(S.up.helmet>1?0xffc83d:0xd8d8d8);
 u.gloveMat.color.set(S.up.glove>1?0x2aa8ff:S.up.glove?0x7fd0ff:0xe9b48a);
 u.shoeMat.color.set(S.up.fireboot?0xff3a1a:S.up.shoe>=3?0xffc83d:S.up.shoe===2?0xff5a8a:S.up.shoe?0xff8a3d:0x5a3a20);
 P.max=100+S.up.heart*25+8*XB('can');P.enMax=100+S.up.stamina*30+8*XB('enerji');applyMuscle(u,S.kas);if(u.hairS!==S.hair.s||u.hairC!==S.hair.c)setHair(u,S.hair.s,S.hair.c);
}
function setEnemies(zi){
 enemies.forEach(e=>{world.remove(e.m);world.remove(e.br)});enemies=[];enemyZone=zi;L=ZONES[zi];
 for(let i=0;i<3;i++){const e=makeEnemyX(ZONES[zi].enemy);shadowAll(e);bakeRigid(e);world.add(e);const br=e.userData.branch;world.add(br);
  enemies.push({m:e,br,off:(i-1)*.9,a:P.a,y:P.y+14,t:1.5+i*.8,throwAnim:0})}
}

// ---------- girdi ----------
const K={up:false,left:false,right:false,down:false};
const keymap={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down'};
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=keymap[e.code];if(k){K[k]=true;e.preventDefault()}if((e.code==='Space'||e.code==='KeyE')&&!e.repeat){e.preventDefault();act()}});
addEventListener('keyup',e=>{const k=keymap[e.code];if(k)K[k]=false});
[['up','up'],['left','left'],['right','right'],['dn','down']].forEach(([id,k])=>{const b=$(id);
 const on=e=>{if(e.pointerType==='touch')return;e.preventDefault();K[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}};
 const off=e=>{if(e.pointerType==='touch')return;K[k]=false;b.classList.remove('on')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);
 b.addEventListener('contextmenu',e=>e.preventDefault());
 b.addEventListener('touchstart',e=>{e.preventDefault();K[k]=true;b.classList.add('on')},{passive:false});
 b.addEventListener('touchend',e=>{e.preventDefault();K[k]=false;b.classList.remove('on')},{passive:false});
 b.addEventListener('touchcancel',()=>{K[k]=false;b.classList.remove('on')})});
{const b=$('act');let tt=0;b.addEventListener('touchstart',e=>{e.preventDefault();tt=Date.now();act()},{passive:false});b.addEventListener('click',()=>{if(Date.now()-tt<600)return;act()})}
document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('blur',()=>{K.up=K.left=K.right=K.down=false});
function releaseKeys(){K.up=K.left=K.right=K.down=false;document.querySelectorAll('.cb').forEach(b=>b.classList.remove('on'))}

// ---------- HUD ----------
{const pr=$('prog');STOPS.forEach((y,i)=>{const d=document.createElement('div');d.className='mk';d.style.bottom=(y/H*100)+'%';d.id='mk'+i;pr.appendChild(d)})}
let hudT=0;
function updHUD(){
 $('hpfill').style.width=Math.max(0,P.hp/P.max*100)+'%';$('enfill').style.width=Math.max(0,P.en/P.enMax*100)+'%';
 $('enpill').classList.toggle('low',P.en<P.enMax*.2);
 $('pw').textContent=Math.floor(S.kas);$('power').style.setProperty('--p',S.kas.toFixed(1));
 {const n=bagCount(),c=cap();$('bagc').textContent=n+'/'+c;$('bagpill').classList.toggle('full',n>=c)}
 $('coins').textContent=S.coins;$('hgt').textContent=Math.max(0,Math.floor(P.pos.y));
 $('pme').style.bottom=Math.min(100,Math.max(0,P.pos.y/H*100))+'%';
 const b=[];for(const k in P.pt)b.push((POTS.find(x=>x.id===k)||{name:k}).name.replace(' iksiri','')+' '+Math.ceil(P.pt[k]));if(S.revive)b.push('Canlanma hazır');if(P.shield>0)b.push('Kalkan '+Math.ceil(P.shield));if(P.magnet>0)b.push('Mıknatıs '+Math.ceil(P.magnet));if(P.rocket>0)b.push('Roket '+Math.ceil(P.rocket));if(P.food>0)b.push('Protein '+Math.ceil(P.food));if(P.warm>0)b.push('Çorba '+Math.ceil(P.warm));if(P.spicy>0)b.push('Biber '+Math.ceil(P.spicy));
 const h=b.map(x=>'<div class="pill">'+x+'</div>').join('');if($('buffs').innerHTML!==h)$('buffs').innerHTML=h;
 STOPS.forEach((y,i)=>{const m=$('mk'+i);if(m)m.classList.toggle('done',y<=S.cp)});
}
let toastT=0;function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,1800)}
function flash(){const f=$('flash');f.style.opacity=1;setTimeout(()=>f.style.opacity=0,120)}
let zoneT=0;function zoneBanner(z){const e=$('zone');e.innerHTML='';e.textContent=z.name;const sm=document.createElement('small');sm.textContent=z.from+' m · '+({muz:'muz topla',balik:'balık topla',f16:'F-16 topla, bilyelere dikkat',ufo:'uzaylı aracı topla, yerçekimi az',kristal:'kristal topla, meteorlara dikkat',yildiz:'yıldız taşı topla'})[z.item];e.appendChild(sm);e.style.opacity=1;clearTimeout(zoneT);zoneT=setTimeout(()=>e.style.opacity=0,2200)}

// ---------- mağaza ----------
let gtab='food';
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function row(ic,col,name,desc,btn,dis,data,cls){return '<div class="item"><div class="ic '+(cls||'')+'" style="background:'+col+'">'+ic+'</div><div class="tx"><b>'+name+'</b><small>'+desc+'</small></div><button class="buy" '+data+(dis?' disabled':'')+'>'+btn+'</button></div>'}
function renderG(){
 $('gcoins').textContent=S.coins;document.querySelectorAll('#gtabs button').forEach(b=>b.classList.toggle('sel',b.dataset.t===gtab));
 let h='';
 if(gtab==='food')h=FOODS.map(f=>row(f.ic,f.col,f.name,f.desc,'● '+f.cost,S.coins<f.cost,'data-k="food" data-id="'+f.id+'"')).join('');
 else if(gtab==='shoe')h=SHOES.map((x,i)=>{const own=x.fire?S.up.fireboot:S.up.shoe>=x.lvl,locked=!x.fire&&S.up.shoe<x.lvl-1;
  return row('A',x.col,x.name,x.desc+(locked?' (önce bir öncekini al)':''),own?'Sende':'● '+x.cost,own||locked||S.coins<x.cost,'data-k="shoe" data-i="'+i+'"')}).join('');
 else if(gtab==='shirt')h=SHIRTS.map(x=>{const own=S.shirts.includes(x.id),on=S.wear===x.id;
  return row('',hex(x.col),x.name,x.desc,on?'Giyili':own?'Giy':'● '+x.cost,on||(!own&&S.coins<x.cost),'data-k="shirt" data-id="'+x.id+'"','shirt')}).join('');
 else if(gtab==='trade')h='<p style="font-size:14px;opacity:.85">Çantanda: '+INV.map(i=>i.name+' '+(S.inv[i.id]||0)).join(' · ')+'</p>'+TRADES.map((t,i)=>{const ok=Object.entries(t.give).every(([k,v])=>(S.inv[k]||0)>=v);
  return row('⇄','#ffc83d',t.txt,t.coins?'Altına çevir':'Çantana eklenir','Takas',!ok,'data-k="trade" data-i="'+i+'"')}).join('');
 else h=ITEMS.map(it=>{const lv=S.up[it.id],mx=lv>=it.max,c=it.cost[Math.min(lv,it.max-1)];
  return row(it.ic,it.col,it.name,it.desc+' ('+lv+'/'+it.max+')',mx?'Tamam':'● '+c,mx||S.coins<c,'data-k="gear" data-id="'+it.id+'"')}).join('');
 $('gitems').innerHTML=h;
}
$('gtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gtab=b.dataset.t;renderG()});
$('gitems').addEventListener('click',e=>{const b=e.target.closest('.buy');if(!b||b.disabled)return;const k=b.dataset.k;
 if(k==='food'){const f=FOODS.find(x=>x.id===b.dataset.id);if(S.coins<f.cost)return;S.coins-=f.cost;
  ({banana:()=>P.en=Math.min(P.enMax,P.en+30),drink:()=>P.en=Math.min(P.enMax,P.en+70),apple:()=>P.hp=Math.min(P.max,P.hp+25),honey:()=>{P.hp=P.max;P.en=P.enMax},bar:()=>P.food=45,soup:()=>P.warm=45,pepper:()=>P.spicy=30})[f.id]();toast(f.name+' · afiyet olsun!')}
 else if(k==='shoe'){const x=SHOES[+b.dataset.i];if(S.coins<x.cost)return;S.coins-=x.cost;if(x.fire)S.up.fireboot=1;else S.up.shoe=Math.max(S.up.shoe,x.lvl)}
 else if(k==='shirt'){const x=SHIRTS.find(s=>s.id===b.dataset.id);if(!S.shirts.includes(x.id)){if(S.coins<x.cost)return;S.coins-=x.cost;S.shirts.push(x.id)}S.wear=x.id}
 else if(k==='trade'){const t=TRADES[+b.dataset.i];if(!Object.entries(t.give).every(([k2,v])=>(S.inv[k2]||0)>=v))return;Object.entries(t.give).forEach(([k2,v])=>S.inv[k2]-=v);if(t.get)Object.entries(t.get).forEach(([k2,v])=>S.inv[k2]=(S.inv[k2]||0)+v);if(t.coins)S.coins+=t.coins;toast('Takas tamam!');updBag()}
 else{const it=ITEMS.find(i=>i.id===b.dataset.id),lv=S.up[it.id];if(lv>=it.max)return;const c=it.cost[lv];if(S.coins<c)return;S.coins-=c;S.up[it.id]++;if(it.id==='heart')P.hp+=25;if(it.id==='stamina')P.en+=30}
 beep(880,.12,'triangle',.06);applyLooks();renderG();updHUD();save()});
function openG(title){openShop(title)}
$('gclose').onclick=()=>{$('gshop').classList.remove('show');paused=false;last=performance.now()};
function showMsg(t,p,btn,cb,extra){$('msgt').textContent=t;$('msgp').textContent=p;$('msgx').innerHTML=extra||'';$('msgb').textContent=btn;$('msg').classList.add('show');$('msgb').onclick=()=>{$('msg').classList.remove('show');cb()}}

// ---------- eylemler ----------
const nearShop=()=>P.mode==='ground'&&(Math.hypot(P.pos.x-SHOP_POS.x,P.pos.z-SHOP_POS.z)<4.2||nearSvc('shop'));
const nearLift=()=>P.mode==='ground'&&Math.hypot(P.pos.x-LIFT_POS.x,P.pos.z-LIFT_POS.z)<2.6;
const trunkDist=()=>Math.hypot(P.pos.x,P.pos.z)-rAt(P.pos.y);
const canGrab=()=>trunkDist()<1.6&&P.pos.y<H&&performance.now()-jumpAt>700;let jumpAt=0;
const atHollow=()=>P.mode==='tree'&&P.atStop<0?hollows.find(h=>Math.abs(angDiff(P.a,h.a))<.45&&Math.abs(P.y-h.y)<1.3)||null:null;
const LIFT_COST=10;
const myPeer=()=>{if(!room)return null;const me=room.peers().find(p=>p.sameTab);return me?me.peer:null};
function nearPeer(maxd,pred){let b=null,bd=maxd;for(const [k,o] of peersMap){if(pred&&!pred(o))continue;const d=o.m.position.distanceTo(P.pos);if(d<bd){bd=d;b=k}}return b}
const nearDownPeer=()=>P.mode==='carried'||P.mode==='down'?null:nearPeer(2.2,o=>o.p.md==='down');
const nearLivePeer=()=>P.mode==='ground'?nearPeer(1.9,o=>o.p.md==='ground'&&!o.p.cr):null;
const nearMat=()=>P.mode==='ground'?MATS.find(m=>Math.hypot(P.pos.x-m.x,P.pos.z-m.z)<1.7)||null:null;
function actState(){
 if(PB.on)return['Zıpla',P.mode==='ground'&&!PB.dead?'jump':'off'];
 if(P.mode==='down')return['Bayıldın','off'];
 if(P.pos.y>H-1.5&&P.mode==='ground'){const a=arenaState();if(a)return a}
 if(P.mode==='carried')return['İn','grab'];
 if(nearDownPeer())return['Tekme at','kick'];
 if(P.mode==='tree'){if(P.hidden)return['Çık','grab'];if(P.atStop>=0)return['Durak mağazası','shop'];if(BS&&BS.hold)return['Fırlat!','kick'];if(atHollow())return['Saklan','hide'];return['Zıpla','jump']}
 if(P.mode==='air'){if(canGrab())return['Tutun','grab'];if(own('wings')&&!P.dbl&&!P.chute&&!P.jetOn)return['Çift zıpla','jump'];if((own('wingsuit')||own('wings'))&&!P.wing&&!P.chute&&!P.jetOn)return[own('wings')?'Kanatla süzül':'Wingsuit','ride'];if(!P.chute)return['Paraşüt','chute'];return['Süzülüyor','off']}
 if(P.mode==='swim')return P.dive?['Yüzeye çık','grab']:P.deep?['Dal','chute']:['Derine yürü','off'];
 if(P.mode==='ex')return['Bitir','ex'];
 if(P.mode==='ride')return['Uçuyor!','off'];
 if(P.carry&&P.carry.kind==='chicken'&&nearShop())return['Tavuğu takas et','shop'];
 if(P.mode==='drive')return['İn','grab'];
 {const v=nearVehicle();if(v)return[VNAME[v.type],'ride']}
 if(P.pos.y<2&&Math.hypot(P.pos.x-GPORTAL.x,P.pos.z-GPORTAL.z)<2.2)return S.arena?['Arenaya ışınlan ● 20','ride']:['Arena: önce zirveye çık','off'];
 if(nearPazar())return['Pazar: sat','buy'];
 if(nearKuafor())return['Kuaför','shop'];
 if(nearEgg())return['Yumurta evi','shop'];if(nearSmith())return['Demirci','shop'];
 if(PB.near&&PB.near())return['Paintball sahası','kick'];
 {const o=nearDeco();if(o)return[DECO[o.name].b+(DECO[o.name].c?' ● '+DECO[o.name].c:''),'buy']}
 if(nearShop())return['Büyük mağaza','shop'];
 if(nearChicken())return['Avla','hunt'];
 {const m=nearMat();if(m)return[m.name+' çek','ex']}
 if(nearLift())return S.cp>0?['Roket → '+S.cp+' m ● '+LIFT_COST,'ride']:['Roket: önce bir durağa çık','off'];
 if(trunkDist()<1.9)return['Tırman','grab'];
 return['Zıpla','jump'];
}
let lastAct='';function updAct(){const [txt,cls]=actState(),k=txt+cls;if(k===lastAct)return;lastAct=k;const b=$('act');b.textContent=txt;b.className=cls}
function grabTree(y){P.wing=false;P.jetOn=false;P.dbl=false;P.hook=null;P.bi=null;P.swing=null;P.mode='tree';P.a=Math.atan2(P.pos.z,P.pos.x);P.y=Math.max(0,Math.min(H,y));P.prevY=P.y;P.chute=false;P.vel.set(0,0,0);P.atStop=STOPS.indexOf(P.y);camA=P.a}

function startEx(m){P.mode='ex';P.ex={m,t:0,reps:0,last:0};P.pos.set(m.x,0,m.z);P.h=Math.PI;releaseKeys();toast(m.name+' başladı! Her tekrar güç kazandırır');beep(500,.1,'triangle')}
function endEx(){const m=P.ex.m;P.mode='ground';player.rotation.x=0;player.userData.body.position.y=.86;P.pos.set(m.x-1.6,0,m.z);P.h=Math.PI;player.userData.yaw=Math.PI/2-P.h;toast(P.ex.reps+' tekrar · Güç '+Math.floor(S.kas));P.ex=null;save()}
function startRide(){
 const a=Math.atan2(LIFT_POS.z,LIFT_POS.x);P.mode='ride';P.ride={t:0,a,dur:Math.max(3,Math.min(9,S.cp/120+2.5)),from:new V3(LIFT_POS.x,.3,LIFT_POS.z),to:new V3(Math.cos(a)*(rAt(S.cp)+2.8),S.cp-3.2,Math.sin(a)*(rAt(S.cp)+2.8)),y:S.cp};
 rocket.userData.state='ride';rocket.userData.flame.visible=true;releaseKeys();toast('3... 2... 1... Kalkış!');beep(200,.6,'sawtooth',.05);
}
function rideUpdate(dt){
 const R2=P.ride;R2.t+=dt;const fl=rocket.userData.flame;fl.scale.set(1+Math.random()*.2,(R2.t<1?R2.t:1)*(1.2+Math.random()*.5),1+Math.random()*.2);
 const base=rocket.position.clone();
 if(R2.t<1){rocket.position.copy(R2.from);rocket.position.x+=rnd(-.03,.03);shake=.1;if(Math.random()<.6)puff(base.clone().add(new V3(0,.2,0)),2.5,.5)}
 else{const u=Math.min(1,(R2.t-1)/(R2.dur-1)),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  rocket.position.lerpVectors(R2.from,R2.to,e);rocket.position.x+=Math.sin(R2.t*9)*.04;rocket.rotation.z=Math.sin(R2.t*3)*.04;
  if(Math.random()<.8)puff(rocket.position.clone(),.4,-3);if(Math.random()<.1)beep(rnd(90,140),.15,'sawtooth',.02);
  if(u>=1){grabTree(R2.y);P.a=R2.a;P.atStop=STOPS.indexOf(R2.y);toast('Roketle '+R2.y+' m! İyi tırmanışlar');beep(880,.12,'triangle');rocket.userData.state='away';rocket.userData.vy=6;P.ride=null;return}}
 // oyuncu rokete tutunuyor
 const a=R2.a;const ox=Math.cos(a)*.66,oz=Math.sin(a)*.66;
 P.pos.set(rocket.position.x+ox,rocket.position.y+1.6,rocket.position.z+oz);P.h=R2.a;placePlayer();
 const u2=player.userData,lm=u2.limbs;PK=1-Math.exp(-dt*12);player.position.copy(P.pos);player.rotation.set(0,Math.PI/2-(a+Math.PI),0);
 sr(u2.body,.1,0,0);sr(u2.head,-.5,0,0);sr(lm.armL.sh,.35,0,.2);sr(lm.armR.sh,.35,0,-.2);sr(lm.armL.el,.6,0,0);sr(lm.armR.el,.6,0,0);
 sr(lm.legL.hp,-.6+Math.sin(R2.t*12)*.2,0,-.2);sr(lm.legR.hp,-.2-Math.sin(R2.t*12)*.2,0,.2);sr(lm.legL.kn,.9,0,0);sr(lm.legR.kn,.4,0,0);
}
function rocketIdle(dt){
 const st=rocket.userData.state;
 if(st==='away'){rocket.userData.vy+=dt*20;rocket.position.y+=rocket.userData.vy*dt;rocket.position.x+=dt*2;if(Math.random()<.6)puff(rocket.position.clone(),.5,-3);
  if(rocket.position.y>P.pos.y+120){rocket.userData.state='idle';rocket.position.set(LIFT_POS.x,.3,LIFT_POS.z);rocket.rotation.set(0,Math.PI/2-Math.atan2(LIFT_POS.z,LIFT_POS.x),0);rocket.userData.flame.visible=false}}
}
function exUpdate(dt){
 const E=P.ex,m=E.m,u=player.userData,lm=u.limbs,period=1.1/(1+S.kas/150);E.t+=dt;
 PK=1-Math.exp(-dt*14);const ph=(E.t%period)/period,c=(1-Math.cos(ph*Math.PI*2))/2;
 if(E.t-E.last>=period){E.last+=period;
  if(P.en<3){toast('Enerjin bitti! Biraz dinlen');endEx();return}
  P.en-=3;E.reps++;const g=Math.max(.15,1.1*(1-S.kas/115));S.kas=Math.min(100,S.kas+g);applyMuscle(u,S.kas);pop('+güç  '+Math.floor(S.kas));beep(600+E.reps%5*60,.07,'triangle')}
 // poz
 const yaw=Math.PI/2-P.h;player.rotation.order='YXZ';
 if(m.type==='sinav'){
  const h=.62-.36*c,th=Math.asin(Math.min(.9,h/1.43));
  player.position.set(m.x,.13,m.z+.9);player.rotation.set(Math.PI/2-th,yaw,0);
  sr(u.body,0,0,0);sr(u.head,-.55,0,0);
  const sx=Math.PI/2+th;sr(lm.armL.sh,sx-c*.55,0,.32);sr(lm.armR.sh,sx-c*.55,0,-.32);sr(lm.armL.el,c*1.35,0,0);sr(lm.armR.el,c*1.35,0,0);
  sr(lm.legL.hp,0,0,-.05);sr(lm.legR.hp,0,0,.05);sr(lm.legL.kn,0,0,0);sr(lm.legR.kn,0,0,0);
 }else{
  player.position.set(m.x,.2,m.z+.85);player.rotation.set(-Math.PI/2,yaw,0);
  sr(u.body,c*1.25,0,0);sr(u.head,.25+c*.2,0,0);
  sr(lm.armL.sh,2.7,0,.5);sr(lm.armR.sh,2.7,0,-.5);sr(lm.armL.el,2.3,0,0);sr(lm.armR.el,2.3,0,0);
  sr(lm.legL.hp,-1.15,0,-.1);sr(lm.legR.hp,-1.15,0,.1);sr(lm.legL.kn,2.0,0,0);sr(lm.legR.kn,2.0,0,0);
 }
 breathe(u,E.t);
}
function act(){
 if(!running||paused||!P.alive)return;
 if(PB.on){if(P.mode==='ground'&&!PB.dead)PB.jump();return}
 if(P.frozen>0&&!P.hidden)return;
 if(P.mode==='carried'){leaveCarry();return}
 {const dp=nearDownPeer();if(dp){kickPeer(dp);return}}
 if(P.mode==='ground'&&P.pos.y>H-1.5){if(RACE&&RACE.t<0)return;arenaAct();return}
 if(P.mode==='tree'){
  if(P.hidden){P.hidden=false;toast('Kovuktan çıktın');beep(500,.08,'triangle');return}
  if(P.atStop>=0){openG('Durak '+(P.atStop+1)+' mağazası');return}
  if(BS&&BS.hold){bossThrow();return}
  const ho=atHollow();if(ho){P.hidden=true;P.a=ho.a;P.y=ho.y;releaseKeys();toast('Saklandın! Kimse vuramaz, can ve enerji dolar');beep(400,.15,'triangle');return}
  if(P.en<6){toast('Zıplamaya enerjin yok!');beep(160,.12,'square');return}
  P.en-=6;const out=new V3(Math.cos(P.a),0,Math.sin(P.a));P.mode='air';P.chute=false;P.chuteK=0;P.h=P.a;P.atStop=-1;
  jumpAt=performance.now();P.vel.copy(out).multiplyScalar(6.5).add(new V3(0,5,0));beep(520,.1,'triangle');return}
 if(P.mode==='air'){if(canGrab()){grabTree(P.pos.y);beep(700,.08,'triangle');toast('Tutundun!');return}
  if(own('wings')&&!P.dbl&&!P.chute&&!P.jetOn){P.dbl=true;P.vel.y=9;beep(700,.1,'triangle');sparkle(P.pos.clone(),0xffd86a,16,2,.6);return}
  if((own('wingsuit')||own('wings'))&&!P.wing&&!P.chute&&!P.jetOn){P.wing=true;beep(260,.3,'sine',.05);P.att=null;toast(flyHint(false));return}
  if(!P.chute){P.chute=true;P.wing=false;P.jetOn=false;P.chuteK=0;beep(300,.2,'triangle')}return}
 if(P.mode==='swim'){if(P.dive)P.dive=false;else if(P.deep){if(P.en<12){toast('Nefeslen, enerjin az');return}P.dive=true;beep(260,.3,'sine',.06);toast('Daldın! İncileri topla')}return}
 if(P.mode==='ex'){endEx();return}
 if(P.mode==='ride')return;
 if(P.carry&&P.carry.kind==='chicken'&&nearShop()){const c=P.carry.c;P.carry=null;c.held=false;huntChicken(c);toast('Tavuk mağazaya teslim! Çantana eklendi');return}
 if(P.mode==='drive'){dismount();return}
 {const v=nearVehicle();if(v){mount(v);return}}
 if(P.pos.y<2&&Math.hypot(P.pos.x-GPORTAL.x,P.pos.z-GPORTAL.z)<2.2){if(!S.arena)return;if(S.coins<20){toast('20 altın lazım');return}S.coins-=20;PLAZA_SPAWN();sparkle(P.center.clone(),0xc85aff,40,3,1);toast('Arenaya ışınlandın!');save();return}
 if(nearPazar()){openSell();return}
 if(nearKuafor()){openHair();return}
 if(nearEgg()){openShop('Yumurta evi');shopCat='pet';petTab='eggs';renderShop();return}if(nearSmith()){openShop('Demirci');shopCat='smith';renderShop();return}
 if(PB.near&&PB.near()){PB.openPanel();return}
 {const o=nearDeco();if(o){buyDeco(o);return}}
 if(nearShop()){openG('Büyük mağaza');return}
 {const c=nearChicken();if(c){huntChicken(c);return}}
 {const m=nearMat();if(m){startEx(m);return}}
 if(nearLift()){if(!S.cp)return;if(rocket.userData.state!=='idle')return;if(S.coins<LIFT_COST){toast(LIFT_COST+' altın lazım');beep(160,.15,'square');return}
  S.coins-=LIFT_COST;startRide();save();return}
 if(trunkDist()<1.9){grabTree(0);toast('Tırman!');return}
 groundJump();
}

// ---------- oyun ----------
function die(){if(S.revive){S.revive=false;P.hp=P.max*.5;P.inv=3;sparkle(P.center.clone(),0x7dff5a,40,3,1);toast('Canlanma iksiri seni kurtardı!');save();return}
 bagLoss();if(P.carry)dropCarry();if(P.mode==='drive')dismount();if(peersMap.size>0&&room){goDown();return}
 P.hp=0;P.alive=false;paused=true;releaseKeys();
 setTimeout(()=>showMsg('Bayıldın!','Altınların ve eşyaların duruyor. '+(S.cp?'Durak '+(STOPS.indexOf(S.cp)+1)+' ('+S.cp+' m) noktasında doğacaksın.':'Ağacın dibinde doğacaksın.'),'Yeniden doğ',respawn),400)}
function respawn(){bossEnd();$('downov').style.display='none';P.down=false;player.rotation.x=0;P.hp=P.max;P.en=P.enMax;P.alive=true;P.hidden=false;P.frozen=0;P.inv=2.5;P.chute=false;P.vel.set(0,0,0);projs.forEach(p=>world.remove(p.m));projs=[];
 if(S.cp){P.mode='tree';P.y=S.cp;P.atStop=STOPS.indexOf(S.cp)}else{P.mode='ground';P.pos.set(SHOP_POS.x,0,SHOP_POS.z+4.5);P.h=-Math.PI/2;player.userData.yaw=Math.PI/2-P.h}
 placePlayer();paused=false;last=performance.now();updHUD();toast('Yeniden doğdun! Altınların duruyor')}
function hurt(dmg,kb,freeze,force){
 if(PB.on)return;
 if(!P.alive||P.mode==='down'||P.mode==='carried')return;if(!force&&(P.inv>0||P.shield>0||P.hidden||P.atStop>=0||P.mode==='ride'||P.mode==='ex'))return;
 dmg*=(1-.2*S.up.helmet)*(1-.03*XB('savunma'));if(kb&&pot('dev'))kb=0;P.hp-=dmg;P.inv=.5;shake=.35;flash();beep(140,.18,'sawtooth',.07);
 if(kb){if(P.mode==='tree'){P.y=Math.max(0,P.y-kb*(1-.35*S.up.glove));P.bi=null;P.swing=null}else P.vel.y-=kb*2}
 if(freeze&&P.warm<=0){P.frozen=freeze;toast('Dondun!')}
 if(P.hp<=0)die();updHUD();
}
function spawnProj(e){
 const z=ZONES[enemyZone],type=z.proj[Math.floor(Math.random()*z.proj.length)],p=PROJ[type];
 const m=makeProjX(type);world.add(m);
 const start=e.m.position.clone().add(new V3(0,.3,0)),target=P.center.clone();
 if(Math.random()>.45){const ang=P.mode==='tree'?P.a:P.h;target.add(new V3(-Math.sin(ang)*rnd(-2.8,2.8),rnd(-2,1.5),Math.cos(ang)*rnd(-2.8,2.8)))}
 else if(P.mode!=='tree')target.addScaledVector(P.vel,.4);
 const spd=p.spd*(1+P.pos.y/H*.3),d=target.clone().sub(start),T=Math.max(.6,Math.min(3,d.length()/spd)),g=6;
 projs.push({m,type,p,pos:start,vel:d.multiplyScalar(1/T).add(new V3(0,.5*g*T,0)),t:0,spin:Math.random()*6-3,side:new V3(Math.random()-.5,0,Math.random()-.5).normalize()});
 e.throwAnim=.3;
}
function placePlayer(){
 if(P.mode==='tree'){const r=rAt(P.y+1)+(P.hidden?-.05:.36);P.pos.set(Math.cos(P.a)*r,P.y,Math.sin(P.a)*r)}
 P.center.copy(P.pos).y+=1.1;
}
let PK=1;
const sr=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*PK;o.rotation.y+=(y-o.rotation.y)*PK;o.rotation.z+=(z-o.rotation.z)*PK};
function breathe(u,t){u.body.scale.y=1+Math.sin(t*2.2)*.012;u.pack.rotation.x=Math.sin(t*2.2)*.02}
function poseTree(dt){
 PK=1-Math.exp(-dt*14);const u=player.userData,lm=u.limbs,t=performance.now()/1000;
 if(P.climbing&&P.frozen<=0)P.phase+=dt*6.5*(1+.25*S.up.shoe)*(P.rocket>0?2:1);
 // yumuşatılmış ritim: uzan - çek
 const raw=Math.sin(P.phase),s=Math.sign(raw)*Math.pow(Math.abs(raw),.7),pull=Math.abs(Math.cos(P.phase));
 player.position.copy(P.pos);player.position.y+=(1-pull)*.06;player.rotation.z=0;faceOut(player,P.a);player.rotation.y+=Math.PI;u.yaw=player.rotation.y;
 if(P.hidden){sr(u.body,.35,0,0);sr(u.head,.2,0,0);
  ['armL','armR'].forEach((n,i)=>{sr(lm[n].sh,Math.PI-.4,0,i?-.25:.25);sr(lm[n].el,-1.6,0,0)});
  ['legL','legR'].forEach((n,i)=>{sr(lm[n].hp,-1.6,0,i?.25:-.25);sr(lm[n].kn,1.9,0,0)});return}
 sr(u.body,.14+(1-pull)*.05,s*.07,s*.03);sr(u.head,-.45+Math.sin(t*.7)*.05,Math.sin(t*.5)*.15,0);
 u.pack.rotation.x=(1-pull)*-.12;
 [['armL',s,.3],['armR',-s,-.3]].forEach(([n,x,z])=>{sr(lm[n].sh,.42-.32*x,0,z);sr(lm[n].el,.5+.4*(1-x)/2,0,0)});
 [['legL',-s,-.36],['legR',s,.36]].forEach(([n,x,z])=>{const th=-1.0-.45*x;sr(lm[n].hp,th,0,z);sr(lm[n].kn,-.2-th,0,0)});
}
function blink(u,dt){if(!u.lids||!u.lids.length)return;u.blinkT-=dt;const on=u.blinkT<0;u.lids.forEach(l=>l.visible=on);if(u.blinkT<-.11)u.blinkT=rnd(2.5,5.5)}
function poseFree(dt){
 PK=1-Math.exp(-dt*12);const u=player.userData,lm=u.limbs,t=performance.now()/1000;
 u.yaw+=angDiff(Math.PI/2-P.h,u.yaw)*Math.min(1,dt*10);
 u.land=Math.max(0,u.land-dt*3);
 player.position.copy(P.pos);player.position.y-=Math.sin(u.land*Math.PI)*.12;player.rotation.set(0,u.yaw,0);
 if(P.mode==='ground'){
  if(P.moving)P.phase+=dt*10;const s=Math.sin(P.phase),c=Math.cos(P.phase);
  if(P.moving){
   player.position.y+=Math.abs(c)*.07;
   sr(u.body,.16,s*.12,0);sr(u.head,-.1,-s*.1,0);u.pack.rotation.x=Math.abs(c)*.1;
   sr(lm.armL.sh,Math.PI+s*.75,0,.1);sr(lm.armR.sh,Math.PI-s*.75,0,-.1);sr(lm.armL.el,-.9,0,0);sr(lm.armR.el,-.9,0,0);
   sr(lm.legL.hp,-s*.75,0,-.02);sr(lm.legR.hp,s*.75,0,.02);sr(lm.legL.kn,Math.max(0,-c)*1.1+.1,0,0);sr(lm.legR.kn,Math.max(0,c)*1.1+.1,0,0);
   if(lm.legL.ft){sr(lm.legL.ft,s*.35-Math.max(0,-c)*.2,0,0);sr(lm.legR.ft,-s*.35-Math.max(0,c)*.2,0,0);sr(lm.armL.hand,-.25,0,0);sr(lm.armR.hand,-.25,0,0)}
  }else{
   breathe(u,t);sr(u.body,0,0,Math.sin(t*.8)*.02);sr(u.head,Math.sin(t*.6)*.05,Math.sin(t*.4)*.3,0);if(lm.legL.ft){sr(lm.legL.ft,0,0,0);sr(lm.legR.ft,0,0,0);sr(lm.armL.hand,-.1,0,0);sr(lm.armR.hand,-.1,0,0)}
   sr(lm.armL.sh,Math.PI-.05,0,.12);sr(lm.armR.sh,Math.PI+.05,0,-.12);sr(lm.armL.el,-.15,0,0);sr(lm.armR.el,-.15,0,0);
   sr(lm.legL.hp,0,0,-.04);sr(lm.legR.hp,0,0,.04);sr(lm.legL.kn,.04,0,0);sr(lm.legR.kn,.04,0,0);
  }
 }else if(P.wing&&!own('wings')){
  const f=P.fl||{g:-.2,V:15},w=f.st?Math.sin(t*17):0;P.att=(P.att==null?-.2:P.att)+((f.g+(f.V<14?(14-f.V)*.035:0))-(P.att==null?-.2:P.att))*(1-Math.exp(-dt*9));player.rotation.x=Math.PI/2-P.att;player.rotation.z=(P.turn||0)*.6+w*.22;sr(u.body,0,0,0);sr(u.head,-.75+P.att*.35,0,0);
  {const n=.62-.34*Math.max(0,P.pit||0);sr(lm.armL.sh,Math.PI-.05+w*.5,0,n);sr(lm.armR.sh,Math.PI+.05-w*.5,0,-n)}sr(lm.armL.el,0,0,0);sr(lm.armR.el,0,0,0);sr(lm.legL.hp,0,0,-.28);sr(lm.legR.hp,0,0,.28);sr(lm.legL.kn,0,0,0);sr(lm.legR.kn,0,0,0);
 }else if(P.jetOn){
  {const f=P.fl||{g:.2},d=Math.max(0,P.pit||0);P.att=(P.att||0)+((d>0?.3+(Math.PI/2-f.g-.3)*Math.min(1,d*1.3):.3+.3*(P.pit||0))-(P.att||0))*(1-Math.exp(-dt*7));player.rotation.x=P.att;player.rotation.z=(P.turn||0)*.4}sr(u.body,.08,0,0);sr(u.head,-.3-Math.max(0,P.att-.4)*.35,0,0);sr(lm.armL.sh,.5,0,.45);sr(lm.armR.sh,.5,0,-.45);sr(lm.armL.el,.4,0,0);sr(lm.armR.el,.4,0,0);sr(lm.legL.hp,.1,0,-.06);sr(lm.legR.hp,.1,0,.06);sr(lm.legL.kn,.3,0,0);sr(lm.legR.kn,.3,0,0);
 }else if(P.chute){
  P.phase+=dt*2.5;const s=Math.sin(P.phase);
  player.rotation.z=s*.06;sr(u.body,.05,0,0);sr(u.head,-.25,Math.sin(t*.6)*.4,0);
  sr(lm.armL.sh,.1,0,.32);sr(lm.armR.sh,.1,0,-.32);sr(lm.armL.el,.15,0,0);sr(lm.armR.el,.15,0,0);
  sr(lm.legL.hp,-.25+s*.2,0,-.05);sr(lm.legR.hp,-.15-s*.2,0,.05);sr(lm.legL.kn,.45-s*.15,0,0);sr(lm.legR.kn,.35+s*.15,0,0);
 }else{
  P.phase+=dt*5;const s=Math.sin(P.phase),up=P.vel.y>0;
  if(P.wing&&P.fl){const f=P.fl;P.att=(P.att==null?-.2:P.att)+(f.g-(P.att==null?-.2:P.att))*(1-Math.exp(-dt*9));player.rotation.x=1-P.att*1.05;player.rotation.z=(P.turn||0)*.5+(f.st?Math.sin(t*17)*.22:0)}else player.rotation.z=0;
  if(up){sr(u.body,-.1,0,0);sr(u.head,-.3,0,0);sr(lm.armL.sh,.3,0,.5);sr(lm.armR.sh,.3,0,-.5);sr(lm.armL.el,.2,0,0);sr(lm.armR.el,.2,0,0);
   sr(lm.legL.hp,-.3,0,-.08);sr(lm.legR.hp,-.1,0,.08);sr(lm.legL.kn,.7,0,0);sr(lm.legR.kn,.3,0,0)}
  else{sr(u.body,.3,0,0);sr(u.head,-.2,0,0);sr(lm.armL.sh,.4+s*.25,0,1.45);sr(lm.armR.sh,.4-s*.25,0,-1.45);sr(lm.armL.el,.35,0,0);sr(lm.armR.el,.35,0,0);
   sr(lm.legL.hp,.25+s*.2,0,-.45);sr(lm.legR.hp,.25-s*.2,0,.45);sr(lm.legL.kn,.6,0,0);sr(lm.legR.kn,.6,0,0)}
 }
}

function poseStand(dt){
 PK=1-Math.exp(-dt*10);const u=player.userData,lm=u.limbs,t=performance.now()/1000;
 const r=rAt(P.y)+1.05;player.position.set(Math.cos(P.a)*r,P.y,Math.sin(P.a)*r);faceOut(player,P.a);player.rotation.z=0;u.yaw=player.rotation.y;
 breathe(u,t);sr(u.body,0,0,Math.sin(t*.8)*.02);sr(u.head,Math.sin(t*.6)*.05-.05,Math.sin(t*.4)*.35,0);
 sr(lm.armL.sh,Math.PI-.05,0,.12);sr(lm.armR.sh,Math.PI+.05,0,-.12);sr(lm.armL.el,-.15,0,0);sr(lm.armR.el,-.15,0,0);
 sr(lm.legL.hp,0,0,-.04);sr(lm.legR.hp,0,0,.04);sr(lm.legL.kn,.04,0,0);sr(lm.legR.kn,.04,0,0);
}
function bounce(tp){const v=13+tp.combo*3.2;P.mode='air';P.chute=false;P.pos.y=.8;P.vel.x*=.3;P.vel.z*=.3;P.vel.y=v;tp.squash=1;beep(300+tp.combo*120,.15,'triangle');if(tp.combo>0)toast('Zıplama x'+(tp.combo+1)+'! Halkalardan geç')}
function pushOut(){
 if(P.pos.y<H-.3){const d=Math.hypot(P.pos.x,P.pos.z),min=rAt(P.pos.y)+.4;if(d<min){const k=min/(d||.001);P.pos.x*=k;P.pos.z*=k;const nx=P.pos.x/min,nz=P.pos.z/min,vn=P.vel.x*nx+P.vel.z*nz;if(vn<0){P.vel.x-=vn*nx;P.vel.z-=vn*nz}}}
 for(const B of [[PAZAR_POS,2.2],[KUAFOR_POS,2.1]]){const dx=P.pos.x-B[0].x,dz=P.pos.z-B[0].z,d=Math.hypot(dx,dz);if(P.pos.y<3.5&&d<B[1]){P.pos.x=B[0].x+dx/(d||1)*B[1];P.pos.z=B[0].z+dz/(d||1)*B[1]}}
 {const dx=P.pos.x-SHOP_POS.x,dz=P.pos.z-SHOP_POS.z;if(P.pos.y<4.2&&Math.abs(dx)<2.4&&Math.abs(dz)<1.9){if(2.4-Math.abs(dx)<1.9-Math.abs(dz))P.pos.x=SHOP_POS.x+Math.sign(dx||1)*2.4;else P.pos.z=SHOP_POS.z+Math.sign(dz||1)*1.9}}
 const rr=Math.hypot(P.pos.x,P.pos.z);if(rr>150&&P.pos.x<100){P.pos.x*=150/rr;P.pos.z*=150/rr}
 if(P.pos.x>=100){P.pos.z=cl(P.pos.z,-92,92);if(P.pos.x>184)P.pos.x=184}
 if(P.pos.y<2){const c=npcBlock(P.pos.x,P.pos.z,.4);if(c){const dx=P.pos.x-c.m.position.x,dz=P.pos.z-c.m.position.z,d=Math.hypot(dx,dz)||1;P.pos.x=c.m.position.x+dx/d*2.05;P.pos.z=c.m.position.z+dz/d*2.05}}
 for(const o of OBST){if(P.pos.y>o.hy||P.pos.y<(o.ylo||-99))continue;const q=obLocal(o,P.pos.x,P.pos.z),lx=q[0],lz=q[1];if(Math.abs(lx)<o.hx&&Math.abs(lz)<o.hz){let nx=lx,nz=lz;if(o.hx-Math.abs(lx)<o.hz-Math.abs(lz))nx=Math.sign(lx||1)*o.hx;else nz=Math.sign(lz||1)*o.hz;const w=obWorld(o,nx,nz);P.pos.x=w[0];P.pos.z=w[1]}}
}
function reachStop(i){
 const y=STOPS[i];if(y>S.cp){S.cp=y;S.coins+=10;toast('Durak '+(i+1)+' · kayıt alındı! +10 altın');beep(784,.12,'triangle');setTimeout(()=>beep(1175,.16,'triangle'),110);save()}
 else toast('Durak '+(i+1)+' · dinlen');
}
function win(){
 paused=true;releaseKeys();S.wins=(S.wins||0)+1;S.coins+=100;const secs=Math.round((performance.now()-startTime)/1000);save();
 for(let k=0;k<8;k++)setTimeout(()=>firework(),k*350);beep(523,.2,'triangle');setTimeout(()=>beep(659,.2,'triangle'),180);setTimeout(()=>beep(784,.35,'triangle'),360);
 S.arena=true;S.boss={};setTimeout(()=>showMsg('Zirvedesin!','1200 metrelik dev ağacın tepesine çıktın. Ödül: +100 altın. Zirve Arenası açıldı: parkurlar, 1v1 yarış ve hayatta kalma seni bekliyor!','Arenaya gir',()=>{PLAZA_SPAWN();P.hp=P.max;P.en=P.enMax;save();paused=false;last=performance.now();startTime=performance.now()},
  '<div class="stats"><div><b>'+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+'</b>süre</div><div><b>'+S.coins+'</b>altın</div><div><b>'+S.wins+'</b>zirve</div></div>'),2600);
}
function firework(){
 const n=80,pos=new Float32Array(n*3),vel=[];const c=new V3(rnd(-6,6),H+rnd(8,16),rnd(-6,6));
 for(let i=0;i<n;i++){pos.set([c.x,c.y,c.z],i*3);const v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(rnd(6,11));vel.push(v)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({color:[0xff3a5a,0xffc83d,0x5ad0ff,0x7dff5a,0xc85aff][Math.floor(Math.random()*5)],size:.5,transparent:true,depthWrite:false}));world.add(pts);fwParts.push({pts,vel,t:0});beep(rnd(600,1200),.25,'triangle',.04);
}

let last=performance.now();
const tmp=new V3(),Q=new THREE.Quaternion(),DOWN=new V3(0,-1,0),dummy=new THREE.Object3D();
const JOY={en:false,on:false,x:0,y:0,mag:0,run:false,shift:false};let joyK=false;
// joystick yönü kameraya göredir: karakter döner, kamera yerinde kalır, ileri giderken yavaşça arkaya toplanır
function joyTurn(dt){const pv=P.pos,ca=Math.atan2(pv.z-camera.position.z,pv.x-camera.position.x),d=angDiff(ca+Math.atan2(JOY.x,JOY.y),P.h)*(1-Math.exp(-dt*12));P.h+=d;CAM.yaw=angDiff(CAM.yaw+d,0);if(JOY.y>.2&&!CAM.ptrs.size)CAM.yaw*=Math.exp(-dt*.9);return JOY.mag}
// wingsuit yönlendirmesi: joystick ne kadar itilirse o kadar döner; tuşlarda da dönüş yumuşak başlar ve biter
const wingAxis=v=>{const a=Math.min(1,Math.max(0,(Math.abs(v)-.06)/.94));return Math.sign(v)*(a*.45+a*a*.55)};
// P.turn: dönüş, P.pit: burun (+ aşağı, - yukarı). İkisi de yumuşatılır
function flySteer(dt,fr,rate,ctl){const j=JOY.en&&JOY.mag>0;
 const tx=fr?0:j?wingAxis(JOY.x):(K.right?1:0)-(K.left?1:0),ty=(fr?0:j?wingAxis(JOY.y):(K.up?1:0)-(K.down?1:0))*(S.set.finv?-1:1);
 P.turn=(P.turn||0)+(tx-(P.turn||0))*(1-Math.exp(-dt*6));P.pit=(P.pit||0)+(ty-(P.pit||0))*(1-Math.exp(-dt*5));P.h+=rate*ctl*P.turn*dt}
const flying=()=>P.mode==='air'&&(P.wing||P.jetOn);
function flyHint(jet){return(S.set.finv?'Geri çek: dal ve hızlan. İleri it: burnu kaldır':'İleri it: dal ve hızlan. Geri çek: burnu kaldır')+(jet?', yüksel':'. Yavaşlarsan stall olursun!')}
function flyStep(dt,fr){
 const kind=P.jetOn?'jet':'wing',v=P.vel.length();let o;
 if(P.jetOn){if(P.flK!==kind){P.fl=ZFlight.startJet(v,P.vel.y);P.crs=null}flySteer(dt,fr,2,1);o=ZFlight.jet(P.fl,P.pit,dt)}
 else{const sp=ZFlight.wingSpec(lvl('wingsuit'),own('wings'));if(P.flK!==kind){P.fl=ZFlight.startWing(v,P.vel.y,sp);P.crs=null}
  const was=P.fl.st;flySteer(dt,fr,1.7,P.flC||1);o=ZFlight.wing(P.fl,P.pit,P.turn,dt,sp);P.fl.sp=sp;
  if(P.fl.st&&!was){shake=.35;beep(110,.5,'sawtooth',.07);try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}
  else if(was&&!P.fl.st)beep(620,.12,'triangle');
  if(o.warn){shake=Math.max(shake,.06);if((P.wrnT=(P.wrnT||0)-dt)<=0){P.wrnT=.32;beep(880,.09,'square',.04)}}else P.wrnT=0}
 P.flK=kind;P.flC=o.ctl;P.flW=o.warn;
 if(P.crs==null)P.crs=Math.hypot(P.vel.x,P.vel.z)>3?Math.atan2(P.vel.z,P.vel.x):P.h;P.crs+=angDiff(P.h,P.crs)*(1-Math.exp(-dt*3.5));
 P.drift=(P.drift||0)+((P.wind>0?P.windDir*2.6:0)-(P.drift||0))*Math.min(1,dt*2);
 P.vel.set(Math.cos(P.crs)*o.h-Math.sin(P.h)*P.drift,o.y,Math.sin(P.crs)*o.h+Math.cos(P.h)*P.drift)}
// rüzgâr uğultusu: hızla artar
let wnd=null;function windNoise(v){try{if(!ac)return;if(!wnd){if(v<=0)return;const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*6}const q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();q.buffer=b;q.loop=true;f.type='lowpass';g.gain.value=0;q.connect(f);f.connect(g);g.connect(audioOut());q.start();wnd={f,g}}
  audioOut();const k=Math.max(0,Math.min(1,(v-7)/24));wnd.g.gain.setTargetAtTime(k*k*.3,ac.currentTime,.12);wnd.f.frequency.setTargetAtTime(250+k*1500,ac.currentTime,.12)}catch(e){}}
let flyShow=false,flyKey='';
function flyHUD(dt){const on=running&&!paused&&flying()&&!!P.fl,el=$('flt');if(on!==flyShow){flyShow=on;el.classList.toggle('show',on);document.body.classList.toggle('ucus',on)}
 windNoise(on?P.fl.V:0);const base=innerWidth<innerHeight?72:60,tf=base+(on?Math.max(0,Math.min(16,(P.fl.V-13)*.85)):0);if(Math.abs(camera.fov-tf)>.05){camera.fov+=(tf-camera.fov)*(1-Math.exp(-dt*4));camera.updateProjectionMatrix()}
 if(!on)return;const f=P.fl,sp=f.sp&&P.wing?f.sp:null,vm=sp?sp.vmax:28,st=f.st?2:P.flW?1:0,key=[Math.round(f.V*3.6),Math.round(P.vel.y),Math.round(f.g*30),st,P.wing].join();if(key===flyKey)return;flyKey=key;
 $('flv').textContent=Math.round(f.V*3.6);$('fly').textContent=(P.vel.y>.5?'▲ ':P.vel.y<-.5?'▼ ':'')+Math.abs(Math.round(P.vel.y))+' m/s';$('flb').style.width=Math.min(100,f.V/vm*100)+'%';$('fls').style.width=sp?sp.stall/vm*100+'%':'0';$('fln').style.transform='rotate('+(-f.g*57.3).toFixed(0)+'deg)';
 el.className='show'+(st===2?' stall':st?' warn':'');$('flm').textContent=st===2?'STALL! Burun düşüyor, hız topla':st?'Hız düşüyor, burnu eğ':''}
function joyMap(dt){if(!flying()){P.turn=0;P.pit=0;P.flK='';P.fl=null;P.flC=1;P.flW=false}if(!JOY.en)return;const free=P.mode==='ground'||P.mode==='swim'||(P.mode==='air'&&!P.chute&&!P.wing&&!P.jetOn);
 if(JOY.on&&!free){K.up=JOY.y>.35;K.down=JOY.y<-.35;K.left=JOY.x<-.38;K.right=JOY.x>.38;joyK=true;if(!CAM.ptrs.size&&P.mode!=='tree')CAM.yaw*=Math.exp(-dt*3)}
 else if(joyK){joyK=false;K.up=K.down=K.left=K.right=false}
 if(P.mode!==P.jm){P.jm=P.mode;if(P.mode==='tree'||P.mode==='drive'){CAM.yaw=0;camOffUI()}}}
function step(dt){
 joyMap(dt);document.body.classList.toggle('yerde',P.mode==='ground');
 document.body.classList.toggle('driving',P.mode==='drive');
 const now=performance.now()/1000;
 ['inv','food','warm','spicy','shield','magnet','rocket','cdHook','cdShield'].forEach(k=>P[k]=Math.max(0,(P[k]||0)-dt));for(const k in P.pt){P.pt[k]-=dt;if(P.pt[k]<=0){delete P.pt[k];toast((POTS.find(x=>x.id===k)||{}).name+' etkisi bitti');if(k==='gorunmez')setGhost(false)}}
 if(P.frozen>0)P.frozen-=dt;
 const fr=P.frozen>0,sh=shirt();
 const zi=zoneAt(P.pos.y),Z=ZONES[zi];
 if(zi!==curZone){if(curZone>=0)zoneBanner(Z);curZone=zi;$('zname').textContent=Z.name}
 if(zi!==enemyZone)setEnemies(zi);
 if(P.mode==='tree'){
  P.prevY=P.y;
  if(P.hook){const hk=P.hook;hk.t+=dt/.85;const e=hk.t<1?1-Math.pow(1-hk.t,3):1;P.y=hk.y0+(hk.y1-hk.y0)*e;P.climbing=true;if(hk.t>=1){P.hook=null;P.prevY=P.y}}
  else if(P.hidden){P.hp=Math.min(P.max,P.hp+6*dt);P.en=Math.min(P.enMax,P.en+15*dt);P.climbing=false}
  else if(!fr){
   const band=P.hook?null:bandAt(P.y);
   if(band){P.climbing=false;
    if(P.bi==null||P.biBand!==band)snapBand(band);
    if(P.swing){const w=P.swing;w.t+=dt/w.dur;const e=w.t<1?(1-Math.cos(Math.min(1,w.t)*Math.PI))/2:1;P.y=w.y0+(w.y1-w.y0)*e;P.a=w.a0+angDiff(w.a1,w.a0)*e;P.climbing=true;
     if(w.t>=1){P.swing=null;P.y=w.y1;P.a=w.a1;P.bi=w.bi;if(w.exit){P.bi=null;P.biBand=null;toast('Dikenleri geçtin!');beep(880,.1,'triangle')}}}
    else{if(K.left)P.a+=1.8*dt;if(K.right)P.a-=1.8*dt;P.en=Math.min(P.enMax,P.en+2*dt);
     const nx=band.br[P.bi+1];
     if(K.up){if(P.en<4){if(now-P.tiredT>2.5){P.tiredT=now;toast('Atlamaya enerjin yok, dinlen')}}
      else if(!nx){P.swing={y0:P.y,y1:band.y1+.05,a0:P.a,a1:P.a,t:0,dur:.5,bi:-1,exit:1};P.en-=4;beep(420,.08,'triangle')}
      else if(Math.abs(angDiff(P.a,nx.a))<.34){P.swing={y0:P.y,y1:nx.y,a0:P.a,a1:nx.a,t:0,dur:.45/(1+S.kas/200),bi:P.bi+1};P.en-=4*(1-S.kas/300);beep(420,.08,'triangle')}
      else if(now-(P.hintT||0)>2){P.hintT=now;toast('Parlayan dala dön: ◀ ▶ sonra ▲')}}}
   }else{
   const sp=3.3*(1+.25*S.up.shoe+.03*XB('tirmanma')+(sh.spd||0)+petBonus('climb')+(setKasif()?.1:0))*(pot('hiz')?2:1)*(1+S.kas/100*.6)*(P.rocket>0?2.2:1)*(P.food>0?1.5:1)*(Z.slip&&P.warm<=0?.85:1);
   const drain=(pot('sonsuz')?0:1)*(1-petBonus('energy'))*5.2*(1-.03*XB('dayaniklilik'))*(1-.1*S.up.shoe)*(1-S.kas/100*.3)*(1-(sh.eco||0))*(P.food>0?.5:1)*(P.rocket>0?0:1);
   P.climbing=K.up&&P.y<H&&P.en>0;
   if(K.up&&P.en<=0&&now-P.tiredT>2.5){P.tiredT=now;toast('Yoruldun! Dur, dinlen ya da enerji topla')}
   if(P.climbing){P.y+=sp*dt;P.en=Math.max(0,P.en-drain*dt);P.atStop=-1;
    const nb=BANDS.find(b=>P.prevY<b.y0&&P.y>=b.y0);if(nb){P.y=nb.y0;P.bi=-1;P.biBand=nb;if(now-(P.hintT||0)>2){P.hintT=now;toast('Dikenli gövde! Parlayan dallara tutunarak çık')}}}
   else if(P.atStop>=0){P.en=Math.min(P.enMax,P.en+32*dt);P.hp=Math.min(P.max,P.hp+10*dt)}
   else{P.en=Math.min(P.enMax,P.en+3.5*dt);
    if(Z.slip&&P.y>0&&P.warm<=0&&!own('iceboot')&&!bandAt(P.y)){P.y=Math.max(0,P.y-Z.slip*(1-.4*S.up.glove)*dt)}}
   if(P.atStop<0){if(K.left)P.a+=2.1*dt;if(K.right)P.a-=2.1*dt}
   else{if(K.left)P.a+=1.6*dt;if(K.right)P.a-=1.6*dt}
   // rüzgâr
   if(Z.wind){P.windT-=dt;if(P.windT<=0){P.wind=1.6;P.windDir=Math.random()<.5?-1:1;P.windT=rnd(5,9);toast('Rüzgâr!');beep(120,.4,'sine',.05)}
    if(P.wind>0){P.wind-=dt;if(P.atStop<0&&!P.swing)P.a+=P.windDir*1.1*(1-.35*S.up.glove)*dt}}
   }
  }else P.climbing=false;
  bossGate();P.y=Math.min(P.y,H);
  // duraklar: yukarı çıkarken ya da kayarken yakala
  for(let i=0;i<STOPS.length;i++){const sy=STOPS[i];
   if(!P.hook&&P.atStop<0&&((P.prevY<sy&&P.y>=sy)||(P.prevY>sy&&P.y<=sy))){P.y=sy;P.atStop=i;reachStop(i);break}}
  if(P.y>=H-.01){P.y=H;placePlayer();win();return}
  placePlayer();
  // lav
  if(Z.lava&&!P.hidden&&P.atStop<0&&!S.up.fireboot&&P.shield<=0&&P.spicy<=0){for(const l of lavas){if(P.y+.3>l.y0&&P.y<l.y1&&Math.abs(angDiff(P.a,l.a))<l.w/2+.12){P.hp-=22*dt*(1-.2*S.up.helmet);if(Math.random()<dt*4){flash();beep(90,.1,'sawtooth',.04)}if(P.hp<=0){die();return}}}}
  if(P.atStop>=0&&!P.climbing)poseStand(dt);else poseTree(dt);
 }else if(P.mode==='air'){
  const big=S.up.chute,py0=P.pos.y;
  if(P.jetOn){
   P.fuel-=dt;if(P.fuel<=0){P.fuel=0;P.jetOn=false;toast('Jet yakıtı bitti! Paraşüt ya da wingsuit aç')}
   if(P.jetOn){flyStep(dt,fr);if(Math.random()<(P.pit>.25?.06:.5))puff(P.pos.clone().add(new V3(-Math.cos(P.h)*.3,.3,-Math.sin(P.h)*.3)),.2,-2)}
  }else if(P.wing){
   flyStep(dt,fr);
  }else if(P.chute){
   P.chuteK=Math.min(1,P.chuteK+dt*3);P.vel.y+=(-(2.3-.5*big)-P.vel.y)*Math.min(1,dt*3);
   if(!fr){if(K.left)P.h-=1.8*dt;if(K.right)P.h+=1.8*dt}
   const fs=(K.up&&!fr?7:4)*(1+.2*big),k=Math.min(1,dt*2);P.vel.x+=(Math.cos(P.h)*fs-P.vel.x)*k;P.vel.z+=(Math.sin(P.h)*fs-P.vel.z)*k;
   P.en=Math.min(P.enMax,P.en+1.5*dt);
  }else{
   P.vel.y=Math.max(-25,P.vel.y-(Z.lowg&&P.pos.y<H-3?7:16)*dt);
   if(PB.on)PB.air(dt);else if(!fr&&JOY.en&&JOY.on){const a=Math.atan2(P.pos.z-camera.position.z,P.pos.x-camera.position.x)+Math.atan2(JOY.x,JOY.y);P.vel.x+=Math.cos(a)*6*JOY.mag*dt;P.vel.z+=Math.sin(a)*6*JOY.mag*dt}
    else if(!fr){const c=(K.right?1:0)-(K.left?1:0);P.vel.x+=-Math.sin(P.h)*c*6*dt;P.vel.z+=Math.cos(P.h)*c*6*dt;if(K.up){P.vel.x+=Math.cos(P.h)*5*dt;P.vel.z+=Math.sin(P.h)*5*dt}}
   if(!PB.on&&Math.hypot(P.vel.x,P.vel.z)>.5)P.h+=angDiff(Math.atan2(P.vel.z,P.vel.x),P.h)*Math.min(1,dt*2);
  }
  if(Z.wind&&P.wind>0&&flying())P.wind-=dt;
  else if(Z.wind&&P.wind>0){P.wind-=dt;P.vel.x+=-Math.sin(P.h)*P.windDir*5*dt;P.vel.z+=Math.cos(P.h)*P.windDir*5*dt}
  P.pos.addScaledVector(P.vel,dt);bossGateAir(py0);pushOut();
  // duraklara konma
  const hd=Math.hypot(P.pos.x,P.pos.z);
  for(let i=0;i<STOPS.length;i++){const sy=STOPS[i];if(P.vel.y<0&&py0>=sy&&P.pos.y<=sy&&hd<rAt(sy)+2.5){grabTree(sy);P.atStop=i;reachStop(i);beep(300,.1,'triangle');break}}
  if(P.mode==='air'&&P.vel.y<=0&&P.pos.y>H-60){for(const pl of PLATS){if(py0>=pl.cy-.08&&P.pos.y<=pl.cy+.02&&onPlat(pl,P.pos.x,P.pos.z,.1)){P.pos.y=pl.cy;P.mode='ground';P.vel.set(0,0,0);P.chute=false;P.wing=false;P.jetOn=false;P.dbl=false;player.userData.land=.4;onLand(pl);break}}}
  if(P.mode==='air'){
   if(P.pos.x>SEA_X){if(P.pos.y<=-.3)enterSwim(P.vel.y)}
   else if(P.pos.y<=0&&P.vel.y<=0){P.wing=false;P.jetOn=false;P.dbl=false;const land=-P.vel.y;player.userData.land=Math.min(1,land/12);P.pos.y=0;P.mode='ground';const hc=P.chute;P.chute=false;P.vel.set(0,0,0);
    if(!PB.on&&!hc&&land>11){hurt((land-11)*3,0,0,true);if(P.alive)toast('Ah! Paraşütsüz sert iniş')}else if(!PB.on)toast(S.cp?'Yere indin. Roket seni '+S.cp+' m\'ye uçurur':'Yere indin');beep(200,.12,'triangle')}
  }
  placePlayer();if(P.mode==='air'||P.mode==='ground')poseFree(dt);
 }else if(P.mode==='ride'){rideUpdate(dt);if(P.mode==='ride')P.center.copy(P.pos).y+=1.1}
 else if(P.mode==='drive'){driveUpdate(dt)}
 else if(P.mode==='swim'){swimUpdate(dt,now)}
 else if(P.mode==='down'){downUpdate(dt)}
 else if(P.mode==='carried'){carriedUpdate(dt)}
 else if(P.mode==='ex'){exUpdate(dt);P.center.set(player.position.x,.5,player.position.z)}
 else{
  P.moving=false;P.en=Math.min(P.enMax,P.en+10*dt);
  const frz=RACE&&RACE.t<0;
  if(PB.on){if(P.mode==='ground')PB.move(dt)}else if(!fr&&!frz&&P.mode==='ground'){const jm=JOY.en&&JOY.on?joyTurn(dt):0;P.runs=(JOY.run||JOY.shift)&&P.en>1&&(jm>.3||K.up);if(P.runs)P.en=Math.max(0,P.en-17*dt*(1-.03*XB('dayaniklilik')));if(K.left)P.h-=2.4*dt;if(K.right)P.h+=2.4*dt;if(K.up||jm){const gs=5.5*(P.potSpd>0?1.6:1)*(1+.03*XB('hiz'))*(P.runs?1.5:1)*(jm||1);P.pos.x+=Math.cos(P.h)*gs*dt;P.pos.z+=Math.sin(P.h)*gs*dt;P.moving=true}}
  if(P.pos.y>.05){const sp=supportAt(P.pos.x,P.pos.z,P.pos.y);if(sp){P.pos.x+=sp.dx;P.pos.z+=sp.dz;P.pos.y=sp.cy}else{P.mode='air';const v=P.moving?5.5:0;P.vel.set(Math.cos(P.h)*v,0,Math.sin(P.h)*v);jumpAt=performance.now()}}
  pushOut();placePlayer();poseFree(dt);if(P.mode==='ground'&&P.pos.y<1&&P.pos.x>SEA_X)enterSwim(0);
 }
 carryUpdate(dt,now);
 if(P.kickAnim>0){P.kickAnim-=dt;const k=Math.sin((1-P.kickAnim/.5)*Math.PI);player.userData.limbs.legR.hp.rotation.x=-1.5*k;player.userData.limbs.legR.kn.rotation.x=.2;player.userData.body.rotation.x=-.15*k}
 if(!P.jetOn&&(P.mode==='tree'||P.mode==='ground'||P.mode==='drive'))P.fuel=Math.min(jetMax(),P.fuel+dt*jetMax()/20);
 {const u=player.userData;u.jet.visible=own('jetpack')||own('gjet');u.jetFl.visible=P.jetOn;if(P.jetOn)u.jetFl.scale.set(1,1+Math.random()*.4,1);u.ws.visible=P.wing&&!own('wings');u.gw.visible=own('wings')&&P.mode==='air';if(u.gw.visible){const f=P.wing?Math.sin(now*3)*.15:Math.sin(now*10)*.5;u.gw.userData['w-1'].rotation.y=f;u.gw.userData.w1.rotation.y=-f}
  cosUpdate(u,dt,now,P.moving||P.climbing||P.mode==='air',P.pos);
  if(S.cos.trail&&(P.moving||P.mode==='air'||P.climbing)){trailT-=dt;if(trailT<=0){trailT=.08;sparkle(P.pos.clone().add(new V3(0,.3,0)),S.cos.trail==='tates'?0xff7a1a:0xffe14d,3,.8,.6)}}
  petMeshes.forEach(m=>petFollow(m,P.mode==='tree'?P.center:P.pos,player.rotation.y,dt,now,P.mode));
  const sc=pot('dev')?1.8:pot('kucuk')?.55:1;player.scale.setScalar(player.scale.x+(sc-player.scale.x)*Math.min(1,dt*4))}
 abilHUD();
 // görünüm
 const ch=player.userData.chute;ch.visible=P.mode==='air'&&P.chute;if(ch.visible)ch.scale.setScalar(.2+.8*P.chuteK);
 player.userData.bubble.visible=P.shield>0;if(P.shield>0)player.userData.bubble.material.opacity=.18+Math.sin(now*8)*.06;
 if(PB.on)PB.pose(dt);
 player.userData.shirt.color.set(PB.on?PB.color():fr?0x9fe6ff:P.inv>0&&Math.floor(P.inv*20)%2?0xff6666:sh.col);
 itemsUpdate(dt,now,sh);itemsDraw(now);
 marblesUpdate(dt,now,Z);jetFly(dt,Z);
 if(kuaforPole)kuaforPole.rotation.y+=dt*2;
 // enerji şişeleri
 for(const b of bottles){if(b.got){b.t-=dt;if(b.t<=0){b.got=false;world.add(b.m)}continue}
  if(Math.abs(b.pos.y-P.pos.y)>25)continue;b.m.rotation.y+=dt*2;b.m.position.y=b.pos.y+Math.sin(now*3+b.pos.y)*.08;
  if(b.m.position.distanceTo(P.center)<1){b.got=true;b.t=60;world.remove(b.m);P.en=Math.min(P.enMax,P.en+25);toast('+25 enerji');beep(660,.08,'triangle');setTimeout(()=>beep(990,.1,'triangle'),70)}}
 // bonuslar
 for(const b of bonuses){if(b.got){b.t-=dt;if(b.t<=0){b.got=false;world.add(b.m)}continue}
  if(Math.abs(b.pos.y-P.pos.y)>40)continue;
  b.m.position.y=b.pos.y+Math.sin(now*2+b.pos.x)*.3;b.m.userData.in_.rotation.y+=dt*1.5;b.m.userData.ring.rotation.x=now*1.3;b.m.userData.ring.rotation.y=now*.9;
  if(b.m.position.distanceTo(P.center)<1.3){b.got=true;b.t=45;world.remove(b.m);
   ({bag:()=>S.coins+=15,heart:()=>P.hp=Math.min(P.max,P.hp+30),shield:()=>P.shield=8,magnet:()=>P.magnet=12,rocket:()=>P.rocket=6,energy:()=>P.en=Math.min(P.enMax,P.en+60)})[b.type]();
   toast(BONUS[b.type]);beep(784,.1,'triangle');setTimeout(()=>beep(1175,.15,'triangle'),90)}}
 // tavuklar, roket, duman
 chickenUpdate(dt,now);vehiclesUpdate(dt);arenaUpdate(dt,now);misCheck(dt);if(groundPortal&&P.pos.y<40)groundPortal.children[0].rotation.z+=dt;if(seaMesh&&P.pos.y<60){seaFoam.position.x=115.4+Math.sin(now*.8)*.6;boats.forEach((b,i)=>{b.position.y=.1+Math.sin(now*1.2+i)*.12;b.rotation.z=Math.sin(now+i)*.05})}rocketIdle(dt);smokeUpdate(dt);
 if(nextRing){const b=P.mode==='tree'?bandAt(P.y):null,nx=b&&P.biBand===b?b.br[(P.bi==null?-1:P.bi)+1]:null;nextRing.visible=!!nx&&!P.swing;if(nx){const rr=rAt(nx.y+1.9)+.55;nextRing.position.set(Math.cos(nx.a)*rr,nx.y+1.9,Math.sin(nx.a)*rr);nextRing.rotation.y=-nx.a;nextRing.rotation.x=0;nextRing.scale.setScalar(1+Math.sin(now*6)*.15);nextRing.material.color.setHex(Math.abs(angDiff(P.a,nx.a))<.34?0x7dff5a:0xffe14d)}}
 // ateşler
 merchUpdate(now);
 fires.forEach((f,i)=>{if(Math.abs(stopObjs[i].position.y-P.pos.y)<30){f.scale.set(1+Math.sin(now*13+i)*.12,1+Math.sin(now*17+i*2)*.2,1+Math.cos(now*11+i)*.12)}});
 bossUpdate(dt,now);
 // düşmanlar
 const ey=Math.max(8,Math.min(P.pos.y+14,H+3)),toP=Math.atan2(P.pos.z,P.pos.x);
 const rate=Z.rate*(1-.3*P.pos.y/H)/(1-(sh.hide||0));
 const canThrow=!BS&&!pot('gorunmez')&&P.pos.y>1.5&&P.pos.y<H-2&&P.alive&&!P.hidden&&P.atStop<0&&P.mode!=='down'&&P.mode!=='carried';
 enemies.forEach((e,i)=>{
  const base=P.mode==='tree'?P.a:toP,ta=base+e.off+Math.sin(now/1.5+i*2)*.35;
  e.a+=angDiff(ta,e.a)*Math.min(1,dt*1.2);e.y+=(ey+i%2*1.5-e.y)*Math.min(1,dt*2);
  const er=rAt(e.y);
  if(Z.enemy==='eagle'){const fa=e.a+Math.sin(now*.8+i)*.3,fr2=er+2.2+Math.sin(now*1.3+i)*.6;e.m.position.set(Math.cos(fa)*fr2,e.y+Math.sin(now*2+i)*.6,Math.sin(fa)*fr2);faceOut(e.m,fa);e.m.rotation.x=.25;e.br.visible=false}
  else{e.m.position.set(Math.cos(e.a)*(er+.6),e.y,Math.sin(e.a)*(er+.6));faceOut(e.m,e.a);e.m.rotation.x=.15;e.br.visible=true;
   e.br.position.set(Math.cos(e.a)*(er+.5),e.y-.75,Math.sin(e.a)*(er+.5));e.br.rotation.set(0,-e.a,Math.PI/2)}
  if(BS){e.m.visible=false;e.br.visible=false}else e.m.visible=true;
  e.t-=dt;if(e.t<=0){if(canThrow&&e.m.position.distanceTo(P.center)<32)spawnProj(e);e.t=rate*(.8+Math.random()*.9)+i*.15}
  e.throwAnim=Math.max(0,e.throwAnim-dt);e.m.userData.arm.rotation.x=e.throwAnim>0?-2.4:-.3+Math.sin(now*3.3+i)*.2;
  if(e.m.userData.w1){const f=Math.sin(now*(Z.enemy==='eagle'?6:8)+i)*.55;e.m.userData['w-1'].rotation.z=f;e.m.userData['w1'].rotation.z=-f}
 });
 // atılanlar
 for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.t+=dt;p.vel.y-=6*dt;p.pos.addScaledVector(p.vel,dt);
  tmp.copy(p.pos);if(p.p.wobble)tmp.addScaledVector(p.side,Math.sin(p.t*7)*.5);p.m.position.copy(tmp);
  if(p.m.userData.fish){Q.setFromUnitVectors(DOWN,p.vel.clone().normalize());p.m.quaternion.copy(Q);p.m.userData.tail.rotation.y=Math.sin(p.t*22)*.6}
  else if(p.m.userData.fire){p.m.userData.halo.scale.setScalar(1+Math.sin(p.t*30)*.12+Math.random()*.08);p.m.rotation.y+=dt*4}
  else{p.m.rotation.x+=p.spin*dt;p.m.rotation.z+=p.spin*dt*.7}
  if(!P.hidden&&tmp.distanceTo(P.center)<(.6+p.p.size*.6)*(pot('kucuk')?.5:pot('dev')?1.5:1)){if(!(p.p.glow&&P.spicy>0))hurt(p.p.dmg,p.p.kb,p.p.freeze);world.remove(p.m);projs.splice(i,1);continue}
  if(p.t>6||tmp.y<-.5){world.remove(p.m);projs.splice(i,1)}}
 // ortam: gökyüzü rengi, sis, yıldız, parçacık
 envUpdate(dt);
 cullT-=dt;if(cullT<=0){cullT=.4;const cy=camera.position.y;groundG.visible=cy<300;arenaG.visible=cy>H-300;for(const o of cullList)o.visible=Math.abs(o.userData.cy-cy)<140}
 if(P.pos.y>S.best){S.best=Math.floor(P.pos.y)}
 hudT-=dt;if(hudT<=0){hudT=.1;updHUD()}updAct();updHand();
}
const cA=new THREE.Color(),cB=new THREE.Color(),cF=new THREE.Color();
function envUpdate(dt){
 const y=P.pos.y,zi=zoneAt(y),z=ZONES[zi],nz=ZONES[Math.min(zi+1,ZONES.length-1)];
 const to=zi<ZONES.length-1?nz.from:H+100,blend=Math.max(0,Math.min(1,(y-(to-30))/30));
 cA.set(z.skyT).lerp(cB.set(nz.skyT),blend);sky.material.uniforms.a.value.lerp(cA,Math.min(1,dt*2));
 cA.set(z.skyB).lerp(cB.set(nz.skyB),blend);sky.material.uniforms.b.value.lerp(cA,Math.min(1,dt*2));
 cF.set(z.fog).lerp(cB.set(nz.fog),blend);scene.fog.color.lerp(cF,Math.min(1,dt*2));
 sky.position.copy(camera.position);stars.position.copy(camera.position);
 stars.material.opacity+=(((zi>=2?1:0))-stars.material.opacity)*Math.min(1,dt);
 hemi.color.lerp(cA.set(zi>=3?0xb8c0ff:zi===2?0xc8d0ff:0xffffff),Math.min(1,dt));hemi.groundColor.lerp(cB.set(zi>=2?0x303060:0x445533),Math.min(1,dt));
 const pm=particles.material;pm.color.lerp(cA.set(z.part[0]),Math.min(1,dt*2));pm.size+=(z.part[1]-pm.size)*Math.min(1,dt);
 scene.fog.far+=((zi>=3?520:260)-scene.fog.far)*Math.min(1,dt);
 const pa=particles.geometry.attributes.position,dir=-1,sp=z.part[2],wx=z.wind&&P.wind>0?P.windDir*12:0;
 for(let i=0;i<pa.count;i++){let py=pa.getY(i)+dir*dt*sp,px=pa.getX(i)+wx*dt;if(py<-22)py+=44;if(py>22)py-=44;if(px<-22)px+=44;if(px>22)px-=44;pa.setXY(i,px,py)}
 pa.needsUpdate=true;particles.position.copy(P.pos);
}
const want=new V3(),wantL=new V3();

// ---------- serbest kamera (dokunmatik + fare) ----------
const CAM={yaw:0,pitch:0,zoom:1,ptrs:new Map(),pinch:0};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function camOffUI(){document.body.classList.toggle('camoff',Math.abs(CAM.yaw)>.05||Math.abs(CAM.pitch)>.03||Math.abs(CAM.zoom-1)>.04)}
{const cv=renderer.domElement;cv.style.touchAction='none';
 cv.addEventListener('pointerdown',e=>{if(!running||paused)return;if(e.pointerType==='mouse'&&e.button!==0)return;CAM.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(CAM.ptrs.size===2){const [a,b]=[...CAM.ptrs.values()];CAM.pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
 cv.addEventListener('pointermove',e=>{const q=CAM.ptrs.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
  if(CAM.ptrs.size>=2){const [a,b]=[...CAM.ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(CAM.pinch>10&&d>10)CAM.zoom=cl(CAM.zoom*CAM.pinch/d,.5,1.9);CAM.pinch=d;camOffUI();return}
  const sn=((S.set&&S.set.sens)||1)*.0068;CAM.yaw-=dx*sn;CAM.pitch=cl(CAM.pitch+dy*sn,-.45,1.05);
  if(CAM.yaw>Math.PI)CAM.yaw-=Math.PI*2;if(CAM.yaw<-Math.PI)CAM.yaw+=Math.PI*2;camOffUI()});
 const up=e=>{CAM.ptrs.delete(e.pointerId);if(CAM.ptrs.size<2)CAM.pinch=0};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
 cv.addEventListener('wheel',e=>{if(!running)return;e.preventDefault();CAM.zoom=cl(CAM.zoom*(e.deltaY>0?1.08:.93),.5,1.9);camOffUI()},{passive:false});
 $('camreset').onclick=()=>{CAM.yaw=0;CAM.pitch=0;CAM.zoom=1;camOffUI()};}
const camPiv=new V3(),camOff=new V3(),camFin=new V3(),camTmp=new V3(),Y_AX=new V3(0,1,0);
function camBlocked(x,y,z){if(P.mode==='swim'&&x>112)return y<seaBed(x)+.3;if(y<.35)return true;if(y<H+2&&Math.hypot(x,z)<rAt(Math.max(0,y))+.2)return true;if(y<12&&obInside(x,y,z,.2))return true;if(y<4.4&&Math.abs(x-SHOP_POS.x)<2.9&&Math.abs(z-SHOP_POS.z)<2.4)return true;if(y<3.8&&(Math.hypot(x-PAZAR_POS.x,z-PAZAR_POS.z)<2.6||Math.hypot(x-KUAFOR_POS.x,z-KUAFOR_POS.z)<2.4))return true;return false}
function applyFreeCam(){
 if(P.barber||P.mode==='ex'||P.mode==='ride'||hatch)return false;
 if(P.mode==='tree')camPiv.copy(P.center);else if(P.mode==='drive')camPiv.copy(P.veh.m.position).y+=1.2;else camPiv.copy(P.pos).y+=1.2;
 if(!(Math.abs(CAM.yaw)>.001||Math.abs(CAM.pitch)>.001||Math.abs(CAM.zoom-1)>.001))return true;
 camOff.copy(want).sub(camPiv).applyAxisAngle(Y_AX,CAM.yaw);
 const hd=Math.max(.01,Math.hypot(camOff.x,camOff.z)),L=camOff.length()*CAM.zoom,el=cl(Math.atan2(camOff.y,hd)+CAM.pitch,-.3,1.4),hx=camOff.x/hd,hz=camOff.z/hd;
 want.set(camPiv.x+hx*Math.cos(el)*L,camPiv.y+Math.sin(el)*L,camPiv.z+hz*Math.cos(el)*L);
 camTmp.copy(wantL).sub(camPiv).applyAxisAngle(Y_AX,CAM.yaw);wantL.copy(camPiv).add(camTmp);
 const k=cl(Math.abs(CAM.pitch)*1.5,0,1);wantL.lerp(camPiv,k*.6);return true}

// ---------- lobi, ayarlar, kalite, köylüler ----------
let grassIM=null,QL='mid';
const HOW=[['🌳','Tırman','▲ basılı tut: tırman. ◀ ▶: gövdenin etrafında dön. Tırmanmak ⚡ enerji harcar; her 40 metrede dinlenme durağı var, kayıt alınır.'],
 ['🍌','Topla ve sat','Orman muz, Buz balık, Gökyüzü F-16, Uzay uzaylı aracı, Asteroit kristal, Galaksi yıldız taşı verir. Büyükler daha pahalı. Çanta dolunca Pazar\'da sat.'],
 ['🥚','Yumurtalar ve petler','Köydeki Yumurta Evi\'nde (ya da mağazada) yumurta aç. Olasılıklar açmadan önce yazılı. En fazla 2 pet kuşanılır; aynı petten 3 tane birleşince Parlak olur, bonusu %25 artar.'],
 ['🚗','Köy ve araçlar','Ağacın çevresinde 360° halka yol var: mağaza, pazar, demirci, kuaför, spor parkı her yönde. Dükkânların içine girip satıcılarla konuşabilirsin. Kırmızı ışıkta dur! Arabaya bin: ▲ gaz, ▼ basılı tut: önce fren, sonra geri vites.'],
 ['📷','Kamera','Ekranda boş bir yeri tek parmakla kaydır: kamera karakterin etrafında döner. İki parmakla yakınlaştır. ⟲ ile sıfırla. Bilgisayarda fareyle sürükle, tekerlekle yakınlaştır.'],
 ['👑','Bölge canavarları','Her bölgenin sonunda bir canavar yolu kapatır. Kırmızı şeritten kaç, parlayan topu yakala, Fırlat! ile vur. Yenince geçit açılır ve ödül alırsın.'],
 ['🌊','Deniz','Köyün doğusundaki sahilden denize yürü. ▲ ile yüz, Dal ile dibe in ve incileri topla. Dalarken enerjin azalır.'],
 ['🎯','Paintball','Sahil kenarındaki sahaya git ya da Çanta > Paintball\'a ışınlan. Takımını ve silahını seç, giriş 250 altın. Rakip bayrağı kapıp kendi üssüne getir: 3 bayrak getiren kazanır. Ateş düğmesine basılı tut; bilgisayarda sahaya tıkla, fareyle nişan al, sol tuş ya da F ile ateş et.'],
 ['🪂','Uçuş','Wingsuit ve jetpack\'te joysticki ileri itince kafa aşağı dalar, hızlanırsın. Geri çekince burnun kalkar, topladığın hızla yükselirsin. Wingsuit\'te motor yok: yükseldikçe yavaşlarsın, hız biterse stall olur ve burnun düşer. Hız toplayınca kumanda geri gelir. Yere inmeden önce burnunu kaldır, dalarak çakılırsan canın azalır.'],
 ['🏆','Arena ve görevler','Ağacın tepesinde Zirve Arenası: parkurlar, 1v1 yarış, hayatta kalma. Jetpack, wingsuit, kanca ve kalkan ZİRVE SHOP\'ta.'],
 ['⌨️','Klavye','W/↑ tırman ya da gaz · S/↓ fren/geri · A D/← →: dön · Boşluk ya da E: eylem · Q: al/bırak · J: jet · H: kanca · K: kalkan']];
let howI=0;
function renderHow(){const h=HOW[howI];const pg=$('howpg');pg.innerHTML='';const ic=document.createElement('div');ic.className='ic';ic.textContent=h[0];const tx=document.createElement('div');const t3=document.createElement('h3');t3.textContent=h[1];const pp=document.createElement('p');pp.textContent=h[2];tx.append(t3,pp);pg.append(ic,tx);$('hpn').textContent=(howI+1)+'/'+HOW.length}
$('hprev').onclick=()=>{howI=(howI+HOW.length-1)%HOW.length;renderHow();beep(520,.05,'triangle')};$('hnext').onclick=()=>{howI=(howI+1)%HOW.length;renderHow();beep(620,.05,'triangle')};
let lpFromGame=false;
const onPanel={};function openLP(k){if(onPanel[k])onPanel[k]();document.querySelectorAll('#lpanel .lp').forEach(e=>e.classList.toggle('on',e.dataset.p===k));if(k==='how')renderHow();if(k==='set')renderSet();if(k==='name')$('nick').value=S.nick||'';$('lpanel').classList.add('show');try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)()}if(ac.resume)ac.resume()}catch(e){}beep(660,.06,'triangle')}
function closeLP(){if(onPanel.close)onPanel.close();$('lpanel').classList.remove('show');if(lpFromGame){lpFromGame=false;paused=false;last=performance.now()}}
document.querySelectorAll('[data-lp]').forEach(b=>b.addEventListener('click',()=>openLP(b.dataset.lp)));
$('lpx').onclick=closeLP;$('lpanel').addEventListener('click',e=>{if(e.target===$('lpanel'))closeLP()});
$('nickok').onclick=()=>{S.nick=($('nick').value||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g,'').trim().slice(0,14);save();lobbyInfo();closeLP()};
function openPanel(k){if(running&&!paused){lpFromGame=true;paused=true;releaseKeys()}openLP(k)}
$('nick').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('nickok').click()});
$('gearb').onclick=()=>{if(!running)return;lpFromGame=true;paused=true;releaseKeys();openLP('set')};
function lobbyInfo(){$('lbname').textContent='👤 '+(S.nick||'Oyuncu');$('lbcoins').textContent=S.coins;$('lbpets').textContent='🥚 '+S.petInv.length+' pet'}
function lobbyLeave(){const st=$('start');st.classList.add('leaving');document.body.classList.add('ingame');setTimeout(()=>{st.classList.remove('show','leaving')},450)}
function autoQ(){const mob=matchMedia('(pointer:coarse)').matches,cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||4;if(mob&&(cores<=4||mem<=3))return 'low';if(mob)return 'mid';return 'high'}
function applyQuality(){const q=S.set.q==='auto'?(autoLow?'low':autoQ()):S.set.q;QL=q;
 setPR();
 const sh=q!=='low';if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)})}
 const hq=q==='high'||q==='ultra';renderer.shadowMap.type=hq?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;const ms=q==='ultra'?4096:hq?2048:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 if(grassIM)grassIM.count=q==='low'?4500:q==='mid'?9500:14000;
 rimL.visible=hq;if(lampBulbs)lampBulbs.material.emissiveIntensity=hq?.9:.6;
 NPCS.forEach((n,i)=>n.m.visible=i<(q==='low'?3:5));NCARS.forEach((c,i)=>c.on=i<(q==='low'?2:3));NCARS.forEach(c=>c.m.visible=c.on);
 $('sqinfo')&&($('sqinfo').textContent=S.set.q==='auto'?'Otomatik seçim: '+({low:'Düşük',mid:'Orta',high:'Yüksek',ultra:'Ultra'})[q]:'')}
function renderSet(){$('svol').value=Math.round(S.set.vol*100);$('svolv').textContent=Math.round(S.set.vol*100);$('smus').textContent=S.set.music?'Açık':'Kapalı';$('smus').classList.toggle('on',S.set.music);
 document.querySelectorAll('#sq button').forEach(b=>b.classList.toggle('sel',b.dataset.q===S.set.q));$('ssens').value=Math.round(S.set.sens*100);$('ssensv').textContent=Math.round(S.set.sens*100)+'%';applyQuality()}
$('svol').oninput=e=>{S.set.vol=+e.target.value/100;audioOut();renderSet();save()};$('svol').onchange=()=>beep(660,.1,'triangle');
$('smus').onclick=()=>{S.set.music=!S.set.music;renderSet();save()};
$('sq').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;S.set.q=b.dataset.q;renderSet();save()});
$('ssens').oninput=e=>{S.set.sens=+e.target.value/100;renderSet();save()};
const rimL=new THREE.DirectionalLight(0xbfd8ff,.35);rimL.position.set(-30,25,-40);scene.add(rimL);
// müzik: yumuşak pentatonik arpej
{const NOTES=[262,294,330,392,440,523,587,659],PROG=[[0,2,4],[1,3,5],[0,2,5],[2,4,6]];let mi=0;
 setInterval(()=>{try{if(!ac||!S.set.music||document.hidden||ac.state!=='running')return;const ch=PROG[(mi>>3)%PROG.length],n=NOTES[ch[mi%3]]*(mi%8<4?1:.5);mi++;
  const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=n;g.gain.value=.0001;o.connect(g);g.connect(audioOut());const t=ac.currentTime;g.gain.exponentialRampToValueAtTime(.022,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.start(t);o.stop(t+1.4)}catch(e){}},520)}
// köylüler ve halka yolda dolaşan arabalar (yalnız bu cihazda)
const NPCS=[],NCARS=[];
function buildNPCs(){const shirts=[0xe0322a,0x2fa86a,0xffc83d,0xa855f7,0xff6aa8],hairs=[['kisa',0x2a1a10],['uzun',0x8a5a2a],['afro',0x111111],['atkuyrugu',0xd8b860],['daginik',0x5a3a20]],pets=['sincap','tavsan','papagan','penguen','baykus'];
 for(let i=0;i<5;i++){const m=makePlayer(true);m.rotation.order='YXZ';m.userData.shirt.color.setHex(shirts[i]);setHair(m.userData,hairs[i][0],hairs[i][1]);if(m.userData.pack)m.userData.pack.visible=false;shadowAll(m);m.userData.musc=null;bakeRigid(m);world.add(m);
  const pm=i%2===0?makePetModel(pets[i],false):null;if(pm){pm.userData.slot=0;world.add(pm)}
  NPCS.push({m,pm,a:i/5*Math.PI*2+.4,r:i%2?RING_R-4.4:RING_R+4.6,sp:(i%2?1:-1)*rnd(.035,.05),ph:Math.random()*6,wait:0})}
 [0xd0282a,0xffc83d,0x2a6ad0].forEach((c,i)=>{const m=makeCar(c);world.add(m);NCARS.push({m,a:i/3*Math.PI*2+1,speed:7.5,on:true,v:{type:'car',m,speed:7.5,steer:0,sa:0}})})}
function npcUpdate(dt){if(camera.position.y>70&&P.pos.y>60)return;const t=performance.now()/1000;
 NPCS.forEach(n=>{if(!n.m.visible){if(n.pm)n.pm.visible=false;return}if(n.pm)n.pm.visible=true;n.wait-=dt;const cs=npcCross(n,dt),walking=cs?cs===2:n.wait<=0;if(walking&&!cs){n.a+=n.sp*dt*1.3;if(Math.random()<dt*.05)n.wait=rnd(2,5)}
  const x=Math.cos(n.a)*n.r,z=Math.sin(n.a)*n.r;n.m.position.set(x,0,z);const dir=cs?(n.r1>n.r?n.a:n.a+Math.PI):n.sp>0?n.a+Math.PI/2:n.a-Math.PI/2;n.m.rotation.y+=angDiff(Math.PI/2-dir,n.m.rotation.y)*Math.min(1,dt*9);
  const u=n.m.userData,lm=u.limbs;PK=1-Math.exp(-dt*10);if(walking){n.ph+=dt*7;const s2=Math.sin(n.ph),c2=Math.cos(n.ph);n.m.position.y=Math.abs(c2)*.05;sr(u.body,.06,s2*.08,0);sr(lm.armL.sh,Math.PI+s2*.5,0,.08);sr(lm.armR.sh,Math.PI-s2*.5,0,-.08);sr(lm.armL.el,-.5,0,0);sr(lm.armR.el,-.5,0,0);sr(lm.legL.hp,-s2*.55,0,0);sr(lm.legR.hp,s2*.55,0,0);sr(lm.legL.kn,Math.max(0,-c2)*.9+.08,0,0);sr(lm.legR.kn,Math.max(0,c2)*.9+.08,0,0)}
  else{sr(u.body,0,0,0);sr(u.head,0,Math.sin(t*.5+n.ph)*.4,0);sr(lm.armL.sh,Math.PI-.05,0,.12);sr(lm.armR.sh,Math.PI+.05,0,-.12);sr(lm.armL.el,-.15,0,0);sr(lm.armR.el,-.15,0,0);sr(lm.legL.hp,0,0,-.03);sr(lm.legR.hp,0,0,.03);sr(lm.legL.kn,.04,0,0);sr(lm.legR.kn,.04,0,0)}
  if(n.pm)petFollow(n.pm,n.m.position,n.m.rotation.y,dt,t,'ground')});
 NCARS.forEach(c=>{if(!c.on)return;const rr=RING_R+1.75,ahead=c.a+.12;const ax=Math.cos(ahead)*rr,az=Math.sin(ahead)*rr;let blocked=false;
  const pp=P.mode==='drive'?P.veh.m.position:P.pos;if(Math.hypot(pp.x-ax,pp.z-az)<4.2&&pp.y<2)blocked=true;NCARS.forEach(o=>{if(o!==c&&o.on&&Math.abs(angDiff(o.a,c.a+.1))<.1)blocked=true});if(carStop(c.a))blocked=true;
  const tgt=blocked?0:7.5;c.v.speed+=(tgt-c.v.speed)*Math.min(1,dt*(blocked?4:1.2));c.v.brake=blocked;c.a+=c.v.speed/rr*dt;
  c.m.position.set(Math.cos(c.a)*rr,0,Math.sin(c.a)*rr);const h=c.a+Math.PI/2;c.m.rotation.y=Math.PI/2-h;c.v.sa=.06;vehAnim(c.v,dt)})}
function npcBlock(x,z,rad){for(const c of NCARS){if(!c.on)continue;if(Math.hypot(c.m.position.x-x,c.m.position.z-z)<rad+1.6)return c}return null}
function render(dt){
 if(!running&&$('start').classList.contains('show')){const a=performance.now()/1000*.06;want.set(Math.cos(a)*50,15+Math.sin(a*1.7)*3,Math.sin(a)*50);wantL.set(Math.cos(a+.5)*14,7,Math.sin(a+.5)*14);camPos.lerp(want,Math.min(1,dt*1.5));camLook.lerp(wantL,Math.min(1,dt*1.5));camFin.copy(camPos);camera.position.copy(camPos);camera.lookAt(camLook);sun.position.set(camPos.x+18,40,camPos.z+22);sun.target.position.set(camPos.x*.6,0,camPos.z*.6);envUpdate(dt);seaUpdate(dt);itemsDraw(performance.now()/1000);renderer.render(scene,camera);return}
 if(P.mode==='tree'){camA+=angDiff(P.a,camA)*Math.min(1,dt*6);const st=P.atStop>=0&&!P.climbing;
  const d=rAt(P.y)+(st?8.5:7.9);want.set(Math.cos(camA)*d,P.y+(st?2.6:1.2),Math.sin(camA)*d);
  wantL.set(Math.cos(camA)*R*.4,P.y+(st?1.6:3.6),Math.sin(camA)*R*.4);if(BS){const d2=rAt(P.y)+11;want.set(Math.cos(camA)*d2,P.y+3,Math.sin(camA)*d2);wantL.y=P.y+5.1}}
 else if(P.mode==='drive'){const v=P.veh,fx=Math.cos(v.h),fz=Math.sin(v.h),d={car:9,bike:6.5,horse:7.5}[v.type],hh={car:3.6,bike:2.8,horse:3.4}[v.type];want.set(v.m.position.x-fx*d,v.m.position.y+hh,v.m.position.z-fz*d);wantL.set(v.m.position.x+fx*5,v.m.position.y+1.3,v.m.position.z+fz*5)}
 else if(P.mode==='ride'){const a=P.ride?P.ride.a:0,t=performance.now()/1000;want.set(rocket.position.x+Math.cos(a)*9+Math.cos(a+1.57)*4,rocket.position.y+1.5,rocket.position.z+Math.sin(a)*9+Math.sin(a+1.57)*4);wantL.set(rocket.position.x,rocket.position.y+2.4,rocket.position.z)}
 else if(P.mode==='ex'){const t=performance.now()/1000,m=P.ex.m,a=-.35+Math.sin(t*.25)*.5;want.set(m.x-Math.cos(a)*4.3,1.9,m.z+Math.sin(a)*4.3);wantL.set(m.x,.4,m.z+.1)}
 else{const fx=Math.cos(P.h),fz=Math.sin(P.h),g=P.mode==='ground'||P.mode==='swim'||P.mode==='down'||(P.mode==='carried'&&P.pos.y<3);
  want.set(P.pos.x-fx*(g?7:8.5),P.pos.y+(g?3:3.6),P.pos.z-fz*(g?7:8.5));wantL.set(P.pos.x+fx*4,P.pos.y+(g?1.6:.4),P.pos.z+fz*4);if(flying()&&P.fl){const q=P.fl.g*.72,c=Math.cos(q),n=Math.sin(q);want.set(P.pos.x-fx*8.8*c,P.pos.y-n*8.8+2.7,P.pos.z-fz*8.8*c);wantL.set(P.pos.x+fx*6*c,P.pos.y+n*6+.6,P.pos.z+fz*6*c)}if(talkS&&!P.moving){const q=talkS,dx=q.x-P.pos.x,dz=q.z-P.pos.z,d=Math.hypot(dx,dz)||1;if(d>1){const ux=dx/d,uz=dz/d;want.set(P.pos.x-ux*2.3-uz*1.25,P.pos.y+2.1,P.pos.z-uz*2.3+ux*1.25);wantL.set(q.x,1.35,q.z)}}}
 const fc=PB.on?PB.cam():applyFreeCam();const k=1-Math.exp(-dt*(PB.on?22:CAM.ptrs.size?16:P.mode==='tree'?9:P.mode==='ride'||P.mode==='drive'||P.wing||P.jetOn?6.5:JOY.en&&JOY.on?9:4.5));camPos.lerp(want,k);camLook.lerp(wantL,k);{const my=P.mode==='swim'&&P.dv>.25?-5.7:.6;if(camPos.y<my)camPos.y=my}
 camFin.copy(camPos);if(fc){let lo=0;camTmp.copy(camPos).sub(camPiv);const cln=camTmp.length();for(let i=1;i<=20;i++){const t=i/20;if(t*cln<.9){lo=t;continue}if(camBlocked(camPiv.x+camTmp.x*t,camPiv.y+camTmp.y*t,camPiv.z+camTmp.z*t))break;lo=t}if(lo<1)camFin.copy(camPiv).addScaledVector(camTmp,Math.max(.12,lo-.04))}
 flyHUD(dt);let sx=0,sy=0;if(shake>0){shake-=dt;sx=(Math.random()-.5)*.4;sy=(Math.random()-.5)*.4}
 camera.position.set(camFin.x+sx,camFin.y+sy,camFin.z);camera.lookAt(camLook);
 if(P.barber){const yw=player.rotation.y,fx=Math.sin(yw),fz=Math.cos(yw),land=innerWidth>innerHeight,sx2=land?Math.cos(yw)*.6:0,sz2=land?-Math.sin(yw)*.6:0;camera.position.set(player.position.x+fx*1.9+sx2,player.position.y+1.75,player.position.z+fz*1.7+sz2);camera.lookAt(player.position.x+sx2,player.position.y+(land?1.6:1.35),player.position.z+sz2)}
 sun.position.set(P.pos.x+18,P.pos.y+40,P.pos.z+22);sun.target.position.copy(P.pos);
 if(!running)envUpdate(dt);seaUpdate(dt);
 renderer.render(scene,camera);
 if(hatch){renderer.autoClear=false;renderer.clearDepth();renderer.render(hatchScene,camera);renderer.autoClear=true}
}
function fwUpdate(dt){
 for(let i=fwParts.length-1;i>=0;i--){const f=fwParts[i];f.t+=dt;const a=f.pts.geometry.attributes.position;
  for(let k=0;k<f.vel.length;k++){f.vel[k].y-=(f.grav||4)*dt;a.setXYZ(k,a.getX(k)+f.vel[k].x*dt,a.getY(k)+f.vel[k].y*dt,a.getZ(k)+f.vel[k].z*dt)}a.needsUpdate=true;const lf=f.life||2;f.pts.material.opacity=Math.max(0,1-f.t/lf);if(f.t>lf){if(f.pts.parent)f.pts.parent.remove(f.pts);fwParts.splice(i,1)}}
}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.max(0,Math.min(.05,raw));last=now;perfTick(raw);trafficUpdate();if(player){blink(player.userData,dt);npcUpdate(dt)}if(P.pos.y<60)ringEggs.forEach(q=>{if(q.e){q.e.rotation.y+=dt*.8;q.e.position.y=1.35+Math.sin(now/600+q.ph)*.08}else if(q.fire){q.fire.scale.setScalar(1+Math.sin(now/90)*.15)}});fwUpdate(dt);hatchUpdate(dt);if(PB.tick)PB.tick(dt);if(player){peersUpdate(dt);if(running)sendPresence(dt)}
 if(running&&!paused)step(dt);else if(player&&!running){if(P.mode==='tree'&&P.atStop>=0)poseStand(.1);else if(P.mode==='tree')poseTree(.1);else if(P.mode==='ground'||P.mode==='air')poseFree(.1)}
 if(player){sellersUpdate(dt);speedoUpdate();render(dt)}}


// ---------- çok oyunculu (room) ----------
function nameSprite(txt,sub){const c=document.createElement('canvas');c.width=320;c.height=80;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.55)';
 x.beginPath();if(x.roundRect)x.roundRect(6,6,308,68,26);else x.rect(6,6,308,68);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 30px sans-serif';x.fillText(txt,160,sub?28:41,290);if(sub){x.fillStyle='#ffd23a';x.font='bold 21px sans-serif';x.fillText(sub,160,57,290)}
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,transparent:true}));sp.scale.set(2.5,.625,1);sp.position.y=2.45;return sp}
const cleanName=v=>String(v||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g,'').trim().slice(0,14)||'Oyuncu';
function syncPeers(list){
 const seen=new Set();let n=1;
 for(const pe of list){if(pe.isMe||pe.kind!=='viewer')continue;n++;const pr=pe.presence||{};if(typeof pr.x!=='number'||typeof pr.y!=='number'||typeof pr.z!=='number')continue;seen.add(pe.peer);
  let o=peersMap.get(pe.peer);
  if(!o){const m=makePlayer(true);m.rotation.order='YXZ';addGear(m);m.userData.bubble.visible=false;shadowAll(m);m.userData.chute.traverse(q=>q.castShadow=false);world.add(m);
   o={m,p:pr,name:'',tag:null,pos:new V3(pr.x,pr.y,pr.z),ph:0,last:new V3(pr.x,pr.y,pr.z),spd:0};m.position.copy(o.pos);peersMap.set(pe.peer,o)}
  o.p=pr;const nm=cleanName(pr.n),lb=nm+' · Sv '+Math.max(1,Math.min(60,pr.lv|0)),tt=window.ZT&&ZT.titleOf?ZT.titleOf(pr.ti):'';o.name=nm;if(lb+tt!==o.lab){o.lab=lb+tt;if(o.tag){o.m.remove(o.tag);o.tag.material.map.dispose();o.tag.material.dispose()}o.tag=nameSprite(lb,tt);o.m.add(o.tag)}
  if(typeof pr.sc==='number')o.m.userData.shirt.color.setHex(pr.sc&0xffffff);
  {const hs=HAIRS.some(h=>h.id===pr.hs)?pr.hs:'daginik',hc=typeof pr.hc==='number'?pr.hc&0xffffff:0x2a1a10;if(o.m.userData.hairS!==hs||o.m.userData.hairC!==hc)setHair(o.m.userData,hs,hc)}applyMuscle(o.m.userData,+pr.k||0)}
 for(const [k,o] of peersMap)if(!seen.has(k)){dropBub(o);if(o.tag){o.tag.material.map.dispose();o.tag.material.dispose()}world.remove(o.m);(o.pms||[]).forEach(m=>world.remove(m));peersMap.delete(k)}
 const me=myPeer();
 if(me){for(const [k,o] of peersMap){const pr=o.p;
  if(pr.kick&&pr.kick.to===me&&pr.kick.t!==P.lastKick){P.lastKick=pr.kick.t;if(P.mode==='down')revive(o.name)}
  if(pr.carry&&pr.carry.to===me&&pr.carry.t!==P.escT&&!PB.on&&P.alive&&P.mode!=='down'&&P.mode!=='carried'&&P.mode!=='ride'&&P.mode!=='ex'){P.mode='carried';P.carrier=k;P.carryT=pr.carry.t;P.hidden=false;P.chute=false;if(P.carry)dropCarry();releaseKeys();toast(o.name+' seni kucakladı! İnmek için "İn"')}
  if(P.carry&&P.carry.kind==='peer'&&P.carry.peer===k&&pr.esc===P.carry.t){P.carry=null;toast(o.name+' indi')}}
  if(P.carry&&P.carry.kind==='peer'&&!peersMap.has(P.carry.peer))P.carry=null;
  if(P.mode==='carried'){const o=peersMap.get(P.carrier);if(!o||!o.p.carry||o.p.carry.to!==me)releaseCarried()}}
 $('pcount').textContent=n;$('peers').style.display=n>1?'flex':'none';
}
const pvB=new V3();
// baş üstü mesaj balonu
function dropBub(o){if(!o.bub)return;(o.bub.parent||world).remove(o.bub);o.bub.material.map.dispose();o.bub.material.dispose();o.bub=null}
const myBub={bub:null,bubT:0};
function bubble(peer,txt,emo){const o=peer==null?myBub:peersMap.get(peer);if(!o)return;dropBub(o);txt=String(txt);if(!emo&&txt.length>34)txt=txt.slice(0,33)+'…';
 const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.font='bold '+(emo?84:30)+'px sans-serif';x.textAlign='center';x.textBaseline='middle';if(!emo){const w=Math.min(504,x.measureText(txt).width+44);x.fillStyle='rgba(255,255,255,.95)';x.beginPath();if(x.roundRect)x.roundRect(256-w/2,24,w,64,28);else x.rect(256-w/2,24,w,64);x.fill();x.fillStyle='#14102e'}x.fillText(txt,256,58,480);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,transparent:true}));s.scale.set(4.2,.92,1);s.position.y=3.45;(peer==null?player:o.m).add(s);o.bub=s;o.bubT=emo?3:4.5}
function peersUpdate(dt){if(myBub.bub&&(myBub.bubT-=dt)<=0)dropBub(myBub);
 const t=performance.now()/1000;PK=1-Math.exp(-dt*10);
 for(const o of peersMap.values()){const pr=o.p,u=o.m.userData,lm=u.limbs;if(PB.peerGun)PB.peerGun(o,o.m.position.distanceTo(camera.position));
  o.pos.set(pr.x,pr.y,pr.z);pvB.copy(o.m.position);if(pvB.distanceToSquared(o.pos)>3600)o.m.position.copy(o.pos);else o.m.position.lerp(o.pos,1-Math.exp(-dt*9));o.spd+=(o.m.position.distanceTo(pvB)/Math.max(dt,.001)-o.spd)*Math.min(1,dt*12);const cd=o.m.position.distanceTo(camera.position),far=cd>230;o.m.visible=!far;if(o.far!==far){o.far=far;(o.pms||[]).forEach(m=>m.visible=!far)}if(o.bub&&(o.bubT-=dt)<=0)dropBub(o);if(far)continue;if(o.tag){const k=Math.max(1,Math.min(4,cd/14));o.tag.scale.set(2.5*k,.625*k,1);o.tag.position.y=2.25+.25*k}
  const ry=typeof pr.ry==='number'?pr.ry:0;o.m.rotation.y+=angDiff(ry,o.m.rotation.y)*Math.min(1,dt*10);o.m.rotation.x=pr.md==='swim'&&o.spd>.6?1.4:0;o.m.rotation.z=0;
  u.chute.visible=!!pr.ch;if(pr.ch)u.chute.scale.setScalar(1);
  if(P.carry&&P.carry.kind==='peer'&&peersMap.get(P.carry.peer)===o){o.m.position.copy(player.position).y+=1.42;o.m.rotation.y=player.rotation.y}
  if(!o.chk&&pr.chk){o.chk=makeChicken();o.chk.scale.setScalar(.9);o.m.add(o.chk);o.chk.position.set(0,1.0,.38)}if(o.chk)o.chk.visible=!!pr.chk;
  {const pl=Array.isArray(pr.pets)?pr.pets.slice(0,2).filter(x=>Array.isArray(x)&&PETDEF[x[0]]).map(x=>[x[0],x[1]?1:0]):[];const pk=JSON.stringify(pl);if(pk!==o.pk){(o.pms||[]).forEach(m=>world.remove(m));o.pk=pk;o.pms=pl.map((x,i)=>{const m=makePetModel(x[0],x[1]);m.userData.slot=i;m.position.copy(o.m.position);world.add(m);return m})}if(cd<110)(o.pms||[]).forEach(m=>petFollow(m,o.m.position,o.m.rotation.y,dt,t,pr.md));
   const cs={};if(pr.cos&&typeof pr.cos==='object'){['head','face','back','aura'].forEach(sl=>{const v=pr.cos[sl];if(COS.some(c=>c.id===v&&c.slot===sl))cs[sl]=v})}const ck=JSON.stringify(cs);if(u.cosKey!==ck){if(!u.jet)addFlyGear(o.m);applyCos(u,cs)}if(u.jet){u.jet.visible=!!pr.jt;u.jetFl.visible=!!pr.jt;u.ws.visible=pr.wg===1&&pr.md==='air';u.gw.visible=pr.wg===2&&pr.md==='air'}}
  {const vt=['car','bike','horse'].includes(pr.vh)?pr.vh:null;if(vt!==o.vt){if(o.vm){o.m.remove(o.vm);o.vm=null}o.vt=vt;if(vt){const col=typeof pr.vc==='number'?pr.vc&0xffffff:0xa8d4ee;o.vm=vt==='car'?makeCar(col):vt==='bike'?makeBike(col):makeHorse(col);const sp=o.vm.userData.seat;o.vm.position.set(-sp.x,-(sp.y-(.86-.45)),-sp.z);o.m.add(o.vm)}}
   if(o.vm){o.vv=o.vv||{type:vt,m:o.vm};const vv=o.vv;vv.type=vt;vv.m=o.vm;vv.speed=typeof pr.vs==='number'&&isFinite(pr.vs)?pr.vs:o.spd;vv.sa=typeof pr.va==='number'&&isFinite(pr.va)?Math.max(-.6,Math.min(.6,pr.va)):0;vv.steer=vv.sa/.45;vv.brake=!!(pr.vf&1);vv.rev=!!(pr.vf&2);vehAnim(vv,dt);sr(lm.legL.hp,-1.3,0,vt==='horse'?-.55:-.08);sr(lm.legR.hp,-1.3,0,vt==='horse'?.55:.08);sr(lm.legL.kn,1.3,0,0);sr(lm.legR.kn,1.3,0,0);sr(lm.armL.sh,1.25,0,0);sr(lm.armR.sh,1.25,0,0);continue}}
  if(pr.md==='down'){o.m.rotation.x=-Math.PI/2;o.m.position.y=pr.y+.18;sr(u.body,0,0,0);sr(u.head,0,.6,0);sr(lm.armL.sh,2.2,0,.9);sr(lm.armR.sh,2.6,0,-.7);sr(lm.armL.el,.4,0,0);sr(lm.armR.el,.2,0,0);sr(lm.legL.hp,-.2,0,-.3);sr(lm.legR.hp,-.5,0,.2);sr(lm.legL.kn,.3,0,0);sr(lm.legR.kn,.8,0,0)}
  else if(pr.md==='carried'||pr.cr){poseSit(u,lm,t)}
  else if(pr.md==='tree'&&!pr.st){const s=Math.sin(+pr.ph||0);sr(u.body,.14,s*.07,0);sr(u.head,-.45,0,0);
   [['armL',s,.3],['armR',-s,-.3]].forEach(([n,x,z])=>{sr(lm[n].sh,.42-.32*x,0,z);sr(lm[n].el,.5+.4*(1-x)/2,0,0)});
   [['legL',-s,-.36],['legR',s,.36]].forEach(([n,x,z])=>{const th=-1-.45*x;sr(lm[n].hp,th,0,z);sr(lm[n].kn,-.2-th,0,0)})}
  else if(pr.md==='swim'){const f=o.spd>.6;o.ph+=dt*(f?6:3);const s=o.ph;sr(u.body,0,0,0);sr(u.head,f?-.7:0,0,0);sr(lm.armL.sh,f?1.6+Math.sin(s)*1.4:1.75,0,f?.1:.9);sr(lm.armR.sh,f?1.6-Math.sin(s)*1.4:1.75,0,f?-.1:-.9);sr(lm.legL.hp,Math.sin(s*2)*.3,0,0);sr(lm.legR.hp,-Math.sin(s*2)*.3,0,0)}
  else if(pr.md==='air'||pr.md==='ride'){sr(u.body,.05,0,0);sr(u.head,-.25,0,0);sr(lm.armL.sh,.1,0,.32);sr(lm.armR.sh,.1,0,-.32);sr(lm.armL.el,.15,0,0);sr(lm.armR.el,.15,0,0);
   sr(lm.legL.hp,-.2+Math.sin(t*2)*.2,0,-.05);sr(lm.legR.hp,-.2-Math.sin(t*2)*.2,0,.05);sr(lm.legL.kn,.4,0,0);sr(lm.legR.kn,.4,0,0);
   if(pr.wg||pr.jt){const nx=typeof pr.px==='number'&&isFinite(pr.px)?pr.px:pr.wg?1.5:.3,nz=typeof pr.pz==='number'&&isFinite(pr.pz)?pr.pz:0;o.rx=(o.rx||0)+(nx-(o.rx||0))*(1-Math.exp(-dt*9));o.rz=(o.rz||0)+(nz-(o.rz||0))*(1-Math.exp(-dt*9));o.m.rotation.x=o.rx;o.m.rotation.z=o.rz;if(pr.wg===1){sr(u.head,-.8,0,0);sr(lm.armL.sh,Math.PI-.05,0,.55);sr(lm.armR.sh,Math.PI+.05,0,-.55);sr(lm.armL.el,0,0,0);sr(lm.armR.el,0,0,0);sr(lm.legL.hp,0,0,-.28);sr(lm.legR.hp,0,0,.28);sr(lm.legL.kn,0,0,0);sr(lm.legR.kn,0,0,0)}}else o.rx=o.rz=0}
  else{const mv=o.spd>.6;if(mv)o.ph+=dt*10;const s=Math.sin(o.ph),c=Math.cos(o.ph);sr(u.body,mv?.16:0,0,0);sr(u.head,0,mv?0:Math.sin(t*.4)*.3,0);
   sr(lm.armL.sh,Math.PI+(mv?s*.75:-.05),0,.1);sr(lm.armR.sh,Math.PI-(mv?s*.75:-.05),0,-.1);sr(lm.armL.el,mv?-.9:-.15,0,0);sr(lm.armR.el,mv?-.9:-.15,0,0);
   sr(lm.legL.hp,mv?-s*.75:0,0,-.03);sr(lm.legR.hp,mv?s*.75:0,0,.03);sr(lm.legL.kn,mv?Math.max(0,-c)*1.1+.1:.04,0,0);sr(lm.legR.kn,mv?Math.max(0,c)*1.1+.1:.04,0,0);if(o.gun)PB.arms(lm)}
 }
}
let presT=0;
function sendPresence(dt){
 if(!room)return;presT-=dt;if(presT>0)return;presT=.1;
 const f=v=>Math.round(v*100)/100;
 room.presence({x:f(player.position.x),y:f(player.position.y),z:f(player.position.z),ry:f(player.rotation.y),md:PB.on&&PB.dead?'down':P.mode,st:P.mode==='tree'&&P.atStop>=0&&!P.climbing?1:0,ch:P.mode==='air'&&P.chute?1:0,ph:f(P.phase%100),sc:PB.on?PB.color():shirt().col,...(PB.pres?PB.pres():{}),pets:S.act.map(u=>{const pi=S.petInv.find(q=>q.u===u);return pi?[pi.id,pi.sh]:null}).filter(Boolean),cos:S.cos,jt:P.jetOn?1:0,wg:P.wing?(own('wings')?2:1):0,px:flying()?f(player.rotation.x):null,pz:flying()?f(player.rotation.z):null,vh:P.mode==='drive'?P.veh.type:null,vc:P.mode==='drive'?P.veh.m.userData.col:null,vs:P.mode==='drive'?f(P.veh.speed):0,vf:P.mode==='drive'?(P.veh.brake?1:0)+(P.veh.rev?2:0):0,va:P.mode==='drive'?f(P.veh.sa||0):0,hs:S.hair.s,hc:S.hair.c,cr:P.mode==='carried'?1:0,carry:P.carry&&P.carry.kind==='peer'?{to:P.carry.peer,t:P.carry.t}:null,kick:P.kickTo||null,esc:P.escT||null,chk:P.carry&&P.carry.kind==='chicken'?1:0,k:Math.round(S.kas),n:cleanName(S.nick),lv:S.lvl||1,ti:S.title||null,best:S.best||0}).catch(()=>{});
}
// ---------- taşıma, bayılma, tekme ----------
function poseSit(u,lm,t){sr(u.body,0,0,Math.sin(t*2)*.05);sr(u.head,-.1,Math.sin(t*.8)*.4,0);sr(lm.armL.sh,.4+Math.sin(t*6)*.3,0,.6);sr(lm.armR.sh,.4-Math.sin(t*6)*.3,0,-.6);sr(lm.armL.el,.3,0,0);sr(lm.armR.el,.3,0,0);
 sr(lm.legL.hp,-1.45,0,-.55);sr(lm.legR.hp,-1.45,0,.55);sr(lm.legL.kn,1.5,0,0);sr(lm.legR.kn,1.5,0,0)}
function handState(){
 if(PB.on)return null;
 if(!running||P.mode==='drive'||P.mode==='down'||P.mode==='carried'||P.mode==='ride'||P.mode==='ex')return null;
 if(P.carry)return P.carry.kind==='chicken'?['Tavuğu bırak','drop']:['Arkadaşı indir','drop'];
 if(P.mode==='ground'){if(nearChicken())return['Tavuğu al',''];if(nearLivePeer())return['Arkadaşı al','']}
 return null;
}
let lastHand='';function updHand(){const st=handState(),k=st?st.join():'';if(k===lastHand)return;lastHand=k;const b=$('hand');if(!st){b.style.display='none';return}b.style.display='block';b.textContent=st[0];b.className=st[1]}
function hand(){
 if(PB.on)return;
 if(!running||paused||!P.alive)return;
 if(P.carry){dropCarry();return}
 if(P.mode!=='ground')return;
 const c=nearChicken();if(c){c.held=true;P.carry={kind:'chicken',c};toast('Tavuğu kucakladın! Mağazaya götür ya da bırak');beep(660,.08,'triangle');return}
 const pk=nearLivePeer();if(pk){P.carry={kind:'peer',peer:pk,t:Date.now()};const o=peersMap.get(pk);toast((o?o.name:'Arkadaşını')+' omzuna aldın!');beep(520,.1,'triangle')}
}
{const b=$('hand');let tt=0;b.addEventListener('touchstart',e=>{e.preventDefault();tt=Date.now();hand()},{passive:false});b.addEventListener('click',()=>{if(Date.now()-tt<600)return;hand()})}
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;if(e.code==='KeyQ'&&!e.repeat)hand()});
function dropCarry(){
 if(!P.carry)return;
 if(P.carry.kind==='chicken'){const c=P.carry.c;c.held=false;c.m.position.set(P.pos.x+Math.cos(P.h)*1.2,0,P.pos.z+Math.sin(P.h)*1.2);c.m.rotation.set(0,c.m.rotation.y,0);c.run=1;c.h=P.h;if(P.pos.y>2){c.m.position.y=0}}
 P.carry=null;beep(400,.08,'triangle');
}
const hv=new V3();
function carryUpdate(dt,now){
 if(!P.carry){return}
 const u=player.userData,lm=u.limbs;
 if(P.carry.kind==='chicken'){const c=P.carry.c;const inTree=P.mode==='tree';
  hv.set(0,inTree?1.25:1.02,inTree?-.42:.36);player.localToWorld(hv);c.m.position.copy(hv);c.m.rotation.y=player.rotation.y+(inTree?Math.PI:0);c.m.rotation.x=0;
  if(!inTree&&P.mode!=='ex'){sr(lm.armL.sh,1.25,0,-.25);sr(lm.armR.sh,1.25,0,.25);sr(lm.armL.el,.9,0,0);sr(lm.armR.el,.9,0,0)}}
 else{if(P.mode==='ground'||P.mode==='air'){sr(lm.armL.sh,.25,0,.35);sr(lm.armR.sh,.25,0,-.35);sr(lm.armL.el,1.2,0,0);sr(lm.armR.el,1.2,0,0)}}
}
function carriedUpdate(dt){
 const o=peersMap.get(P.carrier);if(!o){releaseCarried();return}
 P.pos.copy(o.m.position).y+=1.42;P.h=Math.PI/2-o.m.rotation.y;P.center.copy(P.pos).y+=.6;
 player.position.copy(P.pos);player.rotation.set(0,o.m.rotation.y,0);PK=1-Math.exp(-dt*10);poseSit(player.userData,player.userData.limbs,performance.now()/1000);
 P.en=Math.min(P.enMax,P.en+6*dt);
}
function leaveCarry(){P.escT=P.carryT;releaseCarried();toast('Aşağı atladın')}
function releaseCarried(){P.mode=P.pos.y>2?'air':'ground';if(P.mode==='air'){P.vel.set(0,3,0);P.chute=false;jumpAt=performance.now()}else{P.pos.y=0}P.carrier=null;player.rotation.x=0}
let merchNpc=null,merchIdx=-1;
function merchUpdate(now){const i=merchantStop();if(i!==merchIdx){merchIdx=i;if(!merchNpc){merchNpc=new THREE.Group();const rb=new THREE.Mesh(new THREE.ConeGeometry(.45,1.5,12),new THREE.MeshStandardMaterial({color:0x5a2a8a,roughness:.8}));rb.position.y=.75;merchNpc.add(rb);const hd=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshStandardMaterial({color:0xe9b48a}));hd.position.y=1.6;merchNpc.add(hd);const ht=new THREE.Mesh(new THREE.ConeGeometry(.28,.6,12),new THREE.MeshStandardMaterial({color:0x3a1a6a}));ht.position.y=2;merchNpc.add(ht);const orb=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),new THREE.MeshBasicMaterial({color:0x8ae8ff}));orb.position.set(.35,1.1,.2);merchNpc.add(orb);merchNpc.userData.orb=orb;merchNpc.add(nameSprite('Gizemli tüccar'));world.add(merchNpc)}
 const y=STOPS[i],a=Math.PI/2-1.9,r0=rAt(y)+1.6;merchNpc.position.set(Math.cos(a)*r0,y,Math.sin(a)*r0);merchNpc.rotation.y=Math.PI/2-a}
 if(merchNpc)merchNpc.userData.orb.position.y=1.1+Math.sin(now*3)*.08;
 if(P.mode==='tree'&&P.atStop===merchIdx&&!merchSeen){merchSeen=true;toast('Gizemli tüccar bu durakta! Durak mağazasına gir')}if(P.atStop!==merchIdx)merchSeen=false}
let merchSeen=false;
function bagLoss(){if(!bagCount())return;if(S.ins>0){S.ins--;toast('Çanta sigortası eşyalarını korudu');return}let lost=0;KIND_IDS.forEach(k=>[0,1,2].forEach(z=>{const q=Math.floor(S.bag[k][z]*.25);S.bag[k][z]-=q;lost+=q}));if(lost)toast('Bayılınca çantandan '+lost+' eşya düştü. Sigorta alırsan korunur');save()}
function goDown(){
 P.hp=0;P.alive=true;P.mode='down';P.down=true;P.hidden=false;P.chute=false;P.vel.set(0,0,0);releaseKeys();P.downT=0;
 let y=0;if(P.pos.y>1){for(const sy of STOPS)if(sy<=P.pos.y+.01)y=sy}
 if(y>0){const a=Math.atan2(P.pos.z,P.pos.x),r=rAt(y)+1.3;P.pos.set(Math.cos(a)*r,y,Math.sin(a)*r)}else{const a=Math.atan2(P.pos.z,P.pos.x),d=Math.max(Math.hypot(P.pos.x,P.pos.z),rAt(0)+1.4);P.pos.set(Math.cos(a)*d,0,Math.sin(a)*d)}
 P.h=Math.atan2(P.pos.z,P.pos.x);$('downov').style.display='block';$('downb').style.display='none';beep(160,.4,'sawtooth',.06);shake=.5;
}
function downUpdate(dt){
 P.downT+=dt;if(P.downT>45)$('downb').style.display='inline-block';
 if(peersMap.size===0&&P.downT>3)$('downb').style.display='inline-block';
 PK=1-Math.exp(-dt*6);const u=player.userData,lm=u.limbs;player.position.copy(P.pos);player.position.y+=.18;player.rotation.set(-Math.PI/2,Math.PI/2-P.h,0);
 sr(u.body,0,0,0);sr(u.head,0,.6,0);sr(lm.armL.sh,2.2,0,.9);sr(lm.armR.sh,2.6,0,-.7);sr(lm.armL.el,.4,0,0);sr(lm.armR.el,.2,0,0);sr(lm.legL.hp,-.2,0,-.3);sr(lm.legR.hp,-.5,0,.2);sr(lm.legL.kn,.3,0,0);sr(lm.legR.kn,.8,0,0);
 if(Math.random()<dt*2)sparkle(P.pos.clone().add(new V3(0,.6,0)),0xffe14d,3,.6,.8);
 P.center.copy(P.pos).y+=.3;
}
function revive(by){P.mode=P.pos.y>.5?'tree':'ground';P.down=false;P.hp=P.max*.5;P.en=Math.max(P.en,P.enMax*.5);P.inv=2.5;player.rotation.x=0;$('downov').style.display='none';
 if(P.mode==='tree'){grabTree(P.pos.y)}player.userData.yaw=Math.PI/2-P.h;
 toast((by||'Bir arkadaşın')+' seni tekmeyle kaldırdı!');beep(523,.12,'triangle');setTimeout(()=>beep(784,.15,'triangle'),110);sparkle(P.pos.clone().add(new V3(0,1,0)),0x7dff5a,30,3,1)}
function kickPeer(k){const o=peersMap.get(k);if(!o)return;P.kickTo={to:k,t:Date.now()};P.kickAnim=.5;
 if(P.mode==='ground'){P.h=Math.atan2(o.m.position.z-P.pos.z,o.m.position.x-P.pos.x)}
 sparkle(o.m.position.clone().add(new V3(0,.5,0)),0xffffff,20,3,.7);beep(180,.12,'square',.07);toast(o.name+' kalk artık!')}
$('downb').onclick=()=>{respawn()};
// ================= EK PAKET: akıcılık, canavarlar, satıcılar, trafik, deniz =================
// ---------- ağ birleştirme (daha az çizim çağrısı) ----------
function dynSet(root){const s=new Set();const walk=(v,d)=>{if(!v||d>4||typeof v!=='object')return;if(v.isObject3D||v.isMaterial){s.add(v);return}if(v.isVector3||v.isBufferGeometry||v.isColor)return;if(Array.isArray(v))v.forEach(q=>walk(q,d+1));else for(const k in v)walk(v[k],d+1)};root.traverse(o=>walk(o.userData,0));return s}
function bakeKey(o,dyn){
 const m=o.material;if(!m||Array.isArray(m)||m.transparent||m.vertexColors||o.isInstancedMesh||o.isSprite||m.isShaderMaterial||o.userData.nb)return null;
 const sh=(o.castShadow?1:0)+'|'+(o.receiveShadow?1:0);if(dyn&&dyn.has(m))return 'M|'+m.uuid+'|'+sh;
 return [m.type,m.side,m.flatShading?1:0,m.emissive?m.emissive.getHex():0,m.emissiveIntensity||1,m.map?m.map.uuid:0,m.roughness!=null?Math.round(m.roughness*3):'',m.metalness!=null?Math.round(m.metalness*2):'',m.shininess!=null?Math.round(m.shininess/60):'',m.fog?1:0,sh].join('|')}
function mergeMeshes(list,mats,key){
 const same=key[0]==='M'&&key[1]==='|',mp=!!list[0].material.map;let n=0;const gs=list.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();n+=g.attributes.position.count;return g});
 const p=new Float32Array(n*3),nr=new Float32Array(n*3),c=same?null:new Float32Array(n*3),u=mp?new Float32Array(n*2):null;let k=0;
 gs.forEach((g,i)=>{if(!g.attributes.normal)g.computeVertexNormals();g.applyMatrix4(mats[i]);const cnt=g.attributes.position.count;p.set(g.attributes.position.array,k*3);nr.set(g.attributes.normal.array,k*3);
  if(c){const q=list[i].material.color;for(let j=0;j<cnt;j++){c[(k+j)*3]=q.r;c[(k+j)*3+1]=q.g;c[(k+j)*3+2]=q.b}}
  if(u&&g.attributes.uv)u.set(g.attributes.uv.array,k*2);k+=cnt;g.dispose()});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(nr,3));if(c)G.setAttribute('color',new THREE.BufferAttribute(c,3));if(u)G.setAttribute('uv',new THREE.BufferAttribute(u,2));
 let mt=list[0].material;if(!same){mt=mt.clone();mt.color.setHex(0xffffff);mt.vertexColors=true}
 const m=new THREE.Mesh(G,mt);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;return m}
// her hareketli parçanın kendi içindeki sabit parçaları tek ağa indirir
function bakeRigid(root,o){
 o=o||{};const dyn=dynSet(root),par=[];root.traverse(q=>par.push(q));const skip=new Set();if(o.skip)o.skip.traverse(q=>skip.add(q));
 for(const g of par){if(skip.has(g)||!g.children.length)continue;const B={};
  for(const c of g.children){if(!c.isMesh||c.children.length||!c.visible||dyn.has(c))continue;const k=bakeKey(c,dyn);if(!k)continue;c.updateMatrix();if(c.matrix.determinant()<=0)continue;(B[k]=B[k]||[]).push(c)}
  for(const k in B){const L=B[k];if(L.length<2)continue;const m=mergeMeshes(L,L.map(c=>c.matrix),k);L.forEach(c=>g.remove(c));g.add(m)}}
 return root}
// hareketsiz çevreyi hücrelere bölerek birleştirir
function bakeStatic(root,skip,cell){
 root.updateMatrixWorld(true);const B={},rm=[];
 (function walk(o){if(skip.has(o)||!o.visible||o.userData.nb)return;if(o.isMesh&&o!==root){const k=bakeKey(o);if(k&&o.matrixWorld.determinant()>0){const e=o.matrixWorld.elements,ck=cell?Math.floor(e[12]/cell)+','+Math.floor(e[14]/cell)+'#':'';const kk=ck+k;(B[kk]=B[kk]||{k,l:[]}).l.push(o)}}
  o.children.forEach(walk)})(root);
 for(const kk in B){const {k,l}=B[kk];if(l.length<2)continue;const m=mergeMeshes(l,l.map(c=>c.matrixWorld),k);l.forEach(c=>rm.push(c));root.add(m)}
 rm.forEach(c=>{if(c.children.length){c.geometry=new THREE.BufferGeometry();c.visible=true}else if(c.parent)c.parent.remove(c)})}
function optimizeWorld(){
 const sk=new Set([kuaforPole,groundPortal,seaMesh,seaFoam,nextRing,grassIM,seaG,...boats,...ringMeshes,...vehicles.map(v=>v.m),...chickens.map(c=>c.m),...ringEggs.map(q=>q.e||q.fire),...SELLERS.map(s=>s.m)].filter(Boolean));
 bakeStatic(groundG,sk,45);
 // ağaç gövdesindeki dallar: 40 metrelik dilimler
 const keep=new Set([...stopObjs,...bottles.map(b=>b.m)]),sl={};for(let i=cullList.length-1;i>=0;i--){const o=cullList[i];if(keep.has(o))continue;cullList.splice(i,1);const k=Math.floor(o.userData.cy/40);(sl[k]=sl[k]||new THREE.Group()).add(o)}
 for(const k in sl){bakeStatic(sl[k],new Set(),0);world.add(cull(sl[k],(+k+.5)*40))}
 stopObjs.forEach(g=>bakeRigid(g));
}
// toplanan şeylerin yalnız yakındakileri çizilir
const itCnt={};
function itemsDraw(now){
 for(const k of KIND_IDS)itCnt[k]=0;const cy=running?P.pos.y:0;
 for(const it of items){if(it.got||Math.abs(it.pos.y-cy)>42)continue;
  const sc=SIZE_SC[it.size];dummy.position.copy(it.pos);dummy.position.y+=Math.sin(now*2+it.ph)*.08;
  if(it.kind==='f16'||it.kind==='ufo')dummy.rotation.set(Math.sin(now+it.ph)*.15,now*.8+it.ph,Math.sin(now*1.3+it.ph)*.3);else if(it.kind==='yildiz')dummy.rotation.set(0,now*1.2+it.ph,0);else if(it.kind==='balik')dummy.rotation.set(0,now*1.5+it.ph,Math.sin(now*6+it.ph)*.25);else dummy.rotation.set(0,now*2+it.ph,0);
  dummy.scale.setScalar(sc*(1+Math.sin(now*4+it.ph)*.04));dummy.updateMatrix();itemIM[it.kind].setMatrixAt(itCnt[it.kind]++,dummy.matrix)}
 for(const k of KIND_IDS){const im=itemIM[k];im.count=itCnt[k];im.visible=itCnt[k]>0;im.instanceMatrix.needsUpdate=true}}
// kare hızı düşerse çözünürlüğü kendiliğinden ayarlar
let fE=16,fT=0,dynS=1,fUp=0;
function perfTick(raw){
 if(S.set.q!=='auto'||!running||paused||document.hidden||raw>.3||raw<=0)return;fE+=(raw*1000-fE)*.05;fT+=raw;if(fT<2.5)return;
 if(fE>23&&dynS>.6){dynS=Math.max(.6,dynS-.13);fT=0;setPR()}else if(fE>30&&renderer.shadowMap.enabled&&dynS<=.6){fT=0;autoLow=true;applyQuality()}else if(fE<17.2&&dynS<1&&fT>15&&fUp<2){dynS=Math.min(1,dynS+.13);fUp++;fT=0;setPR()}}
let autoLow=false;
function setPR(){const q=QL,b=q==='low'?Math.min(devicePixelRatio,1):q==='mid'?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,q==='ultra'?3:2);renderer.setPixelRatio(b*(S.set.q==='auto'?dynS:1));renderer.setSize(Math.max(1,innerWidth),Math.max(1,innerHeight))}

// ---------- geometri yardımcıları ----------
// kıvrımlı gövde: P=[[y,z,rx,ry],...] (YZ düzleminde ilerler)
function loft(P0,seg,mat){
 seg=seg||12;const c=new THREE.CatmullRomCurve3(P0.map(p=>new V3(0,p[0],p[1]))),n=P0.length*3,pos=[],idx=[];
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),tg=c.getTangent(t),f=t*(P0.length-1),k=Math.min(P0.length-2,Math.floor(f)),w=f-k,e=w*w*(3-2*w),rx=P0[k][2]+(P0[k+1][2]-P0[k][2])*e,ry=P0[k][3]+(P0[k+1][3]-P0[k][3])*e;
  for(let j=0;j<seg;j++){const a=j/seg*Math.PI*2,q=Math.sin(a)*ry;pos.push(Math.cos(a)*rx,p.y+tg.z*q,p.z-tg.y*q)}}
 for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,d=a+seg,e=b+seg;idx.push(a,b,d,b,e,d)}
 const s=pos.length/3,p0=P0[0],p1=P0[P0.length-1];pos.push(0,p0[0],p0[1],0,p1[0],p1[1]);for(let j=0;j<seg;j++){idx.push(s,(j+1)%seg,j);idx.push(s+1,n*seg+j,n*seg+(j+1)%seg)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 {const pa=g.attributes.position,na=g.attributes.normal;let d=0;const m=c.getPoint(.5);for(let j=0;j<seg;j++){const i=Math.round(n/2)*seg+j;d+=pa.getX(i)*na.getX(i)}if(d<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}}
 return new THREE.Mesh(g,mat)}
// ---------- bisiklet ----------
function makeBike(col){
 const g=new THREE.Group(),F=new THREE.MeshStandardMaterial({color:col,roughness:.28,metalness:.35}),K=new THREE.MeshStandardMaterial({color:0x17181b,roughness:.75}),C=new THREE.MeshStandardMaterial({color:0xd9dee4,metalness:.85,roughness:.25}),W=new THREE.MeshStandardMaterial({color:0xf4efe2,roughness:.6}),L=new THREE.MeshStandardMaterial({color:0x8a4f26,roughness:.6});
 const tube=(par,a,b,r,mat,r2)=>{const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r2||r,r,d.length(),10),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());par.add(m);return m};
 const add=(par,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m};const V=(x,y,z)=>new V3(x,y,z);
 const wheel=par=>{const w=new THREE.Group();par.add(w);add(w,new THREE.TorusGeometry(.315,.034,10,36),K,0,0,0).rotation.y=Math.PI/2;add(w,new THREE.TorusGeometry(.312,.022,6,36),W,.016,0,0).rotation.y=Math.PI/2;add(w,new THREE.TorusGeometry(.278,.013,6,32),C,0,0,0).rotation.y=Math.PI/2;
  const hb=add(w,new THREE.CylinderGeometry(.03,.03,.1,12),C,0,0,0);hb.rotation.z=Math.PI/2;for(let k=0;k<9;k++){const s=add(w,new THREE.CylinderGeometry(.004,.004,.55,3),C,(k%2?.012:-.012),0,0);s.rotation.x=k/9*Math.PI}return w};
 const fender=(par,y,z,a0,len)=>{const m=add(par,new THREE.TorusGeometry(.375,.03,6,18,len),F,0,y,z);m.rotation.set(0,-Math.PI/2,0);m.rotation.order='YZX';m.rotation.z=a0;m.scale.z=1.7;return m};
 const wheels=[];const RW=V(0,.35,-.56),BB=V(0,.36,-.06),ST=V(0,.82,-.22),HT=V(0,.9,.36),HB=V(0,.76,.4);
 const rw=wheel(g);rw.position.copy(RW);wheels.push({w:rw,front:false});
 [-1,1].forEach(s=>{tube(g,V(s*.055,.35,-.56),V(s*.03,.36,-.08),.012,F);tube(g,V(s*.055,.35,-.56),V(s*.02,.8,-.22),.011,F)});
 tube(g,BB,ST,.021,F);tube(g,ST,HT,.02,F);tube(g,BB,HB,.024,F);tube(g,HB,HT,.028,F);tube(g,ST,V(0,.95,-.265),.014,C);
 fender(g,.35,-.56,.5,2.4);
 // sele
 {const s=add(g,new THREE.SphereGeometry(.12,16,10),L,0,.985,-.31);s.scale.set(.85,.32,.95);const n=add(g,new THREE.SphereGeometry(.07,12,8),L,0,.985,-.17);n.scale.set(.6,.4,1.8);[-1,1].forEach(q=>{const sp=add(g,new THREE.TorusGeometry(.022,.006,5,12),C,q*.045,.945,-.33);sp.rotation.x=Math.PI/2})}
 // zincir ve aynakol
 {const cv=add(g,new THREE.TorusGeometry(.085,.012,6,24),C,-.05,.36,-.06);cv.rotation.y=Math.PI/2;tube(g,V(-.05,.442,-.06),V(-.05,.385,-.56),.006,K);tube(g,V(-.05,.278,-.06),V(-.05,.315,-.56),.006,K)}
 const crank=new THREE.Group();crank.position.copy(BB);g.add(crank);[-1,1].forEach(s=>{const a=add(crank,new THREE.BoxGeometry(.018,.17,.026),C,s*.08,s*.085,0);const p=add(crank,new THREE.BoxGeometry(.1,.022,.075),K,s*.135,s*.17,0)});
 for(let k=0;k<5;k++){const s=add(crank,new THREE.BoxGeometry(.008,.085,.014),C,-.05,0,0);s.geometry.translate(0,.04,0);s.rotation.x=k/5*Math.PI*2}
 // arka bagaj, stop, park ayağı
 add(g,new THREE.BoxGeometry(.16,.014,.34),C,0,.765,-.55);[-1,1].forEach(s=>tube(g,V(s*.06,.35,-.56),V(s*.07,.76,-.62),.006,C));add(g,new THREE.BoxGeometry(.07,.05,.03),new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0x8a0a0a}),0,.7,-.945+.2);tube(g,V(.05,.34,-.12),V(.15,.05,-.2),.009,C);
 // gidon takımı (döner)
 const fork=new THREE.Group();fork.position.copy(HB);g.add(fork);const f0=V(0,-.41,.17);
 const fw=wheel(fork);fw.position.copy(f0);wheels.push({w:fw,front:true});
 [-1,1].forEach(s=>{tube(fork,V(s*.05,-.05,0),V(s*.055,-.26,.07),.015,F);tube(fork,V(s*.055,-.26,.07),V(s*.055,-.41,.17),.014,F,.01)});add(fork,new THREE.BoxGeometry(.13,.03,.05),F,0,-.045,0);
 fender(fork,f0.y,f0.z,.75,1.75);
 tube(fork,V(0,.1,-.03),V(0,.27,-.07),.014,C);
 [-1,1].forEach(s=>{tube(fork,V(0,.27,-.07),V(s*.14,.31,-.05),.012,C);tube(fork,V(s*.14,.31,-.05),V(s*.25,.31,-.14),.012,C);tube(fork,V(s*.25,.31,-.14),V(s*.27,.3,-.27),.018,L);tube(fork,V(s*.24,.3,-.08),V(s*.265,.275,-.2),.005,C)});
 {const b=add(fork,new THREE.SphereGeometry(.03,12,8,0,7,0,1.6),C,-.13,.325,-.05);const l=add(fork,new THREE.CylinderGeometry(.045,.03,.06,14),C,0,.2,.05);l.rotation.x=Math.PI/2;const gl=add(fork,new THREE.CircleGeometry(.04,14),new THREE.MeshStandardMaterial({color:0xfffbe0,emissive:0xb0a060}),0,.2,.082)}
 // hasır sepet
 {const B=new THREE.MeshStandardMaterial({color:0xc08a4a,roughness:.9});for(let k=0;k<5;k++){const y=.06+k*.045,s=.85+k*.045;[[0,.1,.3,.012],[0,-.1,.3,.012]].forEach(q=>add(fork,new THREE.BoxGeometry(q[2]*s,.02,.014),B,0,y,.2+q[1]*s));[-1,1].forEach(q=>add(fork,new THREE.BoxGeometry(.014,.02,.2*s),B,q*.15*s,y,.2))}
  for(let k=0;k<6;k++)[-1,1].forEach(q=>add(fork,new THREE.BoxGeometry(.012,.2,.012),B,-.13+k*.052,.15,.2+q*.094));add(fork,new THREE.BoxGeometry(.25,.014,.17),B,0,.05,.2);
  [[-.06,0xe0322a],[.03,0xffc83d],[.08,0xe0322a]].forEach((q,i)=>add(fork,new THREE.SphereGeometry(.045,10,8),new THREE.MeshStandardMaterial({color:q[1],roughness:.4}),q[0],.1,.17+i*.03))}
 shadowAll(g);g.userData={type:'bike',wheels,crank,fork,seat:new V3(0,.66,-.24),max:9.5,acc:5,brk:12,rev:2.2,turn:2.2,r:.35,col};return bakeRigid(g)}
// ---------- at ----------
function makeHorse(col){
 const g=new THREE.Group(),c0=new THREE.Color(col),lum=(c0.r+c0.g+c0.b)/3,B=new THREE.MeshStandardMaterial({color:col,roughness:.62}),Dk=new THREE.MeshStandardMaterial({color:lum>.6?0xb8a890:0x1c120c,roughness:.85}),Mz=new THREE.MeshStandardMaterial({color:c0.clone().multiplyScalar(.45),roughness:.8}),Wh=new THREE.MeshStandardMaterial({color:0xf2ece2,roughness:.8}),Hf=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.5}),Le=new THREE.MeshStandardMaterial({color:0x6a3216,roughness:.5}),Mt=new THREE.MeshStandardMaterial({color:0xd8c070,metalness:.8,roughness:.3});
 const add=(par,geo,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(sx)m.scale.set(sx,sy,sz);par.add(m);return m};
 const body=new THREE.Group();body.position.y=1.25;g.add(body);
 body.add(loft([[.1,-1.0,.03,.04],[.13,-.93,.2,.22],[.1,-.7,.31,.34],[.03,-.35,.315,.32],[-.03,.05,.33,.345],[0,.4,.31,.36],[.05,.66,.25,.33],[.08,.84,.1,.15]],18,B));
 [-1,1].forEach(s=>{add(body,new THREE.SphereGeometry(.24,14,10),B,s*.16,.02,-.66,.75,1.25,1);add(body,new THREE.SphereGeometry(.2,14,10),B,s*.16,-.02,.5,.7,1.35,.95)});
 const neckG=new THREE.Group();neckG.position.set(0,.2,.6);body.add(neckG);
 neckG.add(loft([[-.22,-.12,.2,.28],[.1,.08,.165,.27],[.4,.24,.125,.2],[.66,.36,.1,.15],[.82,.42,.085,.11]],14,B));
 const head=new THREE.Group();head.position.set(0,.8,.42);neckG.add(head);
 head.add(loft([[.1,-.09,.05,.06],[.07,0,.11,.135],[-.01,.14,.108,.135],[-.12,.28,.08,.095],[-.21,.4,.072,.08]],14,B));
 head.add(loft([[-.19,.375,.073,.082],[-.24,.44,.075,.078],[-.28,.5,.05,.05]],12,Mz));
 if(lum<.5){const bl=add(head,new THREE.BoxGeometry(.045,.3,.02),Wh,0,-.01,.265);bl.rotation.x=-.72;bl.position.set(0,.02,.245)}
 [-1,1].forEach(s=>{const e=add(head,new THREE.ConeGeometry(.04,.16,8),B,s*.06,.2,-.03,1,1,.6);e.rotation.z=-s*.18;add(head,new THREE.SphereGeometry(.027,10,8),new THREE.MeshStandardMaterial({color:0x0a0605,roughness:.1}),s*.1,.03,.13);add(head,new THREE.SphereGeometry(.013,6,5),Hf,s*.045,-.22,.485)});
 // dizgin
 {const n=add(head,new THREE.TorusGeometry(.1,.011,6,20),Le,0,-.09,.29,.95,1.05,1);n.rotation.x=.85;const h2=add(head,new THREE.TorusGeometry(.13,.011,6,20),Le,0,.06,.02,.9,1.12,1);h2.rotation.x=.4;[-1,1].forEach(s=>{const st=add(head,new THREE.BoxGeometry(.01,.02,.3),Le,s*.1,-.01,.16);st.rotation.x=.5;add(head,new THREE.TorusGeometry(.02,.005,5,12),Mt,s*.1,-.1,.31).rotation.y=Math.PI/2})}
 // yele ve perçem
 for(let i=0;i<13;i++){const t=i/12,m=add(neckG,new THREE.ConeGeometry(.055,.3-.06*t,6),Dk,(i%2?.045:-.03),.1+t*.76,-.17+t*.42,.6,1,1);m.rotation.set(-2.5+t*.2,0,(i%2?-.35:.15))}
 {const f=add(head,new THREE.ConeGeometry(.05,.2,6),Dk,0,.1,.09,1,1,.5);f.rotation.x=2.5}
 const tail=new THREE.Group();tail.position.set(0,.16,-.97);body.add(tail);tail.add(loft([[0,.02,.035,.035],[-.04,-.13,.06,.06],[-.28,-.22,.095,.085],[-.6,-.23,.085,.075],[-.88,-.17,.02,.02]],10,Dk));
 // eyer
 {const bl=add(body,new THREE.CylinderGeometry(.365,.365,.72,20,1,true,-1.25,2.5),new THREE.MeshStandardMaterial({color:0xc8242a,roughness:.9,side:THREE.DoubleSide}),0,-.01,-.02,.97,1,1);bl.rotation.x=-Math.PI/2;
  [-1,1].forEach(z=>{const tr=add(body,new THREE.TorusGeometry(.365,.012,5,24,2.5),Mt,0,-.01,-.02+z*.36,.97,1,1);tr.rotation.z=Math.PI/2-1.25});
  body.add(loft([[.44,-.3,.17,.03],[.385,-.18,.19,.045],[.365,0,.17,.05],[.4,.17,.13,.045],[.45,.24,.09,.03]],14,Le));add(body,new THREE.SphereGeometry(.04,10,8),Le,0,.5,.24);
  [-1,1].forEach(s=>{const fl=add(body,new THREE.BoxGeometry(.02,.36,.3),Le,s*.345,.16,.0);fl.rotation.z=s*.14;add(body,new THREE.BoxGeometry(.012,.36,.025),Le,s*.39,-.12,.08);const r=add(body,new THREE.TorusGeometry(.06,.01,6,14),Mt,s*.39,-.34,.08);r.rotation.y=.2});
  const gt=add(body,new THREE.TorusGeometry(.355,.015,6,28),Le,0,-.02,.14,.96,1,1)}
 const legs=[];[[-.17,.52],[.17,.52],[-.18,-.7],[.18,-.7]].forEach(([x,z],i)=>{const back=i>1,up=new THREE.Group();up.position.set(x,1.14,z);g.add(up);
  up.add(loft(back?[[.12,.02,.11,.17],[-.15,.03,.1,.14],[-.38,-.04,.065,.075],[-.56,-.07,.055,.06]]:[[.1,0,.095,.13],[-.15,0,.085,.1],[-.38,0,.06,.065],[-.55,0,.058,.06]],10,B));
  const kn=new THREE.Group();kn.position.set(0,-.55,back?-.07:0);up.add(kn);const sock=(i+(col&3))%3===0;
  kn.add(loft([[.02,0,.055,.06],[-.1,0,.042,.045],[-.3,back?.02:0,.034,.038],[-.42,back?.03:.01,.045,.05]],10,B));kn.add(loft([[-.36,back?.025:.005,.043,.047],[-.44,back?.04:.02,.047,.05],[-.5,back?.06:.04,.05,.055]],10,sock?Wh:Mz));
  const hf=add(kn,new THREE.CylinderGeometry(.052,.072,.1,12),Hf,0,-.54,back?.07:.05);legs.push({up,kn,ph:[0,Math.PI,Math.PI*.5,Math.PI*1.5][i]})});
 shadowAll(g);g.userData={type:'horse',body,neckG,head,tail,legs,seat:new V3(0,1.36,-.06),max:12.5,acc:7,brk:14,rev:2.5,turn:2,col,ph:0};return bakeRigid(g)}
// iki eklemli bacak: ayağı pedala oturtur
function legIK(hp,kn,hy,hz,ty,tz,sp){const L1=.4,L2=.42,dy=ty-hy,dz=tz-hz,d=Math.min(L1+L2-.005,Math.max(.12,Math.hypot(dy,dz))),ph=Math.atan2(dz,-dy),al=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),k=Math.PI-Math.acos(cl((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));hp.rotation.set(-(ph+al),0,sp);kn.rotation.x=k}

// ---------- hız göstergesi ----------
const SPDMAX={car:100,bike:50,horse:60};let spdT='';
function speedoBuild(tp){spdT=tp;const mx=SPDMAX[tp],n=mx/10,pt=(v,r)=>{const a=(-225+v/mx*270)*Math.PI/180;return [60+Math.cos(a)*r,60+Math.sin(a)*r]};let s='';
 for(let i=0;i<=n*2;i++){const v=i*5,b=i%2===0,[x1,y1]=pt(v,51),[x2,y2]=pt(v,b?43:47);s+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="'+(v>=mx*.75?'#ff5a4a':'#fff')+'" stroke-width="'+(b?2.4:1.2)+'"/>';if(b&&i%4===0){const [x,y]=pt(v,34);s+='<text x="'+x.toFixed(1)+'" y="'+(y+3.5).toFixed(1)+'" font-size="10" fill="#cfd8e8" text-anchor="middle">'+v+'</text>'}}
 $('spdm').innerHTML=s}
function speedoUpdate(){const on=running&&P.mode==='drive'&&!!P.veh,e=$('spd');if(e.classList.contains('on')!==on)e.classList.toggle('on',on);if(!on)return;const v=P.veh,mx=SPDMAX[v.type],k=Math.abs(v.speed)*3.6;if(spdT!==v.type)speedoBuild(v.type);
 $('spdn').style.transform='rotate('+(-135+Math.min(1,k/mx)*270).toFixed(1)+'deg)';$('spdv').textContent=Math.round(k);
 $('spdg').textContent=v.type==='car'?(v.speed<-.1?'R':k<1?'N':String(Math.min(5,1+Math.floor(k/16)))+'. vites'):v.type==='bike'?(k<1?'Dur':'Pedal'):(k<1?'Dur':k<12?'Yürüyüş':k<28?'Tırıs':'Dörtnala')}

// ---------- satıcılar ----------
const SELLERS=[],SELLDEF={
 shop:['Hasan Amca','erkek',0xd0282a,'Hoş geldin! Tırmanış ayakkabısı mı bakıyorsun?|Uzaya çıkacaksan kask almadan gitme, meteor yağıyor.|Enerji içeceği var, soğuk soğuk!|Paran azsa önce muz topla, pazarda sat.'],
 pazar:['Fatma Teyze','kadın',0x2fa84a,'Gel gel, taze muza iyi para veririm!|Dev balık getirirsen on beş altın senin.|Yukarıda yıldız taşı varmış, en çok onu alırım.|Çantan küçükse mağazadan büyüğünü al.'],
 kuafor:['Selin','kadın',0xe8409a,'Merhaba! Saçına yeni bir model yapalım mı?|Mohikan bu ara çok moda.|Pembe saç sana çok yakışır!'],
 egg:['Yumurtacı Mina','kadın',0xa855f7,'Hoş geldin! Yumurtaların içinden pet çıkıyor.|Aynı petten üç tane birleştirirsen parlak olur.|Bugün şanslı günün olabilir!'],
 smith:['Demirci Kemal','erkek',0x4a4a52,'Selam! Kancanı güçlendirelim mi?|Örs sıcak, dikkat et elini yakma.|Jetpack getir, daha uzun uçsun.'],
 KAHVE:['Barış','erkek',0x6a4a2a,'Bir kahve ister misin? Enerji verir.|Tırmanmadan önce kahve şart!|Köyün en güzel manzarası burada.'],
 FIRIN:['Fırıncı Osman','erkek',0xf4efe2,'Simitler fırından yeni çıktı!|Sıcacık ekmek kokusunu aldın mı?|Bir simit ye, canın yerine gelsin.'],
 'ÇİÇEKÇİ':['Defne','kadın',0x2fa86a,'Merhaba! Çiçekleri koklamak bedava.|Begonviller bu sene çok güzel açtı.|Annene bir demet çiçek götürsene!'],
 BAKKAL:['Bakkal Rıza','erkek',0x2a6ad0,'Buyur evladım, ne lazımdı?|Meyve suyu buz gibi, hem can hem enerji verir.|Arabayla geçerken kırmızı ışıkta dur ha!'],
 DONDURMA:['Dondurmacı Ali','erkek',0xff6aa8,'Dondurma! Kaymaklı, çilekli, limonlu!|Al bakalım... Şaka şaka, bu sefer gerçekten al!|Denize girdin mi? Su çok güzel.']},
 DECO={KAHVE:{b:'Kahve al',c:4,en:50},FIRIN:{b:'Simit al',c:4,hp:35},'ÇİÇEKÇİ':{b:'Çiçek kokla',c:0,hp:5,en:5},BAKKAL:{b:'Meyve suyu al',c:6,hp:25,en:30},DONDURMA:{b:'Dondurma al',c:5,hp:20,en:25}};
function addSeller(key,x,y,z,yaw){SELLERS.push({key,x,y,z,yaw,m:null,name:SELLDEF[key][0],lines:SELLDEF[key][3].split('|'),i:0,t:0,near:false,ph:Math.random()*6})}
function buildSellers(){
 addSeller('shop',SHOP_POS.x+2.75,0,SHOP_POS.z+2.3,-.35);
 {const r=Math.atan2(-PAZAR_POS.x,-PAZAR_POS.z);addSeller('pazar',PAZAR_POS.x-Math.sin(r)*.45,.1,PAZAR_POS.z-Math.cos(r)*.45,r)}
 {const r=Math.atan2(-KUAFOR_POS.x,-KUAFOR_POS.z);addSeller('kuafor',KUAFOR_POS.x+Math.cos(r)*.35+Math.sin(r)*2.15,0,KUAFOR_POS.z-Math.sin(r)*.35+Math.cos(r)*2.15,r)}
 SELLERS.forEach((s,i)=>{const d=SELLDEF[s.key],m=makePlayer(true),u=m.userData;m.rotation.order='YXZ';u.shirt.color.setHex(s.key==='FIRIN'?0xffffff:0xf2efe8);setHair(u,d[1]==='kadın'?(i%2?'uzun':'atkuyrugu'):(i%3?'kisa':'kel'),[0x2a1a10,0x5a3418,0x8a8a8a,0x3a2418][i%4]);u.pack.visible=false;
  // önlük ve şapka
  const A=new THREE.MeshStandardMaterial({color:d[2],roughness:.85,side:THREE.DoubleSide});const ap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.245,.62,14,1,true,-1.15,2.3),A);ap.position.set(0,.14,.005);ap.scale.z=.78;u.body.add(ap);const pk=new THREE.Mesh(new THREE.BoxGeometry(.16,.1,.012),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}));pk.position.set(0,.08,.185);u.body.add(pk);
  if(d[1]==='erkek'){const top=new THREE.Mesh(new THREE.CylinderGeometry(.15,.135,s.key==='FIRIN'?.2:.07,16),new THREE.MeshStandardMaterial({color:s.key==='FIRIN'?0xffffff:d[2],roughness:.85}));top.position.set(0,s.key==='FIRIN'?.33:.27,-.01);u.head.add(top);if(s.key!=='FIRIN'){const br=new THREE.Mesh(new THREE.BoxGeometry(.18,.015,.1),top.material);br.position.set(0,.245,.15);u.head.add(br)}
   const mu=new THREE.Mesh(new THREE.BoxGeometry(.075,.016,.02),new THREE.MeshStandardMaterial({color:0x3a2a20}));mu.position.set(0,.078,.135);if(i%2===0)u.head.add(mu)}
  shadowAll(m);u.musc=null;const lids=u.lids;delete u.shirt;delete u.skin;delete u.gloveMat;delete u.shoeMat;bakeRigid(m);m.position.set(s.x,s.y,s.z);m.rotation.y=s.yaw;m.userData.nb=1;world.add(m);s.m=m;m.updateMatrixWorld(true)})}
let talkS=null,talkFull='',talkN=0;const tkV=new V3();
function say(txt){try{if(S.set.voice===false||!(S.set.vol>0)||!window.speechSynthesis)return;const vs=speechSynthesis.getVoices(),tr=vs.find(v=>/^tr/i.test(v.lang));if(vs.length&&!tr)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='tr-TR';if(tr)u.voice=tr;const k=SELLDEF[talkS.key][1]==='kadın';u.pitch=k?1.25:.85;u.rate=1.02;u.volume=Math.min(1,S.set.vol);speechSynthesis.speak(u)}catch(e){}}
function sellersUpdate(dt){
 const e=$('talk'),t=performance.now()/1000;let best=null,bd=4.6;const pg=running&&!paused&&P.mode==='ground'&&P.pos.y<2;
 if(camera.position.y<70)for(const s of SELLERS){const cd=Math.hypot(camera.position.x-s.x,camera.position.z-s.z);s.m.visible=cd<75;if(!s.m.visible)continue;const d=Math.hypot(P.pos.x-s.x,P.pos.z-s.z);if(pg&&d<bd){bd=d;best=s}
  if(cd>45)continue;const u=s.m.userData,lm=u.limbs,tk=talkS===s,g=Math.sin(t*5+s.ph);PK=1-Math.exp(-dt*8);let want2=s.yaw;if(d<7&&running)want2=s.yaw+cl(angDiff(Math.atan2(P.pos.x-s.x,P.pos.z-s.z),s.yaw),-1.1,1.1);s.m.rotation.y+=angDiff(want2,s.m.rotation.y)*Math.min(1,dt*4);
  sr(u.body,.03,0,Math.sin(t*.9+s.ph)*.025);sr(u.head,tk?Math.sin(t*7)*.07:0,Math.sin(t*.5+s.ph)*(tk?.08:.35),0);
  if(tk&&s.t<1.5&&s.i===0){sr(lm.armR.sh,.35,0,-.45+Math.sin(t*12)*.3);sr(lm.armR.el,.1,0,0);sr(lm.armL.sh,Math.PI-.05,0,.14)}
  else if(tk){sr(lm.armR.sh,2.5+g*.18,0,-.25);sr(lm.armR.el,-1.1+g*.25,0,0);sr(lm.armL.sh,2.6-g*.15,0,.25);sr(lm.armL.el,-1-g*.2,0,0)}
  else{sr(lm.armR.sh,Math.PI,0,-.14);sr(lm.armL.sh,Math.PI,0,.14);sr(lm.armR.el,-.25,0,0);sr(lm.armL.el,-.25,0,0)}
  sr(lm.legL.hp,0,0,-.05);sr(lm.legR.hp,0,0,.05)}
 if(best!==talkS){talkS=best;try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(_){}if(best){best.i=0;best.t=0;talkFull=best.lines[0];talkN=0;$('talkn').textContent=best.name;$('talkt').textContent='';beep(520,.06,'triangle',.04);say(talkFull)}}
 if(!talkS){if(e.classList.contains('on'))e.classList.remove('on');return}
 const s=talkS;s.t+=dt;if(s.t>5.2){s.t=0;s.i=(s.i+1)%s.lines.length;if(s.i===0)s.i=Math.min(1,s.lines.length-1);talkFull=s.lines[s.i];talkN=0;say(talkFull)}
 talkN=Math.min(talkFull.length,talkN+dt*38);const tx=talkFull.slice(0,Math.floor(talkN));if($('talkt').textContent!==tx)$('talkt').textContent=tx;
 tkV.set(s.x,s.y+2.15,s.z).project(camera);const vis=tkV.z<1;let px=(tkV.x+1)/2*innerWidth,py=(1-tkV.y)/2*innerHeight;px=cl(px,130,innerWidth-150);py=cl(py,110,innerHeight*.62);e.style.transform='translate(-50%,-100%) translate('+px.toFixed(0)+'px,'+py.toFixed(0)+'px)';e.classList.toggle('on',vis)}
const DECOS=[];const nearDeco=()=>P.mode==='ground'&&P.pos.y<2?DECOS.find(o=>Math.hypot(P.pos.x-o.x,P.pos.z-o.z)<2.6)||null:null;
function buyDeco(o){const d=DECO[o.name];if(S.coins<d.c){toast(d.c+' altın lazım');beep(160,.15,'square');return}S.coins-=d.c;if(d.hp)P.hp=Math.min(P.max,P.hp+d.hp);if(d.en)P.en=Math.min(P.enMax,P.en+d.en);toast(d.b.replace(' al','').replace(' kokla','')+'! '+[d.hp?'+'+d.hp+' can':'',d.en?'+'+d.en+' enerji':''].filter(Boolean).join(', '));beep(784,.1,'triangle');sparkle(P.center.clone(),0xffd86a,12,2,.6);save()}

// ---------- yaya geçitleri ve trafik ışıkları ----------
const CROSS=[{a:Math.PI/2,o:0},{a:Math.PI,o:6},{a:-Math.PI/2,o:11},{a:.21,o:17}],LCYC=23;
const lightOf=c=>{const t=(performance.now()/1000+c.o)%LCYC;return {st:t<11?'g':t<13?'y':'r',ped:t>=14&&t<20.5,left:20.5-t}};
function buildTraffic(){
 const o=new THREE.Object3D(),zb=new THREE.InstancedMesh(new THREE.PlaneGeometry(.55,2.7),new THREE.MeshBasicMaterial({color:0xf6f4ec}),CROSS.length*7),sl=new THREE.InstancedMesh(new THREE.PlaneGeometry(3.1,.32),new THREE.MeshBasicMaterial({color:0xf6f4ec}),CROSS.length*2);let k=0,q=0;
 const PM=new THREE.MeshStandardMaterial({color:0x2c3036,roughness:.5,metalness:.4}),BX=new THREE.MeshStandardMaterial({color:0x14161a,roughness:.6});
 CROSS.forEach(c=>{for(let i=0;i<7;i++){const r=RING_R-3+i;o.position.set(Math.cos(c.a)*r,.04,Math.sin(c.a)*r);o.rotation.set(-Math.PI/2,0,-c.a);o.updateMatrix();zb.setMatrixAt(k++,o.matrix)}
  [[1.75,-.066],[-1.75,.066]].forEach(([dr,da])=>{const a=c.a+da,r=RING_R+dr;o.position.set(Math.cos(a)*r,.04,Math.sin(a)*r);o.rotation.set(-Math.PI/2,0,-a);o.updateMatrix();sl.setMatrixAt(q++,o.matrix)});
  const mk=()=>new THREE.MeshBasicMaterial({color:0x222222});c.mats={r:mk(),y:mk(),g:mk(),pr:mk(),pg:mk()};
  [[1,-.066],[-1,.066]].forEach(([sd,da])=>{const a=c.a+da,r=RING_R+sd*4.05,g=new THREE.Group();g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.rotation.y=sd>0?Math.atan2(Math.sin(a),-Math.cos(a)):Math.atan2(-Math.sin(a),Math.cos(a));
   const add=(geo,m,x,y,z)=>{const e=new THREE.Mesh(geo,m);e.position.set(x,y,z);g.add(e);return e};
   // yola doğru yerel x yönü: iki taraf için de +x ya da -x
   const nx=new V3(1,0,0).applyAxisAngle(Y_AX,g.rotation.y),inw=(nx.x*Math.cos(a)+nx.z*Math.sin(a))*sd<0?1:-1;
   add(new THREE.CylinderGeometry(.07,.1,4.9,10),PM,0,2.45,0);add(new THREE.CylinderGeometry(.16,.2,.3,12),PM,0,.15,0);const ar=add(new THREE.CylinderGeometry(.045,.055,2.4,8),PM,inw*1.2,4.75,0);ar.rotation.z=Math.PI/2;
   const headAt=(x,y,s)=>{add(new THREE.BoxGeometry(.42*s,1.25*s,.26*s),BX,x,y,0);['r','y','g'].forEach((n,i)=>{const b=add(new THREE.SphereGeometry(.145*s,14,10),c.mats[n],x,y+(.38-i*.38)*s,.13*s);b.scale.z=.45;b.userData.nb=1;const h=add(new THREE.CylinderGeometry(.17*s,.17*s,.16*s,12,1,true,-1.6,3.2),BX,x,y+(.38-i*.38)*s,.2*s);h.rotation.x=-Math.PI/2;h.rotation.y=0;h.material=BX2})};
   headAt(inw*2.1,4.35,1);headAt(0,2.95,.62);
   const pb=add(new THREE.BoxGeometry(.24,.46,.3),BX,inw*.16,2.05,0);[['pr',.11],['pg',-.11]].forEach(([n,y])=>{const b=add(new THREE.SphereGeometry(.085,10,8),c.mats[n],inw*.285,2.05+y,0);b.scale.x=.4;b.userData.nb=1});
   shadowAll(g);world.add(g)});
  c.st=''});
 zb.frustumCulled=sl.frustumCulled=false;world.add(zb);world.add(sl)}
const BX2=new THREE.MeshStandardMaterial({color:0x14161a,roughness:.6,side:THREE.DoubleSide});
function trafficUpdate(){for(const c of CROSS){const l=lightOf(c),blink=l.ped&&l.left<2.2&&Math.floor(performance.now()/250)%2,k=l.st+(l.ped?1:0)+(blink?1:0);if(k===c.st)continue;c.st=k;const m=c.mats;m.r.color.setHex(l.st==='r'?0xff2a1e:0x3a0c0a);m.y.color.setHex(l.st==='y'?0xffc21e:0x3a2c08);m.g.color.setHex(l.st==='g'?0x2aff6a:0x0a3416);m.pg.color.setHex(l.ped&&!blink?0x2aff6a:0x0a3416);m.pr.color.setHex(l.ped?0x3a0c0a:0xff2a1e)}}
const carStop=a=>CROSS.some(c=>{const d=angDiff(c.a,a);if(d<.115||d>.2)return false;return lightOf(c).st!=='g'||NPCS.some(n=>n.cx===c&&n.cs===2)});
function npcCross(n,dt){
 n.cc=(n.cc||0)-dt;
 if(!n.cs){if(n.cc>0)return 0;const c=CROSS.find(c=>Math.abs(angDiff(c.a,n.a))<.012);if(!c)return 0;n.cc=4;if(Math.random()<.3)return 0;n.cs=1;n.cx=c;n.a=c.a;n.r1=n.r>RING_R?RING_R-4.4:RING_R+4.6;return 1}
 if(n.cs===1){const l=lightOf(n.cx);if(l.ped&&l.left>5)n.cs=2;return 1}
 n.r+=Math.sign(n.r1-n.r)*1.9*dt;if(Math.abs(n.r1-n.r)<.06){n.r=n.r1;n.cs=0;n.cc=8}return 2}
let redT=0;
function redCheck(x0,z0,x1,z1){const r=Math.hypot(x1,z1);if(Math.abs(r-RING_R)>3.6)return;const a0=Math.atan2(z0,x0),a1=Math.atan2(z1,x1);for(const c of CROSS){const d0=angDiff(c.a,a0),d1=angDiff(c.a,a1);if(Math.abs(d0)<.3&&d0*d1<0&&lightOf(c).st==='r'&&performance.now()-redT>3000){redT=performance.now();toast('Kırmızı ışıkta geçtin! Yeşili bekle');beep(330,.35,'square',.05);setTimeout(()=>beep(330,.35,'square',.05),420)}}}

// ---------- deniz: yürü, yüz, dal ----------
const SEA_X=115.2,seaBed=x=>x<115?0:-Math.min(6.4,(x-115)*.3);let seaG=null,seaTex=null,seaFish=null;const pearls=[],fishes=[];
function buildSea(){
 seaG=new THREE.Group();const z0=-300,z1=300,xs=[114.6,116,136.4,520],pos=[],idx=[];xs.forEach(x=>{const y=x<115?-.03:seaBed(x)-.03;pos.push(x,y,z0,x,y,z1)});for(let i=0;i<3;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setIndex(idx);bg.computeVertexNormals();const bed=new THREE.Mesh(bg,new THREE.MeshLambertMaterial({color:0xb8a270,side:THREE.DoubleSide}));bed.receiveShadow=true;seaG.add(bed);
 // su dokusu: birbirine karışan açık renkli dalga çizgileri
 const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#2f9fd0';x.fillRect(0,0,N,N);
 for(let i=0;i<90;i++){const px=Math.random()*N,py=Math.random()*N,w=14+Math.random()*34;x.strokeStyle=i%3?'rgba(190,240,255,.33)':'rgba(8,70,130,.25)';x.lineWidth=1+Math.random()*2.4;[-N,0,N].forEach(ox=>[-N,0,N].forEach(oy=>{x.beginPath();x.moveTo(px+ox-w/2,py+oy);x.quadraticCurveTo(px+ox-w/4,py+oy-5,px+ox,py+oy);x.quadraticCurveTo(px+ox+w/4,py+oy+5,px+ox+w/2,py+oy);x.stroke()}))}
 seaTex=new THREE.CanvasTexture(c);seaTex.wrapS=seaTex.wrapT=THREE.RepeatWrapping;seaTex.repeat.set(52,80);seaTex.anisotropy=4;
 seaMesh.material=new THREE.MeshPhongMaterial({map:seaTex,color:0x8fb4c4,shininess:90,specular:0x88b8d0,transparent:true,opacity:.74,side:THREE.DoubleSide,depthWrite:false});
 // yosun, mercan, kaya
 const o=new THREE.Object3D(),C=new THREE.Color(),im=(geo,n,fn,m)=>{const q=new THREE.InstancedMesh(geo,m||new THREE.MeshLambertMaterial(),n);for(let i=0;i<n;i++){const X=rnd(123,182),Z=rnd(-88,88);fn(i,X,seaBed(X),Z);o.updateMatrix();q.setMatrixAt(i,o.matrix);q.setColorAt(i,C)}q.frustumCulled=false;seaG.add(q);return q};
 const wg=new THREE.ConeGeometry(.09,1.6,5);wg.translate(0,.8,0);im(wg,170,(i,X,y,Z)=>{o.position.set(X,y,Z);o.rotation.set(rnd(-.25,.25),0,rnd(-.25,.25));o.scale.setScalar(rnd(.6,1.7));C.setHex([0x2f9a4a,0x1f7a3a,0x5ab84a][i%3])});
 im(new THREE.IcosahedronGeometry(.5,1),70,(i,X,y,Z)=>{o.position.set(X,y+.15,Z);o.rotation.set(0,rnd(0,6),0);const s=rnd(.5,1.5);o.scale.set(s,s*.8,s);C.setHex([0xff6a8a,0xff9a4a,0xc85aff,0xffd24a][i%4])});
 im(new THREE.DodecahedronGeometry(.7,0),40,(i,X,y,Z)=>{o.position.set(X,y,Z);o.rotation.set(rnd(0,3),rnd(0,3),0);o.scale.setScalar(rnd(.5,2));C.setHex(0x8a8f96)});
 // inciler
 const pg=new THREE.SphereGeometry(.2,14,10),pm=new THREE.MeshPhongMaterial({color:0xfff6ff,emissive:0x8a6a9a,shininess:140}),sg=new THREE.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2),sm=new THREE.MeshLambertMaterial({color:0xf0a8c0,side:THREE.DoubleSide});
 for(let i=0;i<20;i++){const X=rnd(126,178),Z=rnd(-70,70),g=new THREE.Group();g.position.set(X,seaBed(X)+.1,Z);const a=new THREE.Mesh(sg,sm);a.rotation.x=Math.PI;a.position.y=.3;a.scale.y=.6;g.add(a);const b=new THREE.Mesh(sg,sm);b.position.set(0,.35,-.38);b.rotation.x=-1.1;b.scale.y=.6;g.add(b);const p=new THREE.Mesh(pg,pm);p.position.y=.32;g.add(p);seaG.add(g);pearls.push({g,p,t:0})}
 seaFish=new THREE.InstancedMesh(ITEM_GEO.balik,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),24);seaFish.frustumCulled=false;seaG.add(seaFish);for(let i=0;i<24;i++){const X=rnd(130,172);fishes.push({x:X,z:rnd(-60,60),y:rnd(-4.6,-1.2),r:rnd(3,9),sp:rnd(.25,.6)*(i%2?1:-1),ph:rnd(0,6),s:rnd(.8,1.9)})}
 world.add(seaG)}
function enterSwim(v){const deep=v<-3;P.mode='swim';P.dive=false;P.dv=0;P.wing=P.jetOn=P.chute=P.dbl=false;if(P.carry)dropCarry();P.vel.set(0,0,0);player.rotation.z=0;for(let i=0;i<(deep?3:1);i++)sparkle(new V3(P.pos.x,.3,P.pos.z),0xdff6ff,deep?40:14,deep?6:3,.9);beep(240,.25,'sine',.06);if(!P.swT){P.swT=1;toast('Denizdesin! Derine doğru ▲ ile yüz')}}
function swimUpdate(dt,now){
 const jy=JOY.en&&JOY.on&&joyTurn(dt)>.3;if(K.left)P.h-=2.1*dt;if(K.right)P.h+=2.1*dt;P.moving=K.up||jy;const bed=seaBed(P.pos.x),deep=bed<-1.25;P.deep=deep;
 const sp=(deep?(P.dive?4.8:4.4):3.3)*(1+.04*XB('yuzme'))*(pot('hiz')?1.6:1);if(P.moving){P.pos.x+=Math.cos(P.h)*sp*dt;P.pos.z+=Math.sin(P.h)*sp*dt}
 if(P.pos.x>184)P.pos.x=184;P.pos.z=cl(P.pos.z,-92,92);
 if(P.dive){P.en-=5*dt;if(P.en<=0){P.en=0;P.dive=false;toast('Nefesin bitti, yüzeye çık!')}if(!deep)P.dive=false}else P.en=Math.min(P.enMax,P.en+6*dt);
 P.dv+=((P.dive?1:0)-P.dv)*Math.min(1,dt*1.8);const fl=Math.max(bed,-1.3),yd=Math.max(bed+.45,-5.6),ty=fl+(yd-fl)*P.dv;P.pos.y+=(ty-P.pos.y)*Math.min(1,dt*5);
 if(P.pos.x<SEA_X-.3){P.mode='ground';P.pos.y=0;P.dive=false;player.rotation.x=0;placePlayer();return}
 placePlayer();const u=player.userData,lm=u.limbs;
 if(!deep){const y=P.pos.y;P.mode='ground';poseFree(dt);P.mode='swim';player.rotation.x=0;if(P.moving&&Math.random()<dt*8)sparkle(new V3(P.pos.x,.12,P.pos.z),0xffffff,4,1.6,.5);P.sr=0;return}
 PK=1-Math.exp(-dt*9);u.yaw+=angDiff(Math.PI/2-P.h,u.yaw)*Math.min(1,dt*8);const pr=P.moving||P.dv>.3?1:0;P.sr=(P.sr||0)+(pr-(P.sr||0))*Math.min(1,dt*4);const k=P.sr,cx=Math.cos(P.h),cz=Math.sin(P.h);
 player.rotation.set(k*1.42,u.yaw,0);player.position.set(P.pos.x-cx*.75*k,P.pos.y+(P.dv>.3?.5:1.02)*k+Math.sin(now*2)*.05,P.pos.z-cz*.75*k);P.center.set(P.pos.x,player.position.y+(1-k)*1.1+.1,P.pos.z);
 if(k>.4){P.phase+=dt*(P.moving?6:2);const s=P.phase;sr(u.body,-.05,Math.sin(s)*.22,0);sr(u.head,-.75,Math.sin(s)*.25,0);
  if(P.dv>.3){const w=(1+Math.cos(s))/2;sr(lm.armL.sh,.1+w*2.2,0,.25+w*.8);sr(lm.armR.sh,.1+w*2.2,0,-.25-w*.8);sr(lm.armL.el,-.2,0,0);sr(lm.armR.el,-.2,0,0)}
  else{lm.armL.sh.rotation.set(-s%(Math.PI*2),0,.12);lm.armR.sh.rotation.set(-(s+Math.PI)%(Math.PI*2),0,-.12);sr(lm.armL.el,Math.max(0,Math.sin(s))*-.5,0,0);sr(lm.armR.el,Math.max(0,-Math.sin(s))*-.5,0,0)}
  const q=Math.sin(s*2.4)*.32;sr(lm.legL.hp,q,0,-.05);sr(lm.legR.hp,-q,0,.05);sr(lm.legL.kn,.2+Math.max(0,q)*.6,0,0);sr(lm.legR.kn,.2+Math.max(0,-q)*.6,0,0);
  if(P.moving&&P.dv<.3&&Math.random()<dt*9)sparkle(new V3(P.pos.x-cx*1.4,.1,P.pos.z-cz*1.4),0xffffff,5,2,.5)}
 else{const s=now*3;sr(u.body,0,0,Math.sin(now)*.05);sr(u.head,-.1,Math.sin(now*.6)*.4,0);sr(lm.armL.sh,1.75,0,.9+Math.sin(s)*.35);sr(lm.armR.sh,1.75,0,-.9-Math.sin(s)*.35);sr(lm.armL.el,-.3,0,0);sr(lm.armR.el,-.3,0,0);sr(lm.legL.hp,-.4+Math.sin(s)*.4,0,-.12);sr(lm.legR.hp,-.4-Math.sin(s)*.4,0,.12);sr(lm.legL.kn,.7,0,0);sr(lm.legR.kn,.7,0,0)}
 if(P.dv>.5&&Math.random()<dt*5)sparkle(P.center.clone().add(new V3(0,.3,0)),0xe8fbff,3,1.2,1);
 for(const q of pearls){if(q.t>0)continue;if(q.g.position.distanceTo(P.center)<1.7){q.t=90;q.p.visible=false;S.coins+=8;S.st.inci=(S.st.inci||0)+1;pop('+1 İnci  ● 8');beep(1100,.12,'triangle');sparkle(q.g.position.clone(),0xfff0ff,16,2,.8);save()}}}
let uwOn=false;
function seaUpdate(dt){
 if(!seaG)return;const vis=camera.position.x>-20&&camera.position.y<130;seaG.visible=vis;const under=camera.position.y<.02&&camera.position.x>114;
 if(under!==uwOn){uwOn=under;$('uw').classList.toggle('on',under);sky.visible=!under;stars.visible=!under;renderer.setClearColor(under?0x1580a0:0x000000);if(!under){scene.fog.near=50;scene.fog.far=260}}if(under){scene.fog.near=1;scene.fog.far=42;scene.fog.color.setHex(0x1580a0)}
 if(!vis)return;const t=performance.now()/1000;seaTex.offset.set(t*.012,Math.sin(t*.2)*.05+t*.006);for(const q of pearls)if(q.t>0){q.t-=dt;if(q.t<=0)q.p.visible=true}
 if(camera.position.x>70){fishes.forEach((f,i)=>{const a=t*f.sp+f.ph;dummy.position.set(f.x+Math.cos(a)*f.r,f.y+Math.sin(t+f.ph)*.2,f.z+Math.sin(a)*f.r);dummy.rotation.set(0,-a+(f.sp>0?0:Math.PI)+Math.PI/2+Math.sin(t*8+f.ph)*.15,0);dummy.scale.setScalar(f.s);dummy.updateMatrix();seaFish.setMatrixAt(i,dummy.matrix)});seaFish.instanceMatrix.needsUpdate=true}}

// ---------- bölge sonu canavarları ----------
const BOSSES=[{n:'Goril Kral',hp:3,rw:60,c:0xffe14d},{n:'Buzul Penguen',hp:4,rw:100,c:0x8fe0ff},{n:'Fırtına Kartalı',hp:4,rw:150,c:0xc8d0ff},{n:'Kaptan Zorg',hp:5,rw:220,c:0x7dffc8},{n:'Magma Ejderi',hp:5,rw:300,c:0xff8a3a},{n:'Yıldız Yutan',hp:6,rw:450,c:0xff9ae0}];
let BS=null,bossRing=null;const bossHP={},ZTOP=i=>i<ZONES.length-1?ZONES[i+1].from:H,FTOP=i=>i===5?H-12:ZTOP(i),bossDone=i=>!!(S.boss&&S.boss[i]),gated=i=>!bossDone(i)&&!(i<ZONES.length-1?(S.best||0)>=ZTOP(i):(S.wins||0)>0);
function makeBoss(i){
 const g=new THREE.Group(),t=ZONES[i].enemy;let e,hy=1.18,sc=2.2;const add=(par,geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);par.add(q);return q},St=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}));
 if(i===5){e=new THREE.Group();const S1=St(0x6a2aa8,{emissive:0x2a0a5a}),S2=St(0xff6ad0,{emissive:0x8a1a6a});add(e,new THREE.SphereGeometry(.62,24,18),S1,0,.35,0);const ey=add(e,new THREE.SphereGeometry(.3,20,14),St(0xffffff,{roughness:.2}),0,.45,.42);add(e,new THREE.SphereGeometry(.17,16,12),St(0xffc83d,{emissive:0x6a4a00}),0,.45,.6);add(e,new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:0x050008}),0,.45,.71);
  const mo=add(e,new THREE.TorusGeometry(.24,.05,8,20,Math.PI),new THREE.MeshBasicMaterial({color:0x1a0020}),0,.02,.55);for(let k=0;k<5;k++){const f=add(e,new THREE.ConeGeometry(.035,.12,6),St(0xffffff),-.16+k*.08,.17-Math.abs(k-2)*.03,.6);f.rotation.x=Math.PI}
  for(let k=0;k<14;k++){const a=k*2.4,y=1-k/7,r=Math.sqrt(Math.max(0,1-y*y));if(r*Math.sin(a)>.55)continue;const sp=add(e,new THREE.ConeGeometry(.07,.3,7),S2,Math.cos(a)*r*.7,.35+y*.7,Math.sin(a)*r*.7);sp.quaternion.setFromUnitVectors(new V3(0,1,0),new V3(Math.cos(a)*r,y,Math.sin(a)*r).normalize())}
  const arm=new THREE.Group();arm.position.set(.5,.2,.1);e.add(arm);const w={};[-1,1].forEach(s=>{const wg=new THREE.Group();wg.position.set(s*.5,.1,0);e.add(wg);w[s]=wg;for(let k=0;k<4;k++){const b=add(wg,new THREE.SphereGeometry(.17-k*.03,12,8),k%2?S2:S1,s*(.12+k*.2),-.08-k*.13,.05*k)}});e.userData={arm,w1:w[1],'w-1':w[-1]};hy=1.0;sc=2.6}
 else{e=(t==='eagle'?makeEagle():t==='alien'?makeAlien():makeEnemy(t));
  if(i===0){const fur=St(0x3a2416),sk=St(0xb88a60);[-1,1].forEach(s=>{const a=add(e,new THREE.SphereGeometry(.2,12,10),fur,s*.62,.25,.08);a.scale.set(.9,1.9,1);add(e,new THREE.SphereGeometry(.19,12,10),fur,s*.72,-.2,.25)});const ch=add(e,new THREE.SphereGeometry(.36,14,10),sk,0,.12,.25);ch.scale.set(1.05,.9,.6);[-1,1].forEach(s=>{const f=add(e,new THREE.ConeGeometry(.035,.13,6),St(0xffffff),s*.09,.62,.42);if(s)f.rotation.x=Math.PI})}
  if(i===1){const sf=add(e,new THREE.TorusGeometry(.33,.09,8,22),St(0xd0282a),0,.53,.02);sf.rotation.x=Math.PI/2;const sf2=add(e,new THREE.BoxGeometry(.16,.5,.06),St(0xd0282a),.2,.28,.42);sf2.rotation.z=.15}
  if(i===2){hy=.8;sc=2.5;const lt=new THREE.MeshBasicMaterial({color:0xfff27a});[-1,1].forEach(s=>{for(let k=0;k<3;k++){const b=add(e,new THREE.ConeGeometry(.05,.35,4),lt,s*(.7+k*.35),.35+k%2*.12,0);b.rotation.z=s*.6}})}
  if(i===3){hy=1.02;const dm=add(e,new THREE.SphereGeometry(.72,20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhongMaterial({color:0x9fe8ff,transparent:true,opacity:.22,shininess:120,depthWrite:false}),0,-.4,0);dm.scale.y=2;const d2=add(e,new THREE.CylinderGeometry(.75,1.05,.2,28),St(0x8a94a4,{metalness:.7,roughness:.3}),0,-.55,0)}
  if(i===4){hy=.95;sc=2.4;for(let k=0;k<5;k++){const s=add(e,new THREE.ConeGeometry(.09,.3,6),St(0xffb21a,{emissive:0x8a3a00}),0,.55-k*.07,-.05-k*.17);s.rotation.x=-.4}}}
 // taç ve çatık kaşlar
 const cr=new THREE.Group();cr.position.set(0,hy,i===2?.35:i===4?.35:0);e.add(cr);const Gd=St(i===1?0xaeeaff:0xffc83d,{metalness:.7,roughness:.25,emissive:i===1?0x1a4a6a:0x5a3a00,side:THREE.DoubleSide});add(cr,new THREE.CylinderGeometry(.25,.22,.13,16,1,true),Gd,0,.05,0);for(let k=0;k<7;k++){const a=k/7*Math.PI*2;add(cr,new THREE.ConeGeometry(.055,.18,6),Gd,Math.cos(a)*.235,.18,Math.sin(a)*.235);add(cr,new THREE.SphereGeometry(.03,8,6),St([0xe0322a,0x2a9dff,0x3ad06a][k%3],{roughness:.2}),Math.cos(a)*.245,.05,Math.sin(a)*.245)}
 if(i<3)[-1,1].forEach(s=>{const b=add(e,new THREE.BoxGeometry(.19,.05,.06),new THREE.MeshBasicMaterial({color:0x140a06}),s*.12,i===2?.68:.99,i===2?.58:i===0?.37:.3);b.rotation.z=s*.45});
 shadowAll(e);bakeRigid(e);e.scale.setScalar(sc);g.add(e);g.userData={e,sc,arm:e.userData.arm,w1:e.userData.w1,wm:e.userData['w-1']};return g}
function bossStrip(){const h=17,g=new THREE.CylinderGeometry(1,1,h,10,1,true,-.4,.8);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false}));m.visible=false;world.add(m);return m}
function bossStart(zi){
 const D=BOSSES[zi],mx=D.hp+Math.min(3,Math.floor((S.wins||0)/2));BS={zi,D,top:FTOP(zi),max:mx,hp:Math.min(mx,bossHP[zi]||mx),m:makeBoss(zi),a:P.a+1.2,y:P.y+16,t:0,atk:3,seq:0,strips:[],ball:null,ballT:1.2,hold:false,fly:null,hit:0,die:0,out:0};
 world.add(BS.m);BS.ballM=new THREE.Group();const c=new THREE.Mesh(new THREE.SphereGeometry(.34,18,14),new THREE.MeshPhongMaterial({color:D.c,emissive:D.c,emissiveIntensity:.55,shininess:100}));const h=new THREE.Mesh(new THREE.SphereGeometry(.55,16,12),new THREE.MeshBasicMaterial({color:D.c,transparent:true,opacity:.3,depthWrite:false}));BS.ballM.add(c);BS.ballM.add(h);BS.ballM.visible=false;world.add(BS.ballM);for(let i=0;i<3;i++)BS.strips.push({m:bossStrip(),st:0,t:0,a:0});
 projs.forEach(p=>world.remove(p.m));projs=[];$('bossn').textContent=D.n;$('boss').classList.add('on');document.body.classList.add('bossing');bossBar();beep(90,.7,'sawtooth',.08);setTimeout(()=>beep(70,.8,'sawtooth',.08),350);shake=.6}
function bossEnd(){if(!BS)return;bossHP[BS.zi]=BS.hp;world.remove(BS.m);world.remove(BS.ballM);BS.strips.forEach(s=>world.remove(s.m));BS=null;$('boss').classList.remove('on');document.body.classList.remove('bossing')}
function bossBar(){$('bossb').innerHTML=Array.from({length:BS.max},(_,i)=>'<i class="'+(i<BS.hp?'f':'')+'"></i>').join('')}
function bossThrow(){if(!BS||!BS.hold||BS.fly)return;BS.hold=false;BS.fly={t:0,from:P.center.clone()};beep(700,.15,'triangle')}
function bossUpdate(dt,now){
 const zi=zoneAt(Math.min(H-1,P.pos.y)),top=FTOP(zi);
 if(!bossRing){bossRing=new THREE.Group();const r=new THREE.Mesh(new THREE.TorusGeometry(1.35,.16,10,40),new THREE.MeshBasicMaterial({color:0xff3a2a}));r.rotation.x=Math.PI/2;bossRing.add(r);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,s=new THREE.Mesh(new THREE.ConeGeometry(.1,.55,6),new THREE.MeshLambertMaterial({color:0x3a1a1a}));s.position.set(Math.cos(a)*1.6,0,Math.sin(a)*1.6);s.quaternion.setFromUnitVectors(new V3(0,1,0),new V3(Math.cos(a),-.3,Math.sin(a)).normalize());bossRing.add(s)}bossRing.traverse(o=>o.userData={});bakeRigid(bossRing);world.add(bossRing)}
 bossRing.visible=gated(zi);if(bossRing.visible){bossRing.position.y=top-8.4;const k=(rAt(top)+.25)/1.35;bossRing.scale.set(k,1,k);bossRing.rotation.y+=dt*.4}
 if(!BS){if(P.mode==='tree'&&!P.hidden&&P.atStop<0&&!P.swing&&P.y>top-18.5&&P.y<top-4&&!bossDone(zi)&&P.alive)bossStart(zi);else return}
 const B=BS,D=B.D;if(!B.die){const ok=P.mode==='tree'&&zi===B.zi&&P.y>B.top-25&&P.y<B.top-1&&P.atStop<0;B.out=ok?0:B.out+dt;if(B.out>2.5){bossEnd();return}}
 B.t+=dt;B.hit=Math.max(0,B.hit-dt);const u=B.m.userData,sc=u.sc;
 B.a+=angDiff(P.a+Math.sin(now*.7)*.55,B.a)*Math.min(1,dt*1.1);B.y+=(Math.min(B.top-3.6,P.pos.y+5.6)-B.y)*Math.min(1,dt*2.2);const rr=rAt(B.y)+.5*sc;
 B.m.position.set(Math.cos(B.a)*rr,B.y+Math.sin(now*2.2)*.18,Math.sin(B.a)*rr);faceOut(B.m,B.a);B.m.rotation.x=.28;B.m.rotation.z=B.hit>0?Math.sin(B.hit*38)*.25:0;u.e.scale.setScalar(sc*(1+Math.sin(now*3)*.02)*(B.hit>0?1-.12*Math.sin(B.hit*20):1));
 if(u.arm)u.arm.rotation.x=B.atk<.5?-2.5:-.3+Math.sin(now*3)*.25;if(u.w1){const f=Math.sin(now*5)*.5;u.w1.rotation.z=-f;u.wm.rotation.z=f}
 if(B.die>0){B.die-=dt;B.m.rotation.z+=(1.5-B.die)*9;u.e.scale.setScalar(Math.max(.01,sc*B.die/1.5));if(Math.random()<dt*14)fwAt(B.m.position.clone().add(new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1))));if(B.die<=0){const z=B.zi,c=D.rw;bossEnd();delete bossHP[z];S.boss=S.boss||{};S.boss[z]=1;S.st.boss=(S.st.boss||0)+1;S.coins+=c;save();updHUD();grantRandomReward(Math.min(3,1+(z>>1)),D.n+' yenildi! +'+c+' altın')}return}
 if(P.mode!=='tree'||B.out>0){B.strips.forEach(s=>{s.st=0;s.m.visible=false});return}P.en=Math.min(P.enMax,P.en+7*dt);
 // saldırılar
 let tele=false;const T0=1.25-.07*B.zi;
 for(const s of B.strips){if(!s.st)continue;s.t+=dt;const r=rAt(P.y)+.14;s.m.position.y=P.y+3;s.m.scale.set(r,1,r);s.m.rotation.y=Math.PI/2-s.a;
  if(s.st===1){tele=true;s.m.visible=true;s.m.material.color.setHex(0xff2a1a);s.m.material.opacity=.25+.3*Math.abs(Math.sin(s.t*(5+s.t*6)));if(s.t>=T0){s.st=2;s.t=0;shake=.35;beep(80,.3,'sawtooth',.08);if(Math.abs(angDiff(P.a,s.a))<.42)hurt(16+B.zi*2,0,0);for(let k=0;k<3;k++)sparkle(new V3(Math.cos(s.a)*r,P.y+k*2,Math.sin(s.a)*r),D.c,14,4,.7);if(!BS||!P.alive)return}}
  else{s.m.material.color.setHex(0xfff0c0);s.m.material.opacity=Math.max(0,.9-s.t*4);if(s.t>.25){s.st=0;s.m.visible=false}}}
 B.atk-=dt;if(B.atk<=0){B.seq++;if(B.seq%2){const n=B.zi>=4?3:B.zi>=2?2:1;for(let i=0;i<n;i++){const s=B.strips[i];s.st=1;s.t=0;s.a=P.a+[0,.95,-.95][i]*(B.seq%4===1?1:-1)}beep(300,.2,'square',.04)}else{const n=2+(B.zi>>1);for(let i=0;i<n;i++)setTimeout(()=>{if(BS===B&&!B.die&&P.mode==='tree'&&!paused)spawnProj({m:B.m,throwAnim:0})},i*260)}B.atk=Math.max(2,3.4-.2*B.zi)}
 // parlayan top
 const bm=B.ballM;if(B.fly){const f=B.fly;f.t+=dt/.5;bm.visible=true;tmp.copy(B.m.position).y+=.6;bm.position.lerpVectors(f.from,tmp,Math.min(1,f.t));bm.position.y+=Math.sin(Math.min(1,f.t)*Math.PI)*1.2;if(f.t>=1){B.fly=null;bm.visible=false;B.ballT=1.6;B.hp--;B.hit=.8;B.atk=Math.max(B.atk,1.6);shake=.4;sparkle(B.m.position.clone(),D.c,50,7,1);beep(160,.3,'square',.08);beep(900,.15,'triangle');bossBar();if(B.hp<=0){B.die=1.5;B.strips.forEach(s=>{s.st=0;s.m.visible=false});projs.forEach(p=>world.remove(p.m));projs=[];beep(523,.2,'triangle');setTimeout(()=>beep(784,.3,'triangle'),200);return}pop('Vurdun!')}}
 else if(B.hold){bm.visible=true;bm.position.copy(P.center);bm.position.x+=Math.cos(P.a)*.55;bm.position.z+=Math.sin(P.a)*.55;bm.position.y+=.75}
 else if(B.ball!=null){bm.visible=true;const r=rAt(P.y)+.6;bm.position.set(Math.cos(B.ball)*r,P.y+1.2+Math.sin(now*4)*.12,Math.sin(B.ball)*r);if(Math.abs(angDiff(P.a,B.ball))<.3){B.hold=true;B.ball=null;beep(990,.12,'triangle');sparkle(bm.position.clone(),D.c,14,2,.6)}}
 else{bm.visible=false;B.ballT-=dt;if(B.ballT<=0)B.ball=P.a+(Math.random()<.5?-1:1)*rnd(.9,1.5)}
 bm.scale.setScalar(1+Math.sin(now*8)*.1);
 const on=B.strips.some(s=>s.st===1&&Math.abs(angDiff(P.a,s.a))<.5),h=on?'Kırmızı şeritten çık! ◀ ▶':B.fly?'...':B.hold?'Şimdi "Fırlat!"':B.ball!=null?(angDiff(B.ball,P.a)>0?'◀ ':'')+'Parlayan topu yakala'+(angDiff(B.ball,P.a)>0?'':' ▶'):'Dikkat et, saldıracak';const he=$('bossh');if(he.textContent!==h){he.textContent=h;he.className=on?'d':B.hold?'g':''}}
function bossGate(){if(P.mode!=='tree')return;const z=zoneAt(Math.min(H-1,P.prevY)),g=FTOP(z)-10;if(P.prevY<=g+.01&&P.y>g&&gated(z)){P.y=g;P.hook=null;const n=performance.now();if(n-(P.gT||0)>3500&&!BS){P.gT=n;toast('Geçit kapalı! Önce canavarı yen')}}}
function bossGateAir(py){const z=zoneAt(Math.max(0,Math.min(H-1,py))),g=FTOP(z)-10;if(py<=g+.01&&P.pos.y>g&&gated(z)&&Math.hypot(P.pos.x,P.pos.z)<60){P.pos.y=g;P.vel.y=Math.min(P.vel.y,-1);const n=performance.now();if(n-(P.gT||0)>3500){P.gT=n;toast('Yukarısı kapalı! Ağaca tutunup canavarı yen')}}}

// ---------- satıcı sesi ayarı ----------
$('svoi').onclick=()=>{S.set.voice=S.set.voice===false;renderVoi();save()};function renderVoi(){const on=S.set.voice!==false;$('svoi').textContent=on?'Açık':'Kapalı';$('svoi').classList.toggle('on',on)}renderVoi();
function batWing(s){const h=new THREE.Shape();h.moveTo(0,.05);h.quadraticCurveTo(s*.4,.75,s*.95,.8);h.lineTo(s*1.7,.35);h.quadraticCurveTo(s*1.35,.3,s*1.3,-.1);h.quadraticCurveTo(s*1.0,.12,s*.85,-.28);h.quadraticCurveTo(s*.6,.02,s*.4,-.3);h.quadraticCurveTo(s*.25,-.1,0,-.2);return new THREE.ShapeGeometry(h,6)}
// ---------- başlat ----------
buildWorld();
if(S.cp>0){P.mode='tree';P.y=S.cp;P.atStop=STOPS.indexOf(S.cp);$('go').textContent='Devam et · '+S.cp+' m'}
else{P.mode='ground';P.y=0;P.atStop=-1;P.pos.set(SHOP_POS.x,0,SHOP_POS.z+4.5);P.h=-Math.PI/2;player.userData.yaw=Math.PI/2-P.h}
P.hp=P.max;P.en=P.enMax;placePlayer();camA=P.a;setEnemies(zoneAt(P.pos.y));curZone=zoneAt(P.pos.y);
{const st=P.atStop>=0;camPos.set(Math.cos(camA)*9,P.y+2.5,Math.sin(camA)*9);camLook.set(0,P.y+2,0)}
applyCos(player.userData,S.cos);migratePets();refreshPets();buildNPCs();buildSellers();optimizeWorld();applyQuality();lobbyInfo();renderAbil();P.fuel=jetMax();itemsDraw(0);
$('zname').textContent=ZONES[curZone].name;updHUD();updBag();requestAnimationFrame(loop);
$('nick').value=S.nick||'';
const HOSTED=true;
// ---------- tam ekran ----------
const deEl=document.documentElement,fsNow=()=>document.fullscreenElement||document.webkitFullscreenElement,fsReq=deEl.requestFullscreen||deEl.webkitRequestFullscreen;
const fsOK=!!fsReq&&document.fullscreenEnabled!==false&&document.webkitFullscreenEnabled!==false;
const fsApp=()=>!fsNow()&&(navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches);
const isIOS=/iPhone|iPod|iPad/.test(navigator.userAgent);
function goFull(){try{if(!fsOK||fsNow()||fsApp())return;const lock=()=>{try{const l=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');l&&l.catch&&l.catch(()=>{})}catch(e){}};const p=fsReq.call(deEl,{navigationUI:'hide'});p&&p.then?p.then(lock,()=>{}):lock()}catch(e){}}
function fsTap(){if(fsNow()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}else if(fsOK)goFull();else openLP('fs')}
function fsUI(){const hide=fsApp()||(!fsOK&&!(HOSTED&&isIOS));$('fsb').style.display=$('fsrow').style.display=hide?'none':'';$('fsb').textContent=fsNow()?'✕ Tam ekrandan çık':'⛶ Tam ekran';$('fst').textContent=fsNow()?'Çık':'Aç'}
$('fsb').onclick=fsTap;$('fst').onclick=fsTap;['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>{fsUI();setTimeout(resize,150)}));fsUI();
function startGame(){if(running)return;if(innerWidth<1000)goFull();
 S.nick=($('nick').value||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g,'').trim().slice(0,14);save();try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.resume)ac.resume()}catch(e){}lobbyLeave();running=true;paused=false;last=performance.now();startTime=performance.now();zoneBanner(ZONES[curZone]);beep(440,.1,'triangle')}
try{if(hot&&hot.ready)hot.ready(d=>{if(!running&&d&&typeof d.coins==='number'){S=Object.assign(freshS(),d);['pets','cosOwn','petInv','act'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[]});if(!S.dex||typeof S.dex!=='object')S.dex={};S.set=Object.assign({vol:.8,music:true,q:'auto',sens:1},S.set&&typeof S.set==='object'?S.set:{});applyLooks();migratePets();refreshPets();updHUD();lobbyInfo();applyQuality()}})}catch(e){}
setInterval(()=>{if(running)save()},5000);
addEventListener('pagehide',()=>{if(running)save()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)save()});
// modüllerin kullandığı köprü
window.ZT={$,P,K,H,JOY,ZONES,peersMap,onPanel,toast,beep,pop,sparkle,save,syncPeers,cleanName,bubble,applyLooks,updHUD,lobbyInfo,openPanel,closeLP,start:startGame,camera,renderer,CAM,step,render,flying,world,player,OBST,makePlayer,nameSprite,shadowAll,signTex,sr,syncPose:v=>{PK=v},want,wantL,camPiv,camPos,camLook,placePlayer,releaseKeys,angDiff,dismount,dropCarry,setPaused(v){paused=v;if(!v)last=performance.now()},
 get S(){return S},get room(){return room},set room(r){room=r},get running(){return running},get paused(){return paused},titleOf:()=>''};
}
