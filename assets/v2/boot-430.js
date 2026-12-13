(function(){
var ua=navigator.userAgent||'',playstation=/PlayStation\s*[45]/i.test(ua),requested=/(?:^|[?&])compat=1(?:&|$)/.test(location.search);
var consoleMode=playstation||requested;
var paths=consoleMode?['assets/v2/console-430.js']:['assets/v2/site.js','assets/account/account.js','assets/v2/downloads.js','assets/v2/ribbon.js'];
if(consoleMode)document.documentElement.className+=' console-compat';
function next(){
if(!paths.length){
if(consoleMode&&!playstation){var status=document.getElementById('compat-status');if(status){var a=document.createElement('a');a.href=location.pathname+'?compat=0&v=4.30'+(location.hash||'');a.textContent='Switch to desktop mode';status.appendChild(document.createTextNode(' · '));status.appendChild(a);}}
return;
}
var s=document.createElement('script');s.src=paths.shift()+'?v=4.30';s.async=false;s.onload=next;
s.onerror=function(){var n=document.getElementById('compat-status');if(n){n.hidden=false;n.textContent='A website script could not load. Reload the page or use compatibility mode.';if(!consoleMode){var a=document.createElement('a');a.href=location.pathname+'?compat=1&v=4.30'+(location.hash||'');a.textContent=' Open compatibility mode';n.appendChild(a);}}};
document.head.appendChild(s);
}next();
}());