// Run: node tests/smoke.cjs (no third-party dependencies).
// Logic checks with a minimal simulated browser; not an end-to-end browser test.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
class Element {
 constructor(tag='div'){this.tagName=tag;this.textContent='';this.value='';this.children=[];this.events={};this.dataset={};this.checked=false;this.maxLength=500;}
 append(...children){this.children.push(...children)}
 replaceChildren(){this.children=[]}
 addEventListener(name,fn){this.events[name]=fn}
 setAttribute(name,value){this[name]=value}
 click(){this.events.click?.({preventDefault(){}})}
 remove(){}
}
const ids=new Map(),get=id=>{if(!ids.has(id))ids.set(id,new Element());return ids.get(id)};
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const html=read('index.html'),translations=[...html.matchAll(/data-i18n="([^"]+)"/g)].map(m=>({dataset:{i18n:m[1]}}));
const document={getElementById:get,createElement:tag=>new Element(tag),querySelectorAll:()=>translations,documentElement:{},body:new Element('body')};
let exported;
const ctx={window:{addEventListener(){}},document,navigator:{onLine:true},localStorage,confirm:()=>true,Blob,URL:{createObjectURL:b=>(exported=b,'blob:mock'),revokeObjectURL(){}},setTimeout:()=>{}};
vm.createContext(ctx);vm.runInContext(read('content.js'),ctx);vm.runInContext(read('app.js'),ctx);
(async()=>{
 const B=ctx.window.BAYANI;
 for(const key of translations.map(t=>t.dataset.i18n)){assert(B.en[key]);assert(B.fil[key]);}
 assert.equal(get('items').children.length,10);
 assert.equal(get('count').textContent,'0 / 10');
 let item=get('items').children[0].children[0];item.checked=true;item.events.change();
 assert.deepEqual(JSON.parse(storage.get('bayani.v1.checked')),['water']);assert.equal(get('count').textContent,'1 / 10');
 get('language').click();assert.equal(document.documentElement.lang,'fil');assert.equal(get('items').children[0].children[0].checked,true);
 get('meeting').value='Mock meeting point';get('planForm').events.submit({preventDefault(){}});
 assert.equal(JSON.parse(storage.get('bayani.v1.plan')).meeting,'Mock meeting point');
 get('export').click();assert((await exported.text()).includes('Mock meeting point'));
 get('clearPlan').click();assert.equal(get('meeting').value,'');assert.equal(storage.has('bayani.v1.plan'),false);
 get('reset').click();assert.equal(get('count').textContent,'0 / 10');
 assert(html.includes('href="tel:911"'));const manifest=JSON.parse(read('manifest.webmanifest'));
 for(const icon of manifest.icons)assert(fs.existsSync(path.join(root,icon.src)));
 // Exercise service-worker install and offline cache fallback in a simulated worker.
 const handlers={},stored=new Map();const cache={addAll:async paths=>{for(const file of paths){const f=file==='./'?'index.html':file;stored.set(file,read(f))}},match:async key=>stored.get(typeof key==='string'?key:'./'+new URL(key.url).pathname.split('/').pop())};
 const swctx={self:{location:{origin:'https://example.test'},registration:{scope:'https://example.test/'},addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{open:async()=>cache,keys:async()=>['bayani-app-old'],delete:async()=>true},URL,fetch:async()=>{throw Error('offline')}};
 vm.createContext(swctx);vm.runInContext(read('sw.js'),swctx);let pending;
 handlers.install({waitUntil:p=>pending=p});await pending;assert(stored.has('./index.html'));assert(stored.has('./app.js'));
 handlers.activate({waitUntil:p=>pending=p});await pending;
 handlers.fetch({request:{method:'GET',url:'https://example.test/',mode:'navigate'},respondWith:p=>pending=p});assert((await pending).includes('BAYANI'));
 handlers.fetch({request:{method:'GET',url:'https://example.test/app.js',mode:'cors'},respondWith:p=>pending=p});assert((await pending).includes('localStorage'));
 console.log('PASS: translation coverage, checklist state, plan storage and export, clear/reset, hotline link, manifest assets, offline worker install and simulated cache fallback.');
})().catch(e=>{console.error(e);process.exit(1)});
