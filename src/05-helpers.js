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


