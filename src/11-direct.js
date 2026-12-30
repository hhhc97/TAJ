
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
