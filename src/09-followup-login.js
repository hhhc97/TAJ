/* v17 */
(function(){
 function q(s,r){return (r||document).querySelector(s)}
 function mk(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
 var isAdm=function(){return ADM&&!!LS.getItem('adm')};
 /* رفع العملاء والمندوبين تلقائياً */
 var busy=false,warned=false;
 function job(key,list,id,sig,up,del){var sent=lj(key,{}),now={};list.forEach(function(x){now[x[id]]=sig(x)});
  var ch=list.filter(function(x){return sent[x[id]]!==now[x[id]]}),gone=Object.keys(sent).filter(function(k){return !(k in now)}),p=Promise.resolve();
  function save(){LS.setItem(key,JSON.stringify(sent))}
  if(ch.length)p=p.then(function(){return postSync(up(ch))}).then(function(){ch.forEach(function(x){sent[x[id]]=now[x[id]]});save()});
  gone.forEach(function(k){p=p.then(function(){return postSync(del(k))}).then(function(){delete sent[k];save()})});return p}
 function push(){if(busy||!isAdm()||!navigator.onLine)return;busy=true;var reps=getReps().filter(function(r){return !isPending(r.id)});
  var p=job('repSent',reps,'id',function(r){return r.n+'|'+r.p},function(l){return{admin:true,action:'repsave',list:l}},function(k){return{admin:true,action:'repdel',rid:k}});
  reps.forEach(function(r){p=p.then(function(){return job('cuSent'+r.id,lj('r'+r.id+':cu',[]),'a',function(c){return c.n},function(l){return{admin:true,action:'cusave',rid:r.id,list:l}},function(a){return{admin:true,action:'cudel',rid:r.id,a:a}})})});
  p.then(function(){warned=false},function(e){if(!warned)toast('لم يُرفع للسيرفر بعد: '+errMsg(e));warned=true}).then(function(){busy=false})}
 setInterval(push,4000);window.addEventListener('online',push);
 /* الفواتير ومتابعة اليوم */
 var rows=null,err='',at=0,ST={new:'جديدة',prep:'قيد التجهيز',done:'جُهزت'};
 function load(force){if(!isAdm()||(!force&&Date.now()-at<30000))return;at=Date.now();
  postSync({admin:true,action:'list'}).then(function(j){rows=j.orders;err=''},function(e){err=errMsg(e)}).then(paint)}
 var seen=null;
 function extra(){var nw=(rows||[]).filter(function(o){return (o.st||'new')==='new'}),t=q('[data-tab=inv]'),p=q('#prep');
  if(t)t.textContent='الفواتير'+(nw.length?' ('+nw.length+')':'');
  if(rows){var ids=nw.map(function(o){return o.id});if(seen&&ids.some(function(i){return seen.indexOf(i)<0}))toast('وصلت فاتورة جديدة');seen=(seen||[]).concat(ids)}
  if(!p)return;var m={};nw.forEach(function(o){(o.l||[]).forEach(function(x){var k=x.p+'|'+(x.u||'');m[k]=(m[k]||0)+(parseFloat(x.q)||0)})});
  p.firstChild.textContent='ملخص تجهيز الفواتير الجديدة ('+nw.length+')';while(p.children.length>1)p.lastChild.remove();
  Object.keys(m).sort().forEach(function(k){var a=k.split('|'),e=mk('<div class="l2"><span></span><b></b></div>');e.children[0].textContent=a[0];e.children[1].textContent=fmtN(m[k])+' '+a[1];p.appendChild(e)})}
 function paint(){extra();var d=q('#day'),l=q('#ivl');
  if(d){var t=stamp(new Date()).slice(0,10);d.innerHTML=err?'<p class="info">'+esc(err)+'</p>':!rows?'<p class="info">جارٍ التحميل…</p>':getReps().map(function(r){var m=rows.filter(function(o){return o.pf==='R'+r.id}),n=m.filter(function(o){return String(o.m||o.d).slice(0,10)===t}).length,last=m.map(function(o){return o.m||o.d}).sort().pop();
    return '<div class="l2"><b>'+esc(r.n)+'</b><span class="bd'+(n?'':' zero')+'">'+n+' اليوم</span></div><div class="info">آخر فاتورة وصلت: '+esc(last||'لا توجد')+'</div>'}).join('')}
  if(l){var w=norm(q('#ivq').value),f=(rows||[]).filter(function(o){return norm([o.c,o.r,o.d,fno(o.no,o.pf)].join(' ')).indexOf(w)>-1}).sort(function(a,b){return String(b.d).localeCompare(String(a.d))});
   l.innerHTML='<p class="info">'+(err?esc(err):!rows?'جارٍ التحميل…':'العدد: '+f.length+(f.length>40?' · يظهر أحدث 40':''))+'</p>';
   f.slice(0,40).forEach(function(o){var e=mk('<div class="iv"><b></b><div class="info"></div><select></select></div>');e.children[0].textContent=fno(o.no,o.pf)+' · '+(o.c||'');
    e.children[1].textContent=(o.r||'')+' · '+o.d+' · '+(o.l||[]).map(function(x){return x.p+' × '+x.q+' '+(x.u||'')}).join('، ')+(o.g?' · ملاحظة: '+o.g:'')+(o.total?' · الصافي: '+money(o.total,o.cur,o.rate):'')+((o.fd||(o.l||[]).some(function(x){return x.ds||x.pm}))?' · ⚠ خصم أو سعر معدل':'');
    var s=e.children[2];for(var k in ST)s.add(new Option(ST[k],k));s.value=o.st||'new';
    s.onchange=function(){postSync({admin:true,action:'status',id:o.id,st:s.value}).then(function(){o.st=s.value;toast('تم تحديث الحالة')},function(x){s.value=o.st||'new';toast(errMsg(x))})};var v=mk('<button type="button" class="sec">استعراض الفاتورة</button>');v.onclick=function(){view(o)};e.appendChild(v);l.appendChild(e)})}}
 function view(o){var m=function(n){return money(n,o.cur,o.rate)},d=mk('<dialog class="dlg" style="width:95vw;max-width:700px;max-height:90vh;overflow:auto"></dialog>');
  d.innerHTML='<h3>فاتورة '+esc(fno(o.no,o.pf))+'</h3><p class="info">العميل: '+esc(o.c||'—')+' · الحساب: '+esc(o.a||'—')+'<br>المندوب: '+esc(o.r||'—')+' · '+esc(o.d||'')+(o.g?'<br>ملاحظة: '+esc(o.g):'')+'</p>'+
   (o.l||[]).map(function(x,i){return'<div style="padding:6px 0;border-bottom:1px solid #ccc"><b>'+(i+1)+'. '+esc(x.p)+'</b><div class="info">'+esc(x.q+' '+(x.u||''))+(x.pr?' · السعر: '+esc(m(x.pr))+(x.ds?' · خصم '+esc(x.ds)+'%':'')+' · المبلغ: '+esc(m(lineAmt(x))):'')+(x.t?' · '+esc(x.t):'')+'</div></div>'}).join('')+
   (o.total?'<p><b>'+(o.fd?'خصم نهائي '+esc(o.fd)+'% · ':'')+'الصافي: '+esc(m(o.total))+'</b></p>':'')+'<button type="button">إغلاق</button>';
  function close(){d.close();d.remove()}d.lastChild.onclick=close;d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal()}
 /* المنتجات: بحث وتعديل */
 function allPr(){var m={};lj('srvpr',[]).concat(lj('pr',[])).forEach(function(p){m[p.n]=p});return Object.keys(m).map(function(k){return m[k]})}
 function change(old,nw){var sent=lj('prSent',{});if(!(old.n in sent)){sent[old.n]='';LS.setItem('prSent',JSON.stringify(sent))}
  var l=lj('pr',[]).filter(function(p){return p.n!==old.n&&(!nw||p.n!==nw.n)});if(nw)l.push(nw);LS.setItem('pr',JSON.stringify(l));
  LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).filter(function(p){return p.n!==old.n})));prPaint()}
 function edit(p){var d=mk('<dialog class="dlg"><label>اسم المنتج</label><input><label>الباركود</label><input dir="ltr"><label>الحجم</label><input><label>الصنف (الشركة)</label><input><button type="button">حفظ</button><button type="button" class="sec">إلغاء</button></dialog>'),i=d.querySelectorAll('input'),b=d.querySelectorAll('button');
  [p.n,p.b,p.k,p.f].forEach(function(v,n){i[n].value=v||''});function close(){d.close();d.remove()}
  b[0].onclick=function(){var n=i[0].value.trim();if(!n){toast('اكتب اسم المنتج');return}
   if(n!==p.n&&allPr().some(function(x){return x.n===n})){toast('يوجد منتج بهذا الاسم');return}
   close();change(p,Object.assign({},p,{n:n,b:latin(i[1].value).trim(),k:i[2].value.trim(),f:i[3].value.trim()}));toast('تم حفظ المنتج')};
  b[1].onclick=close;d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal()}
 function prPaint(){var l=q('#apl');if(!l)return;var w=norm(q('#apq').value),a=allPr(),f=a.filter(function(p){return norm(p.n+' '+(p.b||'')+' '+(p.f||'')).indexOf(w)>-1});
  l.innerHTML='<p class="info">العدد: '+a.length+(f.length>40?' · يظهر أول 40':'')+'</p>';
  f.slice(0,40).forEach(function(p){var e=mk('<div class="iv"><b></b><div class="info"></div><div class="btns"><button type="button" class="sec">تعديل</button><button type="button" class="dz">حذف</button></div></div>'),b=e.querySelectorAll('button');
   e.children[0].textContent=p.n;e.children[1].textContent=[p.b,p.k,p.f].filter(Boolean).join(' · ');b[0].onclick=function(){edit(p)};b[1].onclick=function(){ask('حذف «'+p.n+'»؟','حذف',function(){change(p)})};l.appendChild(e)})}
 new MutationObserver(function(){
  var home=q('#obd [data-pane=home]'),inv=q('#obd [data-pane=inv]'),pr=q('#obd [data-pane=prod]');
  if(home&&!q('#day',home)){home.prepend(mk('<div class="card"><h3>متابعة اليوم</h3><div id="day"></div></div>'));paint();load(true)}
  if(inv&&!q('#ivl',inv)){var c=mk('<div class="card"><h3>الفواتير</h3><div class="btns"><button type="button">تحديث الآن</button><button type="button" class="sec">الملخص والتصدير</button></div><details class="bulk" id="prep"><summary></summary></details><input id="ivq" placeholder="بحث: رقم، عميل، مندوب، تاريخ"><div id="ivl"></div></div>'),b=c.querySelectorAll('button');
   b[0].onclick=function(){load(true)};b[1].onclick=function(){$('#ainv').click()};q('#ivq',c).oninput=paint;inv.appendChild(c);paint()}
  if(pr&&!q('#apl',pr)){var k=mk('<div class="card"><h3>قائمة المنتجات</h3><input id="apq" placeholder="بحث بالاسم أو الباركود"><div id="apl"></div></div>');q('#apq',k).oninput=prPaint;pr.appendChild(k);prPaint();if(isAdm())postSync({admin:true,action:'catalog'}).then(function(j){LS.setItem('srvpr',JSON.stringify(j.products||[]));prPaint()},function(){})}
 }).observe($('#obd'),{childList:true,subtree:true});
 setInterval(function(){if(ov.v==='adm'&&!document.activeElement.closest('.iv'))load()},10000);
 /* المندوب: تحديث الحالة والعملاء المتأخرين */
 setInterval(function(){if(REP&&!ADM)pullMine()},60000);
 $('#gnote').addEventListener('input',function(){saveDraft()});
 new MutationObserver(function(){var b=$('#obd');if(ov.v!=='c'||q('#idle',b))return;
  var last={};getOrders().forEach(function(o){if(!last[o.c]||o.d>last[o.c])last[o.c]=o.d});
  var lim=stamp(new Date(Date.now()-14*864e5)).slice(0,10),l=customers.filter(function(c){return !last[c.n]||last[c.n].slice(0,10)<lim});
  var c=mk('<details class="bulk" id="idle"><summary></summary></details>');c.firstChild.textContent='لم يطلبوا منذ أسبوعين أو أكثر ('+l.length+')';
  l.sort(function(a,x){return String(last[a.n]||'').localeCompare(String(last[x.n]||''))}).slice(0,100).forEach(function(x){var p=document.createElement('p');p.className='info';p.textContent=x.n+' · '+(last[x.n]?'آخر طلب '+last[x.n].slice(0,10):'لا توجد فاتورة');c.appendChild(p)});b.prepend(c)
 }).observe($('#obd'),{childList:true});
 /* دخول المندوب من السيرفر */
 function form(){var h='';for(var i=1;i<=15;i++)h+='<option value="'+i+'">مندوب '+i+'</option>';
  $('#lc').innerHTML='<label>رقم المندوب</label><select id="srn">'+h+'</select><label>الرمز</label><input id="src" type="password" inputmode="numeric" autocomplete="off"><p class="lerr" id="sre"></p><button type="button" id="srgo">دخول</button><button type="button" class="sec" id="srback">رجوع</button>';
  $('#srback').onclick=function(e){e.stopPropagation();showLogin(getReps().length||LS.getItem('adm')?'login':'welcome')};
  $('#srgo').onclick=function(e){e.stopPropagation();var id=$('#srn').value,pw=latin($('#src').value).trim(),m=$('#sre');if(!pw){m.textContent='اكتب الرمز';return}
   m.textContent='جارٍ التحقق…';window.CLOUDP=pw;
   CLOUD.login({id:id},pw).then(function(){return CLOUD.post({action:'repget',rid:id},{id:id})}).then(function(j){return hsh('r:'+pw).then(function(k){
     var all=getReps(),old=all.filter(function(r){return r.id===id})[0]||{id:id,b:'',t:''},r=Object.assign(old,{n:(j.rep&&j.rep.n)||old.n||'مندوب '+id,p:(j.rep&&j.rep.p)||old.p||'',k:k});
     putReps(all.filter(function(x){return x.id!==id}).concat(r));enter(r,false);pullMine();syncCatalog()})}).catch(function(x){m.textContent=/invalid|credential/i.test(x.message)?'الرقم أو الرمز غير صحيح':errMsg(x)})}}
 function addBtn(){var lc=$('#lc');if(q('#srv',lc)||q('#srn',lc)||!(q('#lw1',lc)||q('#lgo',lc)))return;var b=mk('<button type="button" class="sec" id="srv">دخول مندوب جديد على هذا الهاتف</button>');b.onclick=function(e){e.stopPropagation();form()};lc.appendChild(b)}
 new MutationObserver(addBtn).observe($('#lc'),{childList:true});addBtn();
 /* مزامنة الآن بدل أزرار الربط */
 var one=mk('<button type="button">مزامنة الآن</button>');one.onclick=function(){$('#sa').click();$('#rc').click();if(REP&&!ADM)pullMine()};
 $('#sa').parentNode.appendChild(one);$('#rl').closest('.card').style.display='none';$('#sa').closest('.card').querySelector('h3').textContent='المزامنة';
})();


