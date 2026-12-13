'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('assets/v2/boot-431.js','utf8');
function test(ua,search,expected){
const scripts=[],root={className:''},context={navigator:{userAgent:ua},location:{search,pathname:'/AZTCGW/',hash:'#settings'},document:{documentElement:root,getElementById:()=>null,createElement:()=>({}),head:{appendChild:s=>{scripts.push(s.src);s.onload();}}}};
vm.runInNewContext(source,context);
assert.equal(root.className.includes('console-compat'),expected);
assert.equal(scripts.length,expected?1:4);
assert.equal(scripts[0],expected?'assets/v2/console-430.js?v=4.31':'assets/v2/site.js?v=4.31');
}
test('Mozilla/5.0 (X11; Linux x86_64) Chrome/159.0','',false);
test('Mozilla/5.0 (Windows NT 10.0) Firefox/140.0','?compat=0',false);
test('Mozilla/5.0 (Macintosh) Safari/605.1','?v=4.31',false);
test('Mozilla/5.0 (iPhone) Safari/605.1','',false);
test('Mozilla/5.0 (PlayStation 4 14.02) AppleWebKit/537.73','',true);
test('Mozilla/5.0 (PlayStation 5) AppleWebKit/605.1','?compat=0',true);
test('Mozilla/5.0 Chrome/159.0','?compat=1',false);
test('Mozilla/5.0 (Windows NT 10.0) Firefox/140.0','?compat=1&v=4.29',false);
test('Mozilla/5.0 (X11; Linux x86_64) Chrome/159.0','?compat=1&compat=0',false);
test('Mozilla/5.0 (PlayStation 4 14.02) AppleWebKit/537.73','?compat=1',true);
test('Mozilla/5.0 Chrome/159.0','?other=compat=1',false);
console.log('11 browser routing cases passed; compatibility query flags never lock desktop animations.');
