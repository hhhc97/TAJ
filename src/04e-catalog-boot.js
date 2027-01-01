/* ===== كتالوج الأصناف والعملاء من الشيت + إعادة الإرسال التلقائي ===== */
function srvPr(){var bs={};BUILTIN_PR.forEach(function(q){bs[q.b||q.n]=1});lj('pr',[]).forEach(function(q){bs[q.b||q.n]=1});return lj('srvpr',[]).filter(function(q){return !bs[q.b||q.n]})}
var catBusy=false;
function syncCatalog(manual){
 if(!cfg.u||!navigator.onLine||catBusy){if(manual===true)toast(!cfg.u?'أدخل رابط الربط أولاً':'لا يوجد اتصال');return Promise.resolve()}
 catBusy=true;
 return postSync({token:cfg.k,action:'catalog'}).then(function(j){
  if(!j||!j.ok)throw new Error((j&&j.err)||'رفض الخادم');
  var pr=j.products||[],cu=j.customers||[];
  LS.setItem('srvpr',JSON.stringify(pr));
  if(cu.length&&!ADM){customers=cu.map(function(c){return{n:c.n,a:c.a}});save('cu',customers)}
  load();
  if(manual===true)toast('تم التحديث: '+pr.length+' صنف · '+cu.length+' عميل');
 }).catch(function(e){if(manual===true)toast('تعذر التحديث: '+errMsg(e))}).then(function(){catBusy=false});
}
setInterval(function(){if(REP)syncPending()},60000);
setInterval(function(){if(REP)syncCatalog()},900000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&REP){syncPending();syncCatalog()}});
/* أصناف مفضلة للعميل */
function favMap(){var a=latin($('#ca').value).trim(),c=$('#cn').value.trim(),m={};if(!a&&!c)return m;getOrders().forEach(function(o){if((a&&o.a===a)||(!a&&o.c===c))(o.l||[]).forEach(function(l){m[l.p]=(m[l.p]||0)+1})});return m}

/* ===== التشغيل ===== */
function boot(){
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 try{cfg=JSON.parse(S.get('cfg')||'{}')}catch(e){cfg={}}
 if(CLOUD.ready())cfg.u=CLOUD.url;
 load();
 try{var bo=getOrders(),ch=0;bo.forEach(function(x){if(!x.pf&&REP){x.pf='R'+REP.id;x.s=0;ch++}});if(ch)putOrders(bo)}catch(e){}
 var dr=null;try{dr=JSON.parse(S.get('draft')||'null')}catch(e){}
 curId=(dr&&dr.id)||newId();
 $('#cn').value=dr?(dr.c||''):'';$('#ca').value=dr?(dr.a||''):'';
 initRows(dr&&dr.rows);navRefresh();whoInfo();syncState();syncPending();syncCatalog();pullMine();
 if(getOrders().length){var lb=S.get('lastBk');if(!lb||(Date.now()-new Date(lb.replace(' ','T')).getTime())>7*864e5)setTimeout(function(){toast('تذكير: خذ نسخة احتياطية من الإعدادات')},2500)}
}


/* ===== نوع الكمية، التعميم على كل الأسطر، وزر التعديل ===== */
function filledRows(){return[].filter.call($('#tb').children,function(r){return r.querySelector('.pn').value.trim()})}
$('#bqa').addEventListener('click',function(){
 var v=latin($('#bqv').value).replace(/[^0-9.]/g,''),rows=filledRows();
 if(!(parseFloat(v)>0)){toast('اكتب عدداً أكبر من صفر');return}
 if(!rows.length){toast('لا توجد أصناف في الفاتورة');return}
 var diff=rows.filter(function(r){var q=latin(r.querySelector('.qt').value).trim();return q&&q!==v}).length;
 function apply(){
  rows.forEach(function(r){r.querySelector('.qt').value=v});
  saveDraft();updateBtns();toast('تم تعيين العدد '+v+' لـ '+rows.length+' سطر');
 }
 if(diff)ask('سيتم استبدال العدد في '+diff+' سطر بالقيمة '+v+'.','استبدال',apply);else apply();
});
$('#bsa').addEventListener('click',function(){
 var u=$('#bsel').value,rows=filledRows();if(!rows.length){toast('لا توجد أصناف في الفاتورة');return}
 rows.forEach(function(r){setU(r,u)});saveDraft();updateBtns();toast('تم تعيين النوع «'+u+'» لـ '+rows.length+' سطر');
});
function updateBtns(){

 var saved=!!recById(curId);
 $('#pdf').disabled=saved;
 $('#ed').disabled=!(saved&&dirty());
}
var ut;['input','click','change'].forEach(function(ev){document.addEventListener(ev,function(){clearTimeout(ut);ut=setTimeout(updateBtns,120)})});
$('#ed').addEventListener('click',function(){
 if(!recById(curId)||!dirty())return;
 var o=saveOrder(false);if(!o)return;
 navRefresh();if(!(ED&&ED.id===curId))toast('تم تعديل الفاتورة #'+fno(o.no,o.pf)+' ✓');
});


/* ===== الإحصاءات والتقارير ===== */
function inPeriod(r,p){var d=(r.d||'').slice(0,10),n=new Date(),t=stamp(n).slice(0,10);if(p==='all')return true;if(p==='today')return d===t;if(p==='month')return d.slice(0,7)===t.slice(0,7);return d>=stamp(new Date(n.getTime()-6*864e5)).slice(0,10)}
function rank(o,title){
 var l=Object.keys(o).map(function(k){return[k,o[k]]}).sort(function(x,y){return y[1]-x[1]}).slice(0,6),m=l.length?l[0][1]:1;
 return '<div class="card"><h3>'+title+'</h3>'+(l.length?l.map(function(x){return '<div class="rk"><i style="width:'+Math.max(6,x[1]/m*100)+'%"></i><span>'+esc(x[0])+'</span><b>'+fmtN(x[1])+'</b></div>'}).join(''):'<p class="info">لا بيانات.</p>')+'</div>';
}
function renderStats(b,t){
 t.textContent='الإحصاءات والتقارير';
 var P=[['today','اليوم'],['week','7 أيام'],['month','الشهر'],['all','الكل']],os=getOrders().filter(function(r){return inPeriod(r,ov.p)}),cu={},pr={},br={};
 os.forEach(function(r){var k=r.c||'بدون عميل';cu[k]=(cu[k]||0)+r.u;(r.l||[]).forEach(function(l){var u=(parseFloat(l.q)||0)*(UP[l.u]||1);pr[l.p]=(pr[l.p]||0)+u;var f=l.f||'غير محدد';br[f]=(br[f]||0)+u})});
 b.innerHTML='<div class="mtools" style="grid-template-columns:repeat(4,1fr)">'+P.map(function(x){return '<button type="button" data-p="'+x[0]+'" class="'+(ov.p===x[0]?'':'sec')+'">'+x[1]+'</button>'}).join('')+'</div><div style="height:12px"></div>'+stats(os)+rank(br,'المبيعات حسب الشركة (قطعة)')+rank(cu,'أكثر العملاء طلباً (قطعة)')+rank(pr,'أكثر المنتجات طلباً (قطعة)');
}
function exportAll(){
 var rows=orderRows(ordersSorted());
 if(rows.length<2){toast('لا توجد فواتير للتصدير');return}
 dlFile(makeXlsx(rows,[11,17,26,14,16,16,18,48,9,12,22]),'كل_الفواتير_'+stamp(new Date()).slice(0,10)+'.xlsx');toast('تم تجهيز ملف كل الفواتير');
}

/* ===== المظهر (تلقائي / فاتح / داكن) ===== */
(function(){
 var th=LS.getItem('theme')||'';document.documentElement.setAttribute('data-th',th);
 $('#th').value=th;
 $('#th').addEventListener('change',function(){var v=$('#th').value;try{LS.setItem('theme',v)}catch(e){}document.documentElement.setAttribute('data-th',v)});
})();

(function(){
 var reps=getReps(),s=BOOT;
 if(s&&(s.admin||s.id==='0'||s.adm)&&LS.getItem('adm'))return; /* يستعيدها آخر ملف */
 if(s){var r=reps.filter(function(x){return x.id===s.id})[0];if(r){enter(r,!!s.adm);return}}
 sessClear();$('#lo').classList.add('on');
})();


