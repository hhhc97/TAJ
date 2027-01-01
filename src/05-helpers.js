/* نوافذ التطبيق بدل نوافذ المتصفح. btns: [النص, الدالة, الصنف] */
function dialog(msg,btns,input){
 var d=document.createElement('dialog'),p=document.createElement('p'),i=null,er=null;d.className='dlg';p.textContent=msg;d.appendChild(p);
 function done(){d.close();d.remove()}
 if(input){i=document.createElement('input');i.value=input.value||'';i.setAttribute('aria-label',msg);i.autocomplete='off';if(input.mode)i.inputMode=input.mode;i.style.width='100%';d.appendChild(i);
  er=document.createElement('p');er.className='lerr';er.setAttribute('role','alert');d.appendChild(er);
  i.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();d.querySelector('button').click()}}}
 btns.forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a[0];if(a[2])b.className=a[2];
  b.onclick=function(){if(i&&a[1]){var m=input.check&&input.check(i.value);if(m){er.textContent=m;i.focus();return}}var v=i&&i.value;done();if(a[1])a[1](v)};d.appendChild(b)});
 d.addEventListener('cancel',function(){d.remove()});document.body.appendChild(d);d.showModal();if(i){i.focus();i.select()}
}
var adminHooks=[]; /* كل إضافة على لوحة المدير تُسجَّل هنا وتُنفَّذ بعد بناء التبويبات */
function note(m){dialog(m,[['حسناً',null]])}
function nameKey(s){return String(s||'').trim().replace(/\s+/g,' ').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()}
function ask(msg,ok,yes,cls){dialog(msg,[[ok,yes,cls],['إلغاء',null,'sec']])}
function askText(msg,o,done){dialog(msg,[[o.ok||'حفظ',done],['إلغاء',null,'sec']],o)}
function needText(v){return v.trim()?'':'اكتب الاسم'}
/* تعديلات غير محفوظة: حفظ، أو تجاهل، أو البقاء */
function askUnsaved(next){dialog('هناك تعديلات غير محفوظة على هذه الفاتورة.',[['حفظ ثم متابعة',function(){if(saveOrder(false))next()}],['متابعة بدون حفظ',next,'dz'],['إلغاء',null,'sec']])}
(function(){
 function btn(t){var b=document.createElement('button');b.type='button';b.className='sec hlp';b.textContent=t;b.hidden=true;document.querySelector('.cust').after(b);return b}
 var imp=btn('استيراد العملاء');
 function upd(){if(!REP)return;imp.hidden=customers.length>0;imp.textContent=ADM?'استيراد العملاء':'تحديث العملاء من الشركة'}
 imp.onclick=function(){$(ADM?'#fc':'#rc').click()};
 ['input','click','focusout'].forEach(function(e){document.addEventListener(e,function(){setTimeout(upd,250)})});setInterval(upd,1500);
})();


