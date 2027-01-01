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
 function out(){closePanel();label();showLogin()}
 ob.addEventListener('click',function(e){if(ov.v!=='adm'||REP)return;e.stopImmediatePropagation();
  if(hash(snap())===LS.getItem('bkF'))out();else dlg('توجد تغييرات لم تُحفظ في ملف على هذا الجهاز.',[['تنزيل نسخة ثم خروج',function(){download();out()}],['خروج بدون تنزيل',out]])},true);
 new MutationObserver(label).observe($('#obd'),{childList:true,subtree:true});
 adminHooks.push(function(){label();
  var set=document.querySelector('#obd [data-pane=set]'),home=document.querySelector('#obd [data-pane=home]');
  if(set&&!set.querySelector('#bkst')){var c=document.createElement('div');c.className='card';c.innerHTML='<h3>نسخة السيرفر التلقائية</h3><p class="info" id="bkst">تُرفع تلقائياً بعد كل تغيير</p><div class="btns"><button type="button" class="sec">استرجاع من السيرفر</button></div>';c.querySelector('button').onclick=pick;set.appendChild(c);auto()}
  if(home&&!home.querySelector('#bkwk')&&Date.now()-Number(LS.getItem('bkT')||0)>7*864e5){var w=document.createElement('div');w.className='card';w.id='bkwk';w.innerHTML='<p>لم تنزّل نسخة على جهازك منذ أسبوع أو أكثر.</p><div class="btns"><button type="button">تنزيل نسخة احتياطية</button></div>';w.querySelector('button').onclick=function(){download();w.hidden=true};home.prepend(w)}
 });
})();


