// Seviye, yetenek puanları, başarımlar ve unvanlar
(()=>{
'use strict';
const Z=window.ZT;if(!Z)return;const {$,P}=Z,S=()=>Z.S;
const MAXL=60,SK=[['tirmanma','🧗','Tırmanma','+%3 tırmanış hızı'],['dayaniklilik','🔋','Dayanıklılık','%3 az enerji harcar'],['can','❤️','Can','+8 en yüksek can'],['enerji','⚡','Enerji','+8 en yüksek enerji'],['hiz','👟','Hız','+%3 koşu hızı'],['ziplama','🦘','Zıplama','+%3 zıplama gücü'],['savunma','🛡️','Savunma','%3 az hasar'],['sans','🍀','Şans','+%2 çift toplama'],['yuzme','🏊','Yüzme','+%4 yüzme hızı']],MAXS=10;
const need=l=>100+(l-1)*60;
const c=()=>S().st.c||{},tot=()=>Object.values(c()).reduce((a,b)=>a+(+b||0),0);
const ACH=[
 ['a100','🌱','İlk 100 Metre','100 metreye çık',100,()=>S().best,30,'Filiz'],
 ['a500','🌿','Yarım Yol','500 metreye çık',500,()=>S().best,100,'Dal Gezgini'],
 ['zirve','🏔️','Zirvenin Fatihi','Zirveye ulaş',1,()=>S().wins,300,'Zirvenin Fatihi'],
 ['zirve5','👑','Zirve Ustası','5 kez zirveye ulaş',5,()=>S().wins,800,'Zirve Ustası'],
 ['boss1','⚔️','Canavar Avcısı','Bir bölge canavarı yen',1,()=>S().st.boss,60,'Avcı'],
 ['boss6','🐉','Ejderha Avcısı','6 bölge canavarı yen',6,()=>S().st.boss,400,'Ejderha Avcısı'],
 ['topla','🧺','Toplayıcı','300 eşya topla',300,tot,120,'Toplayıcı'],
 ['koleksiyon','💎','Efsanevi Koleksiyoncu','6 türün hepsinden topla',6,()=>Object.values(c()).filter(x=>x>0).length,250,'Koleksiyoncu'],
 ['pet','🐾','Pet Ustası','8 farklı pet bul',8,()=>Object.keys(S().dex).length,250,'Pet Ustası'],
 ['deniz','🌊','Denizlerin Kralı','25 inci topla',25,()=>S().st.inci,200,'Denizlerin Kralı'],
 ['servet','💰','Servet','Aynı anda 5000 altının olsun',5000,()=>S().coins,300,'Zengin'],
 ['yaris','🏁','Yarışçı','3 yarış kazan',3,()=>S().st.race,200,'Yarışçı'],
 ['boya','🎯','Boya Ustası','3 paintball maçı kazan',3,()=>S().st.pb,250,'Boya Ustası'],
 ['bayrak','🚩','Bayrak Avcısı','10 bayrak getir',10,()=>S().st.pbf,250,'Bayrak Avcısı'],
 ['surucu','🚗','Büyük Kâşif','Araç ya da atla 5000 m git',5000,()=>S().st.drive,200,'Kâşif'],
 ['arkadas','🤝','Arkadaş Canlısı','Arkadaşlarla 10 dakika oyna',600,()=>S().st.birlikte,150,'Dost'],
 ['sv10','⭐','Seviye 10','10. seviyeye ulaş',10,()=>S().lvl,150,'Deneyimli'],
 ['sv25','🌟','Seviye 25','25. seviyeye ulaş',25,()=>S().lvl,500,'Efsane']];
const num=v=>+v||0;
function fix(){const s=S();if(!(s.lvl>=1&&s.lvl<=MAXL))s.lvl=1;s.lvl|=0;if(!(s.xp>=0))s.xp=0;if(!s.sk||typeof s.sk!=='object'||Array.isArray(s.sk))s.sk={};
 let sum=0;SK.forEach(k=>{s.sk[k[0]]=Math.max(0,Math.min(MAXS,num(s.sk[k[0]])|0));sum+=s.sk[k[0]]});if(sum>s.lvl-1){SK.forEach(k=>s.sk[k[0]]=0)}
 if(!Array.isArray(s.ach))s.ach=[];if(typeof s.title!=='string'||!s.ach.includes(s.title))s.title=''}
const pts=()=>S().lvl-1-SK.reduce((a,k)=>a+S().sk[k[0]],0);
function add(n){const s=S();if(s.lvl>=MAXL)return;s.xp+=Math.max(0,n)||0;let up=0;while(s.lvl<MAXL&&s.xp>=need(s.lvl)){s.xp-=need(s.lvl);s.lvl++;s.coins+=20;up++}
 if(up){Z.pop('Seviye '+s.lvl+'!');Z.toast('Seviye '+s.lvl+'! +1 yetenek puanı, +'+20*up+' altın');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>Z.beep(f,.18,'triangle'),i*90));Z.sparkle(P.center.clone(),0xffd86a,40,4,1);P.hp=P.max;P.en=P.enMax;Z.save()}hud()}
function hud(){const s=S();$('lvn').textContent=s.lvl;$('lvx').style.width=(s.lvl>=MAXL?100:Math.min(100,s.xp/need(s.lvl)*100))+'%';$('lvp').style.display=pts()>0?'':'none';$('lblv').textContent='Sv '+s.lvl;const left=Math.max(0,Math.ceil(Z.H-P.pos.y));$('kalan').textContent=left?'🏔 '+left+' m':'🏔 zirve'}
// deneyim kaynakları: saniyede bir sayaç farkına bakılır
let pv=null;const snapS=()=>({tot:tot(),boss:num(S().st.boss),cp:S().cp,wins:num(S().wins),mis:S().mis.length,g:num(S().st.race)+num(S().st.surv)+num(S().st.park)+num(S().st.pb),inci:num(S().st.inci),drive:num(S().st.drive)});
let climb=0,ly=P.y,seen={};
function tick(){
 if(!Z.running)return;const n=snapS();if(pv){const d=k=>Math.max(0,n[k]-pv[k]);let x=d('tot')*3+d('boss')*150+(d('cp')>0?15:0)+d('wins')*500+d('mis')*80+d('g')*100+d('inci')*5+d('drive')*.05;
  if(P.mode==='tree'){const dy=P.y-ly;if(dy>0&&dy<12)climb+=dy;ly=P.y}else ly=P.mode==='air'?1e9:P.y;x+=climb*.6;climb=0;add(x)}pv=n;
 if(Z.peersMap.size>0)S().st.birlikte=num(S().st.birlikte)+1;
 for(const a of ACH)if(!S().ach.includes(a[0])&&num(a[5]())>=a[4]){S().ach.push(a[0]);S().coins+=a[6];Z.toast(a[1]+' Başarım: '+a[2]+' · +'+a[6]+' altın');Z.beep(988,.2,'triangle');setTimeout(()=>Z.beep(1319,.3,'triangle'),140);Z.save();break}
 hud()}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function renderChar(){fix();const s=S(),b=$('chbody');b.textContent='';
 const h=el('div','chh');h.append(el('b','','Seviye '+s.lvl),el('span','',s.lvl>=MAXL?'En yüksek seviye':Math.floor(s.xp)+' / '+need(s.lvl)+' deneyim'),el('span','chp',pts()+' puan'));b.append(h);
 const g=el('div','skg');for(const k of SK){const v=s.sk[k[0]],r=el('div','sk');const t=el('div');t.append(el('b','',k[1]+' '+k[2]+' '+v+'/'+MAXS),el('small','',k[3]));const bt=el('button','tog','+');bt.setAttribute('aria-label',k[2]+' artır');bt.disabled=pts()<1||v>=MAXS;bt.onclick=()=>{if(pts()<1||s.sk[k[0]]>=MAXS)return;s.sk[k[0]]++;Z.beep(784,.08,'triangle');Z.applyLooks();Z.save();renderChar();hud()};r.append(t,bt);g.append(r)}b.append(g);
 b.append(el('p','','Gücünü köydeki spor parkında artırırsın.'));
 const w=el('div','chh');w.append(el('b','','Unvan'));const sel=el('select');sel.id='unvan';sel.append(new Option('Yok',''));ACH.filter(a=>s.ach.includes(a[0])).forEach(a=>sel.append(new Option(a[7],a[0])));sel.value=s.title;sel.onchange=()=>{s.title=sel.value;Z.save()};w.append(sel);b.append(w);
 const bt=el('button','lbb sm','Puanları sıfırla (50 altın)');bt.disabled=s.coins<50||pts()===s.lvl-1;bt.onclick=()=>{if(s.coins<50)return;s.coins-=50;SK.forEach(k=>s.sk[k[0]]=0);Z.applyLooks();Z.save();renderChar();hud();Z.updHUD();Z.lobbyInfo()};b.append(bt)}
function renderAch(){fix();const b=$('acbody');b.textContent='';b.append(el('p','',S().ach.length+' / '+ACH.length+' tamamlandı. Her başarım bir unvan açar.'));
 for(const a of ACH){const v=Math.min(a[4],Math.floor(num(a[5]()))),ok=S().ach.includes(a[0]),r=el('div','ach'+(ok?' ok':''));const t=el('div');t.append(el('b','',a[2]),el('small','',a[3]+' · +'+a[6]+' altın · unvan: '+a[7]));const p=el('div','pb'),i=el('i');i.style.width=(ok?100:v/a[4]*100)+'%';p.append(i);t.append(p);r.append(el('span','ai',ok?a[1]:'🔒'),t,el('span','av',ok?'✓':v+'/'+a[4]));b.append(r)}}
$('lvpill').onclick=()=>Z.openPanel('char');
Z.onPanel.char=renderChar;Z.onPanel.ach=renderAch;
Z.titleOf=id=>{const a=ACH.find(x=>x[0]===id);return a?a[7]:''};
fix();Z.applyLooks();P.hp=P.max;P.en=P.enMax;hud();setInterval(tick,1000);
})();
