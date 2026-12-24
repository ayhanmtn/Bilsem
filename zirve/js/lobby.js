// Odalar, davet, sohbet ve oyuncu listesi arayüzü
(()=>{
'use strict';
const Z=window.ZT;if(!Z)return;const {$}=Z,S=()=>Z.S;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const code=v=>String(v||'').toLowerCase().replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c').replace(/[^a-z0-9_-]/g,'').slice(0,20);
const newCode=()=>'agac-'+ZNet.rid(6);
const ss={get(k){try{return sessionStorage.getItem(k)||''}catch(e){return''}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
let cur={code:'',pw:'',open:false},busy=0,muted=new Set(),log=[],unread=0,tab='sohbet',offList=null,offList2=null,joinedAt=0;
const QUICK=['Merhaba!','Beni bekle','Yukarı gel','Yardım et!','Canavara dikkat','Aferin!','Hadi yarışalım','Köyde buluşalım','Teşekkürler','Görüşürüz'],EMO=['😀','😂','😮','😢','👍','👋','❤️','🎉','🐒','🏆'];
// ---- bağlanma ----
function netPill(t,ok){const n=$('net');n.style.display='flex';n.textContent=t;n.style.background=ok===true?'rgba(30,125,68,.85)':ok===false?'rgba(190,50,32,.85)':'rgba(0,0,0,.55)'}
async function go(c,pw,open){
 c=code(c)||newCode();pw=String(pw||'').slice(0,40);const my=++busy;
 if(Z.room){Z.room.leave();Z.room=null}Z.syncPeers([]);muted.clear();
 cur={code:c,pw,open:!!open};S().oda=c;ss.set('zt_pw',pw);ss.set('zt_pwc',c);Z.save();log=[];unread=0;badge();fill();
 if(!ZNet.supported()){netPill('Çevrimdışı',false);Z.toast('Bu tarayıcıda çevrimiçi oyun açılamadı');return}
 netPill('Bağlanıyor…');let warned=false;
 try{const r=await ZNet.join({code:c,pw,open,
   onStatus:n=>{if(my!==busy)return;netPill('🔑 '+c+(n?'':' · yeniden bağlanıyor…'),n>0?true:false);if(n&&!joinedAt)joinedAt=1;room()},
   onLocked:()=>{if(my!==busy||warned)return;warned=true;sys(pw?'Şifre yanlış. Bu kodda başka şifreli bir oda var.':'Bu oda şifreli. Oda sekmesinden şifreyi yaz.');openS('oda');$('spw').focus();Z.toast(pw?'Oda şifresi yanlış':'Bu oda şifreli')}});
  if(my!==busy){r.leave();return}
  Z.room=r;let op=null;r.onPeers(ch=>{Z.syncPeers(ch.peers);people(ch.peers);if(r.open!==op){op=r.open;room()}});
  r.on('c',(d,p)=>{if(typeof d==='string'&&!r.open)say(p,safe(d))});
  r.on('q',(d,p)=>{if(QUICK[d])say(p,QUICK[d])});r.on('m',(d,p)=>{if(EMO[d])say(p,EMO[d],true)});
  sys(open?'Açık oda kuruldu. Yazılı sohbet kapalı, hazır mesajlar açık.':'Oda: '+c);room()
 }catch(e){console.error(e);if(my===busy)netPill('Bağlanamadı',false)}
}
// ---- mesajlar ----
// çocuklar da oynuyor: bağlantı ve telefon numarası paylaşımını kapat
const safe=t=>String(t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g,'').replace(/(https?:\/\/|www\.)\S+/gi,'•••').replace(/\S+\.(com|net|org|tr|io|gg|me)\b\S*/gi,'•••').replace(/(?:\d[\s().-]*){7,}/g,'•••').trim().slice(0,120);
function say(p,t,emo){if(!t||muted.has(p.peer))return;const nm=Z.cleanName(p.presence&&p.presence.n);push(nm,t);Z.bubble(p.peer,t,emo);Z.beep(880,.05,'sine',.03)}
function sys(t){push('',t)}
function push(n,t,me){log.push({n,t,me});if(log.length>60)log.shift();if(!$('sosyal').classList.contains('show')||tab!=='sohbet'){if(n){unread++;badge()}feed(n,t)}chat()}
function feed(n,t){if(!Z.running)return;const f=$('feed'),d=el('div');if(n)d.append(el('b','',n+': '));d.append(t);f.append(d);while(f.children.length>3)f.firstChild.remove();setTimeout(()=>d.remove(),5000)}
function badge(){const b=$('sosn');b.textContent=unread>9?'9+':unread;b.style.display=unread?'':'none'}
function chat(){const b=$('slog');b.textContent='';log.forEach(m=>{const d=el('div',m.me?'me':m.n?'':'sys');if(m.n)d.append(el('b','',m.n+': '));d.append(m.t);b.append(d)});b.scrollTop=b.scrollHeight}
let sent=[];function can(){const n=Date.now();sent=sent.filter(x=>n-x<5000);if(!Z.room||!Z.room.connected()){Z.toast('Önce bir odaya bağlan');return false}if(sent.length>=5){Z.toast('Biraz yavaş 🙂');return false}sent.push(n);return true}
function send(k,d,t){if(!can())return;Z.room.emit(k,d);push(Z.cleanName(S().nick),t,true);if(k==='m')Z.bubble(null,t,true)}
QUICK.forEach((q,i)=>{const b=el('button','',q);b.onclick=()=>send('q',i,q);$('squick').append(b)});
EMO.forEach((q,i)=>{const b=el('button','',q);b.onclick=()=>send('m',i,q);$('semo').append(b)});
$('sform').addEventListener('submit',e=>{e.preventDefault();const t=safe($('stxt').value);if(!t)return;if(Z.room&&Z.room.open){Z.toast('Açık odada yalnız hazır mesajlar var');return}send('c',t,t);$('stxt').value=''});
// ---- oyuncular ----
function people(list){if(tab!=='kisi'||!$('sosyal').classList.contains('show'))return;list=list||(Z.room?Z.room.peers():[]);const b=$('splist');b.textContent='';
 const rows=list.map(p=>{const q=p.isMe?{n:S().nick,y:Z.P.pos.y,lv:S().lvl,ti:S().title,best:S().best}:p.presence||{};return{p,n:Z.cleanName(q.n),y:Math.max(0,Math.round(+q.y||0)),lv:Math.max(1,Math.min(60,q.lv|0)),t:Z.titleOf(q.ti),best:Math.max(0,Math.min(1200,q.best|0))}}).sort((a,c)=>c.y-a.y);
 rows.forEach((r,i)=>{const d=el('div','pr');d.append(el('span','pi',i===0&&rows.length>1?'👑':String(i+1)));const t=el('div');t.append(el('b','',r.n+(r.p.isMe?' (sen)':'')),el('small','','Sv '+r.lv+(r.t?' · '+r.t:'')+' · en yüksek '+r.best+' m'));d.append(t,el('span','ph',r.y+' m'));
  if(!r.p.isMe){const m=el('button','',muted.has(r.p.peer)?'🔇':'🔊');m.setAttribute('aria-label',r.n+' sesini kapat ya da aç');m.onclick=()=>{muted.has(r.p.peer)?muted.delete(r.p.peer):muted.add(r.p.peer);people()};d.append(m)}b.append(d)})}
setInterval(()=>people(),1500);
// ---- oda sekmesi ----
const link=()=>location.origin+location.pathname+'?oda='+encodeURIComponent(cur.code||code($('oda').value));
const invite=()=>'Zirveye Tırmanış oynuyorum, gel! Oda kodu: '+cur.code+(cur.pw?' (şifreli, şifreyi ayrıca söylerim)':'')+'\n'+link();
function room(){const op=Z.room?Z.room.open:cur.open;$('scode').textContent=cur.code||'–';$('sinfo').textContent=(cur.pw?'🔒 Şifreli · ':'')+(op?'🌍 Açık oda: listede görünür, yazılı sohbet kapalı':'🔑 Özel oda: yalnız kodu bilen girer');$('stxt').disabled=op;$('stxt').placeholder=op?'Açık odada hazır mesajları kullan':'Mesaj yaz…';$('swa').href='https://wa.me/?text='+encodeURIComponent(invite())}
function fill(){$('oda').value=cur.code||code(S().oda);room()}
function copy(b){const t=b.textContent;const done=x=>{b.textContent=x;setTimeout(()=>b.textContent=t,1800)};try{navigator.clipboard.writeText(link()).then(()=>done('Kopyalandı!'),()=>done('Kopyalanamadı'))}catch(e){done('Kopyalanamadı')}}
$('scopy').onclick=e=>copy(e.target);
$('sjoin').onclick=()=>{const c=code($('sodc').value)||cur.code;go(c,$('spw').value,false);$('spw').value='';$('sodc').value=''};
$('snew').onclick=()=>go(newCode(),'',false);
function list(box){return ZNet.watchOpen((a,n)=>{box.textContent='';if(!a.length){box.append(el('p','',n?'Şu an açık oda yok. Kendin kurabilirsin!':'Bağlanıyor…'));return}
  a.forEach(o=>{const b=el('button','odb');b.append(el('b','',(o.l?'🔒 ':'🌍 ')+o.c),el('span','',o.n+' oyuncu'));b.onclick=()=>{if(o.l){(Z.running?$('sodc'):$('oda')).value=o.c;const f=Z.running?$('spw'):$('odap');f.focus();Z.toast('Odanın şifresini yaz');if(!Z.running)$('odap').scrollIntoView({block:'nearest'});return}Z.running?go(o.c,'',false):start(o.c,'',false)};box.append(b)})})}
function openS(t){if(!Z.running)return;tab=t||tab;$('sosyal').classList.add('show');document.querySelectorAll('#sosyal [data-t]').forEach(b=>b.classList.toggle('sel',b.dataset.t===tab));document.querySelectorAll('#sosyal .st').forEach(d=>d.classList.toggle('on',d.dataset.s===tab));
 if(tab==='sohbet'){unread=0;badge();chat()}if(tab==='kisi')people();if(tab==='oda'){room();if(!offList&&ZNet.supported())offList=list($('sopen'))}else if(offList){offList();offList=null}}
function closeS(){$('sosyal').classList.remove('show');if(document.activeElement)document.activeElement.blur();if(offList){offList();offList=null}}
$('sosb').onclick=()=>$('sosyal').classList.contains('show')?closeS():openS(unread?'sohbet':tab);$('sosx').onclick=closeS;
document.querySelectorAll('#sosyal [data-t]').forEach(b=>b.onclick=()=>openS(b.dataset.t));
addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT'){if(e.code==='Escape')closeS();return}if(e.code==='KeyT'&&Z.running&&!Z.paused){e.preventDefault();openS('sohbet');$('stxt').focus()}});
document.querySelectorAll('#sosyal input,#lpanel input,#lpanel textarea').forEach(i=>i.addEventListener('keydown',e=>{if(e.code!=='Escape')e.stopPropagation()}));
// ---- lobi ----
function start(c,pw,open){Z.closeLP();Z.start();go(c,pw,open)}
const q=(()=>{try{return code(new URLSearchParams(location.search).get('oda'))}catch(e){return''}})();
const last=code(S().oda);cur.code=q||(last&&last!=='genel'?last:'');fill();
if(q){$('davet').style.display='';$('davet').textContent='🎉 '+q+' odasına davetlisin. Başla’ya bas!'}
$('go').onclick=()=>{const c=cur.code||newCode();start(c,ss.get('zt_pwc')===c?ss.get('zt_pw'):'',false)};
$('okur').onclick=()=>start(newCode(),$('kurp').value,$('kura').checked);
$('ogir').onclick=()=>{const c=code($('oda').value);if(!c){Z.toast('Oda kodunu yaz');$('oda').focus();return}start(c,$('odap').value,false)};
Z.onPanel.friends=()=>{if(!offList2&&ZNet.supported())offList2=list($('lopen'))};Z.onPanel.close=()=>{if(offList2){offList2();offList2=null}};
// ---- kayıt taşıma ----
$('kver').onclick=()=>{Z.save();$('ktxt').value=ZSave.exportCode(S());$('ktxt').select();try{navigator.clipboard.writeText($('ktxt').value).then(()=>{$('kmsg').textContent='Kod kopyalandı. Diğer telefonda buraya yapıştır.'},()=>{$('kmsg').textContent='Kodu seçip kopyala.'})}catch(e){$('kmsg').textContent='Kodu seçip kopyala.'}};
let sure=false;$('kal').onclick=()=>{if(!$('ktxt').value.trim()){$('kmsg').textContent='Önce kodu yapıştır.';return}if(!sure){sure=true;$('kal').textContent='Eminim, bu kaydı yükle';$('kmsg').textContent='Bu cihazdaki ilerlemenin yerine geçecek.';setTimeout(()=>{sure=false;$('kal').textContent='Koddan yükle'},6000);return}const e=ZSave.importCode($('ktxt').value);if(e){$('kmsg').textContent=e;return}$('kmsg').textContent='Yüklendi, oyun yenileniyor…';setTimeout(()=>location.reload(),700)};
if(ZSave.recovered)setTimeout(()=>Z.toast('Kaydın '+ZSave.recovered+'ten geri yüklendi'),1500);
Z.go=go;
})();
