'use strict';
(()=>{
const $=id=>document.getElementById(id),key='aztec-cache-profile-v2',legacy='aztec-demo-profile-v1';
const colors=['accent','cyan','violet','amber','green'],prefixes=['Crimson','Orbit','Pixel','Arc','Neon','Vector','Nova','Quartz','Echo','Cobalt'],suffixes=['Pilot','Circuit','Raven','Drift','Byte','Signal','Comet','Forge','Pulse','Vortex'];
const layout=v=>v==='list'?'list':'grid';
const aliasPattern=new RegExp('^(?:'+prefixes.join('|')+')(?:'+suffixes.join('|')+')-[0-9]{4}$');
function random(max){return crypto.getRandomValues(new Uint32Array(1))[0]%max;}
function alias(){return prefixes[random(prefixes.length)]+suffixes[random(suffixes.length)]+'-'+String(random(10000)).padStart(4,'0');}
function localId(){return 'CACHE-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();}
function valid(p){return p&&p.schema===2&&p.acknowledged===true&&typeof p.name==='string'&&aliasPattern.test(p.name)&&typeof p.id==='string'&&/^CACHE-[A-F0-9]{12}$/.test(p.id)&&colors.includes(p.color)&&typeof p.active==='boolean'&&Number.isFinite(Date.parse(p.created));}
function load(){try{const raw=localStorage.getItem(key);const p=JSON.parse(raw||'null');return {available:true,profile:valid(p)?p:null,invalid:!!raw&&!valid(p),legacy:localStorage.getItem(legacy)!==null};}catch{return {available:false,profile:null,invalid:false,legacy:false};}}
function write(p){try{const serialized=JSON.stringify(p);localStorage.setItem(key,serialized);return localStorage.getItem(key)===serialized;}catch{return false;}}
function remove(k){try{localStorage.removeItem(k);return localStorage.getItem(k)===null;}catch{return false;}}
let state=load(),profile=state.profile,generated=alias(),editAlias=profile?.name||generated;
function status(s){$('account-status').textContent=s;}
function render(message){
const active=!!profile&&profile.active;
$('demo-guest').hidden=active;$('demo-member').hidden=!active;
$('profile-create-title').textContent=profile?'Resume saved cache profile':'Create a cache profile';
$('profile-create-copy').textContent=profile?'Your existing generated identity is saved here. Confirm the storage limits to resume.':state.legacy?'A previous local profile exists. Creating a new cache profile replaces the previous nickname and bio with a generated alias.':'Choose a generated alias and avatar. Your profile stays on this browser when storage is available.';
$('demo-name').textContent=profile?profile.name:generated;$('profile-roll').hidden=!!profile;
$('profile-create-color').value=profile?.color||$('profile-create-color').value;
$('profile-remove-legacy').hidden=!state.legacy&&!state.invalid;
$('profile-create-button').textContent=profile?'Resume saved profile':'Create saved profile';
$('profile-create-button').disabled=!state.available||!$('profile-consent').checked;
if(active){$('demo-display').textContent=profile.name;$('demo-avatar').textContent=profile.name.slice(0,2).toUpperCase();$('demo-avatar').dataset.color=profile.color;$('demo-id').textContent=profile.id;$('demo-created').textContent=new Date(profile.created).toLocaleDateString();$('demo-edit-name').textContent=editAlias;$('demo-color').value=profile.color;$('demo-layout').value=layout($('post-layout').value);$('profile-storage').textContent='Saved in local storage';}
else{for(const id of ['demo-display','demo-avatar','demo-id','demo-created','demo-edit-name'])$(id).textContent='';}
status(message||(!state.available?'Browser storage is unavailable. A saved profile cannot be created until site storage is enabled.':active?'Web cache profile active. Saved locally; no real login or access permissions.':profile?'Saved profile found on this browser. Resume it below.':'No active cache profile. Create a generated alias to get started.'));
}
function refresh(message){state=load();profile=state.profile;editAlias=profile?.name||generated;$('profile-consent').checked=false;render(message);}
$('profile-roll').addEventListener('click',()=>{generated=alias();$('demo-name').textContent=generated;});
$('profile-consent').addEventListener('change',()=>{$('profile-create-button').disabled=!state.available||!$('profile-consent').checked;});
$('demo-create').addEventListener('submit',e=>{e.preventDefault();if(!$('profile-consent').checked||!state.available)return;const current=load();if(!current.available){refresh();return;}if(current.profile?.active){refresh('A profile is already active in this browser.');return;}
const candidate=current.profile?{...current.profile,active:true}:{schema:2,acknowledged:true,name:generated,id:localId(),created:new Date().toISOString(),color:colors.includes($('profile-create-color').value)?$('profile-create-color').value:'accent',active:true};
if(!write(candidate)){status('Profile could not be saved. Browser storage may be full or disabled. No saved profile was confirmed.');return;}
const removed=!current.legacy||remove(legacy);refresh(removed?'Profile saved on this browser. It will normally persist after refresh and restart.':'New profile saved, but the previous record could not be removed. Clear site data to remove old information.');});
$('profile-edit-roll').addEventListener('click',()=>{editAlias=alias();$('demo-edit-name').textContent=editAlias;});
$('demo-edit').addEventListener('submit',e=>{e.preventDefault();const current=load();if(!profile||!current.profile?.active||current.profile.id!==profile.id){refresh('Profile changed in another tab. Review the current profile.');return;}const candidate={...current.profile,name:editAlias,color:colors.includes($('demo-color').value)?$('demo-color').value:'accent'};if(!write(candidate)){status('Changes could not be saved. Previous saved profile retained if available.');return;}$('post-layout').value=layout($('demo-layout').value);$('post-layout').dispatchEvent(new Event('change'));refresh('Profile preferences saved on this browser.');});
$('demo-logout').addEventListener('click',()=>{const current=load();if(!current.profile||current.profile.id!==profile?.id){refresh();return;}if(!write({...current.profile,active:false})){status('Could not deactivate the saved profile.');return;}refresh('Profile deactivated. Its saved record remains in this browser.');});
$('demo-delete').addEventListener('click',()=>{if(!confirm('Delete your saved cache profile? Browser-local bookmarks and theme preferences will remain.'))return;const a=remove(key),b=remove(legacy);refresh(a&&b?'Saved profile deleted. Bookmarks and appearance preferences remain.':'Some profile data could not be removed. Clear site data using browser settings.');});
$('clear-cache').addEventListener('click',()=>{if(!confirm("Warning: clearing this will delete your account, saved posts and website preferences on this browser. This cannot be undone. Continue?"))return;const keys=["aztec-cache-profile-v2","aztec-demo-profile-v1","aztec-saved-posts-v1","aztec-theme","az_theme","aztec-ribbon-settings-v1","aztec-blog-layout","aztec-blog-order"];let ok=true;for(const k of keys)if(!remove(k))ok=false;if(!ok){refresh('Some stored data could not be cleared. Use browser site-data settings.');return;}alert('Aztec Modding cache cleared. Your local account and saved preferences have been deleted.');location.reload();});
$('profile-remove-legacy').addEventListener('click',()=>{if(!confirm('Delete previous or unreadable local profile data?'))return;const a=remove(legacy),b=!state.invalid||remove(key);refresh(a&&b?'Previous local profile data removed.':'Could not remove all previous profile data. Use browser site-data settings.');});
$('demo-bookmarks').addEventListener('click',()=>document.querySelector('[data-filter="saved"]').click());
$('post-layout').addEventListener('change',()=>{$('demo-layout').value=layout($('post-layout').value);});
window.addEventListener('storage',e=>{if(e.key===key||e.key===legacy||e.key===null)refresh('Profile storage changed in another tab.');});
render();
})();
