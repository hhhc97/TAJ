/* تبويبات المدير + عملاء كل مندوب */
(function(){
 var cur='home',cuRep='';
 function push(p){p.admin=true;return postSync(p).catch(function(e){toast('حُفظ على هذا الجهاز ولم يُرفع للسيرفر: '+errMsg(e));throw e})}
 function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
 function build(){
  var box=$('#obd');if(ov.v!=='adm'||box.querySelector('.tabs')||!box.querySelector('.card'))return;
  var reps=getReps(),kids=[].slice.call(box.children),pane={};
  var nav=el('<div class="tabs"></div>');
  [['home','الرئيسية'],['inv','الفواتير'],['reps','المندوبون'],['cust','العملاء'],['prod','المواد'],['set','الإعدادات']].forEach(function(t){
   var b=el('<button type="button" data-tab="'+t[0]+'">'+t[1]+'</button>');nav.appendChild(b);pane[t[0]]=el('<div class="pane" data-pane="'+t[0]+'"></div>')});
  kids.forEach(function(k){var h=k.querySelector&&k.querySelector('h3'),s=h?h.textContent:'',to='reps';if(/ملخص/.test(s)){k.remove();return}
   if(/ملخص/.test(s))to='home';else if(/المنتجات/.test(s))to='prod';else if(/الربط/.test(s)||k.querySelector('#achg,#atok')||/^(achg|atok)$/.test(k.id))to='set';pane[to].appendChild(k)});
  var g=pane.set.querySelector('#gu');if(g)g.closest('.card').remove();
  if(!reps.some(function(r){return r.id===cuRep}))cuRep=reps[0]?reps[0].id:'';
  var cc=el('<div class="card"><h3>عملاء المندوبين</h3><label>المندوب</label><select id="kr">'+reps.map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.n)+'</option>'}).join('')+'</select><label>اسم العميل</label><input id="kn"><label>رقم الحساب</label><input id="ka" inputmode="numeric"><div class="btns"><button type="button" id="kadd">إضافة عميل</button><button type="button" class="sec" id="kimp">استيراد من Excel</button></div><input id="kq" placeholder="بحث بالاسم أو رقم الحساب"><div id="kl"></div></div>');
  pane.cust.appendChild(cc);
  box.appendChild(nav);Object.keys(pane).forEach(function(k){box.appendChild(pane[k])});
  var sel=cc.querySelector('#kr');sel.value=cuRep;
  function list(){var w=norm(cc.querySelector('#kq').value),a=lj('r'+cuRep+':cu',[]),f=a.filter(function(c){return (norm(c.n)+' '+c.a).indexOf(w)>-1});
   var L=cc.querySelector('#kl');L.innerHTML='<p class="info">العدد: '+a.length+(f.length>50?' · يظهر أول 50':'')+'</p>';
   f.slice(0,50).forEach(function(c){var r=el('<div class="l2"><span></span><button type="button" class="dz">حذف</button></div>');r.firstChild.textContent=c.n+' · '+c.a;
    r.lastChild.onclick=function(){ask('حذف العميل «'+c.n+'»؟','حذف',function(){saveCu(cuRep,lj('r'+cuRep+':cu',[]).filter(function(x){return x.a!==c.a}));list()})};L.appendChild(r)})}
  sel.onchange=function(){cuRep=sel.value;list()};cc.querySelector('#kq').oninput=list;
  cc.querySelector('#kadd').onclick=function(){var n=cc.querySelector('#kn').value.trim(),a=latin(cc.querySelector('#ka').value).replace(/\s/g,'');
   if(!cuRep||!n||!/\d/.test(a)){toast('اختر المندوب واكتب الاسم ورقم الحساب');return}
   saveCu(cuRep,mergeBy(lj('r'+cuRep+':cu',[]),[{n:n,a:a}],function(c){return c.a}));cc.querySelector('#kn').value=cc.querySelector('#ka').value='';list();toast('أُضيف العميل')};
  cc.querySelector('#kimp').onclick=function(){if(cuRep){admTarget=cuRep;$('#ac').click()}};
  nav.onclick=function(e){var b=e.target.closest('[data-tab]');if(!b)return;cur=b.dataset.tab;show()};
  function show(){$('#ov').dataset.tab=cur;[].forEach.call(nav.children,function(b){b.classList.toggle('on',b.dataset.tab===cur)});Object.keys(pane).forEach(function(k){pane[k].hidden=k!==cur});box.scrollTop=0}
  if(!REP)ADM=true;
  var bk=el('<div class="card"><h3>النسخ الاحتياطي</h3><p class="info"></p><div class="btns"><button type="button">تنزيل نسخة احتياطية</button><button type="button" class="sec">استرجاع من نسخة</button></div></div>');
  function info(){bk.querySelector('p').textContent='آخر نسخة: '+(S.get('lastBk')||'لم تُؤخذ بعد')}
  var bb=bk.querySelectorAll('button');bb[0].onclick=function(){$('#bk').click();info()};bb[1].onclick=function(){$('#rbb').click()};info();
  var tr=el('<div class="card"><h3>الفواتير المحذوفة</h3><div class="btns"><button type="button" class="sec">استعراض الفواتير المحذوفة</button></div></div>');
  tr.querySelector('button').onclick=function(){$('#ainv').click();var t=$('#lvt');if(t)t.click()};
  var th=el('<div class="card"><h3>المظهر</h3><select aria-label="وضع الألوان"></select></div>'),ts=th.querySelector('select');
  ts.innerHTML=$('#th').innerHTML;ts.value=$('#th').value;ts.onchange=function(){$('#th').value=ts.value;$('#th').dispatchEvent(new Event('change'))};
  var old1=[].slice.call(pane.set.children);[th,bk,tr].concat(old1).forEach(function(c){pane.set.appendChild(c)});
  list();show();
 }
 new MutationObserver(build).observe($('#obd'),{childList:true});
})();


