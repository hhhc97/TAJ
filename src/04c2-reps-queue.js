/* المندوبون المضافون بدون إنترنت: يُرسلون عند توفر الاتصال */
function isPending(id){return lj('repQ',[]).some(function(x){return x.id===id})}
var repBusy=false,repWarned=false;
function noName(n){return !n||/^مندوب \d+$/.test(n)}
/* أول رقم من 1 إلى 15 بلا اسم، على الجهاز وعلى السيرفر */
function freeNo(reps,used){for(var i=1;i<=15;i++){var id=String(i);if(!used[id]&&!reps.some(function(r){return r.id===id&&!noName(r.n)}))return id}return ''}
function sendReps(){
 var it=lj('repQ',[])[0];if(!it||repBusy||!ADM||!navigator.onLine)return;
 function drop(){LS.setItem('repQ',JSON.stringify(lj('repQ',[]).filter(function(x){return x.id!==it.id})))}
 function cancel(msg){drop();putReps(getReps().filter(function(r){return r.id!==it.id}));toast(msg);if(ov.v==='adm')render()}
 if(!getReps().some(function(r){return r.id===it.id})){drop();return}
 repBusy=true;
 postSync({admin:true,action:'replist'}).then(function(j){
  var used={};j.list.forEach(function(x){var m=/^rep(\d+)@/.exec(x.email);if(m&&!noName(x.n)&&x.n!==it.n)used[m[1]]=1});
  if(used[it.id]||+it.id>15){var nid=freeNo(getReps().filter(function(r){return r.id!==it.id}),used);
   if(!nid){cancel('اكتملت الأسماء الـ15، لم يُضف '+it.n);return}
   var old=it.id,q=lj('repQ',[]);q[0].id=nid;LS.setItem('repQ',JSON.stringify(q));it=q[0];
   var c=LS.getItem('r'+old+':cu');if(c){LS.setItem('r'+nid+':cu',c);LS.removeItem('r'+old+':cu')}
   putReps(getReps().filter(function(r){return r.id!==nid}).map(function(r){if(r.id===old)r.id=nid;return r}));}
  return repFn({op:'save',rid:it.id,name:it.n,phone:it.p,code:it.code})
  .then(function(){drop();repWarned=false;toast('وصل '+it.n+' للسيرفر على rep'+it.id);if(ov.v==='adm')render()},
   function(e){if(/مستعمل/.test(e.message))cancel('الاسم '+it.n+' مستعمل، أضفه باسم آخر');else throw e});
 }).catch(function(e){if(!repWarned)toast('محفوظ ولم يُرسل بعد: '+errMsg(e));repWarned=true}).then(function(){repBusy=false});
}
setInterval(sendReps,5000);window.addEventListener('online',sendReps);
