/* Butonul de schimbare a temei; alegerea se păstrează în localStorage. */
(function(){var r=document.documentElement;document.getElementById('theme').addEventListener('click',function(){var n=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}})})();
