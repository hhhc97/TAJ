/* ربط تاج شمس بـ Supabase — ضع رابط مشروعك والمفتاح العام (anon/publishable) فقط. لا تضع service_role هنا أبداً */
window.CLOUD=(function(){
var B='https://avyahitczsinfjnvvbfe.supabase.co',A='sb_publishable_e3RVuu3UKEuVqyoxe5SRZw_T_yHuR3W',S={};
function ready(){return !/YOUR-/.test(B+A)}
function em(r){return(r?'rep'+r.id:'admin')+'@ts.app'}
function j(r){return r.text().then(function(t){var d=null;try{d=JSON.parse(t)}catch(e){}if(!r.ok)throw new Error((d&&(d.msg||d.message||d.error_description))||'خطأ '+r.status);return d})}
function tok(r,pw){var k='sbrt:'+em(r),s=S[k];if(s&&s.exp>Date.now()+30000)return Promise.resolve(s.at);
 var rt=(s&&s.rt)||localStorage.getItem(k);pw=pw||window.CLOUDP;var q=rt?{refresh_token:rt}:pw?{email:em(r),password:pw+'|ts-app'}:null;
 if(!q)return Promise.reject(new Error('سجّل الدخول من جديد لتفعيل المزامنة'));
 return fetch(B+'/auth/v1/token?grant_type='+(rt?'refresh_token':'password'),{method:'POST',headers:{apikey:A,'Content-Type':'application/json'},body:JSON.stringify(q)}).then(j).then(function(d){
  S[k]={at:d.access_token,rt:d.refresh_token,exp:Date.now()+d.expires_in*1000};try{localStorage.setItem(k,d.refresh_token)}catch(e){}return d.access_token
 },function(e){if(rt&&pw){try{localStorage.removeItem(k)}catch(x){}delete S[k];return tok(r,pw)}throw e})}
function post(p,r){if(!ready())return Promise.reject(new Error('اضبط رابط ومفتاح Supabase داخل cloud.js'));
 return tok(r,p.admin?p.token:null).then(function(t){var H={apikey:A,Authorization:'Bearer '+t,'Content-Type':'application/json'},R=B+'/rest/v1/';
  function all(q,o,acc){return fetch(R+q+'&limit=1000&offset='+o,{headers:H}).then(j).then(function(x){acc=acc.concat(x);return x.length===1000?all(q,o+1000,acc):acc})}
  if(p.ping)return{ok:1};
  if(p.order)return fetch(R+'orders',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify({id:p.order.id,data:p.order,deleted:false,updated_at:new Date().toISOString()})}).then(j).then(function(){return{ok:1,id:p.order.id}});
  if(p.del)return fetch(R+'orders?id=eq.'+encodeURIComponent(p.del),{method:'PATCH',headers:H,body:JSON.stringify({deleted:true,updated_at:new Date().toISOString()})}).then(j).then(function(){return{ok:1}});
  if(p.action==='list'||p.action==='trash')return all('orders?select=data,updated_at&order=id&deleted=eq.'+(p.action==='trash'),0,[]).then(function(x){return{ok:1,orders:x.map(function(o){if(p.action==='trash')o.data.deletedAt=o.updated_at;return o.data})}});
  if(p.action==='cusave')return fetch(R+'customers?on_conflict=a',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify(p.list.map(function(c){return{a:c.a,n:c.n,rep:'rep'+p.rid+'@ts.app'}}))}).then(j).then(function(){return{ok:1}});
  if(p.action==='cudel')return fetch(R+'customers?a=eq.'+encodeURIComponent(p.a)+'&rep=eq.'+encodeURIComponent('rep'+p.rid+'@ts.app'),{method:'DELETE',headers:H}).then(j).then(function(){return{ok:1}});
  if(p.action==='prsave')return fetch(R+'products?on_conflict=n',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify(p.list.map(function(c){return{n:c.n,b:c.b||null,f:c.f||null,k:c.k||null}}))}).then(j).then(function(){return{ok:1}});
  if(p.action==='prdel')return fetch(R+'products?n=eq.'+encodeURIComponent(p.n),{method:'DELETE',headers:H}).then(j).then(function(){return{ok:1}});
  if(p.action==='catalog')return Promise.all([all('products?select=n,b,f,k&order=n',0,[]),all('customers?select=n,a&order=a',0,[])]).then(function(x){return{ok:1,products:x[0],customers:x[1]}});
  return{ok:0,err:'طلب غير معروف'}})}
return{ready:ready,url:B,post:post}})();
