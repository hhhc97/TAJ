/* صفحة الفاتورة الموحدة. o: {edit, del, st, send} حسب مكان الفاتورة */
function btn(id,label,cls){return '<button id="'+id+'" type="button" class="'+cls+'" style="flex:1">'+label+'</button>'}
function editInvoice(rec,close){
 leaveCurrent(function(){ED=rec;closePanel();loadRec(rec);toast('عدّل الفاتورة ثم اضغط «تعديل»');close()});
}
function srvActions(r,done){return{st:done,
 edit:function(close){editInvoice(Object.assign({},r,{s:1}),close)},
 del:function(close){ask('حذف الفاتورة #'+fno(r.no,r.pf)+'؟ ترجع كميتها للمخزون.','حذف الفاتورة',function(){postSync({admin:true,del:r.id}).then(function(){close();toast('تم حذف الفاتورة');done(true)},function(e){toast(errMsg(e))})})}}}
function localActions(r){return{
 edit:function(close){editInvoice(r,close)},
 del:function(close){deleteRec(r,function(){close();render()})},
 send:cfg.u&&!r.s?function(){toast('جارٍ الإرسال…');syncPending().then(function(x){toast(x.err||'تم الإرسال ✓')})}:null}}
function pdfData(r){return{fd:r.fd,cur:r.cur,rate:r.rate,total:r.total,note:r.g,no:r.no,pf:r.pf,rep:r.r,repNo:r.rp,name:r.c,acc:r.a,date:(r.d||'').slice(0,10),items:r.l||[],units:r.u}}
function fontReady(){var f=document.fonts,n='25px "IBM Plex Sans Arabic"';return f&&f.load&&!f.check(n)?f.load(n).catch(function(){}):Promise.resolve()}
function viewInvoice(rec,o){
 ssSet('inv',{r:rec,srv:!!o.st});
 var date=(rec.d||'').slice(0,10);
 var ready=fontReady();
 toast('جارٍ تجهيز الفاتورة…');
 ready.then(function(){
  var pgs=drawPdfPages(pdfData(rec));
  var imgs=pgs.map(function(cv){var s=cv.toDataURL('image/jpeg',0.85);cv.width=0;return s});
  var old=$('#pv');if(old)old.remove();
  var d=document.createElement('div');d.id='pv';
  d.style.cssText='position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;background:#525659';
  d.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 12px;background:#323639;color:#fff"><button id="pvx" type="button" aria-label="إغلاق" style="min-height:42px;background:#ffffff24">✕</button><div style="flex:1;min-width:0"><b>فاتورة #'+esc(fno(rec.no,rec.pf))+'</b><div style="font-size:12px;opacity:.8">'+esc(rec.c||'')+' · '+imgs.length+' صفحة</div></div></div>'+
   '<div style="flex:1;overflow:auto;padding:14px 10px">'+imgs.map(function(s){return '<img alt="" src="'+s+'" style="display:block;width:100%;max-width:760px;margin:0 auto 12px;background:#fff;box-shadow:0 2px 10px #0006">'}).join('')+'</div>';
   d.insertAdjacentHTML('beforeend','<div style="background:var(--card,#fff);padding:10px 12px calc(12px + env(safe-area-inset-bottom))">'+(o.st?'<select id="pvst" aria-label="حالة الفاتورة" style="margin-bottom:8px"></select>':'')+'<div style="display:flex;gap:8px">'+btn('pvs','مشاركة','')+btn('pvxl','Excel','sec')+btn('pve','تعديل','sec')+btn('pvd','حذف','dz')+'</div>'+(o.send?'<div style="display:flex;margin-top:8px">'+btn('pvsend','إعادة الإرسال','sec')+'</div>':'')+'</div>');
  document.body.appendChild(d);
  function close(){d.remove();ssSet('inv',null)}
  $('#pvx').onclick=close;$('#pvs').onclick=function(){exportRec(rec)};$('#pvxl').onclick=function(){lvShare(lvXlsx([rec]))};
  $('#pve').onclick=function(){o.edit(close)};$('#pvd').onclick=function(){o.del(close)};
  if(o.send)$('#pvsend').onclick=o.send;
  if(!o.st)return;
  var sel=$('#pvst');for(var k in ST)sel.add(new Option(ST[k],k));sel.value=rec.st||'new';
  sel.onchange=function(){postSync({admin:true,action:'status',id:rec.id,st:sel.value}).then(function(){rec.st=sel.value;toast('تم تحديث الحالة');o.st()},function(e){sel.value=rec.st||'new';toast(errMsg(e))})};
 }).catch(function(){toast('تعذر تجهيز الفاتورة')});
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('dialog[open]')){var p=$('#pv');if(p)p.remove()}});
/* ===== تصدير فاتورة PDF (من النموذج أو من السجل) ===== */
function exportRec(rec){
 if(!isLocked(rec)&&(rec.l||[]).some(function(x){return !num(x.q)||!num(x.pr)})){toast('لا يمكن التصدير: أكمل العدد والسعر في الأسطر الملوّنة');return}
 reserve(rec,function(){
 var date=(rec.d||'').slice(0,10),fn='طلب_'+fno(rec.no,rec.pf)+'_'+String(rec.c||'').replace(/[\\\/:*?"<>|]/g,'')+'.pdf';
 var ready=fontReady();
 ready.then(function(){
  var blob=pdfBlob(drawPdfPages(pdfData(rec)));
  var f=new File([blob],fn,{type:'application/pdf'}),msg='طلب من '+rec.c+' - '+date+' - '+rec.k+' صنف';
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:msg,text:msg}).catch(function(e){if(!e||e.name!=='AbortError')throw e});
  dlFile(blob,fn);
  window.open('https://wa.me/'+''+'?text='+encodeURIComponent(msg+'\n(أرفق ملف PDF الذي نُزّل للتو)'),'_blank');
 }).catch(function(){toast('تعذر تجهيز الملف')});
 });
}
/* يخصم المخزون في السيرفر قبل التصدير */
function reserve(rec,go){
 function share(){if(navigator.canShare)ask('تم فحص المخزون.','مشاركة الملف',go);else go()}
 var lines=(rec.l||[]).map(function(x){var b=x.b||(products.filter(function(p){return p.n===x.p&&p.b})[0]||{}).b||'';return{b:String(b),q:latin(String(x.q)),u:x.u}});
 if(!navigator.onLine){toast('التصدير يحتاج إنترنت لفحص المخزون. الفاتورة محفوظة');return}
 postSync({admin:!REP,action:'export',args:{p_id:rec.id,p_lines:lines}}).then(share,function(e){
  var m=String(e&&e.message),s=m.match(/STOCK\|([^|]*)\|([\d.]+)/);
  if(/Could not find the function/i.test(m)){toast('المخزون غير مفعّل بعد (شغّل supabase-v24.sql)');share();return}
  if(!s){toast('تعذر التصدير: '+errMsg(e));return}
  var name='';[].forEach.call($('#tb').children,function(r){var p=r.querySelector('.pn').value,i=lines.filter(function(l){return l.b===s[1]})[0];
   if(i&&(r.dataset.b===s[1]||products.some(function(x){return x.n===p&&String(x.b)===s[1]}))){name=p;r.setAttribute('data-av',Number(s[2]));r.addEventListener('input',function(){r.removeAttribute('data-av')},{once:true})}});
  toast('الكمية لا تكفي: '+(name||s[1])+'، المتوفر '+Number(s[2]))})
}
$('#ex').addEventListener('click',function(){var r0=recById(curId);if(isLocked(r0)){exportRec(r0);return}calc();if($('#tb .it.miss')){toast('لا يمكن التصدير: أكمل العدد والسعر في الأسطر الملوّنة');return}var o=saveOrder(false);if(!o)return;var r=recById(curId),c=collectOrder();ask('العميل: '+(r.c||'غير محدد')+'\nعدد الأصناف: '+c.items.length+'\nمجموع الكميات: '+c.items.reduce(function(s,x){return s+(parseFloat(latin(String(x.q||x.qty||0)))||0)},0),'تصدير للشركة',function(){exportRec(r)})});

