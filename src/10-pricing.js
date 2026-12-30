
/* التسعير: سعر القطعة، خصم السطر، الخصم النهائي، دينار/دولار */
function num(v){var n=parseFloat(latin(String(v==null?'':v)).replace(/[,٬\s]/g,''));return isFinite(n)&&n>0?n:0}
function pct(v){return Math.min(100,num(v))}
function lineAmt(x){return Math.round(num(x.q)*(UP[x.u]||1)*num(x.pr)*(1-pct(x.ds)/100))}
function money(v,cur,rate){return cur==='USD'&&rate?(v/rate).toFixed(2)+' $':Math.round(v).toLocaleString('en-US')+' د.ع'}
function liveRate(){return num(LS.getItem('rate'))}
function curInfo(){var r=recById(curId),cur=$('#cur').value;return{cur:cur,rate:(r&&r.rate)||liveRate()}}
function totals(items){var sub=items.reduce(function(s,x){return s+lineAmt(x)},0),fd=pct($('#fd').value);return{sub:sub,fd:fd,net:Math.round(sub*(1-fd/100))}}
function priceSig(l,fd,cur){return (l||[]).map(function(x){return num(x.pr)+':'+pct(x.ds)}).join('|')+'#'+pct(fd)+'#'+(cur||'IQD')}
function priceDirty(r){return priceSig(collectOrder().items,$('#fd').value,$('#cur').value)!==priceSig(r.l,r.fd,r.cur)}
function calc(){
 if(!$('#cur'))return;
 var prices=lj('prices',{}),saved=recById(curId),c=curInfo();
 if(c.cur==='USD'&&!c.rate){$('#cur').value='IQD';c.cur='IQD';toast('لم يحدد المدير سعر الصرف بعد')}
 [].forEach.call($('#tb').children,function(r){
  var name=r.querySelector('.pn').value.trim(),pr=r.querySelector('.prc'),ds=r.querySelector('.dsc');
  if(r.dataset.pn!==name){r.dataset.pn=name;r.dataset.pm='';r.dataset.pr=''}
  if(!r.dataset.pm&&!(saved&&r.dataset.pr))r.dataset.pr=prices[name]||'';
  var p=num(r.dataset.pr);
  if(document.activeElement!==pr)pr.value=p?commas(c.cur==='USD'?(p/c.rate).toFixed(2):String(p)):'';
  pr.enterKeyHint=r.querySelector('.qt').enterKeyHint='next';
  var x={q:r.querySelector('.qt').value,u:r.dataset.u,pr:p,ds:ds.value},pieces=num(x.q)*(UP[x.u]||1);
  r.querySelector('.amt').textContent=!name?'':(!p||!num(x.q)?'—':money(lineAmt(x),c.cur,c.rate).replace(' د.ع',''));
  var noq=!!name&&!num(x.q),nop=!!name&&!p;r.classList.toggle('miss',noq||nop);r.querySelector('.qt').classList.toggle('need',noq);pr.classList.toggle('need',nop);
  r.classList.toggle('hasnote',!!r.querySelector('.nt').value.trim());
 });
 var t=totals(collectOrder().items);
 $('#sum').textContent=money(t.sub,c.cur,c.rate);$('#disc').textContent=money(t.sub-t.net,c.cur,c.rate);$('#net').textContent=money(t.net,c.cur,c.rate);
}
function commas(s){var a=latin(s).replace(/[^0-9.]/g,'').split('.');return a[0].replace(/\B(?=(\d{3})+$)/g,',')+(a.length>1?'.'+a[1]:'')}
$('#tb').addEventListener('input',function(e){
 if(e.target.classList.contains('prc'))e.target.value=commas(e.target.value);
 var r=e.target.closest('.it');if(!r)return;
 if(e.target.classList.contains('prc')){var c=curInfo(),v=num(e.target.value);r.dataset.pm='1';r.dataset.pr=v?(c.cur==='USD'?Math.round(v*c.rate*100)/100:v):''}
 calc();saveDraft()});
['input','change'].forEach(function(ev){['#fd','#cur'].forEach(function(s){$(s).addEventListener(ev,function(){calc();saveDraft();updateBtns()})})});
setInterval(calc,600);
/* مزامنة الأسعار وسعر الصرف */
function pullPrices(){
 if(!navigator.onLine||!CLOUD.ready()||(!REP&&!(ADM&&LS.getItem('adm'))))return Promise.resolve();
 return postSync({action:'pget'}).then(function(j){var m={};j.prices.forEach(function(x){m[x.n]=Number(x.price)});LS.setItem('prices',JSON.stringify(m));if(!LS.getItem('rateP'))LS.setItem('rate',j.rate||'');var l=$('#obd .stkc .rt input');if(l&&document.activeElement!==l)l.value=LS.getItem('rate')||'';calc();return pullStock()},function(){});
}
setInterval(pullPrices,60000);setTimeout(pullPrices,2500);window.addEventListener('online',pullPrices);
function setPrices(list){return postSync({admin:true,action:'psave',list:list}).then(function(){var m=lj('prices',{});list.forEach(function(x){m[x.n]=x.price});LS.setItem('prices',JSON.stringify(m))})}
/* لوحة المدير: سعر الصرف وأسعار المنتجات */
new MutationObserver(function(){
 var pane=document.querySelector('#obd [data-pane=prod]');if(!pane||pane.querySelector('.stkc'))return;
 var c=document.createElement('div');c.className='card';
 c.innerHTML='<h3>سعر صرف الدولار</h3><input id="rt" inputmode="decimal" placeholder="دينار لكل 1 دولار"><div class="btns"><button type="button" id="rtb">حفظ سعر الصرف</button></div>';
 document.querySelector('#obd [data-pane=set]').prepend(c);
 $('#rt').value=LS.getItem('rate')||'';
 $('#rtb').onclick=function(){saveRate($('#rt').value)};
 stockCard(pane,c);pullPrices().then(function(){$('#rt').value=LS.getItem('rate')||''});
}).observe($('#obd'),{childList:true,subtree:true});


/* المخزون والأسعار حسب الباركود */
function allProducts(){var m={};lj('srvpr',[]).concat(lj('pr',[]),products).forEach(function(x){if(x.n)m[x.n]=x});return Object.keys(m).map(function(n){return m[n]})}
function pullStock(){return postSync({admin:!REP,action:'sget'}).then(function(j){
  if(!j.stock)return{};var m={},pr=lj('prices',{});j.stock.forEach(function(x){m[x.b]=x});
  allProducts().forEach(function(p){var x=m[p.b];if(x&&Number(x.price))pr[p.n]=Number(x.price)});
  LS.setItem('prices',JSON.stringify(pr));calc();return m},function(){return null})}
function rateNote(){var l=document.querySelector('.stkc .rt');if(l)l.dataset.w=LS.getItem('rateP')?'بانتظار الرفع':''}
function flushRate(){var v=LS.getItem('rateP');if(!v||!navigator.onLine)return;postSync({admin:true,action:'rsave',rate:Number(v)}).then(function(){if(LS.getItem('rateP')===v)LS.removeItem('rateP');rateNote()},function(){})}
function saveRate(x){var v=num(x);if(!v){toast('اكتب سعر الصرف');return}LS.setItem('rate',v);LS.setItem('rateP',v);calc();rateNote();toast('حُفظ سعر الصرف');flushRate()}
window.addEventListener('online',flushRate);setInterval(flushRate,15000);
