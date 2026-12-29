'use strict';
(() => {
  const B = window.BAYANI, $ = id => document.getElementById(id), key = 'bayani.v1.';
  const fields = ['meeting','center','route','contact','needs'];
  function load(name, fallback) {
    try { const value = localStorage.getItem(key+name); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  }
  function save(name, value) { try { localStorage.setItem(key+name,JSON.stringify(value)); return true; } catch { return false; } }
  let lang = load('language','en'); if (!['en','fil'].includes(lang)) lang='en';
  const validIds = new Set(B.items.map(i=>i[0]));
  const initial = load('checked',[]);
  let checked = new Set(Array.isArray(initial) ? initial.filter(id=>validIds.has(id)) : []);
  let offlineReady = false, planMessage='', bagStorageFailed=false;
  const T = k => B[lang][k] || B.en[k] || k;
  function node(tag, content, cls) {
    const el=document.createElement(tag); if(content!==undefined) el.textContent=content; if(cls) el.className=cls; return el;
  }
  function link(url, label) { const a=node('a',label); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; return a; }
  function progress() {
    $('count').textContent=checked.size+' / '+B.items.length;
    $('progress').max=B.items.length; $('progress').value=checked.size;
    $('progress').setAttribute('aria-label',T('bagTitle')+': '+$('count').textContent);
  }
  function drawItems() {
    $('items').replaceChildren();
    for(const [id,en,fil] of B.items) {
      const label=node('label',undefined,'check-item'), input=node('input');
      input.type='checkbox'; input.checked=checked.has(id); input.id='item-'+id;
      input.addEventListener('change', () => {
        input.checked ? checked.add(id) : checked.delete(id);
        bagStorageFailed=!save('checked',[...checked]); progress(); showConnection();
      });
      label.append(input,node('span',lang==='fil'?fil:en)); $('items').append(label);
    }
    progress();
  }
  function drawGuides() {
    $('guideList').replaceChildren(); $('resources').replaceChildren();
    for(const g of B.guides) {
      const [title,bullets]=g[lang]; const art=node('article',undefined,'guide'), ul=node('ul');
      bullets.forEach(b=>ul.append(node('li',b)));
      art.append(node('h3',title),ul,link(B.sources[g.source],T('source'))); $('guideList').append(art);
    }
    for(const r of B.resources) {
      const [name,description]=r[lang]; const art=node('article',undefined,'resource');
      art.append(node('h3',name),node('p',description),link(B.sources[r.source],T('open'))); $('resources').append(art);
    }
  }
  function showConnection() {
    $('connection').textContent=T(navigator.onLine?'online':'offline')+(bagStorageFailed?' • '+T('bagFailed'):'');
    $('offlineStatus').textContent=T(offlineReady?'ready':'notReady');
  }
  function applyLanguage() {
    document.documentElement.lang=lang==='fil'?'fil':'en';
    document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=T(el.dataset.i18n));
    $('language').textContent=lang==='fil'?'English':'Filipino';
    $('language').setAttribute('aria-label',lang==='fil'?'Switch to English':'Lumipat sa Filipino');
    drawItems(); drawGuides(); showConnection();
    $('planStatus').textContent=planMessage?T(planMessage):'';
  }
  $('language').addEventListener('click',()=>{lang=lang==='en'?'fil':'en'; save('language',lang); applyLanguage()});
  $('reset').addEventListener('click',()=>{if(!confirm(T('confirmBag')))return; checked.clear(); bagStorageFailed=!save('checked',[]);drawItems();showConnection()});
  const saved=load('plan',{});
  for(const id of fields) $(''+id).value=typeof saved?.[id]==='string'?saved[id].slice(0,$(id).maxLength):'';
  function currentPlan(){ return Object.fromEntries(fields.map(id=>[id,$(id).value.trim()])); }
  function setPlanMessage(m){planMessage=m;$('planStatus').textContent=T(m)}
  $('planForm').addEventListener('input',()=>setPlanMessage('unsaved'));
  $('planForm').addEventListener('submit',ev=>{ev.preventDefault();setPlanMessage(save('plan',currentPlan())?'saved':'failed')});
  $('clearPlan').addEventListener('click',()=>{
    if(!confirm(T('confirm')))return;
    try {localStorage.removeItem(key+'plan');fields.forEach(id=>$(id).value='');setPlanMessage('cleared')}
    catch {setPlanMessage('clearFailed')}
  });
  $('export').addEventListener('click',()=>{
    const plan=currentPlan(), content=['BAYANI — '+T('planTitle'),T('privateBody'),'',
       ...fields.map(id=>T(id)+': '+(plan[id]||'—'))].join('\n\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
    const a=node('a'); a.href=url; a.download='BAYANI-family-plan.txt'; document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  window.addEventListener('online',showConnection);window.addEventListener('offline',showConnection);
  applyLanguage();
  if('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;showConnection()}).catch(()=>{offlineReady=false;showConnection()});
  }
})();
