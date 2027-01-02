'use strict';
(function(){
 function lang(){document.documentElement.lang=location.hash==='#en'?'en':'ru'}
 window.addEventListener('hashchange',lang);lang();
})();
