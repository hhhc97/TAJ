
var MEM={},LS=(function(){
 var db=null,lw=0,N=window.localStorage;
 function warn(){if(Date.now()-lw>60000){lw=Date.now();alert('تعذر حفظ البيانات (المساحة ممتلئة). نزّل نسخة احتياطية الآن.')}}
 function put(k,v){if(db){try{var t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.onerror=t.onabort=warn}catch(e){warn()}}else{try{N.setItem(k,v)}catch(e){warn()}}}
 function del(k){if(db){try{db.transaction('kv','readwrite').objectStore('kv').delete(k)}catch(e){}}else{try{N.removeItem(k)}catch(e){}}}
 var api={
  getItem:function(k){return Object.prototype.hasOwnProperty.call(MEM,k)?MEM[k]:null},
  setItem:function(k,v){v=String(v);MEM[k]=v;put(k,v)},
  removeItem:function(k){delete MEM[k];del(k)},
  key:function(i){return Object.keys(MEM)[i]||null}
 };
 Object.defineProperty(api,'length',{get:function(){return Object.keys(MEM).length}});
 api.ready=new Promise(function(res){
  var done=false;
  function native(){if(done)return;done=true;db=null;try{for(var i=0;i<N.length;i++){var k=N.key(i);MEM[k]=N.getItem(k)}}catch(e){}res()}
  var rq;try{rq=indexedDB.open('tajshams',1)}catch(e){return native()}
  rq.onupgradeneeded=function(){rq.result.createObjectStore('kv')};
  rq.onerror=rq.onblocked=native;
  rq.onsuccess=function(){
   db=rq.result;var c;
   try{c=db.transaction('kv','readonly').objectStore('kv').openCursor()}catch(e){return native()}
   c.onerror=native;
   c.onsuccess=function(){var cu=c.result;
    if(cu){MEM[cu.key]=cu.value;cu.continue();return}
    if(MEM.__mig!=='1'){try{for(var i=0;i<N.length;i++){var k=N.key(i);if(!(k in MEM)){MEM[k]=N.getItem(k);put(k,MEM[k])}}}catch(e){}MEM.__mig='1';put('__mig','1')}
    done=true;res();
   };
  };
 });
 return api;
})();
Promise.all([LS.ready,fetch('data.json').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){try{localStorage.setItem('dataCache',t)}catch(e){}return t}).catch(function(){return localStorage.getItem('dataCache')||'{}'})]).then(function(a){
var D={};try{D=JSON.parse(a[1])}catch(e){}
var BUILTIN_CU=D.cu||[],BUILTIN_PR=D.pr||[];
/* تاج شمس بغداد — نظام الطلبات | app.js */
var NS='',GK={reps:1,brs:1,pr:1,adm:1,lastRep:1,gcfg:1};
var S={
 get:function(k){return GK[k]?LS.getItem(k):(NS?LS.getItem(NS+k):null)},
 set:function(k,v){if(GK[k])LS.setItem(k,v);else if(NS)LS.setItem(NS+k,v)},
 del:function(k){if(GK[k])LS.removeItem(k);else if(NS)LS.removeItem(NS+k)}
};
var customers=[],products=[];
var $=function(s){return document.querySelector(s)};

function migPr(){if(LS.getItem('prMig'))return;var m=[];try{m=JSON.parse(LS.getItem('pr')||'[]')}catch(e){}getReps().forEach(function(r){try{m=mergeBy(m,JSON.parse(LS.getItem('r'+r.id+':pr')||'[]'),function(p){return p.n+'|'+p.b})}catch(e){}});LS.setItem('pr',JSON.stringify(m));LS.setItem('prMig','1')}
function load(){
 try{migPr();var bs={};BUILTIN_PR.forEach(function(q){bs[q.b||q.n]=1});var cp=lj('pr',[]),cf=cp.filter(function(q){return !bs[q.b||q.n]});if(cf.length!==cp.length)LS.setItem('pr',JSON.stringify(cf))}catch(e){}
 try{
  customers=JSON.parse(S.get('cu')||'[]');
  products=JSON.parse(S.get('pr')||'[]');
 }catch(e){customers=[];products=[]}
 products=BUILTIN_PR.concat(products,srvPr());
 info();
}
function save(k,v){
 try{S.set(k,JSON.stringify(v));return true}
 catch(e){alert('تعذر حفظ البيانات، المساحة غير كافية');return false}
}
function info(){
 try{fillBrands()}catch(e){}
 $('#ic').textContent='عدد العملاء المحفوظين: '+customers.length;
 $('#cn').placeholder=customers.length?'اكتب أحرف من الاسم أو رقم الحساب':'لا يوجد عملاء: استوردهم من الإعدادات';
 $('#ip').textContent='عدد المنتجات المحفوظة: '+products.length;
}
function norm(s){
 return String(s||'').toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
}
function esc(s){
 return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});
}

/* اقتراحات البحث */
function suggest(inp,find,pick){
 var box=document.createElement('div');
 box.className='sg';
 inp.parentNode.appendChild(box);
 function place(){
  var r=inp.getBoundingClientRect(),vv=window.visualViewport;
  var top=vv?vv.offsetTop:0,bot=vv?vv.offsetTop+vv.height:window.innerHeight;
  var above=r.top-Math.max(top,document.querySelector('.top').getBoundingClientRect().bottom)-8,below=bot-r.bottom-8;
  box.style.left=r.left+'px';box.style.width=r.width+'px';
  if(above>=120||above>=below){box.style.top='auto';box.style.bottom=(window.innerHeight-r.top+2)+'px';box.style.maxHeight=Math.max(80,Math.min(240,above))+'px'}
  else{box.style.bottom='auto';box.style.top=(r.bottom+2)+'px';box.style.maxHeight=Math.max(80,Math.min(240,below))+'px'}
 }
 function show(){
  var r=find(inp.value.trim());
  box.innerHTML='';
  if(!r.length){box.style.display='none';return}
  r.forEach(function(x){
   var d=document.createElement('div');
   d.innerHTML=(x.c?'⭐ ':'')+esc(x.a)+((x.b||x.f)?'<small>'+esc(x.f||'')+(x.f&&x.b?' · ':'')+esc(x.b||'')+'</small>':'');
   d.addEventListener('mousedown',function(e){e.preventDefault()});
   d.addEventListener('click',function(){pick(x);box.style.display='none'});
   box.appendChild(d);
  });
  if(find===findProducts&&findProducts.total>1){
   var mx=document.createElement('div');mx.className='mx';mx.textContent='☑ تحديد عدة أصناف دفعة واحدة ('+findProducts.total+' نتيجة)';
   mx.addEventListener('mousedown',function(e){e.preventDefault()});
   mx.addEventListener('click',function(){box.style.display='none';openMulti(inp.value.trim(),BF||null,'',inp)});
   box.insertBefore(mx,box.firstChild);
  }
  box.style.display='block';place();
 }
 window.addEventListener('scroll',function(){if(box.style.display==='block')place()},true);
 window.addEventListener('resize',function(){if(box.style.display==='block')place()});
 inp.addEventListener('input',show);
 inp.addEventListener('focus',show);
 inp.addEventListener('blur',function(){setTimeout(function(){box.style.display='none'},150)});
}

function findCustomers(q){
 if(!q)return[];
 var w=norm(q).split(/\s+/).filter(Boolean),out=[];
 for(var i=0;i<customers.length&&out.length<30;i++){
  var c=customers[i],t=norm(c.n)+' '+norm(c.a);
  if(w.every(function(x){return t.indexOf(x)>-1}))out.push({a:c.n,b:c.a+(c.rn?' · المندوب: '+c.rn:''),n:c.n,acc:c.a});
 }
 return out;
}
var BR=['ريفيل بروفشنال','ظفاير','كيرا لوك','ريفيل'];
var BF=(function(){try{return LS.getItem('bf')||''}catch(e){return''}})();
function fillBrands(){var sl=$('#bf');if(!sl)return;var seen={},ord=[];products.forEach(function(p,i){var f=fileOf(i,p);if(!seen[f]){seen[f]=1;ord.push(f)}});
 ord.sort(function(a,b){return brandRank(a)-brandRank(b)});
 sl.innerHTML='<option value="">كل الأصناف</option>'+ord.map(function(f){return '<option value="'+esc(f)+'">'+esc(f)+'</option>'}).join('');
 if(BF&&seen[BF])sl.value=BF;else{BF='';sl.value=''}}
$('#bf').addEventListener('change',function(e){BF=e.target.value;try{LS.setItem('bf',BF)}catch(x){}toast(BF?'البحث محصور في: '+BF:'البحث في كل الأصناف')});
function brandRank(f){var i=BR.indexOf(f);return i<0?9:i}
function findProducts(q){
 findProducts.total=0;var fv=favMap();
 if(!q)return[];
 var d=latin(q).replace(/[\s\-\u200e\u200f]/g,''),isNum=/^\d{3,}$/.test(d),w=norm(q).split(/\s+/).filter(Boolean),out=[];
 for(var i=0;i<products.length;i++){
  var p=products[i],t=norm(p.n+' '+(p.k||'')),ok=w.every(function(x){return t.indexOf(x)>-1});
  if(!ok&&isNum)ok=String(p.b).indexOf(d)>-1;
  if(ok){var f=fileOf(i,p);if(BF&&f!==BF)continue;out.push({a:p.n,b:p.b,n:p.n,f:f,r:brandRank(f),c:fv[p.n]||0})}
 }
 out.sort(function(x,y){return (y.c-x.c)||(x.r-y.r)});
 findProducts.total=out.length;
 return out.slice(0,30);
}

/* العميل */
suggest($('#cn'),findCustomers,function(x){$('#cn').value=x.n;$('#ca').value=x.acc});

/* الصفوف */
var AUTO=100,MAXR=500,lastSave='',U=['قطعة','نصف درزن','درزن'],tm;
function rs(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
function toast(m){UNDO=null;var t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(tm);tm=setTimeout(function(){t.style.display='none'},2200)}
var UNDO=null;
function toastU(m,fn){toast(m+' · اضغط للتراجع');UNDO=fn;clearTimeout(tm);tm=setTimeout(function(){$('#toast').style.display='none';UNDO=null},5500)}
$('#toast').addEventListener('click',function(){if(UNDO){var f=UNDO;UNDO=null;this.style.display='none';f()}});
function rowSnap(r){return{p:r.querySelector('.pn').value,b:r.dataset.b,nm:r.dataset.nm,f:r.dataset.f,q:r.querySelector('.qt').value,u:r.dataset.u,t:r.querySelector('.nt').value}}
function setU(tr,u){tr.dataset.u=u;var s=tr.querySelector('.ut');if(s)s.value=u}
$('#tb').addEventListener('change',function(e){if(e.target.classList.contains('ut'))setU(e.target.closest('.it'),e.target.value)});
function number(){var r=$('#tb').children,k=0;for(var i=0;i<r.length;i++){r[i].querySelector('.n').textContent=i+1;if(r[i].querySelector('.pn').value.trim())k++}$('#cnt').textContent=k+' صنف';stat()}
function stat(){var k=0,r=$('#tb').children;for(var i=0;i<r.length;i++)if(r[i].querySelector('.pn').value.trim())k++;$('#ft').innerHTML='<span>عدد الأصناف: <b>'+k+'</b> · الأسطر: '+r.length+'</span><span>'+(lastSave||'المسودة: لم تُحفظ بعد')+'</span>'}
function tail(){var r=$('#tb').children,l=r[r.length-1];if(l&&(l.querySelector('.pn').value.trim()||l.querySelector('.qt').value)&&r.length<MAXR)addRow()}
function addRow(d){
 d=d||{};
 var tr=document.createElement('div');tr.className='it';
 tr.innerHTML='<span class="n"></span><div class="rel pw"><textarea class="pn" rows="1" autocomplete="off" placeholder="المنتج أو الباركود"></textarea><div class="tag"></div></div>'+
  '<button class="x" type="button" aria-label="حذف الصف">✕</button>'+
  '<div class="q"><div class="st"><button type="button" class="mn" aria-label="إنقاص">−</button><input class="qt" inputmode="decimal" placeholder="—"><button type="button" class="pp" aria-label="زيادة">+</button></div>'+
  '<select class="ut" aria-label="نوع الكمية">'+U.map(function(u){return '<option value="'+u+'">'+u+'</option>'}).join('')+'</select></div>'+
  '<input class="nt" placeholder="ملاحظات (اختياري)">';
 var nb=document.createElement('button');nb.type='button';nb.className='nb';nb.textContent='+';nb.setAttribute('aria-label','ملاحظة');nb.onclick=function(){if(tr.classList.toggle('shn'))tr.querySelector('.nt').focus()};tr.querySelector('.q').appendChild(nb);
 $('#tb').appendChild(tr);
 var pn=tr.querySelector('.pn');
 pn.value=d.p||'';tr.dataset.b=d.b||'';tr.dataset.nm=d.nm||'';tr.dataset.f=d.f||'';
 tr.querySelector('.qt').value=d.q||'';tr.dataset.pn=String(d.p||'').trim();tr.dataset.pr=d.pr||'';tr.dataset.pm=d.pm||'';
 var pm=document.createElement('div');pm.className='pm';pm.innerHTML='<label><input class="prc" inputmode="decimal" placeholder="السعر" aria-label="السعر"></label><label class="pct"><input class="dsc" inputmode="decimal" placeholder="0" aria-label="خصم %"><i>%</i></label><b class="amt"></b>';tr.insertBefore(pm,tr.querySelector('.nt'));pm.querySelector('.dsc').value=d.ds||'';tr.querySelector('.nt').value=d.t||'';
 setU(tr,d.u||U[0]);rs(pn);
 tr.classList.toggle('ok',!!pn.value.trim());setTag(tr);
 suggest(pn,findProducts,function(x){
  var dp=dupRow(x.n,x.b,tr);
  if(dp){pn.value='';tr.dataset.b='';tr.dataset.nm='';tr.dataset.f='';tr.classList.remove('ok');setTag(tr);rs(pn);number();warnDup(dp);return}
  pn.value=x.n;tr.dataset.b=x.b||'';tr.dataset.nm=x.n;tr.dataset.f=x.f||'';rs(pn);setTag(tr);
  tr.classList.add('ok');number();tail();tr.querySelector('.qt').focus();
 });
 pn.addEventListener('input',function(){
  rs(pn);
  if(pn.value.trim()!==tr.dataset.nm){tr.dataset.b='';tr.dataset.nm='';tr.dataset.f='';setTag(tr)}
  tr.classList.toggle('ok',!!pn.value.trim());number();tail();
 });
 pn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();tr.querySelector('.qt').focus()}});
 return tr;
}
$('#tb').addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 var tr=b.closest('.it'),qt=tr.querySelector('.qt');
 if(b.classList.contains('mn')||b.classList.contains('pp')){
  var v=(parseFloat(qt.value)||0)+(b.classList.contains('pp')?1:-1);
  qt.value=v>0?v:'';
 }else if(b.dataset.u){setU(tr,b.dataset.u)}
 else if(b.classList.contains('x')){
  var sn=rowSnap(tr),ix=[].indexOf.call($('#tb').children,tr),rm=$('#tb').children.length>3;
  if(rm)tr.remove();
  else{tr.querySelector('.pn').value='';rs(tr.querySelector('.pn'));tr.dataset.b='';tr.dataset.nm='';tr.dataset.f='';setTag(tr);tr.classList.remove('ok');qt.value='';tr.querySelector('.nt').value='';setU(tr,U[0])}
  number();tail();if(sn.p)toastU('حُذف السطر',function(){var t2=addRow(sn),cc=$('#tb').children,rf=cc[ix];if(rf===t2)rf=null;$('#tb').insertBefore(t2,rf);if(!rm&&tr.parentNode)tr.remove();number();saveDraft()});
 }
});
function initRows(rows){
 $('#tb').innerHTML='';
 if(rows&&rows.length)rows.forEach(addRow);
 var k=$('#tb').children;while(k.length>2&&!k[k.length-1].querySelector('.pn').value.trim()&&!k[k.length-2].querySelector('.pn').value.trim())k[k.length-1].remove();
 while(k.length<2)addRow();
 number();tail();
}
$('#tb').addEventListener('input',function(e){if(e.target.classList.contains('qt'))tail()});
/* Enter: ينتقل للخانة التالية */
$('#tb').addEventListener('keydown',function(e){
 var t=e.target,r=t.closest('.it');if(e.key!=='Enter'||!r||t.classList.contains('pn'))return;e.preventDefault();
 var n=r.nextElementSibling,to=t.classList.contains('qt')&&!num(r.dataset.pr)?r.querySelector('.prc'):n&&n.querySelector('.pn');
 if(to)to.focus();
});

/* حفظ تلقائي للمسودة */
var dt;
function saveDraft(){
 try{
  var rows=[].map.call($('#tb').children,function(r){return{p:r.querySelector('.pn').value,b:r.dataset.b,nm:r.dataset.nm,f:r.dataset.f,q:r.querySelector('.qt').value,u:r.dataset.u,t:r.querySelector('.nt').value,pr:r.dataset.pr,ds:r.querySelector('.dsc').value,pm:r.dataset.pm}}).filter(function(x){return x.p||x.q||x.t});
  S.set('draft',JSON.stringify({id:curId,fd:$('#fd').value,cur:$('#cur').value,g:$('#gnote').value,c:$('#cn').value,a:$('#ca').value,rows:rows}));
  var d=new Date();lastSave='المسودة: تم الحفظ '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
 }catch(e){lastSave='المسودة: تعذر الحفظ'}
 stat();
}
['input','click','change'].forEach(function(ev){document.addEventListener(ev,function(){clearTimeout(dt);dt=setTimeout(saveDraft,400)})});
/* حفظ فوري عند إغلاق الصفحة أو تبديل التطبيق */
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){clearTimeout(dt);saveDraft()}});
window.addEventListener('pagehide',function(){clearTimeout(dt);saveDraft()});

/* قراءة الملفات */
function readFile(f){
 return new Promise(function(res,rej){
  var r=new FileReader();
  r.onload=function(){
   var buf=r.result,t;
   try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}
   catch(e){try{t=new TextDecoder('windows-1256').decode(buf)}catch(e2){t=new TextDecoder().decode(buf)}}
   res(t.replace(/^\uFEFF/,''));
  };
  r.onerror=function(){rej(new Error('read'))};
  r.readAsArrayBuffer(f);
 });
}
function parse(t){
 var L=t.split(/\r?\n/).filter(function(x){return x.trim()});
 if(!L.length)return[];
 var dl=[',',';','\t'].sort(function(a,b){return L[0].split(b).length-L[0].split(a).length})[0];
 return L.map(function(l){
  return l.split(dl).map(function(c){return c.replace(/^\s*"|"\s*$/g,'').trim()});
 });
}
$('#fc').addEventListener('change',function(e){
 var f=e.target.files[0];if(!f)return;
 readRows(f).then(function(rows){
  var out=[];
  rows.forEach(function(r){
   var a=r[0]||'',b=r[1]||'';
   if(/^\d+$/.test(a)&&!/^\d+$/.test(b)){var x=a;a=b;b=x}
   if(a&&/\d/.test(b))out.push({n:a,a:b});
  });
  if(!out.length){alert('لم أجد بيانات صالحة في الملف');return}
  var idx={},add=0,upd=0;customers.forEach(function(c,i){idx[c.a]=i});
  out.forEach(function(c){if(idx[c.a]==null)add++;else if(customers[idx[c.a]].n!==c.n)upd++});
  if(!confirm('سيتم الدمج مع القائمة الحالية دون حذف أحد:\n• عملاء جدد: '+add+'\n• أسماء ستُحدَّث: '+upd+'\n• باقي العملاء يبقون كما هم\nمتابعة؟')){e.target.value='';return}
  customers=mergeBy(customers,out.map(function(c){return{n:c.n,a:c.a}}),function(c){return c.a});
  if(save('cu',customers)){info();toast('تم الدمج: '+add+' عميل جديد')}
  e.target.value='';
 }).catch(function(){alert('تعذر قراءة الملف')});
});
function readRows(f){return /\.xlsx$/i.test(f.name)?readXlsx(f):readFile(f).then(parse)}
function custFromRows(rows){var out=[];rows.forEach(function(r){var a=r[0]||'',b=r[1]||'';if(/^\d+$/.test(a)&&!/^\d+$/.test(b)){var x=a;a=b;b=x}if(a&&/\d/.test(b))out.push({n:a,a:b})});return out}
function readXlsx(f){
 if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('هذا المتصفح لا يقرأ Excel مباشرة، احفظ الملف بصيغة CSV UTF-8'));
 return f.arrayBuffer().then(function(buf){
  var u=new Uint8Array(buf),dv=new DataView(buf),eo=-1,i;
  for(i=u.length-22;i>=0&&i>u.length-70000;i--)if(dv.getUint32(i,true)===0x06054b50){eo=i;break}
  if(eo<0)throw new Error('ملف Excel غير صالح');
  var n=dv.getUint16(eo+10,true),p=dv.getUint32(eo+16,true),ents={};
  for(var k=0;k<n;k++){var m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),nm=new TextDecoder().decode(u.subarray(p+46,p+46+nl));ents[nm]={m:m,cs:cs,lo:lo};p+=46+nl+el+cl}
  function get(nm){var e=ents[nm];if(!e)return Promise.resolve(null);
   var q=e.lo,st=q+30+dv.getUint16(q+26,true)+dv.getUint16(q+28,true),data=u.subarray(st,st+e.cs);
   if(e.m===0)return Promise.resolve(new TextDecoder().decode(data));
   var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(data);w.close();
   return new Response(ds.readable).text()}
  var sheet=Object.keys(ents).filter(function(x){return /^xl\/worksheets\/sheet\d+\.xml$/.test(x)}).sort()[0];
  if(!sheet)throw new Error('لم أجد ورقة بيانات في الملف');
  return Promise.all([get('xl/sharedStrings.xml'),get(sheet)]).then(function(r){
   var dp=new DOMParser(),ss=[],rows=[];
   if(r[0])[].forEach.call(dp.parseFromString(r[0],'text/xml').getElementsByTagName('si'),function(si){ss.push([].map.call(si.getElementsByTagName('t'),function(t){return t.textContent}).join(''))});
   [].forEach.call(dp.parseFromString(r[1],'text/xml').getElementsByTagName('row'),function(row){
    var out=[];
    [].forEach.call(row.getElementsByTagName('c'),function(c){
     var ref=c.getAttribute('r')||'',L=ref.match(/^[A-Z]+/),col=0,ty=c.getAttribute('t'),v=c.getElementsByTagName('v')[0],val='';
     if(L)L[0].split('').forEach(function(ch){col=col*26+ch.charCodeAt(0)-64});col=L?col-1:out.length;
     if(ty==='s')val=v?(ss[+v.textContent]||''):'';
     else if(ty==='inlineStr')val=[].map.call(c.getElementsByTagName('t'),function(t){return t.textContent}).join('');
     else{val=v?v.textContent:'';if(/^-?\d+(\.\d+)?E\+?\d+$/i.test(val))val=Number(val).toFixed(0)}
     out[col]=String(val).trim();
    });
    for(var j=0;j<out.length;j++)if(out[j]==null)out[j]='';
    if(out.some(function(x){return x}))rows.push(out);
   });
   return rows;
  });
 });
}
function importProducts(fs){
 if(!fs.length)return;
 Promise.all(fs.map(readRows)).then(function(ts){
  var out=[],seen={};
  ts.forEach(function(rows,ti){var br=fs[ti].name.replace(/\.[^.]+$/,'');
   rows.forEach(function(r){
    var b=r.find(function(c){return /^\d{4,}$/.test(String(c).replace(/\s/g,''))});if(!b)return;
    var n=r.find(function(c){return c&&c!==b});if(!n)return;
    var sz=r.find(function(c){return c&&c!==b&&c!==n&&/\d\s*(مل|ml|غم|جم|غ|g|kg|كغم|لتر)/i.test(c)});if(sz&&n.indexOf(sz)<0)n=n+' - '+sz;
    b=String(b).replace(/\s/g,'');var k=b;if(seen[k])return;seen[k]=1;out.push({n:n,b:b,f:br});
   });
  });
  if(!out.length){alert('لم أجد منتجات صالحة. المطلوب: عمود لاسم المنتج وعمود للباركود (4 أرقام فأكثر).');return}
  var cur=lj('pr',[]),bk={},ck={},add=0,dup=0;
  BUILTIN_PR.forEach(function(p){bk[p.b||p.n]=1});cur.forEach(function(p){ck[p.b||p.n]=1});
  out=out.filter(function(p){var k=p.b||p.n;if(bk[k]||ck[k]){dup++;return false}add++;return true});
  if(!confirm('سيتم الدمج مع المنتجات الحالية دون حذف:\n• منتجات جديدة: '+add+'\n• مكررة (ستُتجاهل): '+dup+'\nمتابعة؟'))return;
  var merged=mergeBy(cur,out,function(p){return p.n+'|'+p.b});
  try{LS.setItem('pr',JSON.stringify(merged))}catch(e){alert('تعذر حفظ البيانات، المساحة غير كافية');return}
  products=BUILTIN_PR.concat(merged,srvPr());info();toast('تمت إضافة '+add+' منتج');if(ov.v==='adm')render();
 }).catch(function(e){alert(e&&e.message?e.message:'تعذر قراءة الملفات')});
}
$('#fp').addEventListener('change',function(e){importProducts([].slice.call(e.target.files));e.target.value=''});
document.addEventListener('change',function(e){if(e.target.id==='apf'){importProducts([].slice.call(e.target.files));e.target.value=''}});


/* سجل الفواتير المجهزة */
var UP={'قطعة':1,'نصف درزن':6,'درزن':12},curId='';
function newId(){return 'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function pad(n){return('0'+n).slice(-2)}
function stamp(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())}
function getOrders(){try{return JSON.parse(S.get('orders')||'[]')}catch(e){return[]}}
function putOrders(o){try{S.set('orders',JSON.stringify(o));return true}catch(e){return false}}
function nextNo(){var m=0;getOrders().forEach(function(x){if(x.no>m)m=x.no});var n=Math.max(parseInt(S.get('seq')||'0',10)||0,m)+1;try{S.set('seq',n)}catch(e){}return n}
function logOrder(name,acc,k,units,lines){
 var o=getOrders(),i=-1;for(var j=0;j<o.length;j++)if(o[j].id===curId){i=j;break}
 var rec={id:curId,no:i>-1&&o[i].no?o[i].no:nextNo(),pf:(i>-1&&o[i].pf)||(REP?'R'+REP.id:''),c:name,a:acc,r:REP?REP.n:'',rp:REP?REP.p:'',br:(REP&&REP.b)?brName(REP.b):'',d:(i>-1&&o[i].d)?o[i].d:stamp(new Date()),m:stamp(new Date()),t:Date.now(),s:0,g:$('#gnote').value.trim(),fd:pct($('#fd').value),cur:curInfo().cur,rate:curInfo().rate,total:totals(lines).net,st:(i>-1&&o[i].st)||'new',k:k,u:units,l:lines};
 if(i>-1)o[i]=rec;else o.push(rec);
 if(!putOrders(o))alert('تعذر حفظ الفاتورة: مساحة المتصفح ممتلئة. صدّر الطلب أو اربط البرنامج بالإنترنت.');else{syncPending();navRefresh()}
 return rec;
}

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


function ask(msg,ok,yes){var d=document.createElement('dialog');d.className='dlg';var p=document.createElement('p');p.textContent=msg;d.appendChild(p);
 [[ok,1],['إلغاء',0]].forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a[0];if(!a[1])b.className='sec';b.onclick=function(){d.close();d.remove();if(a[1])yes()};d.appendChild(b)});
 d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal()}
(function(){
 function btn(t){var b=document.createElement('button');b.type='button';b.className='sec hlp';b.textContent=t;b.hidden=true;document.querySelector('.cust').after(b);return b}
 var imp=btn('استيراد العملاء');
 function upd(){if(!REP)return;imp.hidden=customers.length>0;imp.textContent=ADM?'استيراد العملاء':'تحديث العملاء من الشركة'}
 imp.onclick=function(){$(ADM?'#fc':'#rc').click()};
 ['input','click','focusout'].forEach(function(e){document.addEventListener(e,function(){setTimeout(upd,250)})});setInterval(upd,1500);
})();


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


/* رفع منتجات المدير تلقائياً مع إعادة المحاولة */
(function(){
 var busy=false,failed=false;
 function diff(){var now={},sent=lj('prSent',{});lj('pr',[]).forEach(function(q){now[q.n]=JSON.stringify([q.n,q.b||'',q.f||'',q.k||''])});
  return{now:now,sent:sent,up:lj('pr',[]).filter(function(q,i,a){return now[q.n]!==sent[q.n]&&a.findIndex(function(x){return x.n===q.n})===i}),del:Object.keys(sent).filter(function(n){return !(n in now)})}}
 function status(d){var e=document.querySelector('#prst');if(!e)return;var n=d.up.length+d.del.length;e.textContent=n?'بانتظار الرفع للسيرفر: '+n:'المنتجات المضافة مرفوعة للسيرفر ✓'}
 function sync(){
  var pane=document.querySelector('[data-pane=prod]');if(pane&&!pane.querySelector('#prst')){var s=document.createElement('p');s.id='prst';s.className='info';pane.prepend(s)}
  if(!ADM||!LS.getItem('adm'))return;var d=diff();status(d);
  if(busy||!navigator.onLine||!(d.up.length||d.del.length))return;busy=true;
  function save(){LS.setItem('prSent',JSON.stringify(d.sent))}
  var chain=Promise.resolve();
  for(var i=0;i<d.up.length;i+=500)(function(part){chain=chain.then(function(){return postSync({admin:true,action:'prsave',list:part})}).then(function(){part.forEach(function(q){d.sent[q.n]=d.now[q.n]});save()})})(d.up.slice(i,i+500));
  d.del.forEach(function(n){chain=chain.then(function(){return postSync({admin:true,action:'prdel',n:n})}).then(function(){delete d.sent[n];save();LS.setItem('srvpr',JSON.stringify(lj('srvpr',[]).filter(function(q){return q.n!==n})))})});
  chain.then(function(){failed=false},function(e){if(!failed)toast('لم تُرفع المنتجات بعد: '+errMsg(e));failed=true}).then(function(){busy=false;status(diff())});
 }
 setInterval(sync,4000);window.addEventListener('online',sync);
})();


/* النسخ التلقائي للمدير + زر الخروج */
(function(){
 var busy=false,failed=false;
 function snap(){var o={},ks=[];for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!/^(adk$|sbrt:|lastBk|prSent$|srvpr$|sess$|bk[HFT]|devId$)/.test(k))ks.push(k)}ks.sort().forEach(function(k){o[k]=LS.getItem(k)});return o}
 function hash(o){var s=JSON.stringify(o),h=5381;for(var i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+'-'+h}
 function when(t){return t?new Date(t).toLocaleString('ar-IQ'):'لا توجد بعد'}
 function status(t){var e=document.querySelector('#bkst');if(e)e.textContent=t}
 function auto(){
  if(busy||!ADM||!LS.getItem('adm')||!navigator.onLine||!getReps().length)return;
  var o=snap(),h=hash(o);if(h===LS.getItem('bkH'))return;busy=true;
  var dev=LS.getItem('devId');if(!dev){dev=Math.random().toString(36).slice(2,8);LS.setItem('devId',dev)}
  postSync({admin:true,action:'bksave',id:new Date().toISOString().slice(0,10)+'-'+dev,data:o}).then(function(){failed=false;LS.setItem('bkH',h);status('نسخة السيرفر محدثة: '+when(Date.now()))},
   function(e){status('لم تُرفع نسخة السيرفر: '+errMsg(e));if(!failed)toast('لم تُرفع النسخة الاحتياطية للسيرفر');failed=true}).then(function(){busy=false});
 }
 setInterval(auto,5000);window.addEventListener('online',auto);
 function dlg(msg,btns){var d=document.createElement('dialog');d.className='dlg';var p=document.createElement('p');p.textContent=msg;d.appendChild(p);
  btns.concat([['إلغاء',null]]).forEach(function(a,i){var b=document.createElement('button');b.type='button';b.textContent=a[0];if(i)b.className='sec';b.onclick=function(){d.close();d.remove();a[1]&&a[1]()};d.appendChild(b)});
  d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal()}
 function restore(id){postSync({admin:true,action:'bkget',id:id}).then(function(r){var all=r.data;if(!all){toast('النسخة فارغة');return}
   Object.keys(all).forEach(function(key){var v=all[key],m=/:(orders|cu)$/.exec(key);if(m&&LS.getItem(key))v=JSON.stringify(mergeBy(lj(key,[]),JSON.parse(v),function(x){return m[1]==='cu'?x.a:x.id}));LS.setItem(key,v)});
   toast('تم الاسترجاع');setTimeout(function(){location.reload()},1500)},function(e){toast('تعذر الاسترجاع: '+errMsg(e))})}
 function pick(){postSync({admin:true,action:'bklist'}).then(function(r){if(!r.list.length){toast('لا توجد نسخ على السيرفر');return}
   dlg('اختر النسخة. ستستبدل إعدادات هذا الجهاز، ومنها رمز المدير.',r.list.map(function(x){return[when(x.updated_at),function(){restore(x.id)}]}))},function(e){toast('تعذر جلب النسخ: '+errMsg(e))})}
 $('#bk').addEventListener('click',function(){LS.setItem('bkF',hash(snap()));LS.setItem('bkT',String(Date.now()))});
 function download(){ADM=true;$('#bk').click()}
 var ob=$('#ob'),back=ob.innerHTML;
 function label(){var adm=ov.v==='adm';if(adm!==(ob.dataset.out==='1')){ob.dataset.out=adm?'1':'';ob.setAttribute('aria-label',adm?'خروج':'رجوع');ob.innerHTML=adm?'<svg viewBox="0 0 24 24"><path d="M9 4H5v16h4M16 8l4 4-4 4M9 12h11"/></svg>خروج':back}}
 function out(){closePanel();label();showLogin('login')}
 ob.addEventListener('click',function(e){if(ov.v!=='adm'||REP)return;e.stopImmediatePropagation();
  if(hash(snap())===LS.getItem('bkF'))out();else dlg('توجد تغييرات لم تُحفظ في ملف على هذا الجهاز.',[['تنزيل نسخة ثم خروج',function(){download();out()}],['خروج بدون تنزيل',out]])},true);
 new MutationObserver(function(){label();
  var set=document.querySelector('#obd [data-pane=set]'),home=document.querySelector('#obd [data-pane=home]');
  if(set&&!set.querySelector('#bkst')){var c=document.createElement('div');c.className='card';c.innerHTML='<h3>نسخة السيرفر التلقائية</h3><p class="info" id="bkst">تُرفع تلقائياً بعد كل تغيير</p><div class="btns"><button type="button" class="sec">استرجاع من السيرفر</button></div>';c.querySelector('button').onclick=pick;set.appendChild(c);auto()}
  if(home&&!home.querySelector('#bkwk')&&Date.now()-Number(LS.getItem('bkT')||0)>7*864e5){var w=document.createElement('div');w.className='card';w.id='bkwk';w.innerHTML='<p>لم تنزّل نسخة على جهازك منذ أسبوع أو أكثر.</p><div class="btns"><button type="button">تنزيل نسخة احتياطية</button></div>';w.querySelector('button').onclick=function(){download();w.hidden=true};home.prepend(w)}
 }).observe($('#obd'),{childList:true,subtree:true});
})();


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



/* التسعير: سعر القطعة، خصم السطر، الخصم النهائي، دينار/دولار */
function num(v){var n=parseFloat(latin(String(v==null?'':v)).replace(/[,٬\s]/g,''));return isFinite(n)&&n>0?n:0}
function pct(v){return Math.min(100,num(v))}
function lineAmt(x){return Math.round(num(x.q)*(UP[x.u]||1)*num(x.pr)*(1-pct(x.ds)/100))}
function money(v,cur,rate){return cur==='USD'&&rate?(v/rate).toFixed(2)+' $':Math.round(v).toLocaleString('en-US')+' د.ع'}
function liveRate(){return num(LS.getItem('rate'))}
function curInfo(){var r=recById(curId),cur=$('#cur').value;return{cur:cur,rate:(r&&r.rate)||liveRate()}}
function totals(items){var sub=items.reduce(function(s,x){return s+lineAmt(x)},0),fd=pct($('#fd').value);return{sub:sub,fd:fd,net:Math.round(sub*(1-fd/100))}}
function priceSig(l,fd,cur){return (l||[]).map(function(x){return num(x.pr)+':'+pct(x.ds)}).join('|')+'#'+pct(fd)+'#'+(cur||'IQD')}
function priceDirty(r){return priceSig(collectOrder().items,$('#fd').value,$('#cur').value)!==priceSig(r.l,r.fd,r.cur)}
function calc(){
 if(!$('#cur'))return;
 var prices=lj('prices',{}),saved=recById(curId),c=curInfo();
 if(c.cur==='USD'&&!c.rate){$('#cur').value='IQD';c.cur='IQD';toast('لم يحدد المدير سعر الصرف بعد')}
 [].forEach.call($('#tb').children,function(r){
  var name=r.querySelector('.pn').value.trim(),pr=r.querySelector('.prc'),ds=r.querySelector('.dsc');
  if(r.dataset.pn!==name){r.dataset.pn=name;r.dataset.pm='';r.dataset.pr=''}
  if(!r.dataset.pm&&!(saved&&r.dataset.pr))r.dataset.pr=prices[name]||'';
  var p=num(r.dataset.pr);
  if(document.activeElement!==pr)pr.value=p?commas(c.cur==='USD'?(p/c.rate).toFixed(2):String(p)):'';
  pr.enterKeyHint=r.querySelector('.qt').enterKeyHint='next';
  var x={q:r.querySelector('.qt').value,u:r.dataset.u,pr:p,ds:ds.value},pieces=num(x.q)*(UP[x.u]||1);
  r.querySelector('.amt').textContent=!name?'':(!p||!num(x.q)?'—':money(lineAmt(x),c.cur,c.rate).replace(' د.ع',''));
  var noq=!!name&&!num(x.q),nop=!!name&&!p;r.classList.toggle('miss',noq||nop);r.querySelector('.qt').classList.toggle('need',noq);pr.classList.toggle('need',nop);
  r.classList.toggle('hasnote',!!r.querySelector('.nt').value.trim());
 });
 var t=totals(collectOrder().items);
 $('#sum').textContent=money(t.sub,c.cur,c.rate);$('#disc').textContent=money(t.sub-t.net,c.cur,c.rate);$('#net').textContent=money(t.net,c.cur,c.rate);
}
function commas(s){var a=latin(s).replace(/[^0-9.]/g,'').split('.');return a[0].replace(/\B(?=(\d{3})+$)/g,',')+(a.length>1?'.'+a[1]:'')}
$('#tb').addEventListener('input',function(e){
 if(e.target.classList.contains('prc'))e.target.value=commas(e.target.value);
 var r=e.target.closest('.it');if(!r)return;
 if(e.target.classList.contains('prc')){var c=curInfo(),v=num(e.target.value);r.dataset.pm='1';r.dataset.pr=v?(c.cur==='USD'?Math.round(v*c.rate*100)/100:v):''}
 calc();saveDraft()});
['input','change'].forEach(function(ev){['#fd','#cur'].forEach(function(s){$(s).addEventListener(ev,function(){calc();saveDraft();updateBtns()})})});
setInterval(calc,600);
/* مزامنة الأسعار وسعر الصرف */
function pullPrices(){
 if(!navigator.onLine||!CLOUD.ready()||(!REP&&!(ADM&&LS.getItem('adm'))))return Promise.resolve();
 return postSync({action:'pget'}).then(function(j){var m={};j.prices.forEach(function(x){m[x.n]=Number(x.price)});LS.setItem('prices',JSON.stringify(m));if(!LS.getItem('rateP'))LS.setItem('rate',j.rate||'');var l=$('#obd .stkc .rt input');if(l&&document.activeElement!==l)l.value=LS.getItem('rate')||'';calc();return pullStock()},function(){});
}
setInterval(pullPrices,60000);setTimeout(pullPrices,2500);window.addEventListener('online',pullPrices);
function setPrices(list){return postSync({admin:true,action:'psave',list:list}).then(function(){var m=lj('prices',{});list.forEach(function(x){m[x.n]=x.price});LS.setItem('prices',JSON.stringify(m))})}
/* لوحة المدير: سعر الصرف وأسعار المنتجات */
new MutationObserver(function(){
 var pane=document.querySelector('#obd [data-pane=prod]');if(!pane||pane.querySelector('.stkc'))return;
 var c=document.createElement('div');c.className='card';
 c.innerHTML='<h3>سعر صرف الدولار</h3><input id="rt" inputmode="decimal" placeholder="دينار لكل 1 دولار"><div class="btns"><button type="button" id="rtb">حفظ سعر الصرف</button></div>';
 document.querySelector('#obd [data-pane=set]').prepend(c);
 $('#rt').value=LS.getItem('rate')||'';
 $('#rtb').onclick=function(){saveRate($('#rt').value)};
 stockCard(pane,c);pullPrices().then(function(){$('#rt').value=LS.getItem('rate')||''});
}).observe($('#obd'),{childList:true,subtree:true});


/* المخزون والأسعار حسب الباركود */
function allProducts(){var m={};lj('srvpr',[]).concat(lj('pr',[]),products).forEach(function(x){if(x.n)m[x.n]=x});return Object.keys(m).map(function(n){return m[n]})}
function pullStock(){return postSync({admin:!REP,action:'sget'}).then(function(j){
  if(!j.stock)return{};var m={},pr=lj('prices',{});j.stock.forEach(function(x){m[x.b]=x});
  allProducts().forEach(function(p){var x=m[p.b];if(x&&Number(x.price))pr[p.n]=Number(x.price)});
  LS.setItem('prices',JSON.stringify(pr));calc();return m},function(){return null})}
function rateNote(){var l=document.querySelector('.stkc .rt');if(l)l.dataset.w=LS.getItem('rateP')?'بانتظار الرفع':''}
function flushRate(){var v=LS.getItem('rateP');if(!v||!navigator.onLine)return;postSync({admin:true,action:'rsave',rate:Number(v)}).then(function(){if(LS.getItem('rateP')===v)LS.removeItem('rateP');rateNote()},function(){})}
function saveRate(x){var v=num(x);if(!v){toast('اكتب سعر الصرف');return}LS.setItem('rate',v);LS.setItem('rateP',v);calc();rateNote();toast('حُفظ سعر الصرف');flushRate()}
window.addEventListener('online',flushRate);setInterval(flushRate,15000);

/* البيع المباشر للمدير */
(function(){
 var DID='adm',prevAdm=false,bar=null;
 function rep(){return{id:DID,n:'بيع مباشر – المدير',p:''}}
 function allCustomers(){var out=[],seen={};getReps().forEach(function(r){lj('r'+r.id+':cu',[]).forEach(function(c){var k=r.id+'|'+c.a;if(!seen[k]){seen[k]=1;out.push({n:c.n,a:c.a,rn:r.n})}})});return out}
 function start(){
  prevAdm=ADM;LS.setItem('r'+DID+':cu',JSON.stringify(allCustomers()));
  var last=LS.getItem('lastRep');closePanel();enter(rep(),true);if(last)LS.setItem('lastRep',last);
  if(!bar){bar=document.createElement('div');bar.className='dbar';bar.innerHTML='<span>بيع مباشر – المدير</span><button type="button" class="sec">رجوع للوحة المدير</button>';
   document.querySelector('.top').after(bar);bar.lastChild.onclick=back}
  bar.hidden=false;
  postSync({admin:true,action:'culist'}).then(function(j){
   if(!REP||REP.id!==DID)return;var names={};getReps().forEach(function(r){names['rep'+r.id+'@ts.app']=r.n});
   var seen={},out=[];j.customers.map(function(c){return{n:c.n,a:c.a,rn:names[c.rep]||''}}).concat(allCustomers()).forEach(function(c){var k=c.a+'|'+c.rn;if(!seen[k]){seen[k]=1;out.push(c)}});
   customers=out;save('cu',out);info();
  },function(){});
 }
 function back(){
  if(!leaveCurrent())return;
  try{sessionStorage.removeItem('sess')}catch(e){}
  bar.hidden=true;REP=null;ADM=prevAdm;NS='';customers=[];openAdmin();
 }
 new MutationObserver(function(){
  var p=document.querySelector('#obd [data-pane=inv]');if(!p||p.querySelector('.dnew'))return;
  var b=document.createElement('button');b.type='button';b.className='dnew';b.textContent='+ فاتورة جديدة (بيع مباشر)';b.style.cssText='width:100%;margin-bottom:10px';
  b.onclick=start;p.prepend(b);
 }).observe(document.querySelector('#obd'),{childList:true,subtree:true});
 var s=null;try{s=JSON.parse(sessionStorage.getItem('sess')||'null')}catch(e){}
 if(s&&s.id===DID&&LS.getItem('adm'))start();
})();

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
