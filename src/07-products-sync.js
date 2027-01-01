/* رفع منتجات المدير تلقائياً مع إعادة المحاولة */
(function(){
 var busy=false,failed=false;
 function diff(){var now={},sent=lj('prSent',{});lj('pr',[]).forEach(function(q){now[q.n]=JSON.stringify([q.n,q.b||'',q.f||'',q.k||''])});
  return{now:now,sent:sent,up:lj('pr',[]).filter(function(q,i,a){return now[q.n]!==sent[q.n]&&a.findIndex(function(x){return x.n===q.n})===i}),del:Object.keys(sent).filter(function(n){return !(n in now)})}}
 function status(d){var e=document.querySelector('#prst');if(!e)return;var n=d.up.length+d.del.length;e.textContent=n?'بانتظار الرفع للسيرفر: '+n:'المنتجات المضافة مرفوعة للسيرفر ✓'}
 function sync(){
  var pane=document.querySelector('[data-pane=prod]');if(pane&&!pane.querySelector('#prst')){var s=document.createElement('p');s.id='prst';s.className='info';pane.prepend(s)}
  if(!ADM||!LS.getItem('adm'))return;var d=diff();status(d);
  if(busy||!navigator.onLine||!(d.up.length||d.del.length))return;busy=true;
  function save(){LS.setItem('prSent',JSON.stringify(d.sent))}
  var chain=Promise.resolve();
  for(var i=0;i<d.up.length;i+=500)(function(part){chain=chain.then(function(){return postSync({admin:true,action:'prsave',list:part})}).then(function(){part.forEach(function(q){d.sent[q.n]=d.now[q.n]});save()})})(d.up.slice(i,i+500));
  d.del.forEach(function(n){chain=chain.then(function(){return postSync({admin:true,action:'prdel',n:n})}).then(function(){delete d.sent[n];save();LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).filter(function(q){return q.n!==n})))})});
  chain.then(function(){failed=false},function(e){if(!failed)toast('لم تُرفع المنتجات بعد: '+errMsg(e));failed=true}).then(function(){busy=false;status(diff())});
 }
 setInterval(sync,4000);window.addEventListener('online',sync);
})();


