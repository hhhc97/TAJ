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
 if(ov.v==='invd'){
  var r=ov.r2;t.textContent='فاتورة #'+fno(r.no,r.pf);
  b.innerHTML='<div class="card"><b>'+esc(r.c||'بدون عميل')+'</b><div class="info">رقم الحساب: '+esc(r.a)+'</div><div class="info">المندوب: '+esc(r.r||'—')+(r.rp?' · رقم: '+esc(r.rp):'')+'</div><div class="info">التاريخ: '+esc(r.d)+(r.m&&r.m!==r.d?' · آخر تعديل: '+esc(r.m):'')+(cfg.u?' · '+(r.s?'✓ تأكد وصولها للشركة '+esc(r.sa||''):'⏳ لم يتأكد وصولها بعد'):'')+'</div></div>'+stats([r])+
   '<div class="card"><h3>الأصناف</h3>'+(r.l||[]).map(function(l,i){return '<div class="ln">'+(i+1)+'. '+esc(l.p)+' — <b>'+esc(l.q)+'</b> '+esc(l.u)+(l.f?'<small style="display:block;color:var(--mut)">'+esc(l.f)+(l.t?' · '+esc(l.t):'')+'</small>':'')+'</div>'}).join('')+'</div>'+
   '<div class="btns">'+(cfg.u&&!r.s?'<button id="isend" type="button">⏳ إعادة الإرسال الآن</button>':'')+'<button id="ie" class="sec" type="button">استعراض الفاتورة</button><button id="ix" class="sec" type="button">تصدير للشركة (PDF)</button><button id="idl" class="dz" type="button">حذف الفاتورة</button></div>';
  return true;
 }
 if(ov.v==='m'){
  t.textContent='تحديد عدة أصناف';
  b.innerHTML='<input id="mq" placeholder="اكتب مثلاً: صبغ كيرا لوك" autocomplete="off" style="margin-bottom:10px"><div class="mtools"><button id="ma" type="button" class="sec">تحديد الكل</button><button id="mn" type="button" class="sec">إلغاء التحديد</button></div><input id="mqty" inputmode="decimal" placeholder="الكمية لكل صنف (اختياري)" style="margin:8px 0"><p class="info" id="mc"></p><div id="ml"></div><div class="stk"><button id="madd" type="button">إضافة المحدد</button></div>';
  $('#mq').value=ov.m.q;fillMulti();return true;
 }
 if(ov.v==='st'){renderStats(b,t);return true}
 if(ov.v==='adm'){renderAdm(b,t);return true}
 if(ov.v==='lv'){renderLv(b,t);return true}
 if(ov.v==='lvd'){renderLvd(b,t);return true}
  if(ov.v==='lvt'){renderLvt(b,t);return true}
 return false;
}
function obX(){
 if(ov.v==='lvt'){ov.v='lv';render();return true}
  if(ov.v==='lvd'){ov.v='lv';render();return true}
 if(ov.v==='lv'){ov.v='adm';render();return true}
 if(ov.v==='invd'||ov.v==='st'){ov.v='inv';render();return true}
 if(ov.v==='m'){if(ov.mfrom==='p'){ov.v='p';render()}else closePanel();return true}
 if(ov.v==='adm'){closePanel();if(!REP)showLogin('login');return true}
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
 if(ov.v==='inv'){if(id==='ist'){ov.v='st';ov.p='month';render();return}if(id==='iex'){exportAll();return}var row=e.target.closest('.row');if(row&&ov.list[+row.dataset.i]){ov.r2=ov.list[+row.dataset.i];ov.v='invd';render();$('#obd').scrollTop=0}return}
 if(ov.v==='invd'){
  if(id==='isend'){toast('جارٍ الإرسال…');syncPending().then(function(x){toast(x.err?x.err:'تم الإرسال ✓');render()})}
   else if(id==='ie'){if(!leaveCurrent())return;var r=ov.r2;closePanel();loadRec(r);toast('الفاتورة #'+fno(r.no,r.pf)+' مفتوحة للاستعراض. عدّل ثم اضغط «تعديل»')}
  else if(id==='ix')exportRec(ov.r2);
  else if(id==='idl'){deleteRec(ov.r2,function(){ov.v='inv';render()})}
  return;
 }
 if(ov.v==='m'){
  if(id==='ma'){ov.m.items.forEach(function(x){ov.m.sel[x.k]=true});fillMulti()}
  else if(id==='mn'){ov.m.sel={};fillMulti()}
  else if(id==='madd')addMulti();
  return;
 }
 if(ov.v==='p'&&id==='pm')openMulti(ov.q,(ov.f.f===null||ov.f.f==='__top')?null:ov.f.f,'p');
 if(ov.v==='adm')admClick(e,b);
 else if(ov.v==='lv'||ov.v==='lvd'||ov.v==='lvt')lvClick(b,e);
});

/* ===== استعراض الفاتورة كما تظهر في ملف PDF (للمدير) ===== */
function viewInvoice(rec){
 var date=(rec.d||'').slice(0,10);
 var ready=(document.fonts&&document.fonts.load&&!document.fonts.check('25px "IBM Plex Sans Arabic"'))?document.fonts.load('25px "IBM Plex Sans Arabic"').catch(function(){}):Promise.resolve();
 toast('جارٍ تجهيز الفاتورة…');
 ready.then(function(){
  var pgs=drawPdfPages({fd:rec.fd,cur:rec.cur,rate:rec.rate,total:rec.total,note:rec.g,no:rec.no,pf:rec.pf,rep:rec.r,repNo:rec.rp,name:rec.c,acc:rec.a,date:date,items:rec.l||[],units:rec.u});
  var imgs=pgs.map(function(cv){var s=cv.toDataURL('image/jpeg',0.85);cv.width=0;return s});
  var old=$('#pv');if(old)old.remove();
  var d=document.createElement('div');d.id='pv';
  d.style.cssText='position:fixed;inset:0;z-index:85;display:flex;flex-direction:column;background:#525659';
  d.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 12px;background:#323639;color:#fff"><button id="pvx" type="button" aria-label="إغلاق" style="min-height:42px;background:#ffffff24">✕</button><div style="flex:1;min-width:0"><b>فاتورة #'+esc(fno(rec.no,rec.pf))+'</b><div style="font-size:12px;opacity:.8">'+esc(rec.c||'')+' · '+imgs.length+' صفحة</div></div><button id="pvs" type="button" style="min-height:42px">PDF / مشاركة</button></div>'+
   '<div style="flex:1;overflow:auto;padding:14px 10px">'+imgs.map(function(s){return '<img alt="" src="'+s+'" style="display:block;width:100%;max-width:760px;margin:0 auto 12px;background:#fff;box-shadow:0 2px 10px #0006">'}).join('')+'</div>';
  document.body.appendChild(d);
  $('#pvx').onclick=function(){d.remove()};$('#pvs').onclick=function(){exportRec(rec)};
 }).catch(function(){toast('تعذر تجهيز الفاتورة')});
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var p=$('#pv');if(p)p.remove()}});
/* ===== تصدير فاتورة PDF (من النموذج أو من السجل) ===== */
function exportRec(rec){
 if(!isLocked(rec)&&(rec.l||[]).some(function(x){return !num(x.q)||!num(x.pr)})){toast('لا يمكن التصدير: أكمل العدد والسعر في الأسطر الملوّنة');return}
 reserve(rec,function(){
 var date=(rec.d||'').slice(0,10),fn='طلب_'+fno(rec.no,rec.pf)+'_'+String(rec.c||'').replace(/[\\\/:*?"<>|]/g,'')+'.pdf';
 var ready=(document.fonts&&document.fonts.load&&!document.fonts.check('25px "IBM Plex Sans Arabic"'))?document.fonts.load('25px "IBM Plex Sans Arabic"').catch(function(){}):Promise.resolve();
 ready.then(function(){
  var blob=pdfBlob(drawPdfPages({fd:rec.fd,cur:rec.cur,rate:rec.rate,total:rec.total,note:rec.g,no:rec.no,pf:rec.pf,rep:rec.r,repNo:rec.rp,name:rec.c,acc:rec.a,date:date,items:rec.l||[],units:rec.u}));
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

/* ===== المندوبون وتسجيل الدخول ===== */
var REP=null,ADM=false,admTarget='';
function hshOld(s){var h1=0xdeadbeef,h2=0x41c6ce57;s='tj|'+s;for(var i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
function lj(k,d){try{var v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
var LK={n:0,u:0};
function b64(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}
function rtok(){var u=crypto.getRandomValues(new Uint8Array(18));return b64(u).replace(/[+\/=]/g,'x')}
function hsh(s,sb){
 if(!(window.crypto&&crypto.subtle))return Promise.resolve(hshOld(s));
 var salt=sb?Uint8Array.from(atob(sb),function(c){return c.charCodeAt(0)}):crypto.getRandomValues(new Uint8Array(16));
 return crypto.subtle.importKey('raw',new TextEncoder().encode(s),'PBKDF2',false,['deriveBits'])
  .then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:150000,hash:'SHA-256'},k,256)})
  .then(function(d){return 'p1$'+b64(salt)+'$'+b64(new Uint8Array(d))});
}
function chk(s,st){st=st||'';if(st.indexOf('p1$')!==0)return Promise.resolve(hshOld(s)===st);return hsh(s,st.split('$')[1]).then(function(x){return x===st})}
function getReps(){return lj('reps',[])}
function putReps(r){LS.setItem('reps',JSON.stringify(r))}
function gcfg(){return lj('gcfg',{})}
function getBrs(){return []}
function putBrs(b){LS.setItem('brs',JSON.stringify(b))}
function brName(id){var b=getBrs().filter(function(x){return x.id===id})[0];return b?b.n:''}
function repOpts(bid){return getReps().filter(function(r){return bid==='*'||(r.b||'')===bid}).map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.n)+'</option>'}).join('')+(LS.getItem('adm')?'<option value="__adm">المدير</option>':'')}
function brSel(reps){var brs=getBrs();if(!brs.length)return '';return '<label>الفرع</label><select id="lbr"><option value="*">كل الفروع</option>'+brs.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.n)+'</option>'}).join('')+(reps.some(function(r){return !r.b})?'<option value="">بدون فرع</option>':'')+'</select>'}
function repStat(id){return{c:lj('r'+id+':cu',[]).length,o:lj('r'+id+':orders',[]).length}}
function delRepData(id){var p='r'+id+':',ks=[];for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k.indexOf(p)===0)ks.push(k)}ks.forEach(function(k){LS.removeItem(k)})}
function showLogin(mode,msg){
 var lc=$('#lc'),reps=getReps();$('#lo').classList.add('on');$('#lgl').src=$('#lg').src;
 var er='<p class="lerr" id="le">'+esc(msg||'')+'</p>';
 if(mode==='welcome')lc.innerHTML='<p class="info">اختر دورك لبدء الإعداد</p><button id="lw1" type="button">أنا المدير — إعداد المندوبين</button><button id="lim" class="sec" type="button">أنا مندوب — استيراد ملف الإعداد</button>'+er;
 else if(mode==='asetup')lc.innerHTML='<label>رمز المدير (6 أحرف فأكثر)</label><input id="s1" type="password" autocomplete="off"><label>تأكيد رمز المدير</label><input id="s2" type="password" autocomplete="off"><h3>المندوب الأول</h3><label>الاسم</label><input id="s3"><label>رقم المندوب</label><input id="s4" inputmode="tel"><label>رمز دخول المندوب</label><input id="s5" type="password" autocomplete="off"><label class="chk"><input type="checkbox" id="s6" checked> البدء بقائمة العملاء المضمّنة ('+BUILTIN_CU.length+' عميل)</label>'+er+'<button id="lcreate" type="button">إنشاء</button><button id="lback" class="lnk" type="button">رجوع</button>';
 else{
  lc.innerHTML=brSel(reps)+'<label>المستخدم</label><select id="lsel">'+repOpts('*')+'</select><label>الرمز</label><input id="lcode" type="password" autocomplete="off">'+er+'<button id="lgo" type="button">دخول</button><button id="lim" class="lnk" type="button">استيراد ملف مندوب</button>';
  var last=LS.getItem('lastRep');(function(){var lr=reps.filter(function(r){return r.id===last})[0],lb=$('#lbr');if(lb&&lr&&lr.b){lb.value=lr.b;$('#lsel').innerHTML=repOpts(lr.b)}})();if(last&&reps.some(function(r){return r.id===last}))$('#lsel').value=last;
 }
}
function loginErr(m){var e=$('#le');if(e)e.textContent=m}
function enter(rep,adm){
 REP=rep;ADM=adm;NS='r'+rep.id+':';
 try{sessionStorage.setItem('sess',JSON.stringify({id:rep.id,adm:adm}))}catch(e){}
 try{LS.setItem('lastRep',rep.id)}catch(e){}
 var g=gcfg();if(g.u&&(!S.get('cfg')||rep.t))S.set('cfg',JSON.stringify({u:g.u,k:rep.t||g.k,w:g.w}))
 $('#lo').classList.remove('on');$('.brand small').textContent='المندوب: '+rep.n+(rep.b&&brName(rep.b)?' · '+brName(rep.b):'');
 boot();
}
function openAdmin(){$('#lo').classList.remove('on');ov.v='adm';$('#ov').classList.add('on');render()}
$('#lc').addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;var id=b.id,reps=getReps();
 if(id==='lw1')showLogin('asetup');
 else if(id==='lim')$('#lfile').click();
 else if(id==='lback')showLogin(reps.length?'login':'welcome');
 else if(id==='lcreate'){
  var a=$('#s1').value,a2=$('#s2').value,n=$('#s3').value.trim(),p=latin($('#s4').value).trim(),k=$('#s5').value;
  if(a.length<6)return loginErr('رمز المدير 6 أحرف فأكثر');
  if(a!==a2)return loginErr('تأكيد رمز المدير غير مطابق');
  if(!n||k.length<4)return loginErr('أدخل اسم المندوب ورمزاً من 4 أحرف فأكثر');
  var legacy=false;['orders','cu','pr','draft','seq','cfg','lastBk'].forEach(function(x){var v=LS.getItem(x);if(v!=null){legacy=true;LS.setItem('r1:'+x,v)}});
  if(LS.getItem('r1:cu')==null)LS.setItem('r1:cu',JSON.stringify($('#s6').checked?BUILTIN_CU:[]));
  Promise.all([hsh('a:'+a),hsh('r:'+k)]).then(function(hh){LS.setItem('adm',hh[0]);putReps([{id:'1',n:n,p:p,t:rtok(),k:hh[1]}]);
  showLogin('login','تم الإنشاء'+(legacy?' ونُقلت بياناتك السابقة إلى المندوب الأول':'')+'. سجّل دخولك')});
 }
 else if(id==='lgo'){
  var v=$('#lsel').value,c=$('#lcode').value;window.CLOUDP=c;
   if(Date.now()<LK.u){loginErr('محاولات كثيرة، انتظر '+Math.ceil((LK.u-Date.now())/1000)+' ثانية');return}
   var bad=function(m){LK.n++;if(LK.n>=5){LK.n=0;LK.u=Date.now()+30000}loginErr(m);var l2=$('#lcode');if(l2)l2.value=''};
   if(v==='__adm'){var st0=LS.getItem('adm')||'';chk('a:'+c,st0).then(function(ok){if(!ok)return bad('رمز المدير غير صحيح');LK.n=0;if(st0.indexOf('p1$')!==0)hsh('a:'+c).then(function(x){LS.setItem('adm',x)});openAdmin()})}
   else{var r=reps.filter(function(x){return x.id===v})[0];if(!r)return bad('الرمز غير صحيح');chk('r:'+c,r.k).then(function(ok){if(!ok)return bad('الرمز غير صحيح');LK.n=0;if((r.k||'').indexOf('p1$')!==0)hsh('r:'+c).then(function(x){var rs=getReps();rs.forEach(function(y){if(y.id===r.id)y.k=x});putReps(rs)});enter(r,false)})}
 }
});
$('#lc').addEventListener('keydown',function(e){if(e.key==='Enter'&&$('#lgo'))$('#lgo').click()});
$('#lfile').addEventListener('change',function(e){
 var f=e.target.files[0];if(!f)return;
 readFile(f).then(function(t){
  var d=JSON.parse(t);if(d.app!=='tajshams-rep'||!d.rep)throw 0;
  var reps=getReps().filter(function(r){return r.id!==d.rep.id});reps.push(d.rep);putReps(reps);if(d.br){var bs=getBrs().filter(function(x){return x.id!==d.br.id});bs.push(d.br);putBrs(bs)}
  var p='r'+d.rep.id+':';
  LS.setItem(p+'cu',JSON.stringify(mergeBy(lj(p+'cu',[]),d.cu||[],function(c){return c.a})));
  if(d.pr&&d.pr.length)LS.setItem('pr',JSON.stringify(mergeBy(lj('pr',[]),d.pr,function(x){return x.n+'|'+x.b})));
  if(d.cfg&&d.cfg.u)LS.setItem(p+'cfg',JSON.stringify(d.cfg));
  showLogin('login','تم استيراد المندوب '+d.rep.n+'. أدخل رمزك');
  var s=$('#lsel');if(s)s.value=d.rep.id;
 }).catch(function(){alert('الملف ليس ملف إعداد مندوب صحيحاً')});
 e.target.value='';
});
function saveCu(rid,list){LS.setItem('r'+rid+':cu',JSON.stringify(list));if(NS==='r'+rid+':'){customers=list;info()}}
function cuList(card){
 if(!card)return;var rid=card.dataset.id,q=card.querySelector('.cuq'),w=norm(q?q.value:'').split(/\s+/).filter(Boolean),cu=lj('r'+rid+':cu',[]);
 var res=cu.filter(function(c){var t=norm(c.n)+' '+c.a;return w.every(function(x){return t.indexOf(x)>-1})});
 card.querySelector('.cul').innerHTML=res.slice(0,30).map(function(c){return '<div class="l2" data-ca="'+esc(c.a)+'" style="padding:6px 0;border-bottom:1px solid #f0ece2"><span>'+esc(c.n)+'<small style="display:block;color:var(--mut)">'+esc(c.a)+'</small></span><span><button data-act="cren" class="sec" type="button" style="min-height:38px">تسمية</button> <button data-act="cdel" class="dz" type="button" style="min-height:38px;margin-top:0">حذف</button></span></div>'}).join('')+(res.length>30?'<p class="info">يعرض 30 من '+res.length+'، ضيّق البحث.</p>':'')+(res.length?'':'<p class="info">لا يوجد عملاء.</p>');
}
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.cu&&t.open)cuList(t.closest('[data-id]'))},true);
document.addEventListener('input',function(e){if(e.target.classList&&e.target.classList.contains('cuq'))cuList(e.target.closest('[data-id]'))});
var LASTPF='';
function catOpts(){var seen={},o=[];BUILTIN_PR.concat(lj('pr',[])).forEach(function(q){var f=q.f||'ملف مرفوع';if(!seen[f]){seen[f]=1;o.push('<option value="'+esc(f)+'">')}});return '<datalist id="pfl">'+o.join('')+'</datalist>'}
function addPr(items){
 var cur=lj('pr',[]),ex={},add=0,dup=0;
 BUILTIN_PR.forEach(function(q){ex[q.b||q.n]=1});cur.forEach(function(q){ex[q.b||q.n]=1});
 items.forEach(function(q){var k=q.b||q.n;if(ex[k]){dup++;return}ex[k]=1;cur.push(q);add++});
 if(add){try{LS.setItem('pr',JSON.stringify(cur))}catch(e){alert('تعذر الحفظ، المساحة غير كافية');return{add:0,dup:dup}}products=BUILTIN_PR.concat(cur,srvPr());info()}
 return{add:add,dup:dup}}
function prList(){
 var el=$('#pl');if(!el)return;var q=$('#pq'),w=norm(q?q.value:'').split(/\s+/).filter(Boolean),cur=lj('pr',[]);
 var res=cur.filter(function(c){var t=norm(c.n)+' '+c.b+' '+norm(c.f||'');return w.every(function(x){return t.indexOf(x)>-1})});
 el.innerHTML=res.slice(0,30).map(function(c){return '<div class="l2" data-pk="'+esc(c.b||c.n)+'" style="padding:6px 0;border-bottom:1px solid #f0ece2"><span>'+esc(c.n)+'<small style="display:block;color:var(--mut)">'+esc(c.b)+' · '+esc(c.f||'')+'</small></span><button data-pact="one" class="dz" type="button" style="min-height:38px;margin-top:0">حذف</button></div>'}).join('')+(res.length>30?'<p class="info">يعرض 30 من '+res.length+'، ضيّق البحث.</p>':'')+(res.length?'':'<p class="info">لا توجد منتجات مضافة.</p>');
}
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.pq&&t.open)prList()},true);
document.addEventListener('input',function(e){if(e.target.id==='pq')prList()});
function prodCard(){
 var cur=lj('pr',[]),g={};cur.forEach(function(p){var k=p.f||'ملف مرفوع';g[k]=(g[k]||0)+1});
 return '<div class="card"><h3>المنتجات (ثابتة لكل المندوبين)</h3><p class="info">مضمّنة: '+BUILTIN_PR.length+' منتج · مضافة (يدوياً أو من ملفات): '+cur.length+'</p><label>اسم المنتج</label><input id="pn"><label>الباركود</label><input id="pb" inputmode="numeric"><label>الحجم (اختياري)</label><input id="ps" placeholder="مثال: 100 مل"><label>الصنف (الشركة)</label><input id="pf" list="pfl" value="'+esc(LASTPF)+'" placeholder="اختر أو اكتب صنفاً جديداً">'+catOpts()+'<div class="btns"><button id="padd" type="button">إضافة منتج</button></div><details data-pq="1" style="margin-top:10px"><summary>إضافة عدة منتجات دفعة واحدة · أو حذف منتج</summary><label>الصق المنتجات (سطر لكل منتج: الاسم، الباركود، الحجم)</label><textarea id="pm" rows="4" style="width:100%" placeholder="شامبو مثال، 123456، 400 مل"></textarea><div class="btns"><button id="pmadd" class="sec" type="button">إضافة المنتجات</button></div><label style="margin-top:12px">بحث في المنتجات المضافة</label><input id="mpq" placeholder="اسم أو باركود"><div id="mpl"></div></details><label for="apf" style="margin-top:12px">رفع منتجات من Excel أو CSV (اسم الملف = اسم الصنف)</label><input type="file" id="apf" accept=".xlsx,.csv,.txt,text/csv,text/plain" multiple><p class="info">الأعمدة المطلوبة: اسم المنتج + الباركود. الرفع يدمج ولا يحذف.</p>'+
 Object.keys(g).map(function(k){return '<div class="l2" data-pf="'+esc(k)+'" style="margin-top:8px"><b>'+esc(k)+'</b><span class="bd">'+g[k]+'</span><button data-pact="del" class="dz" type="button" style="margin-top:0">حذف</button></div>'}).join('')+'</div>';
}
var LIVE={rows:null,at:'',err:'',busy:false};
/* ===== كل الفواتير (الواصلة أونلاين): استعراض وتصدير ===== */
var LV={q:'',file:null,making:''};
function lvNorm(o){return{no:o.no,pf:o.pf||'',d:String(o.d||''),c:o.c||'',a:o.a||'',r:o.r||'',rp:o.rp||'',br:o.br||'',g:o.g||'',fd:o.fd||0,cur:o.cur||'IQD',rate:o.rate||0,total:o.total||0,st:o.st||'new',k:o.k||(o.l||[]).length,u:o.u||0,
  l:(o.l||[]).map(function(x){return{p:x.p||'',q:String(x.q==null?'':x.q),u:x.u||'',t:x.t||'',pr:x.pr||0,ds:x.ds||0,pm:x.pm||'',f:x.f||'',b:x.b||''}})}}
function lvList(){var w=norm(LV.q).split(/\s+/).filter(Boolean);
  return (LIVE.rows||[]).map(lvNorm).filter(function(o){var t=norm(fno(o.no,o.pf)+' '+o.c+' '+o.a+' '+o.r+' '+o.br);return w.every(function(x){return /^\d{4}-\d/.test(x)?o.d.indexOf(x)===0:t.indexOf(x)>-1})})
   .sort(function(x,y){return x.d<y.d?1:x.d>y.d?-1:0})}
function lvInner(){
  var h='<p class="info">'+(LIVE.busy?'جارٍ التحميل…':LIVE.err?esc(LIVE.err):LIVE.at?'آخر تحديث: '+esc(LIVE.at)+' · تحديث تلقائي كل 30 ثانية':'اضغط «تحديث الآن» لعرض ملخص الفواتير')+'</p>';
  if(!LIVE.rows)return h;
  var l=lvList();ov.list=l;
  if(!l.length)return h+'<p class="info">لا توجد فواتير.</p>';
  h+=stats(l);
  var bm={};l.forEach(function(o){var n=o.br||'بدون فرع';bm[n]=(bm[n]||0)+1});
  var bk=Object.keys(bm);
  if(false)h+='<div class="card"><h3>حسب الفرع</h3>'+bk.map(function(n){return '<div class="l2"><b>'+esc(n)+'</b><span class="bd">'+bm[n]+' فاتورة</span></div>'}).join('')+'</div>';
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
 var g=gcfg(),k=LS.getItem('adk')||'';
 if(!k&&!window.CLOUDP){toast('اكتب رمز المدير أولاً');return}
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
 var g=gcfg(),k=LS.getItem('adk')||'',o=JSON.parse(JSON.stringify(x.raw));delete o.deletedBy;delete o.deletedAt;
 postSync({admin:1,token:k,order:o}).then(function(j){if(!j.ok)throw new Error(j.err||'رفض الخادم');TR.rows=TR.rows.filter(function(y){return y!==x});toast('تم الاسترجاع ✓');render()}).catch(function(e){toast(errMsg(e))});
}
function renderLvd(b,t){
  var r=ov.r3;t.textContent='فاتورة #'+fno(r.no,r.pf);
  b.innerHTML='<div class="card"><b>'+esc(r.c||'بدون عميل')+'</b><div class="info">رقم الحساب: '+esc(r.a||'—')+'</div><div class="info">المندوب: '+esc(r.r||'—')+(r.br?' · الفرع: '+esc(r.br):'')+'</div><div class="info">التاريخ: '+esc(r.d)+'</div></div>'+stats([r])+
   '<div class="card"><h3>الأصناف</h3>'+r.l.map(function(l,i){return '<div class="ln">'+(i+1)+'. '+esc(l.p)+' — <b>'+esc(l.q)+'</b> '+esc(l.u)+(l.f||l.t?'<small style="display:block;color:var(--mut)">'+esc([l.f,l.t].filter(Boolean).join(' · '))+'</small>':'')+'</div>'}).join('')+'</div>'+
   '<div class="btns"><button id="lvpv" type="button">استعراض الفاتورة</button></div><div class="mtools" style="margin-top:8px"><button id="lvop" class="sec" type="button">PDF / واتساب</button><button id="lvox" class="sec" type="button">Excel</button></div>';
}
function lvXlsx(list){
  var rows=[['رقم الطلب','التاريخ','العميل','رقم الحساب','المندوب','الشركة','الباركود','اسم المنتج','العدد','النوع','ملاحظات','ملاحظة الفاتورة','السعر (د.ع)','خصم %','المبلغ (د.ع)','خصم نهائي %','صافي الفاتورة (د.ع)']];
  list.forEach(function(r){r.l.forEach(function(l){var q=parseFloat(l.q);rows.push([fno(r.no,r.pf),r.d,r.c,r.a,r.r,l.f,l.b,l.p,(isFinite(q)&&String(q)===l.q)?q:l.q,l.u,l.t,r.g||'',l.pr||'',l.ds||'',lineAmt(l)||'',r.fd||'',r.total||''])})});
  var blob=makeXlsx(rows,[11,17,26,14,16,16,18,48,9,12,22]);
  var fn=(list.length===1?'فاتورة_'+fno(list[0].no,list[0].pf):'الفواتير_'+stamp(new Date()).slice(0,10))+'.xlsx';
  return new File([blob],fn,{type:blob.type});
}
function lvShare(f){
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:f.name}).catch(function(e){if(!e||e.name!=='AbortError')dlFile(f,f.name)});return}
  dlFile(f,f.name);
  var g=gcfg();window.open('https://wa.me/'+''+'?text='+encodeURIComponent(f.name+'\n(أرفق الملف الذي نُزّل للتو)'),'_blank');
}
/* كل الفواتير في ملف PDF واحد؛ كل صفحة تُضغط فوراً حتى لا تمتلئ ذاكرة الموبايل */
function lvPdf(list){
  var pages=[],i=0;
  LV.file=null;LV.making='جارٍ تجهيز PDF…';paintLive();
  var font=(document.fonts&&document.fonts.load)?document.fonts.load('25px "IBM Plex Sans Arabic"').catch(function(){}):Promise.resolve();
  function fail(){LV.making='';paintLive();toast('تعذر تجهيز الملف')}
  function step(){
    try{
      var r=list[i];
      drawPdfPages({fd:r.fd,cur:r.cur,rate:r.rate,total:r.total,note:r.g,no:r.no,pf:r.pf,rep:r.r,repNo:r.rp,name:r.c,acc:r.a,date:r.d.slice(0,10),items:r.l,units:r.u}).forEach(function(cv){pages.push({j:jpgBytes(cv),width:cv.width,height:cv.height});cv.width=0});
      if(++i<list.length){LV.making='جارٍ تجهيز PDF… '+i+' من '+list.length;paintLive();setTimeout(step,0);return}
      LV.file=new File([pdfBlob(pages)],'الفواتير_'+stamp(new Date()).slice(0,10)+'.pdf',{type:'application/pdf'});
      LV.making='';paintLive();
    }catch(e){fail()}
  }
  font.then(step);
}
function lvClick(b,e){
  var id=b?b.id:'';
  if(ov.v==='lvd'){
    if(id==='lvpv')viewInvoice(ov.r3);else if(id==='lvop')exportRec(ov.r3);else if(id==='lvox')lvShare(lvXlsx([ov.r3]));
    return;
  }
  if(ov.v==='lvt'){var rb=e.target.closest('button.rs');if(rb&&ov.list[+rb.dataset.i])restoreTrash(ov.list[+rb.dataset.i]);return}
  if(id==='lvt'){loadTrash();return}
  if(id==='lvr'){LV.file=null;loadLive();return}
  if(LV.making)return;
  if(id==='lvx'){LV.file=lvXlsx(lvList());paintLive();return}
  if(id==='lvp'){lvPdf(lvList());return}
  if(id==='lvsh'){lvShare(LV.file);return}
  if(id==='lvdl'){dlFile(LV.file,LV.file.name);return}
  var row=e.target.closest('.row');if(row&&ov.list[+row.dataset.i]){ov.r3=ov.list[+row.dataset.i];ov.v='lvd';render();$('#obd').scrollTop=0}
}
function loadLive(){
  var el=$('#lk'),k=(el&&el.value.trim())||LS.getItem('adk')||'';
  if(!k&&!window.CLOUDP){LIVE.err='اكتب رمز المدير للقراءة';paintLive();return}
  if(k)try{LS.setItem('adk',k)}catch(e){}
  LIVE.busy=true;LIVE.err='';paintLive();
  postSync({admin:1,token:k,action:'list'}).then(function(j){LIVE.rows=j.orders;LIVE.at=stamp(new Date())})
   .catch(function(e){LIVE.err=errMsg(e)}).then(function(){LIVE.busy=false;paintLive()});
}
setInterval(function(){try{if(ov.v==='lv'&&!LV.making&&$('#ov').classList.contains('on')&&$('#lvl')&&LS.getItem('adk')&&!LIVE.busy)loadLive()}catch(e){}},30000);
function renderAdm(b,t){
 t.textContent='لوحة المدير';var reps=getReps(),g=gcfg(),brs=getBrs();var tc=0;reps.forEach(function(r){if(!r.t){r.t=rtok();tc=1}});if(tc)putReps(reps);
 var bo=function(sel){return '<option value="">بدون فرع</option>'+brs.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===sel?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')};
 var groups=brs.map(function(x){return{id:x.id,n:x.n,rs:reps.filter(function(r){return r.b===x.id})}});
 var un=reps.filter(function(r){return !r.b||!brs.some(function(x){return x.id===r.b})});if(un.length)groups.push({id:'',n:'بدون فرع',rs:un});
 var T={o:0,c:0},gs=groups.map(function(gr){var o=0,c=0;gr.rs.forEach(function(r){var s=repStat(r.id);o+=s.o;c+=s.c});T.o+=o;T.c+=c;return{gr:gr,o:o,c:c}});
 var sum='<div class="card"><h3>ملخص الفواتير</h3>'+reps.map(function(r){var s=repStat(r.id);return '<div class="l2"><b>'+esc(r.n)+'</b><span class="bd">'+s.o+' فاتورة</span></div><div class="info">العملاء: '+s.c+'</div>'}).join('')+'<div class="l2"><b>الإجمالي</b><span class="bd">'+T.o+' فاتورة</span></div><div class="btns"><button id="ainv" type="button">فتح ملخص الفواتير</button><button id="aexp" class="sec" type="button">تصدير فواتير كل المندوبين (Excel)</button></div></div>';
 var brc='';
 var card=function(r){var s=repStat(r.id);return '<div class="card" data-id="'+esc(r.id)+'"><div class="l2"><b>'+esc(r.n)+'</b><span class="bd">'+s.o+' فاتورة</span></div><div class="info">تسلسل الدخول: '+esc(r.id)+' · الهاتف: '+esc(r.p||'—')+(isPending(r.id)?' · ⏳ لم يُرسل للسيرفر':'')+' · العملاء: '+s.c+'</div><label>الفرع</label><select data-rb="1">'+bo(r.b)+'</select><details data-cu="1"><summary>العملاء ('+lj('r'+r.id+':cu',[]).length+') · إضافة وتعديل</summary><label>اسم العميل</label><input class="cun"><label>رقم الحساب</label><input class="cua" inputmode="numeric"><div class="btns"><button data-act="cadd" type="button">إضافة عميل</button></div><label style="margin-top:12px">بحث في عملائه</label><input class="cuq" placeholder="اسم أو رقم حساب"><div class="cul"></div></details><div class="btns" style="grid-template-columns:1fr 1fr"><button data-act="open" type="button">فتح كمندوب</button><button data-act="cust" class="sec" type="button">استيراد عملاء من Excel</button><button data-act="cfg" class="sec" type="button">ملف الإعداد</button><button data-act="code" class="sec" type="button">تغيير الرمز</button><button data-act="del" class="dz" type="button" style="grid-column:1/-1">حذف المندوب</button></div></div>'};
 b.innerHTML=sum+prodCard()+brc+'<div class="card"><h3>إضافة مندوب</h3><label>الاسم</label><input id="an"><label>رقم الهاتف</label><input id="ap" inputmode="tel"><label>الفرع</label><select id="abr">'+bo('')+'</select><label>رمز الدخول</label><input id="ak" autocomplete="off"><label class="chk"><input type="checkbox" id="ab"> البدء بقائمة العملاء المضمّنة ('+BUILTIN_CU.length+')</label><div class="btns"><button id="aadd" type="button">إضافة المندوب</button></div></div>'+
 '<div class="card"><h3>الربط مع الشركة (لكل الفروع)</h3><label>رابط الربط</label><input id="gu" dir="ltr" value="'+esc(g.u||'')+'"><label>رمز الربط</label><input id="gk" dir="ltr" value="'+esc(g.k||'')+'"><label>واتساب الشركة</label><input id="gw" dir="ltr" inputmode="tel" value="'+esc(g.w||'')+'"><div class="btns"><button id="gsv" class="sec" type="button">حفظ</button></div><p class="info">يُضمَّن في ملف إعداد كل مندوب.</p></div>'+
 gs.map(function(x){return (x.gr.rs.map(card).join('')||'<p class="info">لا يوجد مندوبون</p>')}).join('')+
 '<div class="btns"><button id="atok" class="sec" type="button">نسخ رموز المناديب للسيرفر</button><button id="achg" class="sec" type="button">تغيير رمز المدير</button></div>';
}
document.addEventListener('change',function(e){var t=e.target;if(!t.dataset||!t.dataset.rb)return;var c=t.closest('[data-id]'),reps=getReps();reps.forEach(function(r){if(c&&r.id===c.dataset.id)r.b=t.value});putReps(reps);toast('تم نقل المندوب');render()});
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
  if(confirm('حذف هذا المنتج؟')){var cp1=lj('pr',[]).filter(function(q){return(q.b||q.n)!==pk});LS.setItem('pr',JSON.stringify(cp1));products=BUILTIN_PR.concat(cp1,srvPr());info();prList()}
  return}
 if(b.dataset.pact){var pf=b.closest('[data-pf]').dataset.pf;
  if(confirm('حذف كل منتجات «'+pf+'» المضافة من ملفات؟')){var cp=lj('pr',[]).filter(function(p){return(p.f||'ملف مرفوع')!==pf});LS.setItem('pr',JSON.stringify(cp));products=BUILTIN_PR.concat(cp,srvPr());info();render()}
  return}
 if(id==='ainv'){ov.v='lv';LV.q='';LV.file=null;render();$('#obd').scrollTop=0;if(LS.getItem('adk')&&!LIVE.busy)loadLive();return}
 if(id==='badd'){var bn=$('#bn').value.trim();if(!bn){toast('اكتب اسم الفرع');return}var b2=getBrs(),nb=String(b2.reduce(function(m,x){return Math.max(m,parseInt(x.id,10)||0)},0)+1);b2.push({id:nb,n:bn});putBrs(b2);toast('أُضيف الفرع '+bn);render();return}
 if(b.dataset.bact){var bd=b.closest('[data-bid]'),bid=bd&&bd.dataset.bid,b3=getBrs();
  if(b.dataset.bact==='ren'){var nn=prompt('الاسم الجديد للفرع');if(nn&&nn.trim()){b3.forEach(function(x){if(x.id===bid)x.n=nn.trim()});putBrs(b3);render()}}
  else if(reps.some(function(r){return r.b===bid}))toast('انقل مندوبي الفرع إلى فرع آخر أولاً');
  else if(confirm('حذف هذا الفرع؟')){putBrs(b3.filter(function(x){return x.id!==bid}));render()}
  return}
 if(id==='aexp'){var rows=[['رقم الطلب','التاريخ','العميل','رقم الحساب','المندوب','الشركة','الباركود','اسم المنتج','العدد','النوع','ملاحظات','ملاحظة الفاتورة','السعر (د.ع)','خصم %','المبلغ (د.ع)','خصم نهائي %','صافي الفاتورة (د.ع)']];
  postSync({admin:1,token:LS.getItem('adk')||'',action:'list'}).then(function(j){j.orders.forEach(function(r){(r.l||[]).forEach(function(l){rows.push([fno(r.no,r.pf),r.d,r.c||'',r.a||'',r.r||'',l.f||'',l.b||'',l.p,l.q,l.u,l.t||'',r.g||'',l.pr||'',l.ds||'',lineAmt(l)||'',r.fd||'',r.total||''])})});
  if(rows.length<2){toast('لا توجد فواتير للتصدير');return}
  dlFile(makeXlsx(rows,[11,17,26,14,16,16,18,48,9,12,22]),'كل_الفواتير_'+stamp(new Date()).slice(0,10)+'.xlsx');toast('تم تجهيز ملف كل الفواتير')}).catch(function(e){toast(errMsg(e))});return}
 if(id==='aadd'){
  var n=$('#an').value.trim(),p=latin($('#ap').value).trim(),k=$('#ak').value.trim();
  k=latin(k);if(!n||!k){toast('أدخل الاسم ورمز هذا المندوب');return}
  var nid=freeNo(reps,{});if(!nid){toast('اكتملت الأسماء الـ15');return}
  var cb=$('#ab').checked,bv=$('#abr').value;
  hsh('r:'+k).then(function(hk){var rs=getReps().filter(function(r){return r.id!==nid});rs.push({id:nid,n:n,p:p,b:bv,t:rtok(),k:hk});rs.sort(function(a,b){return a.id-b.id});
   var q=lj('repQ',[]).filter(function(x){return x.id!==nid});q.push({id:nid,n:n,p:p,code:k});LS.setItem('repQ',JSON.stringify(q));putReps(rs);
   if(cb)LS.setItem('r'+nid+':cu',JSON.stringify(BUILTIN_CU));render();toast('حُفظ '+n+' على rep'+nid+(navigator.onLine?' · جارٍ الإرسال':' · يُرسل عند توفر الإنترنت'));sendReps()});return;
 }
 if(id==='gsv'){LS.setItem('gcfg',JSON.stringify({u:$('#gu').value.trim(),k:$('#gk').value.trim(),w:latin($('#gw').value).replace(/\D/g,'')}));toast('تم الحفظ');return}
 if(id==='atok'){var tk={ADMIN:LS.getItem('adk')||'ضع_رمز_قراءة_المدير',REPS:{}};reps.forEach(function(r){if(r.t)tk.REPS[r.t]=r.id});var tx=JSON.stringify(tk);
   if(navigator.clipboard)navigator.clipboard.writeText(tx).then(function(){toast('نُسخت الرموز: ألصقها في TOKENS داخل السكربت')});else prompt('انسخ الرموز',tx);return}
if(id==='achg'){var c=prompt('رمز المدير الجديد (6 أحرف فأكثر)');if(c&&c.length>=6){hsh('a:'+c).then(function(x){LS.setItem('adm',x);toast('تم تغيير رمز المدير')})}return}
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
  if(act==='cdel'){if(confirm('حذف هذا العميل من '+rep.n+'؟')){saveCu(rid,all.filter(function(c){return c.a!==acc}));cuList(cl)}}
  else{var nn=prompt('الاسم الجديد للعميل');if(nn&&nn.trim()){saveCu(rid,all.map(function(c){return c.a===acc?{n:nn.trim(),a:c.a}:c}));cuList(cl)}}
 }
 else if(act==='app'){
  var g2=gcfg(),P={v:1,t:String(Date.now()),rep:rep,br:getBrs().filter(function(x){return x.id===rep.b})[0]||null,cu:lj('r'+rid+':cu',[]),pr:lj('pr',[]),cfg:g2.u?{u:g2.u,k:rep.t||g2.k,w:g2.w}:lj('r'+rid+':cfg',{})};
  fetch(location.href.split('#')[0],{cache:'no-store'}).then(function(r){return r.text()}).then(function(h){
   var i=h.indexOf('</head>');if(i<0)throw 0;
   var tag='<script>window.PRESET='+JSON.stringify(P).replace(/</g,'\\u003c')+';<\/script>';
   dlFile(new Blob([h.slice(0,i)+tag+h.slice(i)],{type:'text/html'}),'تاج_شمس_'+rep.n.replace(/[\\\/:*?"<>|\s]/g,'_')+'.html');
   toast('النسخة تحمل رمز الربط: سلّمها للمندوب فقط');
  }).catch(function(){alert('تعذر تجهيز النسخة. افتح التطبيق من الرابط المنشور (https) وليس من ملف.')});
 }
 else if(act==='cfg'){
  var g=gcfg(),d={app:'tajshams-rep',v:1,rep:rep,br:getBrs().filter(function(x){return x.id===rep.b})[0]||null,cu:lj('r'+rid+':cu',[]),pr:lj('pr',[]),cfg:g.u?{u:g.u,k:rep.t||g.k,w:g.w}:lj('r'+rid+':cfg',{})};
  dlFile(new Blob([JSON.stringify(d)],{type:'application/json'}),'مندوب_'+rep.n.replace(/[\\\/:*?"<>|\s]/g,'_')+'.json');
  toast('الملف يحتوي رمز الربط: سلّمه للمندوب فقط');
 }
 else if(act==='code'){var c2=prompt('الرمز الجديد للمندوب '+rep.n+' (4 أحرف فأكثر)');c2=latin(c2||'');if(/^\d{6,}$/.test(c2)){if(isPending(rep.id)){var q=lj('repQ',[]);q.forEach(function(x){if(x.id===rep.id)x.code=c2});LS.setItem('repQ',JSON.stringify(q));hsh('r:'+c2).then(function(x){rep.k=x;putReps(reps);toast('تم تغيير الرمز');sendReps()});return}repFn({op:'save',rid:rep.id,name:rep.n,phone:rep.p,code:c2}).then(function(){hsh('r:'+c2).then(function(x){rep.k=x;putReps(reps);toast('تم تغيير الرمز')})},function(e){toast(errMsg(e))})}}
 else if(act==='del'){var s=repStat(rid);if(confirm('حذف المندوب '+rep.n+' وكل بياناته ('+s.o+' فاتورة، '+s.c+' عميل) نهائياً؟')&&confirm('تأكيد أخير: لا يمكن التراجع. هل أخذت نسخة احتياطية؟')){if(!isPending(rid))repFn({op:'stop',rid:rid}).catch(function(){toast('أوقف حسابه لاحقاً من «دخول المندوبين»')});delRepData(rid);putReps(reps.filter(function(r){return r.id!==rid}));render()}}
}
$('#ac').addEventListener('change',function(e){
 var f=e.target.files[0];if(!f||!admTarget)return;var id=admTarget;
 readRows(f).then(function(rows){
  var out=custFromRows(rows);if(!out.length){alert('لم أجد بيانات صالحة في الملف');return}
  var cur=lj('r'+id+':cu',[]),ix={},add=0,upd=0;cur.forEach(function(c){ix[c.a]=c});
  out.forEach(function(c){if(!ix[c.a])add++;else if(ix[c.a].n!==c.n)upd++});
  if(!confirm('دمج مع عملاء هذا المندوب دون حذف:\n• جدد: '+add+'\n• أسماء ستُحدَّث: '+upd+'\nمتابعة؟'))return;
  LS.setItem('r'+id+':cu',JSON.stringify(mergeBy(cur,out,function(c){return c.a})));
  toast('تم: '+add+' عميل جديد');if(ov.v==='adm')render();
 }).catch(function(){alert('تعذر قراءة الملف')});
 e.target.value='';
});
$('#lc').addEventListener('change',function(e){if(e.target.id==='lbr')$('#lsel').innerHTML=repOpts(e.target.value)});
function whoInfo(){var fc=$('#fc');if(fc)[fc.previousElementSibling,fc].forEach(function(x){if(x)x.style.display=ADM?'':'none'});var fx=$('#fp');if(fx)[fx.previousElementSibling,fx,fx.nextElementSibling].forEach(function(x){if(x)x.style.display=ADM?'':'none'});
$('#who').textContent='المسجّل: '+(REP?REP.n:'')+(REP&&REP.b&&brName(REP.b)?' · فرع '+brName(REP.b):'')+(REP&&REP.p?' · رقم المندوب: '+REP.p:'')+(ADM?' (صلاحية المدير)':'');$('#adb').style.display=ADM?'':'none'}
$('#adb').addEventListener('click',function(){$('#set').classList.remove('on');openAdmin()});
$('#lout').addEventListener('click',function(){try{sessionStorage.removeItem('sess')}catch(e){}location.reload()});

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
$('#rc').addEventListener('click',function(){syncCatalog(true)});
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
 if(diff&&!confirm('سيتم استبدال العدد في '+diff+' سطر بالقيمة '+v+'. متابعة؟'))return;
 rows.forEach(function(r){r.querySelector('.qt').value=v});
 saveDraft();updateBtns();toast('تم تعيين العدد '+v+' لـ '+rows.length+' سطر');
});
$('#bsa').addEventListener('click',function(){
 var u=$('#bsel').value,rows=filledRows();if(!rows.length){toast('لا توجد أصناف في الفاتورة');return}
 rows.forEach(function(r){setU(r,u)});saveDraft();updateBtns();toast('تم تعيين النوع «'+u+'» لـ '+rows.length+' سطر');
});
function updateBtns(){
 if(!NS)return;
 var saved=!!recById(curId);
 $('#pdf').disabled=saved;
 $('#ed').disabled=!(saved&&dirty());
}
var ut;['input','click','change'].forEach(function(ev){document.addEventListener(ev,function(){clearTimeout(ut);ut=setTimeout(updateBtns,120)})});
$('#ed').addEventListener('click',function(){
 if(!recById(curId)||!dirty())return;
 var o=saveOrder(false);if(!o)return;
 navRefresh();toast('تم تعديل الفاتورة #'+fno(o.no,o.pf)+' ✓');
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
 var rows=[['رقم الطلب','التاريخ','العميل','رقم الحساب','المندوب','الشركة','الباركود','اسم المنتج','العدد','النوع','ملاحظات','ملاحظة الفاتورة','السعر (د.ع)','خصم %','المبلغ (د.ع)','خصم نهائي %','صافي الفاتورة (د.ع)']];
 ordersSorted().forEach(function(r){(r.l||[]).forEach(function(l){var q=parseFloat(l.q);rows.push([fno(r.no,r.pf),r.d,r.c||'',r.a||'',r.r||'',l.f||'',l.b||'',l.p,(isFinite(q)&&String(q)===l.q)?q:l.q,l.u,l.t||'',r.g||'',l.pr||'',l.ds||'',lineAmt(l)||'',r.fd||'',r.total||''])})});
 if(rows.length<2){toast('لا توجد فواتير للتصدير');return}
 dlFile(makeXlsx(rows,[11,17,26,14,16,16,18,48,9,12,22]),'كل_الفواتير_'+stamp(new Date()).slice(0,10)+'.xlsx');toast('تم تجهيز ملف كل الفواتير');
}

/* ===== المظهر (تلقائي / فاتح / داكن) ===== */
(function(){
 var th=LS.getItem('theme')||'';document.documentElement.setAttribute('data-th',th);
 $('#th').value=th;
 $('#th').addEventListener('change',function(){var v=$('#th').value;try{LS.setItem('theme',v)}catch(e){}document.documentElement.setAttribute('data-th',v)});
})();

(function(){var P=window.PRESET;if(!P||!P.rep)return;var fk='preset:'+P.rep.id;if(LS.getItem(fk)===P.t)return;
 var reps=getReps().filter(function(r){return r.id!==P.rep.id});reps.push(P.rep);putReps(reps);
 var p='r'+P.rep.id+':';LS.setItem(p+'cu',JSON.stringify(mergeBy(lj(p+'cu',[]),P.cu||[],function(c){return c.a})));
 if(P.cfg&&P.cfg.u)LS.setItem(p+'cfg',JSON.stringify(P.cfg));
 if(P.pr&&P.pr.length)LS.setItem('pr',JSON.stringify(mergeBy(lj('pr',[]),P.pr,function(x){return x.n+'|'+x.b})));
 if(P.br){var bs=getBrs().filter(function(x){return x.id!==P.br.id});bs.push(P.br);putBrs(bs)}
 LS.setItem('prMig','1');LS.setItem(fk,P.t);LS.setItem('lastRep',P.rep.id);
})();
(function(){
 var reps=getReps(),s=null;try{s=JSON.parse(sessionStorage.getItem('sess')||'null')}catch(e){}
 if(s){var r=reps.filter(function(x){return x.id===s.id})[0];if(r){enter(r,!!s.adm);return}}
 showLogin(!reps.length&&!LS.getItem('adm')?'welcome':'login');
})();


