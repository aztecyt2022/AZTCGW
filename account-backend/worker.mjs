const enc = new TextEncoder();
const now = () => Math.floor(Date.now()/1000);
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const digest = async value => new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value)));
const hash = async value => Array.from(await digest(value),x=>x.toString(16).padStart(2,'0')).join('');
const challenge = async value => btoa(String.fromCharCode(...await digest(value))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cookie = (name,value,age) => name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
const readCookie = (req,name) => (req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||'';
const valid = x => /^[a-f0-9]{64}$/.test(x);
const SESSION='__Host-aztec-session', OAUTH='__Host-aztec-oauth';
function headers(type='text/html; charset=utf-8'){return new Headers({'Content-Type':type,'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()'});}
function reply(body,status=200,type){return new Response(body,{status,headers:headers(type)});}
function redirect(location,cookies=[]){const h=headers();h.set('Location',location);for(const c of cookies)h.append('Set-Cookie',c);return new Response(null,{status:303,headers:h});}
function page(title,body,env,status=200){return reply(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} · Aztec Modding</title><style>:root{color-scheme:dark;font:16px system-ui;background:#0b0c10;color:#f0f2f5}*{box-sizing:border-box}body{margin:0}main{max-width:960px;margin:auto;padding:30px 20px 50px}header{display:flex;justify-content:space-between;gap:14px;align-items:center;border-bottom:1px solid #292d37;padding-bottom:18px}a{color:#ff6871}h1{font-size:clamp(2rem,5vw,3.4rem);letter-spacing:-.04em}p,dt{color:#a0a6b2;line-height:1.6}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:15px}article{padding:22px;border:1px solid #292d37;border-radius:12px;background:#12141a}button,input{font:inherit;padding:10px;border-radius:6px;border:1px solid #424754;background:#171a22;color:inherit}button{cursor:pointer;font-weight:650}button.primary{background:#ff424e;color:#0b0c10;border-color:#ff424e}input{width:100%;margin:7px 0 12px}form{margin:12px 0}dd{margin:0 0 12px;overflow-wrap:anywhere}small{color:#a0a6b2}.eyebrow{color:#ff6871;font-size:.75rem;letter-spacing:.14em;font-weight:750}a.button{display:inline-block;padding:10px 14px;border:1px solid #ff424e;border-radius:6px;text-decoration:none;font-weight:700}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #ff6871;outline-offset:3px}</style></head><body><main><header><strong>AZTEC <span style="color:#ff424e">MODDING</span> / MEMBERS</strong><a href="${escape(env.SITE_URL)}">Back to website ↗</a></header>${body}</main></body></html>`,status);}
const db=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
function configured(env){return env.REGISTRATION_OPEN==='true'&&!!env.GITHUB_CLIENT_ID&&!!env.GITHUB_CLIENT_SECRET&&!!env.DB;}
async function user(req,env){const token=readCookie(req,SESSION);if(!valid(token))return null;return await db(env,'SELECT a.id,a.display_name FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?',await hash(token),now()).first();}
async function keyStatus(env,id){return db(env,'SELECT key_id,created_at,revoked_at FROM access_keys WHERE account_id=?',id).first();}
async function issue(env,id){const secret='R3D_'+random(),keyId=crypto.randomUUID(),created=now();const r=await db(env,'INSERT INTO access_keys(account_id,key_id,key_hash,created_at,revoked_at) VALUES(?,?,?,?,NULL) ON CONFLICT(account_id) DO UPDATE SET key_id=excluded.key_id,key_hash=excluded.key_hash,created_at=excluded.created_at,revoked_at=NULL WHERE access_keys.revoked_at IS NOT NULL',id,keyId,await hash(secret),created).run();return r.meta.changes===1?{secret,keyId,created}:null;}
async function check(env,id,secret){if(!/^R3D_[a-f0-9]{64}$/.test(secret))return false;return !!await db(env,'SELECT 1 AS valid FROM access_keys WHERE account_id=? AND key_hash=? AND revoked_at IS NULL',id,await hash(secret)).first();}
function dashboard(a,k,env){const active=k&&k.revoked_at===null;return page('Member dashboard',`<p class="eyebrow">VERIFIED ACCOUNT / R3D ACCESS</p><h1>Your account.</h1><div class="grid"><article><h2>Profile</h2><dl><dt>Permanent account ID</dt><dd>${escape(a.id)}</dd><dt>Sign-in provider</dt><dd>GitHub</dd></dl><form method="post" action="/profile"><label for="name">Display name</label><input id="name" name="name" value="${escape(a.display_name)}" required maxlength="48"><button>Save profile</button></form><form method="post" action="/logout"><button>Sign out</button></form></article><article><h2>Private access key</h2><dl><dt>Status</dt><dd>${active?'Active':k?'Revoked':'Not issued'}</dd><dt>Key ID</dt><dd>${escape(k?.key_id||'—')}</dd><dt>Created</dt><dd>${k?escape(new Date(k.created_at*1000).toISOString()):'—'}</dd></dl>${active?'<form method="post" action="/revoke"><button>Revoke current key</button></form>':'<form method="post" action="/generate"><button class="primary">Generate and download Key.txt</button></form>'}<p>Only one active key per account. The secret is available only when generated. Refresh this dashboard after downloading. Revoke a lost key before generating another.</p><small>Keep Key.txt private. Current PS4 compatibility is not established.</small></article></div>`,env);}
async function login(req,env){const state=random(),browser=random(),verifier=random();
 await db(env,'DELETE FROM oauth_states WHERE expires_at<=?',now()).run();
 await db(env,'DELETE FROM sessions WHERE expires_at<=?',now()).run();
 await db(env,'INSERT INTO oauth_states(state_hash,browser_hash,verifier,expires_at) VALUES(?,?,?,?)',await hash(state),await hash(browser),verifier,now()+600).run();
 const u=new URL('https://github.com/login/oauth/authorize');for(const [k,v] of Object.entries({client_id:env.GITHUB_CLIENT_ID,redirect_uri:env.PORTAL_ORIGIN+'/callback',scope:'read:user',state,code_challenge:await challenge(verifier),code_challenge_method:'S256'}))u.searchParams.set(k,v);
 return redirect(u.href,[cookie(OAUTH,browser,600)]);
}
async function callback(req,url,env){const state=url.searchParams.get('state')||'',code=url.searchParams.get('code')||'',browser=readCookie(req,OAUTH);
 if(!valid(state)||!valid(browser)||!code||code.length>512)return page('Sign-in failed','<h1>Sign-in failed.</h1><p>Start again from the member portal.</p><a href="/">Return</a>',env,400);
 const saved=await db(env,'DELETE FROM oauth_states WHERE state_hash=? AND browser_hash=? AND expires_at>? RETURNING verifier',await hash(state),await hash(browser),now()).first();
 if(!saved)return page('Sign-in expired','<h1>Sign-in expired.</h1><a href="/">Try again</a>',env,400);
 const res=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:env.PORTAL_ORIGIN+'/callback',code_verifier:saved.verifier}),redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw Error('OAuth exchange');const t=await res.json();if(!t.access_token)throw Error('OAuth rejected');
 const profile=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+t.access_token,Accept:'application/vnd.github+json','User-Agent':'Aztec-Modding-Accounts'},redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!profile.ok)throw Error('Identity failed');const p=await profile.json();
 if(!Number.isSafeInteger(p.id)||p.id<=0||typeof p.login!=='string')throw Error('Invalid identity');
 const githubId=String(p.id),name=p.login.slice(0,48)||'Member';
 await db(env,'INSERT INTO accounts(id,github_id,display_name,created_at) VALUES(?,?,?,?) ON CONFLICT(github_id) DO NOTHING',crypto.randomUUID(),githubId,name,now()).run();
 const a=await db(env,'SELECT id FROM accounts WHERE github_id=?',githubId).first();if(!a)throw Error('Account missing');
 const old=readCookie(req,SESSION);if(valid(old))await db(env,'DELETE FROM sessions WHERE token_hash=?',await hash(old)).run();
 const session=random();await db(env,'INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)',await hash(session),a.id,now()+3600).run();
 return redirect('/',[cookie(SESSION,session,3600),cookie(OAUTH,'',0)]);
}
async function body(req){if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type')||''))throw Error('Unsupported form');const reader=req.body?.getReader();if(!reader)throw Error('Missing form');let n=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>4096){await reader.cancel();throw Error('Form too large');}chunks.push(value);}const bytes=new Uint8Array(n);let i=0;for(const c of chunks){bytes.set(c,i);i+=c.byteLength;}return new URLSearchParams(new TextDecoder().decode(bytes));}
export default {async fetch(req,env){try{
 const url=new URL(req.url);if(url.origin!==env.PORTAL_ORIGIN||url.protocol!=='https:')return reply('Unknown portal',404,'text/plain');
 if(!configured(env))return page('Registration closed','<h1>Members area.</h1><p>Registration is not open yet. Please return to the public website.</p>',env,503);
 if(req.method==='GET'&&url.pathname==='/login')return await login(req,env);
 if(req.method==='GET'&&url.pathname==='/callback')return await callback(req,url,env);
 const a=await user(req,env);
 if(req.method==='GET'&&url.pathname==='/')return a?dashboard(a,await keyStatus(env,a.id),env):page('Sign in','<p class="eyebrow">PRIVATE MEMBER PORTAL</p><h1>Welcome to Aztec.</h1><article><h2>Sign in or register</h2><p>Use GitHub to establish your account identity. No email or password is collected by this site.</p><a class="button" href="/login">Continue with GitHub ↗</a></article>',env);
 if(req.method!=='POST')return reply('Not found',404,'text/plain');
 if(req.headers.get('Origin')!==env.PORTAL_ORIGIN)return reply('Forbidden',403,'text/plain');
 if(!a)return reply('Sign in required',401,'text/plain');
 if(url.pathname==='/logout'){await db(env,'DELETE FROM sessions WHERE token_hash=?',await hash(readCookie(req,SESSION))).run();return redirect('/',[cookie(SESSION,'',0)]);}
 if(url.pathname==='/profile'){const name=(await body(req)).get('name')?.trim();if(!name||name.length>48||/[\x00-\x1f\x7f]/.test(name))return reply('Invalid display name',400,'text/plain');await db(env,'UPDATE accounts SET display_name=? WHERE id=?',name,a.id).run();return redirect('/');}
 if(url.pathname==='/revoke'){await db(env,'UPDATE access_keys SET revoked_at=? WHERE account_id=? AND revoked_at IS NULL',now(),a.id).run();return redirect('/');}
 if(url.pathname==='/generate'){const k=await issue(env,a.id);if(!k)return page('Key already active','<h1>Key already active.</h1><p>Revoke your existing key before issuing another.</p><a href="/">Return to dashboard</a>',env,409);const h=headers('text/plain; charset=utf-8');h.set('Content-Disposition','attachment; filename="Key.txt"');return new Response('R3D_AC1D_ACCESS_V1\nACCOUNT_ID='+a.id+'\nKEY_ID='+k.keyId+'\nACCESS_KEY='+k.secret+'\n',{headers:h});}
 if(url.pathname==='/check'){const value=(await body(req)).get('key')||'';return reply(JSON.stringify({valid:await check(env,a.id,value)}),200,'application/json');}
 return reply('Not found',404,'text/plain');
 }catch{return page('Service unavailable','<h1>Request unavailable.</h1><p>Return to the portal and try again.</p><a href="/">Return</a>',env,503);}}};
