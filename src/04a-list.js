/* ===== الفواتير المحفوظة ===== */
function getDels(){try{return JSON.parse(S.get('dels')||'[]')}catch(e){return[]}}
function statusOf(r){return cfg.u?(r.s?({prep:'قيد التجهيز',done:'✓ جُهزت'}[r.st]||'✓ وصلت · جديدة'):'⏳ لم تصل'):'محفوظة'}
function fillInv(){
 var w=norm(ov.q).split(/\s+/).filter(Boolean),all=ordersSorted().reverse().filter(function(r){var t=norm(fno(r.no,r.pf)+' '+r.c+' '+r.a);return w.every(function(x){return t.indexOf(x)>-1})});
 ov.list=all.slice(0,200);
 $('#il').innerHTML=ov.list.map(function(r,i){return '<div class="row" data-i="'+i+'"><div><b>#'+fno(r.no,r.pf)+' · '+esc(r.c||'بدون عميل')+'</b><small>'+esc(r.d)+' · '+r.k+' صنف · '+fmtN(r.u)+' قطعة</small></div><span class="bd">'+statusOf(r)+'</span></div>'}).join('')+(all.length?'':'<p class="info">لا توجد فواتير.</p>');
}
function renderX(b,t){
 if(ov.v==='inv'){
  t.textContent='الفواتير المحفوظة';
  b.innerHTML=stats(getOrders())+'<div class="mtools" style="margin-bottom:10px"><button id="ist" class="sec" type="button">الإحصاءات</button><button id="iex" class="sec" type="button">تصدير الكل Excel</button></div><input id="iq" placeholder="ابحث برقم الفاتورة أو اسم العميل" autocomplete="off" style="margin-bottom:10px"><div id="il"></div>';
  $('#iq').value=ov.q;fillInv();return true;
 }
 if(ov.v==='m'){
  t.textContent='تحديد عدة أصناف';
  b.innerHTML='<input id="mq" placeholder="اكتب مثلاً: صبغ كيرا لوك" autocomplete="off" style="margin-bottom:10px"><div class="mtools"><button id="ma" type="button" class="sec">تحديد الكل</button><button id="mn" type="button" class="sec">إلغاء التحديد</button></div><input id="mqty" inputmode="decimal" placeholder="الكمية لكل صنف (اختياري)" style="margin:8px 0"><p class="info" id="mc"></p><div id="ml"></div><div class="stk"><button id="madd" type="button">إضافة المحدد</button></div>';
  $('#mq').value=ov.m.q;fillMulti();return true;
 }
 if(ov.v==='st'){renderStats(b,t);return true}
 if(ov.v==='adm'){renderAdm(b,t);return true}
 if(ov.v==='lv'){renderLv(b,t);return true}
  if(ov.v==='lvt'){renderLvt(b,t);return true}
 return false;
}
function obX(){
 if(ov.v==='lvt'){ov.v='lv';render();return true}
 if(ov.v==='lv'){ov.v='adm';render();return true}
 if(ov.v==='st'){ov.v='inv';render();return true}
 if(ov.v==='m'){if(ov.mfrom==='p'){ov.v='p';render()}else closePanel();return true}
 if(ov.v==='adm'){closePanel();if(!REP)showLogin();return true}
 return false;
}
$('#bv').addEventListener('click',function(){openPanel('inv')});
function deleteRec(r,done){
 if(isLocked(r)){toast('لا يمكن حذف فاتورة قيد التجهيز أو جُهزت');return}
 ask('حذف الفاتورة #'+fno(r.no,r.pf)+' نهائياً؟'+(cfg.u&&r.s?'\n(سيُطلب حذفها من جدول الشركة أيضاً)':''),'حذف الفاتورة',function(){
 putOrders(getOrders().filter(function(x){return x.id!==r.id}));
 if(cfg.u&&r.s){var d=getDels();d.push(r.id);S.set('dels',JSON.stringify(d));syncPending()}
 if(curId===r.id)newInvoice();
 navRefresh();toastU('حُذفت الفاتورة #'+fno(r.no,r.pf),function(){var rr=JSON.parse(JSON.stringify(r));rr.s=0;S.set('dels',JSON.stringify(getDels().filter(function(i){return i!==rr.id})));putOrders(getOrders().concat([rr]));navRefresh();syncPending()});done&&done()})}

/* ===== تحديد عدة أصناف (مثلاً كل ألوان الصبغة) ===== */
function openMulti(q,F,from,src){ov.v='m';ov.m={q:q||'',F:F||null,sel:{},items:[],src:src||null};ov.mfrom=from||'';$('#ov').classList.add('on');render()}
function matchAll(q,F){
 var m=matcher(q),out=[];
 for(var i=0;i<products.length;i++){var p=products[i],f=fileOf(i,p);if(F&&F!==f)continue;if(m(p))out.push({n:p.n,b:p.b,f:f,r:brandRank(f),k:p.n+'|'+p.b})}
 out.sort(function(x,y){return x.r-y.r});return out;
}
function selCount(){var n=0;for(var k in ov.m.sel)if(ov.m.sel[k])n++;return n}
function multiInfo(){var n=selCount();$('#mc').textContent=ov.m.items.length+' نتيجة · المحدد: '+n;$('#madd').textContent='إضافة المحدد ('+n+')'}
function fillMulti(){
 var its=matchAll(ov.m.q,ov.m.F);ov.m.items=its;
 $('#ml').innerHTML=its.slice(0,400).map(function(x){return '<label class="row mrow"><input type="checkbox" data-k="'+esc(x.k)+'"'+(ov.m.sel[x.k]?' checked':'')+'><div>'+esc(x.n)+'<small>'+esc(x.f)+(x.b?' · '+esc(x.b):'')+'</small></div></label>'}).join('')+(its.length?'':'<p class="info">لا نتائج.</p>');
 multiInfo();
}
function addMulti(){
 var its=ov.m.items.filter(function(x){return ov.m.sel[x.k]});
 if(!its.length){toast('حدد صنفاً واحداً على الأقل');return}
 var q=latin($('#mqty').value||'').replace(/[^0-9.]/g,''),added=0,skip=0,last=null,s0=ov.m.src;
 if(s0){var t0=s0.closest('.it');if(t0&&!t0.dataset.nm){s0.value='';rs(s0)}}
 its.forEach(function(x){
  if(dupRow(x.n,x.b,null)){skip++;return}
  var rr=$('#tb').children,tr=null;
  for(var i=0;i<rr.length;i++)if(!rr[i].querySelector('.pn').value.trim()){tr=rr[i];break}
  if(!tr){if(rr.length>=MAXR)return;tr=addRow()}
  var pn=tr.querySelector('.pn');pn.value=x.n;tr.dataset.b=x.b||'';tr.dataset.nm=x.n;tr.dataset.f=x.f||'';rs(pn);setTag(tr);tr.classList.add('ok');
  if(q&&parseFloat(q)>0)tr.querySelector('.qt').value=q;
  added++;last=tr;
 });
 number();tail();closePanel();saveDraft();
 toast('أُضيف '+added+' صنف'+(skip?' · تُخطّي '+skip+' مكرر':'')+(q?'':' — أدخل الكميات'));
 if(last)last.scrollIntoView({block:'center'});
}

$('#obd').addEventListener('input',function(e){
 if(e.target.id==='iq'){ov.q=e.target.value;fillInv()}
 else if(e.target.id==='mq'){ov.m.q=e.target.value;fillMulti()}
});
$('#obd').addEventListener('change',function(e){
 var t=e.target;if(ov.v==='m'&&t.type==='checkbox'){ov.m.sel[t.dataset.k]=t.checked;multiInfo()}
});
$('#obd').addEventListener('click',function(e){
 var b=e.target.closest('button'),id=b&&b.id;
 if(ov.v==='st'){var c=e.target.closest('[data-p]');if(c){ov.p=c.dataset.p;render()}return}
 if(ov.v==='inv'){if(id==='ist'){ov.v='st';ov.p='month';render();return}if(id==='iex'){exportAll();return}var row=e.target.closest('.row');if(row&&ov.list[+row.dataset.i]){var r=ov.list[+row.dataset.i];viewInvoice(r,localActions(r))}return}
 if(ov.v==='m'){
  if(id==='ma'){ov.m.items.forEach(function(x){ov.m.sel[x.k]=true});fillMulti()}
  else if(id==='mn'){ov.m.sel={};fillMulti()}
  else if(id==='madd')addMulti();
  return;
 }
 if(ov.v==='p'&&id==='pm')openMulti(ov.q,(ov.f.f===null||ov.f.f==='__top')?null:ov.f.f,'p');
 if(ov.v==='adm')admClick(e,b);
 else if(ov.v==='lv'||ov.v==='lvt')lvClick(b,e);
});

/* ===== استعراض الفاتورة كما تظهر في ملف PDF (للمدير) ===== */
var ST={new:'جديدة',prep:'قيد التجهيز',done:'جُهزت'};
