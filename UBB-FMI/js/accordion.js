/* Deschide/închide dropdown-urile și completează automat „N capitole / examene”. */
(function(){
  var items=[].slice.call(document.querySelectorAll('[data-acc]'));
  function set(acc,open){
    acc.classList.toggle('is-open',open);
    acc.querySelector('.acc-btn').setAttribute('aria-expanded',open);
  }
  items.forEach(function(acc){
    var btn=acc.querySelector('.acc-btn');
    var n=acc.querySelectorAll('.row').length;
    var u=(acc.dataset.unit||'|').split('|');
    acc.querySelector('.acc-meta').textContent=n+' '+(n===1?u[0]:u[1]);
    btn.addEventListener('click',function(){set(acc,!acc.classList.contains('is-open'))});
  });
  /* link direct: pagina#capitole sau pagina#examene deschide secțiunea */
  var h=location.hash.slice(1);
  items.forEach(function(a){if(a.id===h)set(a,true)});
})();
