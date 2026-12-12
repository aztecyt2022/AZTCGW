'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const cfg = window.AZTEC;
const releases = new Map();
let newsFilter = 'all';
function el(tag, cls, value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;}
function safeLink(value){if(!value)return '';try{const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)||(u.protocol==='file:'&&location.protocol==='file:'&&!/^[a-z]+:/i.test(value))?u.href:'';}catch{return '';}}
function link(text,url,cls){const a=el('a',cls,text);a.href=url;return a;}
const themes=['red','blue','green','purple','light'];
let selected='red';try{const saved=localStorage.getItem('aztec-theme');if(themes.includes(saved))selected=saved;}catch{}
function theme(v){if(!themes.includes(v))return;document.documentElement.dataset.theme=v;$('#theme').value=v;try{localStorage.setItem('aztec-theme',v);}catch{}}
theme(selected);$('#theme').addEventListener('change',e=>theme(e.target.value));
$('#menu').addEventListener('click',()=>{const open=$('#menu').getAttribute('aria-expanded')==='true';$('#menu').setAttribute('aria-expanded',String(!open));$('#navlinks').classList.toggle('open',!open);});
$$('#navlinks a').forEach(a=>a.addEventListener('click',()=>{$('#menu').setAttribute('aria-expanded','false');$('#navlinks').classList.remove('open');}));
const sections=$$('main section[id]');if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){$$('#navlinks a').forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}});},{rootMargin:'-15% 0px -55% 0px'});sections.forEach(s=>obs.observe(s));}
cfg.projects.filter(p=>p.game).forEach(p=>{const c=el('article','version-card');c.append(el('small','muted',p.game),el('strong','',p.mode),el('span','version','V'+p.version));$('#menu-versions').append(c);});
// Optional catalogue, release and community sections are not rendered on the compact homepage.
if ($('#project-grid') && $('#download-list') && $('#news-list') && $('#social-links') && $('#year')) {
cfg.projects.filter(p=>p.category==='homebrew').forEach(p=>{const c=el('article','project');const top=el('div','project-top');top.append(el('span','project-icon',p.icon),el('span','tag',p.kind));c.append(top,el('h3','',p.name),el('p','',p.description));const bottom=el('div','project-bottom');bottom.append(el('span','muted',p.version==='—'?'Version not listed':'V'+p.version));const a=link('View project →','#downloads','textlink');a.addEventListener('click',()=>{setFilter('homebrew');$('#search').value=p.name;render();});bottom.append(a);c.append(bottom);$('#project-grid').append(c);});
let filter='all';function setFilter(value){filter=value;$('#search').value='';$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));render();}
function versionOf(p){return releases.get(p.id)?.[0]?.version || p.version;}
function dateText(value){const d=new Date(value);return Number.isNaN(d.getTime())?'Date unavailable':d.toISOString().slice(0,10);}
function sizeText(n){if(!Number.isFinite(n))return '';return n>=1048576?(n/1048576).toFixed(1)+' MB':(n/1024).toFixed(1)+' KB';}
function render(){
 const list=$('#download-list');list.replaceChildren();const q=$('#search').value.trim().toLowerCase();
 const matches=cfg.projects.filter(p=>(filter==='all'||p.category===filter)&&[p.name,p.version,versionOf(p),p.kind,p.description,p.game,p.mode].join(' ').toLowerCase().includes(q));
 for(const p of matches){
  const history=releases.get(p.id)||[],latest=history[0],manual=safeLink(p.url),available=latest?!!latest.assets.length:!!manual;
  const entry=el('div','download-entry'),row=el('div','download-row'),name=el('div','file-name');name.append(el('strong','',p.name),el('small','muted',p.kind+(latest?' · '+dateText(latest.date):' · Development reference')));
  row.append(name,el('span','file-version',versionOf(p)+(latest?.beta?' beta':'')),el('span',available?'availability ready':'availability',available?'Available':latest?'Notes only':'Not published'));
  if(latest){const btn=el('button','btn small','View files');btn.type='button';row.append(btn);const details=el('details','release-details');details.append(el('summary','','Release notes & version history ('+history.length+')'));
   for(const r of history){const block=el('article','release-item');block.append(el('h4','',r.version+(r.beta?' · Pre-release':'')),el('small','muted',dateText(r.date)),el('p','release-notes',r.notes||'No release notes provided.'));for(const asset of r.assets){const file=el('div','asset-row');file.append(el('span','',asset.name),el('small','muted',sizeText(asset.size)),link('Download ↗',asset.url,'btn small'));block.append(file);}if(!r.assets.length)block.append(el('p','muted','No downloadable assets attached.'));if(r.url)block.append(link('View on GitHub ↗',r.url,'textlink'));details.append(block);}
   btn.addEventListener('click',()=>{details.open=!details.open;});entry.append(row,details);
  }else{row.append(manual?link('Download ↗',manual,'btn small'):el('span','muted unavailable','Unavailable'));entry.append(row);}
  list.append(entry);
 }
 if(!matches.length)list.append(el('div','empty','No matching projects. Try another search or filter.'));$('#download-count').textContent=matches.length+' of '+cfg.projects.length+' entries';
 const cards=$$('#menu-versions .version-card .version');cfg.projects.filter(p=>p.game).forEach((p,i)=>{if(cards[i])cards[i].textContent='V'+versionOf(p);});
 const home=$$('#project-grid .project-bottom .muted');cfg.projects.filter(p=>p.category==='homebrew').forEach((p,i)=>{if(home[i])home[i].textContent=versionOf(p)==='—'?'Version not listed':'V'+versionOf(p);});
}
function renderNews(){
 const pinned=cfg.updates.find(u=>u.pinned);const banner=$('#announcement');banner.replaceChildren();if(pinned){banner.append(el('span','tag','PINNED ANNOUNCEMENT'),el('h3','',pinned.title),el('p','',pinned.text));}
 const news=[...cfg.updates];for(const [id,history] of releases){const p=cfg.projects.find(p=>p.id===id);for(const r of history)news.push({type:'release',date:dateText(r.date),title:p.name+' · '+r.version,text:r.notes||'Release published on GitHub.',url:r.url});}
 const list=$('#news-list');list.replaceChildren();for(const n of news.sort((a,b)=>b.date.localeCompare(a.date)).filter(n=>newsFilter==='all'||n.type===newsFilter)){const item=el('article');const body=el('div');body.append(el('h3','',n.title),el('p','release-notes',n.text));if(n.url)body.append(link('Release details ↗',n.url,'textlink'));const time=el('time','',n.date);time.dateTime=n.date;item.append(el('span','tag',n.type.toUpperCase()),body,time);list.append(item);}if(!list.children.length)list.append(el('div','empty','No updates in this category yet.'));
}
$$('[data-news]').forEach(b=>b.addEventListener('click',()=>{newsFilter=b.dataset.news;$$('[data-news]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderNews();}));
function parseReleases(items){const result=new Map();for(const p of cfg.projects){const prefix=p.id+'-v';const history=items.filter(r=>!r.draft&&typeof r.tag_name==='string'&&r.tag_name.startsWith(prefix)&&r.tag_name.length>prefix.length).map(r=>({version:r.tag_name.slice(prefix.length),date:r.published_at||r.created_at,beta:!!r.prerelease,notes:typeof r.body==='string'?r.body:'',url:githubUrl(r.html_url),assets:(Array.isArray(r.assets)?r.assets:[]).filter(a=>a.state==='uploaded'&&githubUrl(a.browser_download_url)).map(a=>({name:a.name,size:a.size,url:githubUrl(a.browser_download_url)}))})).sort((a,b)=>String(b.date).localeCompare(String(a.date)));if(history.length)result.set(p.id,history);}return result;}
function githubUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='github.com'&&u.pathname.startsWith('/'+cfg.releaseRepo+'/releases/')?u.href:'';}catch{return '';}}
async function sync(){const btn=$('#refresh-releases'),status=$('#sync-status');btn.disabled=true;status.textContent='Checking '+cfg.releaseRepo+'…';try{if(!/^[\w.-]+\/[\w.-]+$/.test(cfg.releaseRepo))throw Error('Invalid repository');const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);let items=[];try{for(let page=1;page<=3;page++){const response=await fetch('https://api.github.com/repos/'+cfg.releaseRepo+'/releases?per_page=100&page='+page,{headers:{Accept:'application/vnd.github+json'},signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(!Array.isArray(data))throw Error('Invalid response');items.push(...data);if(data.length<100)break;}}finally{clearTimeout(timer);}const next=parseReleases(items);releases.clear();for(const [k,v] of next)releases.set(k,v);status.textContent=next.size?'Synced · '+next.size+' projects with public releases · '+new Date().toLocaleTimeString():'No matching public releases yet. Showing development versions.';}catch(e){status.textContent='Release feed unavailable. '+(releases.size?'Showing previously loaded release data.':'Showing configured versions and links.');}finally{btn.disabled=false;render();renderNews();}}
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>setFilter(a.dataset.pick)));$('#search').addEventListener('input',render);render();
for(const s of [{name:'GitHub',label:'Source & releases',icon:'⌘'},{name:'YouTube',label:'Videos & demonstrations',icon:'▶'},{name:'Discord',label:'Community & support',icon:'◉'}]){const found=cfg.socials.find(x=>x.name===s.name),url=safeLink(found?.url);const card=el(url?'a':'div','social-card');if(url)card.href=url;card.append(el('span','social-icon',s.icon),el('strong','',s.name),el('small','muted',s.label),el('span','textlink',url?'Open '+s.name+' ↗':'Link pending'));$('#social-links').append(card);}
$('#year').textContent=new Date().getFullYear();$('#refresh-releases').addEventListener('click',sync);renderNews();sync();

}
