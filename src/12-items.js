
/* تبويب المواد */
function stockCard(pane,after){
 var c=document.createElement('div');c.className='stkc';
 c.innerHTML='<div class="sqg"><label class="sqb rt">سعر الصرف<input inputmode="decimal"></label><button type="button" class="sqb sv">حفظ</button><button type="button" class="sqb bc">بطاقة المادة</button><button type="button" class="sqb jd" aria-expanded="false">الجرد</button></div><div class="sqg io" hidden><button type="button" class="sqb xi">استيراد</button><button type="button" class="sqb xe">تصدير</button></div><input type="file" accept=".xlsx,.csv" hidden>';
 pane.prepend(c);
 function q(x){return c.querySelector(x)}
 var LOW=48; /* 4 درزن: حد التنبيه لكل المواد */
 var file=q('[type=file]'),rt=q('.rt input'),st={},sheet=null,adv=false;
 var TEST={'':function(){return true},out:function(p,x){return !!x.b&&!Number(x.qty)},low:function(p,x){var n=Number(x.qty);return !!x.b&&n>0&&n<=LOW},np:function(p,x){return !Number(x.price)}};
 function X(p){return st[p.b]||{}}
 function pend(m){var o={};Object.keys(m).forEach(function(k){o[k]=Object.assign({},m[k])});
  lj('stq',[]).forEach(function(q){q.rows.forEach(function(r){var x=o[r.b]||(o[r.b]={b:r.b,qty:0,price:0});if(r.price!=null)x.price=Number(r.price);if(r.dq!=null)x.qty=Math.max(0,Number(x.qty)+r.dq)})});return o}
 function queue(rows,prods){var q=lj('stq',[]);q.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2),rows:rows,prods:prods});LS.setItem('stq',JSON.stringify(q));
  if(prods.length)LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).concat(prods)));st=pend(lj('stk',{m:{}}).m);list();flush()}
 var busy=false,warned=false;
 function flush(){var q=lj('stq',[])[0];if(busy||!q||!navigator.onLine||!ADM)return;busy=true;
  (q.prods.length?postSync({admin:true,action:'prsave',list:q.prods}):Promise.resolve())
  .then(function(){if(q.rows.length)return postSync({admin:true,action:'sapply',args:{p_id:q.id,p_rows:q.rows}})})
  .then(function(){LS.setItem('stq',JSON.stringify(lj('stq',[]).filter(function(x){return x.id!==q.id})));busy=false;warned=false;
    if(lj('stq',[]).length)flush();else{toast('تم رفع التعديلات');load()}},
   function(e){busy=false;if(!warned&&navigator.onLine){warned=true;toast('لم تُرفع التعديلات: '+errMsg(e))}})}
 window.addEventListener('online',flush);setInterval(flush,10000);
 function others(){[].forEach.call(pane.children,function(e){if(e!==c&&e.id!=='prst')e.style.display=adv?'':'none'})}
 function load(){return pullStock().then(function(m){if(m){st=pend(m);LS.setItem('stk',JSON.stringify({t:stamp(new Date()),m:m}))}else{var c=lj('stk',null);if(!c){toast('لا يوجد جرد محفوظ. اتصل مرة واحدة');return false}st=pend(c.m)}list();return true})}
 function save(rows,add){return postSync({admin:true,action:'simport',args:{p_rows:rows,p_add:add}})}
 function list(){others();if(document.activeElement!==rt)rt.value=LS.getItem('rate')||'';rateNote();if(sheet)sheet.draw()}
 /* بطاقة المادة: جدول بشاشة كاملة */
 function openSheet(){
  var d=document.createElement('div');d.className='bcard';
  d.innerHTML='<header><button type="button" class="x" aria-label="إغلاق">✕</button><h3>بطاقة المادة</h3><span class="n"></span><button type="button" class="ok">حفظ</button></header><div class="tools"><input class="s" type="search" placeholder="🔍" aria-label="بحث"><select aria-label="الصنف"></select><div class="chips"></div></div><div class="tw"><table><thead><tr><th>ت</th><th>الباركود</th><th>المادة</th><th>الصنف</th><th>الكمية</th><th>السعر</th></tr></thead><tbody></tbody></table></div>';
  document.body.appendChild(d);
  function g(s){return d.querySelector(s)}
  var s=g('.s'),sel=g('select'),tb=g('tbody'),mode='',cat='',lim=200,dr={},nw=[];
  function draw(){
   var all=allProducts(),cats={};all.forEach(function(p){if(p.f)cats[p.f]=1});
   sel.innerHTML='';[''].concat(Object.keys(cats).sort()).forEach(function(n){var o=document.createElement('option');o.value=n;o.textContent=n||'كل الأصناف';sel.appendChild(o)});
   if(!cats[cat])cat='';sel.value=cat;
   var w=norm(latin(s.value)),base=all.filter(function(p){return (!cat||p.f===cat)&&norm(p.n+' '+(p.b||'')).indexOf(w)>-1});
   var box=g('.chips');box.innerHTML='';
   [['','الكل'],['out','نافذ'],['low','قليل'],['np','بدون سعر']].forEach(function(t){var b=document.createElement('button');b.type='button';b.className=(t[0]?t[0]+' ':'')+(t[0]===mode?'on':'');
    b.textContent=t[1]+' '+base.filter(function(p){return TEST[t[0]](p,X(p))}).length;b.onclick=function(){mode=t[0];lim=200;draw()};box.appendChild(b)});
   var a=base.filter(function(p){return TEST[mode](p,X(p))});
   g('.n').textContent=a.length+' مادة'+(lj('stq',[]).length?' · بانتظار الرفع':'');tb.innerHTML='';
   function inp(cell,o,k,v,num){var e=document.createElement('input');e.value=o[k]!=null?o[k]:v;if(num)e.inputMode='decimal';e.oninput=function(){if(k==='qty'&&o.base==null)o.base=Number(v||0);o[k]=e.value};cell.appendChild(e)}
   a.slice(0,lim).forEach(function(p,i){var x=X(p),r=tb.insertRow(),c=[0,1,2,3,4,5].map(function(){return r.insertCell()});
    var n=document.createElement('button');n.type='button';n.className='no';n.textContent=i+1;n.onclick=function(){edit(p,true)};c[0].appendChild(n);
    c[1].textContent=p.b||'—';c[2].textContent=p.n;c[3].textContent=p.f||'—';
    if(p.b){var o=dr[p.b]||(dr[p.b]={});inp(c[4],o,'qty',x.b?Number(x.qty):'',1);inp(c[5],o,'price',Number(x.price)||'',1)}else{c[4].textContent=c[5].textContent='—'}
    c[4].className='qc'+(TEST.out(p,x)?' out':TEST.low(p,x)?' low':'')});
   if(!mode&&!s.value){while(nw.length<20)nw.push({});nw.forEach(function(o,i){var r=tb.insertRow();r.insertCell().textContent=a.length+i+1;['b','n','f','qty','price'].forEach(function(k){inp(r.insertCell(),o,k,'',k==='b'||k==='qty'||k==='price')})})}
   if(a.length>lim){var c=tb.insertRow().insertCell();c.colSpan=6;var m=document.createElement('button');m.type='button';m.className='sec';m.textContent='عرض المزيد ('+(a.length-lim)+')';m.onclick=function(){lim+=200;draw()};c.appendChild(m)}
  }
  s.oninput=function(){lim=200;draw()};sel.onchange=function(){cat=sel.value;lim=200;draw()};
  function changes(){var rows=[],prods=[],bad=0,have={},names={};allProducts().forEach(function(p){if(p.b)have[p.b]=p;names[p.n]=1});
   function t(v){return latin(String(v==null?'':v)).replace(/,/g,'').trim()}
   function add(b,o,x){var r={b:b},q=t(o.qty),pr=t(o.price);if((q&&!/^\d+$/.test(q))||(pr&&!/^\d+(\.\d+)?$/.test(pr))){bad++;return}
    var base=o.base!=null?o.base:Number(x.qty||0);if(q&&(!x.b||Number(q)!==base))r.dq=Number(q)-base;if(pr&&Number(pr)!==Number(x.price||0))r.price=pr;if(r.dq!=null||r.price!=null)rows.push(r)}
   Object.keys(dr).forEach(function(b){add(b,dr[b],st[b]||{})});
   nw.forEach(function(o){var b=t(o.b),n=(o.n||'').trim();if(!(b||n||o.qty||o.price||o.f))return;
    if(!/^\d{4,}$/.test(b)||!n||have[b]||names[n]){bad++;return}have[b]=names[n]=1;prods.push({n:n,b:b,f:(o.f||'').trim(),k:''});add(b,o,{})});
   return{rows:rows,prods:prods,bad:bad}}
  g('.ok').onclick=function(){var c=changes();
   if(c.bad){toast('راجع الأسطر: باركود جديد (4 أرقام فأكثر) واسم غير مكرر وأرقام صحيحة');return}
   if(!c.rows.length&&!c.prods.length){toast('لا توجد تغييرات');return}
   dr={};nw=[];toast(navigator.onLine?'تم الحفظ':'حُفظ على الجهاز، يُرفع عند عودة الاتصال');queue(c.rows,c.prods)};
  function close(){function go(){d.remove();sheet=null;document.removeEventListener('keydown',esck)}var c=changes();if(c.rows.length||c.prods.length||c.bad)ask('توجد تغييرات غير محفوظة. إغلاق؟','إغلاق',go);else go()}
  function esck(e){if(e.key!=='Escape')return;var m=document.querySelector('.mdl');if(m)m.remove();else close()}
  document.addEventListener('keydown',esck);g('.x').onclick=close;
  sheet={draw:draw};draw();load();
 }
 /* سجل حركة المادة */
 function moves(b,box){
  box.innerHTML='<h4>سجل حركة المادة</h4><p class="info">جارٍ التحميل…</p>';var msg=box.lastChild;
  if(!b){msg.textContent='لا يوجد سجل لمادة بلا باركود';return}
  postSync({admin:true,action:'mlog',b:b}).then(function(j){
   if(!j.moves.length){msg.textContent='لا توجد حركات مسجلة بعد';return}
   msg.remove();
   j.moves.forEach(function(v){var n=Number(v.delta),priced=v.price!=null&&v.old_price!=null&&Number(v.price)!==Number(v.old_price),r=document.createElement('div');r.className='mv';
    r.innerHTML='<div><b></b><small></small></div><div><b class="'+(n<0?'dn':n>0?'up':'')+'"></b><small></small></div>';
    var L=r.firstChild,R=r.lastChild,t=new Date(v.at);
    L.firstChild.textContent=(v.kind==='sale'?'تصدير فاتورة':v.kind==='return'?'إرجاع من فاتورة':n?'تعديل الكمية':'تعديل السعر')+(v.ref?' '+v.ref:'');
    L.lastChild.textContent=stamp(t)+(v.by_name?' · '+v.by_name:'');
    R.firstChild.textContent=n?(n>0?'+':'−')+Math.abs(n):'';
    R.lastChild.textContent=[v.qty!=null?'الرصيد '+Number(v.qty):'',priced?'السعر '+Number(v.old_price).toLocaleString('en')+' ← '+Number(v.price).toLocaleString('en'):''].filter(Boolean).join(' · ');
    box.appendChild(r)});
  },function(){msg.textContent='تعذر جلب السجل. تأكد من الاتصال ومن تشغيل ملف supabase-v37.sql'});
 }
 function edit(p,full){
  var old=p||{},x=p?X(p):{},m=document.createElement('div');m.className='mdl';
  m.innerHTML='<form><h3>'+(p?'تعديل المادة':'مادة جديدة')+'</h3><label>الاسم<input name="n"></label><label>الباركود<input name="b" inputmode="numeric"></label><label>الصنف (الشركة)<input name="f"></label><label>السعر<input name="pr" inputmode="decimal"></label><label>الكمية<input name="qt" inputmode="numeric"></label><div class="btns"><button>حفظ</button><button type="button" class="sec cn">إلغاء</button></div>'+(p?'<button type="button" class="dz rm">حذف المادة</button>':'')+'</form>';
  document.body.appendChild(m);var f=m.firstChild,E=f.elements;
  if(full){m.classList.add('full');var h=document.createElement('section');h.className='mvs';m.appendChild(h);moves(p.b,h)}
  E.n.value=old.n||'';E.b.value=old.b||'';E.f.value=old.f||'';E.pr.value=Number(x.price)||'';E.qt.value=x.b?Number(x.qty):'';
  var pr0=E.pr.value,qt0=E.qt.value;
  function builtin(){return !!p&&BUILTIN_PR.some(function(z){return z.n===old.n})}
  function local(o){['srvpr','pr'].forEach(function(k){LS.setItem(k,JSON.stringify(lj(k,[]).filter(function(z){return z.n!==old.n&&(!o||z.n!==o.n)})))});
   var sent=lj('prSent',{});delete sent[old.n];LS.setItem('prSent',JSON.stringify(sent));
   products=products.filter(function(z){return z.n!==old.n});if(o){LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).concat([o])));products.push(o)}}
  function done(msg){m.remove();toast(msg);load()}
  function fail(e){toast('لم يُحفظ: '+errMsg(e))}
  f.querySelector('.cn').onclick=function(){m.remove()};
  f.onsubmit=function(e){e.preventDefault();
   var n=E.n.value.trim(),b=latin(E.b.value).replace(/\s/g,''),pr=latin(E.pr.value).replace(/[,\s]/g,''),qt=latin(E.qt.value).trim();
   if(!n){toast('اكتب اسم المادة');return}
   if((b&&b!==old.b&&!/^\d{4,}$/.test(b))||(pr&&!/^\d+(\.\d+)?$/.test(pr))||(qt&&!/^\d+$/.test(qt))){toast('تأكد من الأرقام (الباركود 4 أرقام فأكثر)');return}
   if((pr||qt)&&!b){toast('السعر والكمية يحتاجون باركود');return}
   if(builtin()&&n!==old.n){toast('اسم هذه المادة ثابت ولا يتغير');return}
   if(allProducts().some(function(z){return z.n!==old.n&&(z.n===n||(b&&z.b===b))})){toast('الاسم أو الباركود موجود لمادة أخرى');return}
   if(!navigator.onLine){if(!p||n!==old.n||b!==old.b||E.f.value.trim()!==(old.f||'')){toast('بدون إنترنت يُعدَّل السعر والكمية فقط');return}
    var w={b:b};if(pr&&pr!==pr0)w.price=pr;if(qt&&qt!==qt0)w.dq=Number(qt)-Number(qt0||0);m.remove();if(w.price!=null||w.dq!=null)queue([w],[]);return}
   var o={n:n,b:b,f:E.f.value.trim(),k:old.k||''};
   postSync({admin:true,action:'prsave',list:[o]})
   .then(function(){if(p&&n!==old.n)return postSync({admin:true,action:'prdel',n:old.n})})
   .then(function(){local(o);var moved=b!==old.b,sp=pr&&(moved||pr!==pr0),sq2=qt&&(moved||qt!==qt0);if(sp||sq2){var r={b:b};if(sp)r.price=pr;if(sq2)r.qty=qt;return save([r],false)}})
   .then(function(){done('حُفظت المادة')},fail)};
  if(p)f.querySelector('.rm').onclick=function(){if(builtin()){toast('هذه مادة أساسية ولا تُحذف');return}m.remove();
   ask('حذف المادة «'+old.n+'»؟','حذف',function(){postSync({admin:true,action:'prdel',n:old.n}).then(function(){local(null);toast('حُذفت المادة');list()},fail)})};
 }
 q('.bc').onclick=openSheet;
 q('.jd').onclick=function(){var io=q('.io');io.hidden=!io.hidden;q('.jd').setAttribute('aria-expanded',!io.hidden)};
 q('.sv').onclick=function(){saveRate(rt.value)};
 var HEAD=['ت','الباركود','المادة','الصنف','الكمية','السعر'];
 q('.xe').onclick=function(){load().then(function(ok){if(!ok)return;
  var rows=[['جدول جرد المواد'],HEAD];allProducts().forEach(function(p,i){var x=st[p.b]||{};rows.push([i+1,String(p.b||''),p.n,p.f||'',x.b?Number(x.qty):'',Number(x.price)?Number(x.price):''])});
  dlFile(makeXlsx(rows,[6,18,48,18,10,12],true),'جدول_المواد_'+(lj('stk',{}).t||'').slice(0,10)+'.xlsx')})};
 q('.xi').onclick=function(){file.click()};
 function choose(msg,pick){var d=document.createElement('dialog');d.className='dlg';var p=document.createElement('p');p.textContent=msg;d.appendChild(p);
  [['استبدال الكمية (جرد)',false],['إضافة إلى الكمية (وارد)',true],['إلغاء',null]].forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a[0];if(a[1]===null)b.className='sec';b.onclick=function(){d.close();d.remove();if(a[1]!==null)pick(a[1])};d.appendChild(b)});
  d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal()}
 file.onchange=function(){var f=file.files[0];file.value='';if(!f)return;if(!navigator.onLine){toast('الاستيراد يحتاج إنترنت');return}load().then(function(ok){if(!ok)return;return readRows(f).then(function(rows){
   var h=-1,col;rows.some(function(r,k){var t=r.map(function(v){return String(v==null?'':v).trim()});if(t.indexOf('الباركود')<0)return false;h=k;
    function at(a,b){var i=t.indexOf(a);return i<0?t.indexOf(b):i}col=[t.indexOf('الباركود'),at('المادة','المنتج'),at('الصنف','الشركة'),at('السعر','سعر القطعة'),t.indexOf('الكمية')];return true});
   if(h<0||col[1]<0){toast('لم أجد رؤوس الأعمدة: الباركود، المادة، الصنف، الكمية، السعر');return}
   var prods=[],stk=[],bad=[],seen={},names={},old={},news=0,chg=0;allProducts().forEach(function(p){if(p.b)old[p.b]=p;names[p.n]=1});
   rows.slice(h+1).forEach(function(r,k){var v=col.map(function(i){return i<0||r[i]==null?'':String(r[i]).trim()}),b=latin(v[0]).replace(/\s/g,''),n=v[1],pr=latin(v[3]).replace(/,/g,''),qt=latin(v[4]).replace(/,/g,'');
    if(!v.join('')||(!b&&names[n]&&!qt&&!pr))return;var o=old[b];n=o?o.n:n;
    if(!/^\d+$/.test(b)||!n||seen[b]||(!o&&names[n])||(pr&&!/^\d+(\.\d+)?$/.test(pr))||(qt&&!/^\d+$/.test(qt))){bad.push(h+k+2);return}
    seen[b]=1;names[n]=1;if(!o){news++;prods.push({n:n,b:b,f:v[2]})}
    if(pr&&st[b]&&Number(st[b].price)!==Number(pr))chg++;
    var x={b:b};if(pr)x.price=pr;if(qt)x.qty=qt;stk.push(x)});
   if(!stk.length){toast('لم أجد أسطراً صالحة');return}
   choose('أسطر صالحة: '+stk.length+'\nمواد جديدة: '+news+'\nأسعار متغيرة: '+chg+(bad.length?'\nأسطر مرفوضة: '+bad.slice(0,15).join('، ')+(bad.length>15?' …':''):''),function(add){
    (prods.length?postSync({admin:true,action:'prsave',list:prods}).then(function(){LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).concat(prods)))}):Promise.resolve())
    .then(function(){return save(stk,add)}).then(function(){toast('تم الاستيراد');load()},function(e){toast('لم يكتمل الاستيراد: '+errMsg(e))})})
  })}).catch(function(e){toast(errMsg(e))})};
 list();load();
}
/* شاشة البداية وحسابات المندوبين من السيرفر */
function repFn(o){return postSync(Object.assign({admin:true,action:'repfn'},o))}
(function(){
 var old=showLogin;
 function view(h){$('#lo').classList.add('on');$('#lgl').src=$('#lg').src;$('#lc').innerHTML=h}
 function home(msg){view('<div class="roles"><button type="button" id="ra">المدير</button><button type="button" id="rr">المندوب</button></div><p class="lerr">'+esc(msg||'')+'</p>');
  $('#ra').onclick=function(e){e.stopPropagation();form(true)};$('#rr').onclick=function(e){e.stopPropagation();form(false)}}
 function form(adm){view((adm?'':'<label>رقم المندوب</label><input id="un" inputmode="numeric">')+'<label>'+(adm?'رمز المدير':'الرمز')+'</label><input id="uc" type="password" autocomplete="off"><p class="lerr" id="ue"></p><button type="button" id="ug">دخول</button><button type="button" class="sec" id="ub">رجوع</button>');
  $('#ub').onclick=function(e){e.stopPropagation();home()};
  $('#ug').onclick=function(e){e.stopPropagation();var pw=latin($('#uc').value).trim(),m=$('#ue');
   function bad(x){m.textContent=/invalid|credential|banned/i.test(x.message)?'الرمز غير صحيح أو الحساب موقوف':errMsg(x)}
   if(!pw){m.textContent='اكتب الرمز';return}m.textContent='جارٍ التحقق…';window.CLOUDP=pw;
   if(adm){chk('a:'+pw,LS.getItem('adm')||'').then(function(ok){
     if(ok){openAdmin();pullReps();return}
     return CLOUD.login(null,pw).then(function(){return hsh('a:'+pw)}).then(function(h){LS.setItem('adm',h);ADM=true;openAdmin();pullReps()})}).catch(bad);return}
   var id=latin($('#un').value).trim(),r=getReps().filter(function(x){return x.id===id})[0];
   CLOUD.login({id:id},pw).then(function(){return CLOUD.post({action:'me'},{id:id})}).then(function(j){
     if(!j.on)throw new Error('banned');
     return CLOUD.post({action:'repget',rid:id},{id:id}).then(function(g){return hsh('r:'+pw).then(function(k){
      var n=Object.assign(r||{id:id,b:'',t:''},{n:(g.rep&&g.rep.n)||(r&&r.n)||'مندوب '+id,p:(g.rep&&g.rep.p)||'',k:k});
      putReps(getReps().filter(function(x){return x.id!==id}).concat(n));enter(n,false);pullMine();syncCatalog()})})
   }).catch(function(x){if(r&&!navigator.onLine)chk('r:'+pw,r.k).then(function(ok){ok?enter(r,false):bad(new Error('invalid'))});else bad(x)})}}
 showLogin=function(mode,msg){if(mode==='asetup')return old(mode,msg);home(msg)};
 if($('#lo').classList.contains('on'))home();
 function pullReps(){postSync({admin:true,action:'replist'}).then(function(j){var a=getReps();j.list.forEach(function(x){var id=(/^rep(\d+)@/.exec(x.email)||[])[1];if(id&&!a.some(function(r){return r.id===id}))a.push({id:id,n:x.n,p:x.p||'',b:'',t:'',k:''})});putReps(a)},function(){})}
 setInterval(function(){if(!REP||ADM||!navigator.onLine)return;var id=REP.id;postSync({action:'me'}).then(function(j){if(!j.on){putReps(getReps().filter(function(r){return r.id!==id}));sessionStorage.removeItem('sess');location.reload()}},function(){})},30000);
 new MutationObserver(function(){var pane=document.querySelector('#obd [data-pane=reps]');if(!pane||pane.querySelector('.acc'))return;
  var c=document.createElement('div');c.className='card acc';
  c.innerHTML='<h3>دخول المندوبين</h3><select aria-label="المندوب">'+getReps().map(function(r){return'<option value="'+esc(r.id)+'">'+esc(r.id+' - '+r.n)+'</option>'}).join('')+'</select><div class="btns"><button type="button" class="dz">إيقاف</button><button type="button" class="sec">تفعيل</button></div>';
  var sel=c.querySelector('select');
  [].forEach.call(c.querySelectorAll('button'),function(b,i){b.onclick=function(){if(!sel.value)return;repFn({op:i?'start':'stop',rid:sel.value}).then(function(){toast(i?'تم تفعيل المندوب':'تم إيقاف المندوب')},function(e){toast(errMsg(e))})}});
  pane.appendChild(c)}).observe($('#obd'),{childList:true,subtree:true});
})();

/* المندوبون المضافون بدون إنترنت: يُرسلون عند توفر الاتصال */
function isPending(id){return lj('repQ',[]).some(function(x){return x.id===id})}
var repBusy=false,repWarned=false;
function noName(n){return !n||/^مندوب \d+$/.test(n)}
/* أول رقم من 1 إلى 15 بلا اسم، على الجهاز وعلى السيرفر */
function freeNo(reps,used){for(var i=1;i<=15;i++){var id=String(i);if(!used[id]&&!reps.some(function(r){return r.id===id&&!noName(r.n)}))return id}return ''}
function sendReps(){
 var it=lj('repQ',[])[0];if(!it||repBusy||!ADM||!navigator.onLine)return;
 function drop(){LS.setItem('repQ',JSON.stringify(lj('repQ',[]).filter(function(x){return x.id!==it.id})))}
 function cancel(msg){drop();putReps(getReps().filter(function(r){return r.id!==it.id}));toast(msg);if(ov.v==='adm')render()}
 if(!getReps().some(function(r){return r.id===it.id})){drop();return}
 function check(){return CLOUD.login({id:it.id},it.code)} /* فحص الرمز فقط، لا يغيّره */
 repBusy=true;
 postSync({admin:true,action:'replist'}).then(function(j){
  var used={};j.list.forEach(function(x){var m=/^rep(\d+)@/.exec(x.email);if(m&&!noName(x.n)&&x.n!==it.n)used[m[1]]=1});
  if(used[it.id]||+it.id>15){var nid=freeNo(getReps().filter(function(r){return r.id!==it.id}),used);
   if(!nid){cancel('اكتملت الأسماء الـ15، لم يُضف '+it.n);return}
   var old=it.id,q=lj('repQ',[]);q[0].id=nid;LS.setItem('repQ',JSON.stringify(q));it=q[0];
   var c=LS.getItem('r'+old+':cu');if(c){LS.setItem('r'+nid+':cu',c);LS.removeItem('r'+old+':cu')}
   putReps(getReps().filter(function(r){return r.id!==nid}).map(function(r){if(r.id===old)r.id=nid;return r}));}
  return check().catch(function(e){if(!/banned/i.test(e.message))throw e;return repFn({op:'start',rid:it.id,name:it.n}).then(check)})
  .then(function(){return postSync({admin:true,action:'repsave',list:[{id:it.id,n:it.n,p:it.p}]})})
  .then(function(){drop();repWarned=false;toast('وصل '+it.n+' للسيرفر على rep'+it.id);if(ov.v==='adm')render()},
   function(e){if(/invalid|credential/i.test(e.message))cancel('الرمز لا يطابق رمز rep'+it.id+'، أضفه من جديد');else throw e});
 }).catch(function(e){if(!repWarned)toast('محفوظ ولم يُرسل بعد: '+errMsg(e));repWarned=true}).then(function(){repBusy=false});
}
setInterval(sendReps,5000);window.addEventListener('online',sendReps);
});
