/* ===== كل الفواتير (الواصلة أونلاين): استعراض وتصدير ===== */
var LV={q:'',file:null,making:''};
function lvNorm(o){return{id:o.id,no:o.no,pf:o.pf||'',d:String(o.d||''),c:o.c||'',a:o.a||'',r:o.r||'',rp:o.rp||'',g:o.g||'',fd:o.fd||0,cur:o.cur||'IQD',rate:o.rate||0,total:o.total||0,st:o.st||'new',k:o.k||(o.l||[]).length,u:o.u||0,
  l:(o.l||[]).map(function(x){return{p:x.p||'',q:String(x.q==null?'':x.q),u:x.u||'',t:x.t||'',pr:x.pr||0,ds:x.ds||0,pm:x.pm||'',f:x.f||'',b:x.b||''}})}}
function lvList(){var w=norm(LV.q).split(/\s+/).filter(Boolean);
  return (LIVE.rows||[]).map(lvNorm).filter(function(o){var t=norm(fno(o.no,o.pf)+' '+o.c+' '+o.a+' '+o.r);return w.every(function(x){return /^\d{4}-\d/.test(x)?o.d.indexOf(x)===0:t.indexOf(x)>-1})})
   .sort(function(x,y){return x.d<y.d?1:x.d>y.d?-1:0})}
function lvInner(){
  var h='<p class="info">'+(LIVE.busy?'جارٍ التحميل…':LIVE.err?esc(LIVE.err):LIVE.at?'آخر تحديث: '+esc(LIVE.at)+' · تحديث تلقائي كل 30 ثانية':'اضغط «تحديث الآن» لعرض ملخص الفواتير')+'</p>';
  if(!LIVE.rows)return h;
  var l=lvList();ov.list=l;
  if(!l.length)return h+'<p class="info">لا توجد فواتير.</p>';
  h+=stats(l);
  if(LV.making)h+='<p class="info">'+esc(LV.making)+'</p>';
  else if(LV.file)h+='<div class="card"><b>الملف جاهز</b><div class="info">'+esc(LV.file.name)+'</div><div class="mtools"><button id="lvsh" type="button">إرسال واتساب / مشاركة</button><button id="lvdl" class="sec" type="button">تنزيل</button></div></div>';
  h+='<div class="mtools" style="margin-bottom:10px"><button id="lvx" class="sec" type="button">تصدير Excel ('+l.length+')</button><button id="lvp" class="sec" type="button">تصدير PDF ('+l.length+')</button></div>';
  return h+l.map(function(o,i){return '<div class="row" data-i="'+i+'"><div><b>#'+fno(o.no,o.pf)+' · '+esc(o.c||'بدون عميل')+'</b><small>'+esc(o.d)+' · '+esc(o.r||'—')+'</small></div><span class="bd">'+esc(o.k)+' صنف</span></div>'}).join('');
}
function paintLive(){var c=$('#lvl');if(c)c.innerHTML=lvInner()}
function renderLv(b,t){
  t.textContent='ملخص الفواتير';
  var k=LS.getItem('adk')||'';
  b.innerHTML='<details class="bulk"'+(k&&!LIVE.err?'':' open')+'><summary>رمز المدير للقراءة</summary><input id="lk" dir="ltr" autocomplete="off" value="'+esc(k)+'"></details><div class="btns" style="margin-bottom:10px"><button id="lvr" type="button">تحديث الآن</button><button id="lvt" class="sec" type="button">الفواتير المحذوفة</button></div><input id="lvq" placeholder="بحث: رقم، عميل، مندوب، تاريخ" autocomplete="off" style="margin-bottom:10px" value="'+esc(LV.q)+'"><div id="lvl">'+lvInner()+'</div>';
}
var TR={rows:null,err:'',busy:false};
function loadTrash(){
 var k=LS.getItem('adk')||'';
 ov.v='lvt';TR.busy=true;TR.err='';render();
 postSync({admin:1,token:k,action:'trash'}).then(function(j){if(!j.ok)throw new Error(j.err||'رفض الخادم');
  TR.rows=(j.orders||[]).map(function(o){var n=lvNorm(o);n.raw=o;n.db=String(o.deletedBy||'');n.dt=String(o.deletedAt||'');return n})})
 .catch(function(e){TR.err=errMsg(e)}).then(function(){TR.busy=false;if(ov.v==='lvt')render()});
}
function renderLvt(b,t){
 t.textContent='الفواتير المحذوفة';var l=TR.rows||[];ov.list=l;
 b.innerHTML='<p class="info">'+(TR.busy?'جارٍ التحميل…':TR.err?esc(TR.err):l.length?'اضغط «استرجاع» لإعادة الفاتورة للشيت':'لا توجد فواتير محذوفة')+'</p>'+
  l.map(function(o,i){return '<div class="card"><div class="l2"><b>#'+esc(fno(o.no,o.pf))+' · '+esc(o.c||'بدون عميل')+'</b><span class="bd">'+esc(o.k)+' صنف</span></div><div class="info">'+esc(o.d)+' · حذفها: '+esc(o.db)+' · '+esc(o.dt.slice(0,16).replace('T',' '))+'</div><button type="button" class="rs" data-i="'+i+'" style="width:100%;margin-top:8px">↩ استرجاع</button></div>'}).join('');
}
function restoreTrash(x){
 var k=LS.getItem('adk')||'',o=JSON.parse(JSON.stringify(x.raw));delete o.deletedBy;delete o.deletedAt;
 postSync({admin:1,token:k,order:o}).then(function(j){if(!j.ok)throw new Error(j.err||'رفض الخادم');TR.rows=TR.rows.filter(function(y){return y!==x});toast('تم الاسترجاع ✓');render()}).catch(function(e){toast(errMsg(e))});
}
function orderRows(list){
  var rows=[['رقم الطلب','التاريخ','العميل','رقم الحساب','المندوب','الشركة','الباركود','اسم المنتج','العدد','النوع','ملاحظات','ملاحظة الفاتورة','السعر (د.ع)','خصم %','المبلغ (د.ع)','خصم نهائي %','صافي الفاتورة (د.ع)']];
  list.forEach(function(r){(r.l||[]).forEach(function(l){var q=parseFloat(l.q);rows.push([fno(r.no,r.pf),r.d,r.c||'',r.a||'',r.r||'',l.f||'',l.b||'',l.p,(isFinite(q)&&String(q)===l.q)?q:l.q,l.u,l.t||'',r.g||'',l.pr||'',l.ds||'',lineAmt(l)||'',r.fd||'',r.total||''])})});
  return rows;
}
function lvXlsx(list){
  var rows=orderRows(list);
  var blob=makeXlsx(rows,[11,17,26,14,16,16,18,48,9,12,22]);
  var fn=(list.length===1?'فاتورة_'+fno(list[0].no,list[0].pf):'الفواتير_'+stamp(new Date()).slice(0,10))+'.xlsx';
  return new File([blob],fn,{type:blob.type});
}
function lvShare(f){
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:f.name}).catch(function(e){if(!e||e.name!=='AbortError')dlFile(f,f.name)});return}
  dlFile(f,f.name);
  window.open('https://wa.me/'+''+'?text='+encodeURIComponent(f.name+'\n(أرفق الملف الذي نُزّل للتو)'),'_blank');
}
/* كل الفواتير في ملف PDF واحد؛ كل صفحة تُضغط فوراً حتى لا تمتلئ ذاكرة الموبايل */
function lvPdf(list){
  var pages=[],i=0;
  LV.file=null;LV.making='جارٍ تجهيز PDF…';paintLive();
  var font=fontReady();
  function fail(){LV.making='';paintLive();toast('تعذر تجهيز الملف')}
  function step(){
    try{
      var r=list[i];
      drawPdfPages(pdfData(r)).forEach(function(cv){pages.push({j:jpgBytes(cv),width:cv.width,height:cv.height});cv.width=0});
      if(++i<list.length){LV.making='جارٍ تجهيز PDF… '+i+' من '+list.length;paintLive();setTimeout(step,0);return}
      LV.file=new File([pdfBlob(pages)],'الفواتير_'+stamp(new Date()).slice(0,10)+'.pdf',{type:'application/pdf'});
      LV.making='';paintLive();
    }catch(e){fail()}
  }
  font.then(step);
}
function lvClick(b,e){
  var id=b?b.id:'';
  if(ov.v==='lvt'){var rb=e.target.closest('button.rs');if(rb&&ov.list[+rb.dataset.i])restoreTrash(ov.list[+rb.dataset.i]);return}
  if(id==='lvt'){loadTrash();return}
  if(id==='lvr'){LV.file=null;loadLive();return}
  if(LV.making)return;
  if(id==='lvx'){LV.file=lvXlsx(lvList());paintLive();return}
  if(id==='lvp'){lvPdf(lvList());return}
  if(id==='lvsh'){lvShare(LV.file);return}
  if(id==='lvdl'){dlFile(LV.file,LV.file.name);return}
  var row=e.target.closest('.row');if(row&&ov.list[+row.dataset.i]){var r=ov.list[+row.dataset.i];viewInvoice(r,srvActions(r,function(del){if(del)LIVE.rows=LIVE.rows.filter(function(x){return x.id!==r.id});else LIVE.rows.forEach(function(x){if(x.id===r.id)x.st=r.st});paintLive()}))}
}
function loadLive(){
  var el=$('#lk'),k=(el&&el.value.trim())||LS.getItem('adk')||'';
  if(k)try{LS.setItem('adk',k)}catch(e){}
  LIVE.busy=true;LIVE.err='';paintLive();
  postSync({admin:1,token:k,action:'list'}).then(function(j){LIVE.rows=j.orders;LIVE.at=stamp(new Date())})
   .catch(function(e){LIVE.err=errMsg(e)}).then(function(){LIVE.busy=false;paintLive()});
}
setInterval(function(){try{if(ov.v==='lv'&&!LV.making&&$('#ov').classList.contains('on')&&$('#lvl')&&LS.getItem('adk')&&!LIVE.busy)loadLive()}catch(e){}},30000);
function renderAdm(b,t){
 t.textContent='لوحة المدير';var reps=getReps(),tc=0;reps.forEach(function(r){if(!r.t){r.t=rtok();tc=1}});if(tc)putReps(reps);
 var card=function(r){var s=repStat(r.id);return '<div class="card" data-id="'+esc(r.id)+'"><div class="l2"><b>'+esc(r.n)+'</b><span class="bd">'+s.o+' فاتورة</span></div><div class="info">تسلسل الدخول: '+esc(r.id)+' · الهاتف: '+esc(r.p||'—')+(isPending(r.id)?' · ⏳ لم يُرسل للسيرفر':'')+' · العملاء: '+s.c+'</div><details data-cu="1"><summary>العملاء ('+lj('r'+r.id+':cu',[]).length+') · إضافة وتعديل</summary><label>اسم العميل</label><input class="cun"><label>رقم الحساب</label><input class="cua" inputmode="numeric"><div class="btns"><button data-act="cadd" type="button">إضافة عميل</button></div><label style="margin-top:12px">بحث في عملائه</label><input class="cuq" placeholder="اسم أو رقم حساب"><div class="cul"></div></details><div class="btns" style="grid-template-columns:1fr 1fr"><button data-act="open" type="button">فتح كمندوب</button><button data-act="cust" class="sec" type="button">استيراد عملاء من Excel</button><button data-act="code" class="sec" type="button">تغيير الرمز</button><button data-act="del" class="dz" type="button" style="grid-column:1/-1">حذف المندوب</button></div></div>'};
 b.innerHTML=prodCard()+'<div class="card"><h3>إضافة مندوب</h3><label>الاسم</label><input id="an"><label>رقم الهاتف</label><input id="ap" inputmode="tel"><label>رمز الدخول</label><input id="ak" autocomplete="off"><label class="chk"><input type="checkbox" id="ab"> البدء بقائمة العملاء المضمّنة ('+BUILTIN_CU.length+')</label><div class="btns"><button id="aadd" type="button">إضافة المندوب</button></div></div>'+
 (reps.map(card).join('')||'<p class="info">لا يوجد مندوبون</p>')+
 '<div class="btns"><button id="atok" class="sec" type="button">نسخ رموز المناديب للسيرفر</button><button id="achg" class="sec" type="button">تغيير رمز المدير</button></div>';
}
function admClick(e,b){
 if(!b)return;var id=b.id,card=b.closest('[data-id]'),rid=card&&card.dataset.id,act=b.dataset.act,reps=getReps();
 if(id==='padd'){
  var pn=$('#pn').value.trim(),pb=latin($('#pb').value).replace(/\s/g,''),ps=$('#ps').value.trim(),pf=$('#pf').value.trim()||'منتجات أخرى';
  if(!pn){toast('اكتب اسم المنتج');return}
  if(!/^\d{4,}$/.test(pb)){toast('الباركود أرقام فقط (4 أرقام فأكثر)');return}
  LASTPF=pf;var rs=addPr([{n:pn+(ps&&pn.indexOf(ps)<0?' - '+ps:''),b:pb,f:pf}]);
  if(rs.add){toast('أُضيف المنتج إلى «'+pf+'»');render()}else if(rs.dup)toast('المنتج موجود مسبقاً (نفس الباركود)');
  return}
 if(id==='pmadd'){
  var pf2=$('#pf').value.trim()||'منتجات أخرى',its=[],bad=0;LASTPF=pf2;
  $('#pm').value.split(/\n/).forEach(function(ln){if(!ln.trim())return;var cs=ln.split(/[,،\t;|]/).map(function(x){return latin(x).trim()}).filter(Boolean);
   var bc=cs.find(function(c){return /^\d{4,}$/.test(c.replace(/\s/g,''))});if(!bc){bad++;return}
   var nm=cs.find(function(c){return c!==bc});if(!nm){bad++;return}
   var sz=cs.find(function(c){return c!==bc&&c!==nm&&/\d\s*(مل|ml|غم|جم|غ|g|kg|كغم|لتر)/i.test(c)});
   its.push({n:nm+(sz&&nm.indexOf(sz)<0?' - '+sz:''),b:bc.replace(/\s/g,''),f:pf2})});
  if(!its.length){toast('لم أجد منتجات صالحة (الاسم + الباركود)');return}
  var r2=addPr(its);toast('أُضيف '+r2.add+(r2.dup?' · مكرر '+r2.dup:'')+(bad?' · أسطر غير صالحة '+bad:''));render();return}
 if(b.dataset.pact==='one'){var pk=b.closest('[data-pk]').dataset.pk;
  ask('حذف هذا المنتج؟','حذف المنتج',function(){var cp1=lj('pr',[]).filter(function(q){return(q.b||q.n)!==pk});LS.setItem('pr',JSON.stringify(cp1));products=BUILTIN_PR.concat(cp1,srvPr());info();prList()},'dz');
  return}
 if(b.dataset.pact){var pf=b.closest('[data-pf]').dataset.pf;
  ask('حذف كل منتجات «'+pf+'» المضافة من ملفات؟','حذف المنتجات',function(){var cp=lj('pr',[]).filter(function(p){return(p.f||'ملف مرفوع')!==pf});LS.setItem('pr',JSON.stringify(cp));products=BUILTIN_PR.concat(cp,srvPr());info();render()},'dz');
  return}
 if(id==='aadd'){
  var n=$('#an').value.trim(),p=latin($('#ap').value).trim(),k=$('#ak').value.trim();
  k=latin(k);if(!n||!k){toast('أدخل الاسم ورمز هذا المندوب');return}
  if(reps.some(function(r){return nameKey(r.n)===nameKey(n)})||nameKey(n)===nameKey('المدير')){toast('هذا الاسم مستعمل، اختر اسماً مختلفاً');return}
  var nid=freeNo(reps,{});if(!nid){toast('اكتملت الأسماء الـ15');return}
  var cb=$('#ab').checked;
  hsh('r:'+k).then(function(hk){var rs=getReps().filter(function(r){return r.id!==nid});rs.push({id:nid,n:n,p:p,t:rtok(),k:hk});rs.sort(function(a,b){return a.id-b.id});
   var q=lj('repQ',[]).filter(function(x){return x.id!==nid});q.push({id:nid,n:n,p:p,code:k});LS.setItem('repQ',JSON.stringify(q));putReps(rs);
   if(cb)LS.setItem('r'+nid+':cu',JSON.stringify(BUILTIN_CU));render();toast('حُفظ '+n+' على rep'+nid+(navigator.onLine?' · جارٍ الإرسال':' · يُرسل عند توفر الإنترنت'));sendReps()});return;
 }
 if(id==='atok'){var tk={ADMIN:LS.getItem('adk')||'ضع_رمز_قراءة_المدير',REPS:{}};reps.forEach(function(r){if(r.t)tk.REPS[r.t]=r.id});var tx=JSON.stringify(tk);
   if(navigator.clipboard)navigator.clipboard.writeText(tx).then(function(){toast('نُسخت الرموز: ألصقها في TOKENS داخل السكربت')});else askText('انسخ الرموز',{value:tx,ok:'تم'},function(){});return}
if(id==='achg'){askText('رمز المدير الجديد (6 أحرف فأكثر)',{check:function(v){return v.length<6?'الرمز 6 أحرف فأكثر':''}},function(c){hsh('a:'+c).then(function(x){LS.setItem('adm',x);toast('تم تغيير رمز المدير')})});return}
 var rep=reps.filter(function(r){return r.id===rid})[0];if(!rep)return;
 if(act==='open'){closePanel();enter(rep,true)}
 else if(act==='cust'){admTarget=rid;$('#ac').click()}
 else if(act==='cadd'){
  var cd=b.closest('[data-id]'),cn=cd.querySelector('.cun').value.trim(),ca=latin(cd.querySelector('.cua').value).replace(/\s/g,'');
  if(!cn||!/\d/.test(ca)){toast('اكتب اسم العميل ورقم الحساب');return}
  saveCu(rid,mergeBy(lj('r'+rid+':cu',[]),[{n:cn,a:ca}],function(c){return c.a}));
  cd.querySelector('.cun').value='';cd.querySelector('.cua').value='';cuList(cd);toast('أُضيف العميل إلى '+rep.n);
 }
 else if(act==='cren'||act==='cdel'){
  var cr=b.closest('[data-ca]'),acc=cr&&cr.dataset.ca,cl=b.closest('[data-id]'),all=lj('r'+rid+':cu',[]);
  var cur=all.filter(function(c){return c.a===acc})[0];if(!cur)return;
  if(act==='cdel')ask('حذف العميل «'+cur.n+'» من '+rep.n+'؟','حذف العميل',function(){saveCu(rid,lj('r'+rid+':cu',[]).filter(function(c){return c.a!==acc}));cuList(cl)},'dz');
  else askText('الاسم الجديد للعميل',{value:cur.n,check:needText},function(nn){saveCu(rid,lj('r'+rid+':cu',[]).map(function(c){return c.a===acc?{n:nn.trim(),a:c.a}:c}));cuList(cl)});
 }
 else if(act==='code')askText('الرمز الجديد للمندوب '+rep.n+' (6 أرقام فأكثر)',{mode:'numeric',check:function(v){return /^\d{6,}$/.test(latin(v))?'':'اكتب 6 أرقام فأكثر'}},function(v){
  var c2=latin(v);
  function store(){return hsh('r:'+c2).then(function(x){var rs=getReps();rs.forEach(function(y){if(y.id===rid)y.k=x});putReps(rs);toast('تم تغيير الرمز')})}
  if(isPending(rid)){var q=lj('repQ',[]);q.forEach(function(x){if(x.id===rid)x.code=c2});LS.setItem('repQ',JSON.stringify(q));store().then(sendReps);return}
  repFn({op:'save',rid:rid,name:rep.n,phone:rep.p,code:c2}).then(store,function(e){toast(errMsg(e))});
 });
 else if(act==='del'){var s=repStat(rid);
  ask('حذف المندوب '+rep.n+' وكل بياناته ('+s.o+' فاتورة، '+s.c+' عميل) نهائياً؟','متابعة الحذف',function(){
   ask('تأكيد أخير: لا يمكن التراجع. هل أخذت نسخة احتياطية؟','حذف المندوب '+rep.n,function(){
    var done=function(){delRepData(rid);LS.setItem('repQ',JSON.stringify(lj('repQ',[]).filter(function(x){return x.id!==rid})));putReps(getReps().filter(function(r){return r.id!==rid}));render()};
    if(isPending(rid))done();else repFn({op:'delete',rid:rid}).then(done,function(e){note('لم يُحذف المندوب، يحتاج إنترنت: '+errMsg(e))})},'dz')},'dz')}
}
$('#ac').addEventListener('change',function(e){
 var f=e.target.files[0];if(!f||!admTarget)return;var id=admTarget;
 readRows(f).then(function(rows){
  var out=custFromRows(rows);if(!out.length){note('لم أجد بيانات صالحة في الملف');return}
  var cur=lj('r'+id+':cu',[]),ix={},add=0,upd=0;cur.forEach(function(c){ix[c.a]=c});
  out.forEach(function(c){if(!ix[c.a])add++;else if(ix[c.a].n!==c.n)upd++});
  ask('دمج مع عملاء هذا المندوب دون حذف:\n• جدد: '+add+'\n• أسماء ستُحدَّث: '+upd,'دمج',function(){
  saveCu(id,mergeBy(lj('r'+id+':cu',[]),out,function(c){return c.a}));
  toast('تم: '+add+' عميل جديد');if(ov.v==='adm')render();
  });
 }).catch(function(){note('تعذر قراءة الملف')});
 e.target.value='';
});
function whoInfo(){var fc=$('#fc');if(fc)[fc.previousElementSibling,fc].forEach(function(x){if(x)x.style.display=ADM?'':'none'});var fx=$('#fp');if(fx)[fx.previousElementSibling,fx,fx.nextElementSibling].forEach(function(x){if(x)x.style.display=ADM?'':'none'});
$('#who').textContent='المسجّل: '+(REP?REP.n:'')+(REP&&REP.p?' · رقم المندوب: '+REP.p:'')+(ADM?' (صلاحية المدير)':'');$('#adb').style.display=ADM?'':'none'}
$('#adb').addEventListener('click',function(){$('#set').classList.remove('on');openAdmin()});
$('#lout').addEventListener('click',function(){sessClear();location.reload()});

