(function(){
var ua=navigator.userAgent||'';
var consoleMode=/\bPlayStation\s*[45]\b/i.test(ua);
var root=document.documentElement;
root.className=root.className.replace(/(?:^|\s)console-compat(?=\s|$)/g,'');
if(consoleMode)root.className+=' console-compat';
var paths=consoleMode?['assets/v2/console-436.js']:['assets/v2/site.js','assets/account/account.js','assets/v2/downloads.js','assets/v2/ribbon.js'];
function next(){
if(!paths.length)return;
var s=document.createElement('script');s.src=paths.shift()+'?v=4.36';s.async=false;s.onload=next;
s.onerror=function(){var n=document.getElementById('compat-status');if(n){n.hidden=false;n.textContent='A website script could not load. Reload the page.';}};
document.head.appendChild(s);
}
next();
}());