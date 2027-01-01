
var MEM={},LS=(function(){
 var db=null,lw=0,N=window.localStorage;
 function warn(){if(Date.now()-lw>60000){lw=Date.now();note('تعذر حفظ البيانات (المساحة ممتلئة). نزّل نسخة احتياطية الآن.')}}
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
var NS='',GK={reps:1,pr:1,adm:1,lastRep:1,gcfg:1};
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
 catch(e){note('تعذر حفظ البيانات، المساحة غير كافية');return false}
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
var MAXR=500,lastSave='',U=['قطعة','نصف درزن','درزن'],tm;
function rs(el){el.style.height='auto';el.style.height=el.scrollHeight+'px'}
function toast(m){UNDO=null;var t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(tm);tm=setTimeout(function(){t.style.display='none'},2200)}
var UNDO=null;
function toastU(m,fn){toast(m+' · اضغط للتراجع');UNDO=fn;clearTimeout(tm);tm=setTimeout(function(){$('#toast').style.display='none';UNDO=null},5500)}
$('#toast').addEventListener('click',function(){if(UNDO){var f=UNDO;UNDO=null;this.style.display='none';f()}});
function rowSnap(r){return{p:r.querySelector('.pn').value,b:r.dataset.b,nm:r.dataset.nm,f:r.dataset.f,q:r.querySelector('.qt').value,u:r.dataset.u,t:r.querySelector('.nt').value,pr:r.dataset.pr,ds:r.querySelector('.dsc').value,pm:r.dataset.pm}}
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
 }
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
  var rows=[].map.call($('#tb').children,rowSnap).filter(function(x){return x.p||x.q||x.t});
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
  var out=custFromRows(rows);
  if(!out.length){note('لم أجد بيانات صالحة في الملف');return}
  var idx={},add=0,upd=0;customers.forEach(function(c,i){idx[c.a]=i});
  out.forEach(function(c){if(idx[c.a]==null)add++;else if(customers[idx[c.a]].n!==c.n)upd++});
  ask('سيتم الدمج مع القائمة الحالية دون حذف أحد:\n• عملاء جدد: '+add+'\n• أسماء ستُحدَّث: '+upd+'\n• باقي العملاء يبقون كما هم','دمج',function(){
  customers=mergeBy(customers,out.map(function(c){return{n:c.n,a:c.a}}),function(c){return c.a});
  if(save('cu',customers)){info();toast('تم الدمج: '+add+' عميل جديد')}
  });
  e.target.value='';
 }).catch(function(){note('تعذر قراءة الملف')});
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
  if(!out.length){note('لم أجد منتجات صالحة. المطلوب: عمود لاسم المنتج وعمود للباركود (4 أرقام فأكثر).');return}
  var cur=lj('pr',[]),bk={},ck={},add=0,dup=0;
  BUILTIN_PR.forEach(function(p){bk[p.b||p.n]=1});cur.forEach(function(p){ck[p.b||p.n]=1});
  out=out.filter(function(p){var k=p.b||p.n;if(bk[k]||ck[k]){dup++;return false}add++;return true});
  ask('سيتم الدمج مع المنتجات الحالية دون حذف:\n• منتجات جديدة: '+add+'\n• مكررة (ستُتجاهل): '+dup,'دمج',function(){
  var merged=mergeBy(cur,out,function(p){return p.n+'|'+p.b});
  try{LS.setItem('pr',JSON.stringify(merged))}catch(e){note('تعذر حفظ البيانات، المساحة غير كافية');return}
  products=BUILTIN_PR.concat(merged,srvPr());info();toast('تمت إضافة '+add+' منتج');if(ov.v==='adm')render();
  });
 }).catch(function(e){note(e&&e.message?e.message:'تعذر قراءة الملفات')});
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
 var rec={id:curId,no:i>-1&&o[i].no?o[i].no:nextNo(),pf:(i>-1&&o[i].pf)||(REP?'R'+REP.id:''),c:name,a:acc,r:REP?REP.n:((o[i]||{}).r||''),rp:REP?REP.p:((o[i]||{}).rp||''),d:(i>-1&&o[i].d)?o[i].d:stamp(new Date()),m:stamp(new Date()),t:Date.now(),s:0,g:$('#gnote').value.trim(),fd:pct($('#fd').value),cur:curInfo().cur,rate:curInfo().rate,total:totals(lines).net,st:(i>-1&&o[i].st)||'new',k:k,u:units,l:lines};
 if(ED&&ED.id===curId){
  rec=Object.assign({},ED,rec,{no:ED.no,pf:ED.pf,d:ED.d,st:ED.st,r:ED.r,rp:ED.rp,s:1});
  if(!navigator.onLine){toast('تعديل فاتورة المندوب يحتاج إنترنت')}
  else postSync({admin:true,order:rec}).then(function(){ED=rec;navRefresh();ssSet('ed',null);openAdmin();viewInvoice(rec,srvActions(rec,refreshTab));toast('تم تعديل الفاتورة #'+fno(rec.no,rec.pf)+' ✓')},function(e){var m=errMsg(e),k=/STOCK\|([^|]*)\|([\d.]+)/.exec(m);toast(k?'الرصيد لا يكفي للمادة '+k[1]+' (المتوفر '+k[2]+')، لم يُحفظ التعديل':m)});
  return rec;
 }
 if(i>-1)o[i]=rec;else o.push(rec);
 if(!putOrders(o))note('تعذر حفظ الفاتورة: مساحة المتصفح ممتلئة. صدّر الطلب أو اربط البرنامج بالإنترنت.');else{syncPending();navRefresh()}
 return rec;
}

