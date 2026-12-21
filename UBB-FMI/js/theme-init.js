/* Setează tema (luminos/întunecat) înainte de afișare, ca să nu apară un „flash”. */
(function(){var r=document.documentElement,t=null;try{t=localStorage.getItem('theme')}catch(e){}r.dataset.theme=t||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')})();
