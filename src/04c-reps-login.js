/* ===== المندوبون وتسجيل الدخول ===== */
var REP=null,ADM=false,admTarget='';
function hshOld(s){var h1=0xdeadbeef,h2=0x41c6ce57;s='tj|'+s;for(var i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
function lj(k,d){try{var v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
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
function repStat(id){return{c:lj('r'+id+':cu',[]).length,o:lj('r'+id+':orders',[]).length}}
function delRepData(id){var p='r'+id+':',ks=[];for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k.indexOf(p)===0)ks.push(k)}ks.forEach(function(k){LS.removeItem(k)})}
var showLogin; /* تُعرَّف في 12-items.js */
/* الجلسة: المندوب يبقى داخلاً بعد إغلاق التطبيق، والمدير يبقى حتى الإغلاق فقط */
function ssGet(k){try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch(e){return null}}
function ssSet(k,v){try{if(v)sessionStorage.setItem(k,JSON.stringify(v));else sessionStorage.removeItem(k)}catch(e){}}
function sessGet(){try{return ssGet('sess')||JSON.parse(LS.getItem('sess')||'null')}catch(e){return null}}
function sessSet(v){ssSet('sess',v);try{if(!v.adm&&!v.admin)LS.setItem('sess',JSON.stringify(v))}catch(e){}}
function sessClear(){['sess','tab','inv','ed'].forEach(function(k){ssSet(k,null)});try{LS.removeItem('sess')}catch(e){}}
var BOOT=sessGet();
function enter(rep,adm){
 REP=rep;ADM=adm;NS='r'+rep.id+':';
 sessSet({id:rep.id,adm:adm});
 try{LS.setItem('lastRep',rep.id)}catch(e){}
 var g=gcfg();if(g.u&&(!S.get('cfg')||rep.t))S.set('cfg',JSON.stringify({u:g.u,k:rep.t||g.k,w:g.w}))
 $('#lo').classList.remove('on');$('.brand small').textContent='المندوب: '+rep.n;
 boot();
}
function openAdmin(){if(!(BOOT&&BOOT.admin)){ssSet('tab',null)}BOOT=null;try{LS.removeItem('sess')}catch(e){}ssSet('sess',{admin:1});$('#lo').classList.remove('on');ov.v='adm';$('#ov').classList.add('on');render()}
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
 if(add){try{LS.setItem('pr',JSON.stringify(cur))}catch(e){note('تعذر الحفظ، المساحة غير كافية');return{add:0,dup:dup}}products=BUILTIN_PR.concat(cur,srvPr());info()}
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
function openLv(){ov.v='lv';LV.q='';LV.file=null;render();$('#obd').scrollTop=0;if(!LIVE.busy)loadLive()}
var LIVE={rows:null,at:'',err:'',busy:false};
