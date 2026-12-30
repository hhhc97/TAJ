/* لوحات: بطاقة العملاء + الصنف */
var ov={v:'',a:null,f:null,list:[],q:''};
function sum(a,f){var s=0;a.forEach(function(x){s+=f(x)});return s}
function fmtN(n){return String(Math.round(n*100)/100)}
function stats(o){return '<div class="stats"><div><b>'+o.length+'</b>فواتير</div><div><b>'+sum(o,function(x){return x.k})+'</b>أصناف</div><div><b>'+fmtN(sum(o,function(x){return x.u}))+'</b>منتجات (قطعة)</div></div>'}
function openPanel(v){ov.v=v;ov.q='';$('#ov').classList.add('on');render()}
function closePanel(){$('#ov').classList.remove('on');ov.v=''}
function byCust(){var g={};getOrders().forEach(function(x){var k=x.a||('n:'+x.c);(g[k]=g[k]||[]).push(x)});return g}
function lastD(o){var m='';o.forEach(function(x){if(x.d>m)m=x.d});return m}
function render(){
 var b=$('#obd'),t=$('#ot');
 if(renderX(b,t))return;
 if(ov.v==='c'){
  t.textContent='بطاقة العملاء';
  b.innerHTML=stats(getOrders())+'<input id="oq" placeholder="ابحث عن عميل بالاسم أو رقم الحساب" autocomplete="off" style="margin-bottom:10px"><div id="ol"></div>';
  $('#oq').value=ov.q;fillCust();
 }else if(ov.v==='cd'){
  var r=ov.a,o=r.o.slice().sort(function(x,y){return x.d<y.d?1:-1});
  t.textContent=r.n;
  var h='<div class="card"><b>'+esc(r.n)+'</b><div class="info">رقم الحساب: '+esc(r.a)+'</div><button id="uc" type="button" style="width:100%">استخدام هذا العميل في الطلب</button>'+(o.length?'<button id="rp" class="sec" type="button" style="width:100%;margin-top:8px">🔁 كرّر آخر طلب لهذا العميل</button>':'')+'</div>'+stats(o);
  if(!o.length)h+='<p class="info">لا توجد فواتير مجهزة لهذا العميل بعد. تُسجَّل الفاتورة عند الضغط على "حفظ".</p>';
  o.forEach(function(x){
   h+='<div class="card"><div class="l2"><b>'+(x.no?'#'+fno(x.no,x.pf)+' · ':'')+esc(x.d)+'</b><span class="bd">'+x.k+' صنف</span></div><div class="info">عدد المنتجات: '+fmtN(x.u)+' قطعة</div>'+(cfg.u?'<div class="info">'+(x.s?'✓ تأكد وصولها للشركة '+esc(x.sa||''):'⏳ لم يتأكد وصولها للشركة بعد')+'</div>':'')+'<details><summary>عرض الأصناف</summary>'+
    (x.l||[]).map(function(l){return '<div class="ln">'+esc(l.p)+' — <b>'+esc(l.q)+'</b> '+esc(l.u)+'</div>'}).join('')+
    '</details><button type="button" class="dl" data-id="'+esc(x.id)+'">حذف الفاتورة</button></div>';
  });
  b.innerHTML=h;
 }else if(ov.v==='f'){
  t.textContent='الأصناف حسب الشركة';
  var g={},ord=[],ups={};
  products.forEach(function(p,i){var f=fileOf(i,p);if(i>=BUILTIN_PR.length)ups[f]=1;if(!g[f]){g[f]=0;ord.push(f)}g[f]++});
  ov.list=[{f:'__top',c:topProducts().length},{f:null,c:products.length}].concat(ord.map(function(f){return{f:f,c:g[f]}}));
  var up=Object.keys(ups).length;
  b.innerHTML=ov.list.map(function(x,i){return '<div class="row" data-i="'+i+'"><div>'+esc(x.f===null?'كل الشركات':x.f==='__top'?'⭐ الأكثر طلباً':x.f)+'</div><span class="bd">'+x.c+' صنف</span></div>'}).join('')+
   '<p class="info">'+(up?'ملفات إضافية مرفوعة: '+up+'.':'أصناف الشركة الأربعة مضمّنة في الصفحة.')+' يمكن رفع ملفات CSV إضافية من الإعدادات.</p>';
 }else if(ov.v==='p'){
  t.textContent=ov.f.f===null?'كل الأصناف':ov.f.f==='__top'?'الأكثر طلباً':ov.f.f;
  b.innerHTML='<button id="pm" class="sec" type="button" style="width:100%;margin-bottom:10px">☑ تحديد عدة أصناف دفعة واحدة</button><input id="pq" placeholder="اسم المنتج أو آخر أرقام الباركود" autocomplete="off" style="margin-bottom:10px"><div id="pl"></div>';
  $('#pq').value=ov.q;fillProd();
 }
}
function fileOf(i,p){return i<BUILTIN_PR.length?(p.f||'المنتجات المضمّنة'):(p.f||'ملف مرفوع (بدون اسم)')}
function fillCust(){
 var w=norm(ov.q).split(/\s+/).filter(Boolean),g=byCust(),seen={},rows=[];
 customers.forEach(function(c){seen[c.a]=1;rows.push({n:c.n,a:c.a,o:g[c.a]||[]})});
 Object.keys(g).forEach(function(k){if(!seen[k])rows.push({n:g[k][0].c,a:g[k][0].a,o:g[k]})});
 rows=rows.filter(function(r){var t=norm(r.n)+' '+norm(r.a);return w.every(function(x){return t.indexOf(x)>-1})});
 rows.sort(function(x,y){var a=x.o.length>0,b=y.o.length>0;if(a!==b)return a?-1:1;return lastD(y.o)<lastD(x.o)?-1:lastD(y.o)>lastD(x.o)?1:0});
 var tot=rows.length;rows=rows.slice(0,150);ov.list=rows;
 $('#ol').innerHTML=rows.map(function(r,i){
  return '<div class="row" data-i="'+i+'"><div>'+esc(r.n)+'<small>'+esc(r.a)+'</small></div><div class="rt">'+
   (r.o.length?'<span class="bd">'+r.o.length+' فاتورة</span><small>'+esc(lastD(r.o))+'</small>':'<small>لا فواتير</small>')+'</div></div>'
 }).join('')+(tot>150?'<p class="info">يعرض 150 من '+tot+'، ضيّق البحث.</p>':'')+(tot?'':'<p class="info">لا نتائج.</p>');
}
function matcher(q){
 q=q.trim();if(!q)return function(){return true};
 var d=q.replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-1776}).replace(/[\s\-\u200e\u200f]/g,'');
 var isNum=/^\d{3,}$/.test(d),w=norm(q).split(/\s+/).filter(Boolean);
 return function(p){var t=norm(p.n+' '+(p.k||''));if(w.every(function(x){return t.indexOf(x)>-1}))return true;return isNum&&String(p.b).indexOf(d)>-1};
}
function topProducts(){
 var c={};getOrders().forEach(function(o){(o.l||[]).forEach(function(l){c[l.p]=(c[l.p]||0)+1})});
 return Object.keys(c).sort(function(a,b){return c[b]-c[a]}).slice(0,40).map(function(n){
  var j=-1;for(var i=0;i<products.length;i++)if(products[i].n===n){j=i;break}
  return{n:n,b:j>-1?products[j].b:'',f:j>-1?fileOf(j,products[j]):'',c:c[n]};
 });
}
function fillProd(){
 var m=matcher(ov.q),res=[],tot=0,F=ov.f.f;
 if(F==='__top'){res=topProducts().filter(m);tot=res.length}
 else for(var i=0;i<products.length;i++){var p=products[i];if(F!==null&&fileOf(i,p)!==F)continue;if(!m(p))continue;tot++;if(res.length<60)res.push({n:p.n,b:p.b,f:fileOf(i,p)})}
 ov.list=res;
 $('#pl').innerHTML=res.map(function(x,i){return '<div class="row" data-i="'+i+'"><div>'+esc(x.n)+'<small>'+esc(x.f||'')+(x.b?' · '+esc(x.b):'')+'</small></div>'+(x.c?'<span class="bd">'+x.c+' طلب</span>':'')+'</div>'}).join('')+
  (tot>60?'<p class="info">يعرض 60 من '+tot+'، ضيّق البحث.</p>':'')+(tot?'':'<p class="info">'+(F==='__top'?'لا توجد طلبات محفوظة بعد.':'لا نتائج.')+'</p>');
}
function pickProduct(x){
 var dp=dupRow(x.n,x.b,null);if(dp){closePanel();warnDup(dp);return}
 var rr=$('#tb').children,tr=null;
 for(var i=0;i<rr.length;i++){if(!rr[i].querySelector('.pn').value.trim()){tr=rr[i];break}}
 if(!tr){if(rr.length>=MAXR){toast('وصلت للحد الأقصى ('+MAXR+' سطر)');return}tr=addRow()}
 var pn=tr.querySelector('.pn');
 pn.value=x.n;tr.dataset.b=x.b||'';tr.dataset.nm=x.n;tr.dataset.f=x.f||'';rs(pn);setTag(tr);tr.classList.add('ok');
 number();tail();closePanel();
 tr.scrollIntoView({block:'center',behavior:'smooth'});tr.querySelector('.qt').focus();saveDraft();
 toast('أُضيف: '+x.n);
}
$('#bc').addEventListener('click',function(){openPanel('c')});
$('#bs').addEventListener('click',function(){openPanel('f')});
$('#ob').addEventListener('click',function(){
 if(obX())return;
 if(ov.v==='cd'){ov.v='c';render()}
 else if(ov.v==='p'){ov.v='f';ov.q='';render()}
 else closePanel();
});
$('#obd').addEventListener('input',function(e){
 if(e.target.id==='lvq'){LV.q=e.target.value;LV.file=null;paintLive()}
 else if(e.target.id==='oq'){ov.q=e.target.value;fillCust()}
 else if(e.target.id==='pq'){ov.q=e.target.value;fillProd()}
});
$('#obd').addEventListener('click',function(e){
 var b=e.target.closest('button');
 if(b&&b.id==='rp'){var lo=ov.a.o.slice().sort(function(x,y){return x.d<y.d?1:-1})[0];if(!lo)return;
   if(recById(curId)){if(!leaveCurrent())return}else if(collectOrder().items.length&&!confirm('سيُستبدل الطلب الحالي غير المحفوظ. متابعة؟'))return;
   curId=newId();$('#cn').value=ov.a.n;$('#ca').value=ov.a.a;initRows((lo.l||[]).map(function(x){return{p:x.p,b:x.b,nm:x.p,f:x.f,q:x.q,u:x.u,t:x.t,pr:x.pr,ds:x.ds,pm:x.pm}}));
   lastSave='';clearTimeout(dt);saveDraft();navRefresh();closePanel();toast('نُسخت أصناف آخر فاتورة، عدّل الكميات');return}
  if(b&&b.id==='uc'){
  $('#cn').value=ov.a.n;$('#ca').value=ov.a.a;closePanel();saveDraft();toast('تم اختيار العميل');return;
 }
 if(b&&b.classList.contains('dl')){
  if(!confirm('حذف هذه الفاتورة من السجل؟'))return;
  var id=b.dataset.id,all=getOrders().filter(function(x){return x.id!==id});
  putOrders(all);ov.a.o=ov.a.o.filter(function(x){return x.id!==id});render();return;
 }
 var row=e.target.closest('.row');if(!row)return;
 var it=ov.list[+row.dataset.i];if(!it)return;
 if(ov.v==='c'){ov.a=it;ov.v='cd';render();$('#obd').scrollTop=0}
 else if(ov.v==='f'){ov.f=it;ov.v='p';ov.q='';render()}
 else if(ov.v==='p')pickProduct(it);
});


/* تصدير للشركة: ملف Excel (xlsx) */
var CRCT=(function(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){var c=-1;for(var i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0}
function zipBlob(files){
 var enc=new TextEncoder(),parts=[],cd=[],off=0;
 files.forEach(function(f){
  var d=enc.encode(f.d),nm=enc.encode(f.n),crc=crc32(d),h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);
  h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,d);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);
  c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  cd.push(new Uint8Array(c.buffer),nm);
  off+=30+nm.length+d.length;
 });
 var csz=0;cd.forEach(function(x){csz+=x.length});
 var e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csz,true);e.setUint32(16,off,true);
 return new Blob(parts.concat(cd,[new Uint8Array(e.buffer)]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xesc(s){return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function makeXlsx(rows,widths,rtl){
 var H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',sd='';
 rows.forEach(function(r,ri){
  sd+='<row r="'+(ri+1)+'">';
  r.forEach(function(v,ci){
   var ref=String.fromCharCode(65+ci)+(ri+1),s=ri===0||(rtl&&ri===1)?' s="1"':'';
   if(typeof v==='number')sd+='<c r="'+ref+'"'+s+'><v>'+v+'</v></c>';
   else sd+='<c r="'+ref+'"'+s+' t="inlineStr"><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>';
  });
  sd+='</row>';
 });
 var cols=(rtl?'<sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>':'')+'<cols>'+widths.map(function(w,i){return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join('')+'</cols>';
 var NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
 return zipBlob([
  {n:'[Content_Types].xml',d:H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'},
  {n:'_rels/.rels',d:H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
  {n:'xl/workbook.xml',d:H+'<workbook '+NS+' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="طلب" sheetId="1" r:id="rId1"/></sheets></workbook>'},
  {n:'xl/_rels/workbook.xml.rels',d:H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
  {n:'xl/styles.xml',d:H+'<styleSheet '+NS+'><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'},
  {n:'xl/worksheets/sheet1.xml',d:H+'<worksheet '+NS+'><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>'+sd+'</sheetData></worksheet>'}
 ]);
}
/* end export */
function collectOrder(){
 var items=[],units=0,trs=$('#tb').children;
 for(var i=0;i<trs.length;i++){
  var r=trs[i],p=r.querySelector('.pn').value.trim(),q=latin(r.querySelector('.qt').value).trim();
  if(!p)continue;
  var bc=r.dataset.b||'';
  if(!bc){var m=products.filter(function(x){return x.n===p&&x.b});if(m.length)bc=m[0].b}
  items.push({b:bc,f:r.dataset.f||'',p:p,q:q,u:r.dataset.u,t:r.querySelector('.nt').value.trim(),pr:num(r.dataset.pr),ds:pct(r.querySelector('.dsc').value),pm:r.dataset.pm||''});
  units+=(parseFloat(q)||0)*(UP[r.dataset.u]||1);
 }
 return{items:items,units:units};
}

$('#xl').addEventListener('click',function(){
 var o=saveOrder(false);if(!o)return;
 var name=$('#cn').value.trim(),acc=$('#ca').value.trim(),d=new Date(),date=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 var rows=[['ت','رقم الطلب','العميل','رقم الحساب','المندوب','رقم المندوب','التاريخ','الشركة','الباركود','اسم المنتج','العدد','نوع العدد','ملاحظات']];
 o.items.forEach(function(x,i){var qn=parseFloat(x.q);rows.push([i+1,fno(o.no,o.pf),name,acc,(REP?REP.n:''),(REP?REP.p:''),date,x.f||'',x.b,x.p,(isFinite(qn)&&String(qn)===x.q)?qn:x.q,x.u,x.t])});
 var blob=makeXlsx(rows,[5,11,26,14,16,14,12,16,18,48,9,12,22]);
 var fname='طلب_'+fno(o.no,o.pf)+'_'+name.replace(/[\\\/:*?"<>|]/g,'')+'.xlsx';
 try{var f=new File([blob],fname,{type:blob.type});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'طلب '+name}).catch(function(e){if(!e||e.name!=='AbortError')dlFile(blob,fname)});return}
 }catch(e){}
 dlFile(blob,fname);
});

/* أرقام عربية ← لاتينية في الكمية ورقم الحساب */
function latin(s){return String(s==null?'':s).replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-1632}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-1776}).replace(/\u066B/g,'.').replace(/\u066C/g,'')}
document.addEventListener('input',function(e){
 var t=e.target;if(!t.classList)return;
 if(t.id==='ca'||t.id==='mqty'){var a=latin(t.value);if(a!==t.value)t.value=a}
 else if(t.classList.contains('qt')){
  var v=latin(t.value),c=v.replace(/[^0-9.]/g,'').replace(/\./g,function(m,o,s){return s.indexOf('.')===o?'.':''});
  if(c!==v)toast('الكمية: أرقام موجبة فقط');
  if(c!==t.value)t.value=c;
 }
},true);
function setTag(tr){var t=tr.querySelector('.tag'),f=tr.dataset.f,b=tr.dataset.b;t.textContent=f?f+(b?' · '+b:''):(b||'')}
function dupRow(n,b,except){var rr=$('#tb').children;for(var i=0;i<rr.length;i++){var r=rr[i];if(r!==except&&((b&&r.dataset.b===b)||(r.dataset.nm&&r.dataset.nm===n)))return r}return null}
function warnDup(r){
 var i=[].indexOf.call($('#tb').children,r)+1;
 toast('هذا المنتج موجود مسبقاً في السطر '+i);
 r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.add('er');
 setTimeout(function(){r.classList.remove('er')},1800);r.querySelector('.qt').focus();
}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* حفظ الطلب في السجل (لا يُحذف شيء تلقائياً) */
function isLocked(r){return !!(r&&!ADM&&(r.st==='prep'||r.st==='done'))}
function saveOrder(silent){
 if(isLocked(recById(curId))){if(!silent)toast('الفاتورة قيد التجهيز أو جُهزت، لا يمكن تعديلها');return null}
 var trs=[].slice.call($('#tb').children),bad=[],msg='';
 trs.forEach(function(r){r.classList.remove('er')});
 if(!silent)trs.forEach(function(r,i){
  var p=r.querySelector('.pn').value.trim(),q=latin(r.querySelector('.qt').value).trim();
  var m=(!p&&q)?'أدخلت كمية بدون اسم منتج':(p&&!(/^\d+(\.\d+)?$/.test(q)&&parseFloat(q)>0)?'أدخل كمية صحيحة أكبر من صفر':'');
  if(m){bad.push(r);r.classList.add('er');if(!msg)msg='السطر '+(i+1)+': '+m}
 });
 if(bad.length){toast(msg);bad[0].scrollIntoView({block:'center',behavior:'smooth'});return null}
 var o=collectOrder(),name=$('#cn').value.trim(),acc=$('#ca').value.trim();
 if(!o.items.length){if(!silent)toast('القائمة فارغة');return null}
 if(!name&&!silent){toast('اختر العميل أولاً');$('#cn').focus();return null}
 var lr=logOrder(name,acc,o.items.length,o.units,o.items);o.no=lr.no;o.pf=lr.pf;
 if(!silent)toast('تم حفظ الطلب رقم '+fno(o.no,o.pf)+' ✓');
 return o;
}
$('#pdf').addEventListener('click',function(){if(recById(curId))return;var o=saveOrder(false);if(o)newInvoice()});

