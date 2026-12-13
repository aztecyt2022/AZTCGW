import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../worker.mjs';
const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON;');db.exec(readFileSync(new URL('../migrations/0001_accounts.sql',import.meta.url),'utf8'));
const DB={prepare(sql){return {bind(...args){return {async first(){return db.prepare(sql).get(...args)||null},async run(){return {meta:{changes:Number(db.prepare(sql).run(...args).changes)}}}}}}}};
const origin='https://aztec-test.example.workers.dev';
const env={DB,PORTAL_ORIGIN:origin,SITE_URL:'https://aztecyt2022.github.io/AZTCGW/',REGISTRATION_OPEN:'true',GITHUB_CLIENT_ID:'test',GITHUB_CLIENT_SECRET:'test'};
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))).toString('hex');
const tokenA='a'.repeat(64),tokenB='b'.repeat(64);
for(const [id,github,token] of [['A','1',tokenA],['B','2',tokenB]]){db.prepare('INSERT INTO accounts VALUES(?,?,?,?)').run(id,github,'User '+id,1);db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(await hash(token),id,Math.floor(Date.now()/1000)+500);}
function request(path,token,method='GET',params={},from=origin){const headers={};if(token)headers.Cookie='__Host-aztec-session='+token;if(method==='POST'){headers.Origin=from;headers['Content-Type']='application/x-www-form-urlencoded';}return worker.fetch(new Request(origin+path,{method,headers,...(method==='POST'?{body:new URLSearchParams(params)}:{})}),env);}
assert.equal((await request('/generate',null,'POST')).status,401);
assert.equal((await request('/generate',tokenA,'POST',{},'https://other.example')).status,403);
const [a1,a2]=await Promise.all([request('/generate',tokenA,'POST'),request('/generate',tokenA,'POST')]);assert.deepEqual([a1.status,a2.status].sort(),[200,409]);const receipt=await (a1.status===200?a1:a2).text(),secret=receipt.match(/ACCESS_KEY=(R3D_[a-f0-9]{64})/)[1];
assert.equal((await request('/check',tokenA,'POST',{key:secret})).status,200);
assert.equal((await (await request('/check',tokenA,'POST',{key:secret})).json()).valid,true);
assert.equal((await (await request('/check',tokenB,'POST',{key:secret})).json()).valid,false);
assert.ok(!(await (await request('/',tokenA)).text()).includes(secret));
assert.equal((await request('/profile',tokenB,'POST',{name:'New name',id:'A'})).status,303);
assert.equal(db.prepare('SELECT display_name FROM accounts WHERE id=?').get('A').display_name,'User A');
assert.equal((await request('/revoke',tokenA,'POST')).status,303);
assert.equal((await (await request('/check',tokenA,'POST',{key:secret})).json()).valid,false);
assert.equal((await request('/generate',tokenA,'POST')).status,200);
assert.equal((await request('/logout',tokenA,'POST')).status,303);
assert.equal((await request('/generate',tokenA,'POST')).status,401);
assert.equal((await request('/callback?code=x&state='+ 'c'.repeat(64),null)).status,400);
const login=await request('/login',null);assert.equal(login.status,303);assert.ok(login.headers.get('location').includes('code_challenge_method=S256'));assert.ok(login.headers.get('set-cookie').includes('HttpOnly'));
console.log('Cloudflare account regression tests passed (SQLite adapter, no live OAuth).');
