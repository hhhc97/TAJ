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
function login(r,pw){var k='sbrt:'+em(r);delete S[k];try{localStorage.removeItem(k)}catch(e){}return tok(r,pw)}
function post(p,r){if(!ready())return Promise.reject(new Error('اضبط رابط ومفتاح Supabase داخل cloud.js'));
 return tok(r,p.admin?p.token:null).then(function(t){var H={apikey:A,Authorization:'Bearer '+t,'Content-Type':'application/json'},R=B+'/rest/v1/';
  function all(q,o,acc){return fetch(R+q+'&limit=1000&offset='+o,{headers:H}).then(j).then(function(x){acc=acc.concat(x);return x.length===1000?all(q,o+1000,acc):acc})}
  if(p.order)return fetch(R+'orders',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify({id:p.order.id,data:p.order,deleted:false,updated_at:new Date().toISOString()})}).then(j).then(function(){return{ok:1,id:p.order.id}});
  if(p.del)return fetch(R+'orders?id=eq.'+encodeURIComponent(p.del),{method:'PATCH',headers:H,body:JSON.stringify({deleted:true,updated_at:new Date().toISOString()})}).then(j).then(function(){return{ok:1}});
  if(p.action==='list'||p.action==='trash')return all('orders?select=data,updated_at,status&order=id&deleted=eq.'+(p.action==='trash'),0,[]).then(function(x){return{ok:1,orders:x.map(function(o){if(p.action==='trash')o.data.deletedAt=o.updated_at;o.data.st=o.status;return o.data})}});
  if(p.action==='cusave')return fetch(R+'customers?on_conflict=a',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify(p.list.map(function(c){return{a:c.a,n:c.n,rep:'rep'+p.rid+'@ts.app'}}))}).then(j).then(function(){return{ok:1}});
  if(p.action==='cudel')return fetch(R+'customers?a=eq.'+encodeURIComponent(p.a)+'&rep=eq.'+encodeURIComponent('rep'+p.rid+'@ts.app'),{method:'DELETE',headers:H}).then(j).then(function(){return{ok:1}});
  if(p.action==='prsave')return fetch(R+'products?on_conflict=n',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify(p.list.map(function(c){return{n:c.n,b:c.b||null,f:c.f||null,k:c.k||null}}))}).then(j).then(function(){return{ok:1}});
  if(p.action==='prdel')return fetch(R+'products?n=eq.'+encodeURIComponent(p.n),{method:'DELETE',headers:H}).then(j).then(function(){return{ok:1}});
  if(p.action==='bksave')return fetch(R+'backups?on_conflict=id',{method:'POST',headers:Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H),body:JSON.stringify([{id:p.id,data:p.data,updated_at:new Date().toISOString()}])}).then(j)
   .then(function(){return fetch(R+'backups?select=id&order=updated_at.desc&offset=10',{headers:H}).then(j)})
   .then(function(old){return Promise.all((old||[]).map(function(x){return fetch(R+'backups?id=eq.'+encodeURIComponent(x.id),{method:'DELETE',headers:H}).then(j)}))}).then(function(){return{ok:1}});
  if(p.action==='bklist')return fetch(R+'backups?select=id,updated_at&order=updated_at.desc&limit=10',{headers:H}).then(j).then(function(a){return{ok:1,list:a||[]}});
  if(p.action==='bkget')return fetch(R+'backups?select=data&id=eq.'+encodeURIComponent(p.id),{headers:H}).then(j).then(function(a){return{ok:1,data:a&&a[0]&&a[0].data}});
  if(p.action==='sget')return all('stock?select=b,price,qty&order=b',0,[]).then(function(x){return{ok:1,stock:x}});
  if(p.action==='repfn')return fetch(B+'/functions/v1/reps',{method:'POST',headers:H,body:JSON.stringify(p)}).then(j);
  if(p.action==='me')return fetch(R+'profiles?select=id&role=eq.rep',{headers:H}).then(j).then(function(a){return{ok:1,on:a.length>0}});
  if(p.action==='replist')return fetch(R+'rep_info?select=email,n,p',{headers:H}).then(j).then(function(a){return{ok:1,list:a||[]}});
  if(p.action==='sapply')return fetch(R+'rpc/stock_apply',{method:'POST',headers:H,body:JSON.stringify(p.args)}).then(j).then(function(){return{ok:1}});
  if(p.action==='mlog')return fetch(R+'stock_log?select=at,kind,delta,qty,price,old_price,ref,by_name&b=eq.'+encodeURIComponent(p.b)+'&order=at.desc,id.desc&limit=100',{headers:H}).then(j).then(function(a){return{ok:1,moves:a||[]}});
  if(p.action==='simport'||p.action==='export')return fetch(R+'rpc/'+(p.action==='export'?'export_order':'stock_import'),{method:'POST',headers:H,body:JSON.stringify(p.args)}).then(j).then(function(){return{ok:1}});
  function ok(q,o){return fetch(R+q,o).then(j).then(function(){return{ok:1}})}
  var M=Object.assign({Prefer:'resolution=merge-duplicates,return=minimal'},H);
  if(p.action==='pget')return Promise.all([all('prices?select=n,price&order=n',0,[]),fetch(R+'settings?select=v&k=eq.rate',{headers:H}).then(j)]).then(function(x){return{ok:1,prices:x[0],rate:x[1]&&x[1][0]&&x[1][0].v}});
  if(p.action==='rsave')return ok('settings?on_conflict=k',{method:'POST',headers:M,body:JSON.stringify([{k:'rate',v:String(p.rate)}])});
  if(p.action==='status')return ok('orders?id=eq.'+encodeURIComponent(p.id),{method:'PATCH',headers:H,body:JSON.stringify({status:p.st})});
  if(p.action==='repsave')return ok('rep_info?on_conflict=email',{method:'POST',headers:M,body:JSON.stringify(p.list.map(function(r){return{email:'rep'+r.id+'@ts.app',n:r.n,p:r.p||null}}))});
  if(p.action==='repdel')return ok('rep_info?email=eq.'+encodeURIComponent('rep'+p.rid+'@ts.app'),{method:'DELETE',headers:H});
  if(p.action==='repget')return fetch(R+'rep_info?select=n,p&email=eq.'+encodeURIComponent('rep'+p.rid+'@ts.app'),{headers:H}).then(j).then(function(a){return{ok:1,rep:a&&a[0]}});
  if(p.action==='culist')return all('customers?select=n,a,rep&order=a',0,[]).then(function(x){return{ok:1,customers:x}});
  if(p.action==='catalog')return Promise.all([all('products?select=n,b,f,k&order=n',0,[]),all('customers?select=n,a&order=a',0,[])]).then(function(x){return{ok:1,products:x[0],customers:x[1]}});
  return{ok:0,err:'طلب غير معروف'}})}
function find(name){if(!ready())return Promise.reject(new Error('اضبط رابط ومفتاح Supabase داخل cloud.js'));
 return fetch(B+'/rest/v1/rpc/rep_login',{method:'POST',headers:{apikey:A,'Content-Type':'application/json'},body:JSON.stringify({p_name:name})}).then(j)}
return{login:login,ready:ready,url:B,post:post,find:find}})();
