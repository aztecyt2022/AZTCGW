'use strict';
(()=>{const $=id=>document.getElementById(id);
document.addEventListener('aztec:downloads',e=>{$('hub-available').textContent=String(e.detail.available).padStart(2,'0');});
document.addEventListener('aztec:feed',e=>{$('hub-post-count').textContent=String(e.detail.count).padStart(2,'0');if(e.detail.latest){$('hub-latest-title').textContent=e.detail.latest.title;$('hub-latest-summary').textContent=String(e.detail.latest.summary||'Read the full update in the development journal.').slice(0,180);}});
const links=[...document.querySelectorAll('#navlinks a[href^="#"]')],sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
function update(){const offset=document.querySelector('header').getBoundingClientRect().height+32;let current=sections[0]?.id;for(const s of [...sections].sort((a,b)=>a.offsetTop-b.offsetTop))if(s.getBoundingClientRect().top<=offset)current=s.id;for(const a of links){if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}
let queued=false;window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;update();});}},{passive:true});window.addEventListener('resize',update);window.addEventListener('hashchange',update);update();
})();
