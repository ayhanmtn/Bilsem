// Kayıt sistemi: otomatik kayıt, iki yedek, taşıma kodu. Oyun kodundan bağımsızdır.
(()=>{
'use strict';
const KEY='zirve_v2',B1='zirve_v2_yedek1',B2='zirve_v2_yedek2',BT='zirve_v2_yedek_t',EVERY=10*60*1000;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const valid=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&typeof o.coins==='number'&&isFinite(o.coins)&&o.coins>=0;
const parse=t=>{try{const o=JSON.parse(t);return valid(o)?o:null}catch(e){return null}};
let lastTxt=null,locked=false,failed=false,recovered='';
function read(){
 for(const [k,ad] of [[KEY,''],[B1,'yakın yedek'],[B2,'eski yedek']]){const t=get(k),o=t&&parse(t);if(o){if(ad)recovered=ad;return o}}
 return null}
function write(S){
 if(locked||!valid(S))return false;
 let t;try{t=JSON.stringify(S)}catch(e){return false}
 if(t===lastTxt)return true;
 const old=get(KEY),bt=+get(BT)||0;
 if(old&&Date.now()-bt>EVERY&&parse(old)){const b=get(B1);if(b)put(B2,b);put(B1,old);put(BT,String(Date.now()))}
 const ok=put(KEY,t);failed=!ok;if(ok)lastTxt=t;return ok}
// ---- taşıma kodu ----
const sum=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const b64=t=>{const u=new TextEncoder().encode(t);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const un64=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
function exportCode(S){const t=JSON.stringify(S);return'ZT1.'+sum(t)+'.'+b64(t)}
// dışarıdan gelen kayıtta yalnız sade değerlere izin ver (HTML işaretleri atılır)
function clean(v,d){
 if(d>6)return null;
 if(typeof v==='number')return isFinite(v)?v:0;
 if(typeof v==='boolean'||v===null)return v;
 if(typeof v==='string')return v.replace(/[<>&"'`]/g,'').slice(0,60);
 if(Array.isArray(v))return v.slice(0,2000).map(x=>clean(x,d+1));
 if(typeof v==='object'){const o={};for(const k of Object.keys(v).slice(0,500))if(/^[\w-]{1,30}$/.test(k)&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')o[k]=clean(v[k],d+1);return o}
 return null}
function importCode(code){
 const p=String(code||'').replace(/\s+/g,'').split('.');
 if(p.length!==3||p[0]!=='ZT1')return'Bu bir kayıt kodu değil.';
 let t;try{t=un64(p[2])}catch(e){return'Kod eksik ya da bozuk.'}
 if(sum(t)!==p[1])return'Kod eksik kopyalanmış. Tamamını yapıştır.';
 const o=parse(t);if(!o)return'Kod okunamadı.';
 const old=get(KEY);if(old&&parse(old)){const b=get(B1);if(b)put(B2,b);put(B1,old);put(BT,String(Date.now()))}
 if(!put(KEY,JSON.stringify(clean(o,0))))return'Bu tarayıcıda kayıt yapılamıyor.';
 locked=true;return''}
window.ZSave={read,write,exportCode,importCode,get failed(){return failed},get recovered(){return recovered}};
})();
