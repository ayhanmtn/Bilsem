// Ağ katmanı: birbirinden bağımsız, şifreli odalar. Oyun kodundan bağımsızdır.
// Taşıyıcı: herkese açık MQTT aracıları. Oda konusu ve anahtarı, oda kodu + şifreden türetilir;
// aracı ya da kodu bilmeyen biri içeriği okuyamaz.
(()=>{
'use strict';
const ROOT='zirvetirmanis/v2/',URLS=window.ZNET_URLS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081'];
const FAST=['x','y','z','ry','md','st','ch','ph','vs','va','vf','jt','wg','bt','px','pz'],MAX_PEERS=24;
const enc=new TextEncoder(),dec=new TextDecoder();
const hexs=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const rid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>(x%36).toString(36)).join('');
const supported=()=>typeof mqtt!=='undefined'&&!!(window.crypto&&crypto.subtle);
// ---- ortak bağlantı ----
let clients=null;const subs=new Map(),stat=new Set();
const nConn=()=>clients?clients.filter(c=>c.connected).length:0;
const mask=()=>clients?clients.reduce((m,c,i)=>m|(c.connected?1<<i:0),0):0;
const status=()=>stat.forEach(f=>f(nConn()));
function match(pat,t){return pat.endsWith('/+')?t.startsWith(pat.slice(0,-1))&&!t.slice(pat.length-1).includes('/'):pat===t}
function connect(){
 if(clients)return;clients=[];
 URLS.forEach((u,i)=>{try{
  const c=mqtt.connect(u,{clientId:'zt_'+rid(14),clean:true,connectTimeout:10000,reconnectPeriod:3000,keepalive:30,queueQoSZero:false,resubscribe:false});
  c.on('connect',()=>{const l=[...subs.keys()];if(l.length)c.subscribe(l);status()});
  c.on('close',status);c.on('offline',status);c.on('error',()=>{});
  c.on('message',(t,b)=>{if(b.length>6000)return;for(const [p,fs] of subs)if(match(p,t))fs.forEach(f=>f(t,b,i))});
  clients.push(c)}catch(e){}});
}
function sub(t,f){connect();let s=subs.get(t);if(!s){subs.set(t,s=new Set());clients.forEach(c=>{if(c.connected)c.subscribe(t)})}s.add(f);
 return()=>{s.delete(f);if(!s.size&&subs.get(t)===s){subs.delete(t);clients.forEach(c=>{if(c.connected)c.unsubscribe(t)})}}}
function pub(t,m,only){if(!clients)return 0;let n=0;clients.forEach((c,i)=>{if(c.connected&&(only==null||only===i)){c.publish(t,m,{qos:0});n++}});return n}
// telefon uykudan ya da çevrimdışından dönünce beklemeden yeniden bağlan
function wake(){if(clients)clients.forEach(c=>{if(!c.connected)try{c.reconnect()}catch(e){}})}
addEventListener('online',wake);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
// ---- oda ----
async function derive(code,pw){
 const k=await crypto.subtle.importKey('raw',enc.encode(code+'\n'+(pw||'')),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('zirve-v2|'+code),iterations:60000},k,384);
 return{key:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),id:hexs(b.slice(32,46))}}
const codeTopic=async code=>ROOT+'kod/'+hexs(await crypto.subtle.digest('SHA-256',enc.encode('kod|'+code))).slice(0,24);
async function join(o){
 // o: {code,pw,open,onStatus,onLocked}
 if(!supported())throw new Error('desteklenmiyor');
 const {key,id:roomId}=await derive(o.code,o.pw),ct=await codeTopic(o.code),topic=ROOT+'oda/'+roomId,bye=topic+'/bye';
 const id=rid(10),me={peer:id,isMe:true,sameTab:true,kind:'viewer',presence:{}},peers=new Map(),handlers=new Map(),seen=new Set(),stats={out:0,in:0,bytes:0};
 let cbs=[],snap=[me],dirty=true,cur={},seq=0,lastFast='',lastSlow='',tFast=0,tFull=0,tBeacon=0,needFull=true,dead=false,openRoom=!!o.open;
 async function send(obj,only){if(dead)return;const iv=crypto.getRandomValues(new Uint8Array(12));
  const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(obj))));if(dead)return;
  const m=new Uint8Array(12+c.length);m.set(iv);m.set(c,12);const b=typeof Buffer!=='undefined'?Buffer.from(m):m;stats.out++;stats.bytes+=m.length*pub(topic,b,only)}
 async function onMsg(t,buf){
  if(buf.length<30)return;let m;try{const u=new Uint8Array(buf);m=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))}catch(e){return}
  if(dead||!m||typeof m.i!=='string'||m.i===id||m.i.length>14||typeof m.q!=='number')return;stats.in++;
  let p=peers.get(m.i);
  if(m.t==='e'){if(!p||typeof m.n!=='string')return;const k=m.i+':'+m.q;if(seen.has(k))return;seen.add(k);if(seen.size>400)seen.delete(seen.values().next().value);
   const now=Date.now();p.ev=p.ev.filter(x=>now-x<5000);if(/^p[a-z]$/.test(m.n)){p.pv=(p.pv||[]).filter(x=>now-x<5000);if(p.pv.length>=140)return;p.pv.push(now)}else{if(p.ev.length>=8)return;p.ev.push(now)}(handlers.get(m.n)||[]).forEach(f=>{try{f(m.d,p.pub)}catch(e){}});return}
  if(!Array.isArray(m.f))return;
  if(!p){if(!m.s||peers.size>=MAX_PEERS)return;p={q:-1,ev:[],slow:{},pub:{peer:m.i,isMe:false,sameTab:false,kind:'viewer',presence:{}}};peers.set(m.i,p);setTimeout(()=>{needFull=true},Math.random()*300)}
  p.last=Date.now();p.b=m.b|0;if(m.q<=p.q)return;p.q=m.q;
  if(m.s&&typeof m.s==='object')p.slow=m.s;
  const pr=Object.assign({},p.slow);FAST.forEach((k,i)=>{const v=m.f[i];if(v!==null&&v!==undefined)pr[k]=v});
  for(const k of['x','y','z'])if(typeof pr[k]!=='number'||Math.abs(pr[k])>5000)return;
  p.pub={peer:m.i,isMe:false,sameTab:false,kind:'viewer',presence:pr};dirty=true}
 const offs=[sub(topic,onMsg),sub(bye,(t,b)=>{if(peers.delete(b.toString()))dirty=true}),
  sub(ct,(t,b)=>{try{const m=JSON.parse(b.toString());if(m&&typeof m.r==='string'&&m.r!==roomId.slice(0,8)&&m.l&&peers.size===0&&o.onLocked)o.onLocked()}catch(e){}})];
 const onStat=n=>{needFull=true;o.onStatus&&o.onStatus(n)};stat.add(onStat);setTimeout(()=>!dead&&onStat(nConn()),0);
 // herkesin bağlı olduğu ilk aracıyı kullan: trafik üçte bire iner
 function route(){let m=mask();for(const p of peers.values())m&=p.b;for(let i=0;i<URLS.length;i++)if(m&(1<<i))return i;return null}
 function tick(){
  if(dead)return;const now=Date.now();
  for(const [k,p] of peers)if(now-p.last>9000){peers.delete(k);dirty=true}
  if(dirty){dirty=false;snap=[me,...[...peers.values()].map(p=>p.pub)];cbs.forEach(f=>{try{f({peers:snap})}catch(e){console.error(e)}})}
  if(!nConn()||typeof cur.x!=='number')return;
  const f=FAST.map(k=>cur[k]===undefined?null:cur[k]),fs=JSON.stringify(f),slow={};for(const k in cur)if(!FAST.includes(k))slow[k]=cur[k];if(openRoom)slow.op=1;const ss=JSON.stringify(slow);
  if(needFull||now-tFull>4000||(ss!==lastSlow&&now-tFull>150)){needFull=false;lastSlow=ss;lastFast=fs;tFull=tFast=now;send({i:id,q:++seq,f,s:slow,b:mask()});}
  else{const gap=peers.size===0?4000:peers.size>8?200:peers.size>3?150:100;if(fs!==lastFast&&now-tFast>=gap-5){lastFast=fs;tFast=now;send({i:id,q:++seq,f,b:mask()},route())}}
  if(now-tBeacon>4000){tBeacon=now;let first=true;for(const k of peers.keys())if(k<id)first=false;
   if(first&&o.pw)pub(ct,JSON.stringify({r:roomId.slice(0,8),l:1}));
   if(openRoom){let f2=true;for(const [k,p] of peers)if(k<id&&p.pub.presence.op)f2=false;if(f2)pub(ROOT+'acik/'+roomId.slice(0,12),JSON.stringify({c:o.code,n:peers.size+1,l:o.pw?1:0}))}}
 }
 const iv=setInterval(tick,50),onHide=()=>pub(bye,id);addEventListener('pagehide',onHide);
 return{id,code:o.code,stats,get open(){return openRoom||[...peers.values()].some(p=>p.pub.presence.op)},locked:!!o.pw,
  presence:async patch=>{for(const k in patch){if(patch[k]===null)delete cur[k];else cur[k]=patch[k]}},
  peers:()=>snap,onPeers(fn){cbs.push(fn);dirty=true;return()=>{cbs=cbs.filter(f=>f!==fn)}},
  emit(n,d){return send({t:'e',i:id,q:++seq,n,d})},on(n,f){if(!handlers.has(n))handlers.set(n,[]);handlers.get(n).push(f)},
  connected:()=>nConn()>0,
  leave(){if(dead)return;pub(bye,id);dead=true;clearInterval(iv);offs.forEach(f=>f());stat.delete(onStat);removeEventListener('pagehide',onHide);peers.clear();cbs.forEach(f=>f({peers:[me]}));cbs=[]}};
}
// ---- açık oda listesi ----
function watchOpen(cb){
 const m=new Map();const push=()=>{const now=Date.now();for(const [k,v] of m)if(now-v.t>13000)m.delete(k);cb([...m.values()].sort((a,b)=>b.n-a.n).slice(0,30),nConn())};
 const off=sub(ROOT+'acik/+',(t,b)=>{if(b.length>120)return;try{const o=JSON.parse(b.toString());if(!/^[a-z0-9_-]{1,20}$/.test(o.c)||m.size>200)return;m.set(t,{c:o.c,n:Math.max(1,Math.min(25,o.n|0)),l:!!o.l,t:Date.now()});push()}catch(e){}});
 const iv=setInterval(push,2000);push();return()=>{off();clearInterval(iv)}}
window.ZNet={join,watchOpen,supported,rid,nConn};
})();
