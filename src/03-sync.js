/* الربط عبر الإنترنت (Google Apps Script) */
var cfg={};try{cfg=JSON.parse(S.get('cfg')||'{}')}catch(e){}
/* الربط: تأكيد حقيقي لاستلام الشركة (الخادم يرد بـ JSON فيه معرف الفاتورة) */
var syncing=false,syncErr='';
function syncState(){var n=getOrders().filter(function(x){return !x.s}).length+getDels().length;$('#sy').textContent=!cfg.u?'غير مربوط':(n?(syncErr?'على الجهاز: ':'قيد الإرسال: ')+n:(getOrders().length?'وصلت للشركة ✓':'جاهز'))}
function postSync(p){
  if(!CLOUD.ready())return Promise.reject(new Error('اضبط رابط ومفتاح Supabase داخل cloud.js'));
  return CLOUD.post(p,(ADM||p.admin)?null:REP);
}
function pullMine(){
  if(!REP||ADM||!navigator.onLine||!CLOUD.ready())return;var me=REP.id;
  postSync({action:'list'}).then(function(j){if(!REP||REP.id!==me)return;
   var cur=getOrders(),ids={},dl=getDels();cur.forEach(function(x){ids[x.id]=1});
   var nw=j.orders.filter(function(x){return x.pf==='R'+me&&!ids[x.id]&&dl.indexOf(x.id)<0});
   var sv={},upd=0;j.orders.forEach(function(x){sv[x.id]=x.st});cur.forEach(function(x){if(sv[x.id]&&x.st!==sv[x.id]){x.st=sv[x.id];upd=1}});j.orders.forEach(function(x){if(x.st==='new')return;cur.forEach(function(y){if(y.id===x.id&&y.t!==x.t){['l','g','c','a','k','u','t','m','fd','cur','rate','total'].forEach(function(f){y[f]=x[f]});y.s=1;upd=1}})});if(upd&&!nw.length){putOrders(cur);navRefresh()}
   if(nw.length){nw.forEach(function(x){x.s=1});putOrders(cur.concat(nw));navRefresh();toast('تم تنزيل '+nw.length+' فاتورة من السيرفر')}
  }).catch(function(){});
}
function errMsg(e){return /Failed to fetch|NetworkError/i.test(e.message)?'تعذر الوصول للرابط':e.message}
function syncPending(all){
 var list=getOrders().filter(function(x){return all||!x.s}),dl=getDels();
 if(!cfg.u||syncing||!navigator.onLine||(!list.length&&!dl.length)){syncState();return Promise.resolve({ok:0,total:list.length,err:''})}
 syncing=true;syncErr='';var done={},gone={};
 var chain=dl.reduce(function(p,id){return p.then(function(){
  return postSync({token:cfg.k||'',del:id}).then(function(j){if(j&&j.ok)gone[id]=1;else syncErr=(j&&j.err)||'رفض الحذف'}).catch(function(e){syncErr=errMsg(e)});
 })},Promise.resolve());
 return list.reduce(function(p,x){return p.then(function(){
  return postSync({token:cfg.k||'',order:x}).then(function(j){
   if(j&&j.ok&&j.id===x.id)done[x.id]=x.t;else syncErr=(j&&j.err)||'رفض الخادم الفاتورة';
  }).catch(function(e){syncErr=errMsg(e)});
 })},chain).then(function(){
  var cur=getOrders();cur.forEach(function(x){if(done[x.id]&&done[x.id]===x.t){x.s=1;x.sa=stamp(new Date())}});putOrders(cur);
  if(Object.keys(gone).length)try{S.set('dels',JSON.stringify(getDels().filter(function(i){return !gone[i]})))}catch(e){}
  syncing=false;syncState();navRefresh();return{ok:Object.keys(done).length,total:list.length,err:syncErr};
 });
}
window.addEventListener('online',function(){syncPending();syncCatalog()});
$('#gs').addEventListener('click',function(){bkInfo();whoInfo();$('#su').value=cfg.u||'';$('#sk').value=cfg.k||'';info();$('#set').classList.add('on')});
$('#sb').addEventListener('click',function(){$('#set').classList.remove('on')});
$('#ss').addEventListener('click',function(){
 cfg={u:$('#su').value.trim(),k:$('#sk').value.trim(),w:''};
 try{S.set('cfg',JSON.stringify(cfg))}catch(e){}
 toast('تم حفظ الإعدادات');syncPending();
});
$('#sa').addEventListener('click',function(){
 if(!cfg.u){toast('أدخل رابط الربط واحفظه أولاً');return}
 syncPending(true).then(function(r){
  if(!r.total)toast('لا توجد فواتير للإرسال');
  else toast(r.err?('تأكد استلام '+r.ok+' من '+r.total+' — '+r.err):('تأكد استلام الشركة لـ '+r.ok+' فاتورة ✓'));
 });
});
$('#st').addEventListener('click',function(){
 var u=$('#su').value.trim();if(!u){toast('أدخل رابط الربط أولاً');return}
 toast('جارٍ اختبار الاتصال...');
 postSync({token:$('#sk').value.trim(),ping:1},u).then(function(j){toast(j&&j.ok?'الاتصال سليم والرمز صحيح ✓':'رفض الخادم: '+((j&&j.err)||'خطأ'))}).catch(function(e){toast('فشل الاتصال: '+e.message)});
});

/* النسخ الاحتياطي والاسترجاع */
function bkInfo(){$('#bi').textContent='الفواتير المحفوظة: '+getOrders().length+' · آخر نسخة احتياطية: '+(S.get('lastBk')||'لم تُؤخذ بعد')}
function gj(k){try{return JSON.parse(S.get(k)||'null')}catch(e){return null}}
$('#bk').addEventListener('click',function(){
 var d={app:'tajshams',v:1,t:stamp(new Date()),cu:gj('cu'),pr:gj('pr'),orders:getOrders(),cfg:(function(){var c=gj('cfg');return c?{u:c.u,w:c.w}:null})(),seq:S.get('seq')};
 if(ADM){d.all={};for(var i=0;i<LS.length;i++){var key=LS.key(i);if(key!=='adk'&&key.indexOf('sbrt:')!==0&&!/^(devId|repQ|bk[HFT])$/.test(key))d.all[key]=LS.getItem(key)}}
  var blob=new Blob([JSON.stringify(d)],{type:'application/json'}),fn='نسخة_تاج_شمس_'+d.t.slice(0,10)+'.json';
 try{S.set('lastBk',d.t)}catch(e){}
 bkInfo();
 try{var f=new File([blob],fn,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:fn}).catch(function(e){if(!e||e.name!=='AbortError')dlFile(blob,fn)});return}
 }catch(e){}
 dlFile(blob,fn);toast('تم تنزيل النسخة الاحتياطية');
});
$('#rbb').addEventListener('click',function(){$('#rb').click()});
function mergeBy(base,add,kf){var m=(base||[]).slice(),ix={};m.forEach(function(x,i){ix[kf(x)]=i});(add||[]).forEach(function(x){var k=kf(x);if(ix[k]==null){ix[k]=m.length;m.push(x)}else m[ix[k]]=x});return m}
$('#rb').addEventListener('change',function(e){
 var f=e.target.files[0];if(!f)return;
 readFile(f).then(function(t){
  var d=JSON.parse(t);if(d.app!=='tajshams')throw 0;
  var cur=getOrders(),ids={};cur.forEach(function(x){ids[x.id]=1});
  var nw=(d.orders||[]).filter(function(x){return !ids[x.id]}).length;
  if(!confirm('استرجاع نسخة بتاريخ '+d.t+'؟\n• فواتير جديدة ستُضاف: '+nw+'\n• لن يُحذف شيء من الحالي، والعملاء والمنتجات تُدمج.'))return;
  if(d.all&&ADM&&confirm('النسخة تحتوي كل المندوبين. استرجاعها يستبدل إعدادات هذا الجهاز. متابعة؟')){
     Object.keys(d.all).forEach(function(key){var v=d.all[key],m=/:(orders|cu)$/.exec(key);
      if(m&&LS.getItem(key))v=JSON.stringify(mergeBy(lj(key,[]),JSON.parse(v),function(x){return m[1]==='cu'?x.a:x.id}));
      LS.setItem(key,v)});
     toast('تم الاسترجاع الكامل');setTimeout(function(){location.reload()},900);return}
    var ords=mergeBy(cur,d.orders,function(x){return x.id});
  var okAll=putOrders(ords);
  try{
   if(d.cu)S.set('cu',JSON.stringify(mergeBy(gj('cu'),d.cu,function(c){return c.a})));
   if(d.pr)S.set('pr',JSON.stringify(mergeBy(gj('pr'),d.pr,function(p){return p.n+'|'+p.b})));
   if(d.cfg)S.set('cfg',JSON.stringify(Object.assign({},gj('cfg')||{},d.cfg)));
   var mx=Math.max(parseInt(S.get('seq')||'0',10)||0,parseInt(d.seq||'0',10)||0);S.set('seq',mx);
  }catch(er){okAll=false}
  if(!okAll){alert('تعذر إكمال الاسترجاع: المساحة ممتلئة');return}
  toast('تم الاسترجاع');setTimeout(function(){location.reload()},900);
 }).catch(function(){alert('الملف ليس نسخة احتياطية صحيحة لبرنامج تاج شمس بغداد')});
 e.target.value='';
});

/* تصدير PDF (يُرسم بالمتصفح فيظهر العربي سليماً) */
function wrapT(cx,t,w){var ws=String(t).split(/\s+/),ls=[],c='';ws.forEach(function(x){var n=c?c+' '+x:x;if(c&&cx.measureText(n).width>w){ls.push(c);c=x}else c=n});ls.push(c);return ls}
function fno(n,pf){return n?(pf?pf+'-':'')+('000'+n).slice(-4):''}
function drawPdfPages(o){
 var W=1240,H=1754,M=60,F='"IBM Plex Sans Arabic","Noto Sans Arabic",Tahoma,sans-serif',pg=[],cv,cx,y;
 var cols=[['ت',50],['الباركود',150],['اسم المنتج',300],['العدد',70],['النوع',110],['السعر',110],['خصم%',60],['المبلغ',140],['ملاحظات',130]],HD=cols.map(function(c){return c[0]}),WR={2:1,8:1};
 function np(){cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='middle';pg.push(cv);y=M}
 function row(cells,hd,odd){
  cx.font=(hd?'700 ':'')+'24px '+F;
  var lh=33,ls=cells.map(function(t,i){return WR[i]?wrapT(cx,t,cols[i][1]-18):[String(t)]});
  var h=Math.max.apply(null,ls.map(function(l){return l.length}))*lh+16;
  if(y+h>H-M-30){np();row(HD,true);cx.font='24px '+F}
  var x=W-M;
  cols.forEach(function(c,i){
   var w=c[1],al=WR[i]&&!hd;
   cx.fillStyle=hd?'#0b4f47':(odd?'#f6f3ec':'#fff');cx.fillRect(x-w,y,w,h);
   cx.strokeStyle='#b9b09a';cx.lineWidth=1.5;cx.strokeRect(x-w,y,w,h);
   cx.fillStyle=hd?'#fff':'#1d2a27';
   cx.direction=i===1&&!hd?'ltr':'rtl';cx.textAlign=al?'right':'center';
   ls[i].forEach(function(t,k){cx.fillText(t,al?x-9:x-w/2,y+8+lh/2+k*lh)});
   x-=w;
  });
  cx.direction='rtl';y+=h;
 }
 np();
 cx.fillStyle='#0b4f47';cx.fillRect(0,0,W,200);cx.fillStyle='#c9a24a';cx.fillRect(0,200,W,8);
 try{var lg=$('#lg'),lh=156,lw=lh*lg.naturalWidth/lg.naturalHeight;cx.drawImage(lg,W-M-lw,22,lw,lh)}catch(e){}
 cx.fillStyle='#fff';cx.textAlign='right';cx.font='700 58px '+F;cx.fillText('تاج شمس بغداد',W-M-185,78);
 cx.fillStyle='#e9d29a';cx.font='32px '+F;cx.fillText('قائمة طلب',W-M-185,138);
 cx.fillStyle='#fff';cx.textAlign='left';cx.font='700 40px '+F;cx.fillText('رقم الطلب: '+fno(o.no,o.pf),M,78);
 cx.font='30px '+F;cx.fillText('التاريخ: '+o.date,M,138);
 cx.fillStyle='#1d2a27';cx.textAlign='right';cx.font='700 34px '+F;cx.fillText('العميل: '+o.name,W-M,255);
 cx.font='28px '+F;cx.fillText('رقم الحساب: '+o.acc,W-M,303);
 if(o.rep){cx.textAlign='left';cx.fillText('المندوب: '+o.rep+(o.repNo?'  |  رقم: '+o.repNo:''),M,303)}
 y=340;if(o.note){cx.textAlign='right';cx.font='28px '+F;wrapT(cx,'ملاحظة: '+o.note,W-2*M).forEach(function(t){cx.fillText(t,W-M,y);y+=38});y+=10}row(HD,true);
 o.items.forEach(function(it,i){row([String(i+1),it.b||'',it.p,it.q,it.u,it.pr?money(it.pr,o.cur,o.rate):'',it.ds?String(it.ds):'',it.pr?money(lineAmt(it),o.cur,o.rate):'',it.t||''],false,i%2)});
 if(o.total){if(y+150>H-M){np()}cx.textAlign='right';cx.direction='rtl';cx.fillStyle='#1d2a27';cx.font='700 30px '+F;var sb=o.items.reduce(function(a,x){return a+lineAmt(x)},0);y+=40;cx.fillText('المجموع: '+money(sb,o.cur,o.rate),W-M,y);if(o.fd){y+=44;cx.fillText('خصم نهائي '+o.fd+'%: '+money(sb-o.total,o.cur,o.rate),W-M,y)}y+=48;cx.font='700 38px '+F;cx.fillText('الصافي: '+money(o.total,o.cur,o.rate),W-M,y);y+=30}

 if(y>H-M-90)np();
 cx.fillStyle='#0b4f47';cx.textAlign='right';cx.direction='rtl';cx.font='700 28px '+F;
 cx.fillText('عدد الأصناف: '+o.items.length+'   |   إجمالي المنتجات: '+fmtN(o.units)+' قطعة',W-M,y+42);
 pg.forEach(function(c,i){var g=c.getContext('2d');g.fillStyle='#66746f';g.font='20px '+F;g.textAlign='center';g.direction='rtl';g.fillText('تاج شمس بغداد  ·  '+(i+1)+' / '+pg.length,W/2,H-28)});
 return pg;
}
function jpgBytes(cv){var b=atob(cv.toDataURL('image/jpeg',0.7).split(',')[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function pdfBlob(cvs){
 var enc=new TextEncoder(),ch=[],off=[],len=0,N=cvs.length;
 function put(x){var b=typeof x==='string'?enc.encode(x):x;ch.push(b);len+=b.length}
 function ob(i,s){off[i]=len;put(i+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n');
 ob(1,'<</Type/Catalog/Pages 2 0 R>>');
 var kids=[];for(var i=0;i<N;i++)kids.push((3+3*i)+' 0 R');
 ob(2,'<</Type/Pages/Count '+N+'/Kids['+kids.join(' ')+']>>');
 cvs.forEach(function(cv,i){
  var p=3+3*i,im=p+1,ct=p+2,j=cv.j||jpgBytes(cv),c='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  ob(p,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</Im0 '+im+' 0 R>>>>/Contents '+ct+' 0 R>>');
  off[im]=len;put(im+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+j.length+'>>\nstream\n');put(j);put('\nendstream\nendobj\n');
  ob(ct,'<</Length '+c.length+'>>\nstream\n'+c+'\nendstream');
 });
 var x=len,T=3*N+3,xr='xref\n0 '+T+'\n0000000000 65535 f \n';
 for(var k=1;k<T;k++)xr+=('0000000000'+off[k]).slice(-10)+' 00000 n \n';
 put(xr+'trailer\n<</Size '+T+'/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');
 return new Blob(ch,{type:'application/pdf'});
}
function dlFile(blob,fn){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
$('#rl').addEventListener('click',function(){
 load();toast('تم التحديث: '+customers.length+' عميل · '+products.length+' منتج');
});

/* ===== التنقل بين الفواتير ===== */
function ordersSorted(){return getOrders().slice().sort(function(a,b){return(a.no||0)-(b.no||0)})}
var OC={r:null,v:[]};function recById(id){var raw=S.get('orders')||'[]';if(OC.r!==raw){try{OC.v=JSON.parse(raw)}catch(e){OC.v=[]}OC.r=raw}var o=OC.v;for(var i=0;i<o.length;i++)if(o[i].id===id)return o[i];return null}
function recSnap(r){return(r.c||'')+'#'+(r.a||'')+'#'+(r.l||[]).map(function(x){return[x.p,x.q,x.u,x.t||''].join('~')}).join('|')}
function formSnap(){return $('#cn').value.trim()+'#'+$('#ca').value.trim()+'#'+collectOrder().items.map(function(x){return[x.p,x.q,x.u,x.t].join('~')}).join('|')}
function dirty(){var r=recById(curId);return r&&!isLocked(r)?(formSnap()!==recSnap(r)||$('#gnote').value.trim()!==(r.g||'')||priceDirty(r)):false}
function newInvoice(){
 $('#cn').value='';$('#ca').value='';$('#gnote').value='';$('#fd').value='';$('#cur').value='IQD';try{S.del('draft')}catch(e){}
 lastSave='';curId=newId();initRows();navRefresh();window.scrollTo(0,0);
}
function loadRec(r){
 curId=r.id;$('#gnote').value=r.g||'';$('#fd').value=r.fd||'';$('#cur').value=r.cur||'IQD';$('#cn').value=r.c||'';$('#ca').value=r.a||'';
 initRows((r.l||[]).map(function(x){return{p:x.p,b:x.b,nm:x.p,f:x.f,q:x.q,u:x.u,t:x.t,pr:x.pr,ds:x.ds,pm:x.pm}}));
 lastSave='';clearTimeout(dt);saveDraft();navRefresh();window.scrollTo(0,0);
}
function gotoNew(){
 var st=null;try{st=JSON.parse(S.get('draftNew')||'null')}catch(e){}
 if(st){curId=st.id;$('#gnote').value=st.g||'';$('#fd').value=st.fd||'';$('#cur').value=st.cur||'IQD';$('#cn').value=st.c||'';$('#ca').value=st.a||'';initRows(st.rows);try{S.del('draftNew')}catch(e){}lastSave='';clearTimeout(dt);saveDraft();navRefresh()}
 else newInvoice();
}
function leaveCurrent(){
 if(recById(curId)){
  if(dirty()&&confirm('هناك تعديلات غير محفوظة على هذه الفاتورة.\nموافق = حفظها قبل الانتقال، إلغاء = تجاهلها.')){if(!saveOrder(false))return false}
 }else{
  clearTimeout(dt);saveDraft();
  if(collectOrder().items.length||$('#cn').value.trim())S.set('draftNew',S.get('draft'));else S.del('draftNew');
 }
 return true;
}
function navGo(d){
 var list=ordersSorted(),idx=list.length;
 for(var i=0;i<list.length;i++)if(list[i].id===curId){idx=i;break}
 var ni=idx+d;if(ni<0||ni>list.length)return;
 if(!leaveCurrent())return;
 if(ni>=list.length)gotoNew();else loadRec(list[ni]);
}
function navRefresh(){
 if(!NS)return;
 var list=ordersSorted(),i=-1;for(var k=0;k<list.length;k++)if(list[k].id===curId){i=k;break}
 var r=i>-1?list[i]:null;
 $('#nl').innerHTML=r?'<b>فاتورة #'+fno(r.no,r.pf)+'</b><small>'+(i+1)+' من '+list.length+' · محفوظة'+(cfg.u?(r.s?' · ✓ وصلت للشركة':' · ⏳ لم تصل'):'')+'</small>':'<b>فاتورة جديدة</b><small>'+(list.length?'آخر فاتورة محفوظة #'+fno(list[list.length-1].no,list[list.length-1].pf):'لا توجد فواتير محفوظة بعد')+'</small>';
 $('#np').disabled=!list.length||i===0;$('#nn').disabled=!r;
 $('#bq').textContent=list.length;
 updateBtns();
}
$('#np').addEventListener('click',function(){navGo(-1)});
$('#nn').addEventListener('click',function(){navGo(1)});
$('#nw').addEventListener('click',function(){
 var cur=recById(curId);
 if(cur){if(dirty()&&confirm('هناك تعديلات غير محفوظة. موافق = حفظها، إلغاء = تجاهلها.')&&!saveOrder(false))return}
 else if(collectOrder().items.length){if(!confirm('سيُحفظ الطلب الحالي في السجل ثم تبدأ قائمة جديدة.'))return;saveOrder(true)}
 try{S.del('draftNew')}catch(e){}
 newInvoice();
});

