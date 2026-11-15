const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');
const code = readFileSync(require('node:path').join(__dirname, '../analytics.js'), 'utf8');
const consentKey = 'uply.websiteAnalyticsConsent.v1';
const sessionKey = 'uply.websiteAnalyticsSession.v1';
function boot(options = {}) {
  const requests = [], handlers = {};
  function element() {
    return {hidden: false, disabled: false, handlers: {}, children: {}, addEventListener(k, fn) {this.handlers[k] = fn;}, setAttribute() {}, appendChild() {}, focus() {}, querySelector(k) {return this.children[k] ||= element();}};
  }
  const body = element(), footer = element(), nodes = [];
  const store = entries => ({data: new Map(entries), getItem(k) {if(options.blockStorage) throw Error('blocked');return this.data.get(k) ?? null;}, setItem(k,v) {if(options.blockStorage) throw Error('blocked');this.data.set(k,v);}, removeItem(k) {if(options.blockStorage) throw Error('blocked');this.data.delete(k);}});
  const localStorage = store(options.consent ? [[consentKey,options.consent]] : []);
  const sessionStorage = options.sessionStorage || store([]);
  const window = {localStorage,sessionStorage,addEventListener(k,fn) {handlers[k]=fn;}};
  const document = {body, referrer: options.referrer || '',createElement() {const e=element();nodes.push(e);return e;},querySelector() {return footer;}};
  const location = {hostname: options.hostname || 'abdulrehman4438.github.io', origin:'https://abdulrehman4438.github.io',pathname:options.path || '/uply-legal/',search:options.query || ''};
  const navigator = {globalPrivacyControl:options.gpc,doNotTrack:options.dnt};
  vm.runInNewContext(code,{window,document,location,navigator,crypto:{randomUUID},URL,URLSearchParams,Date,fetch(url,init) {requests.push({url,init,payload:JSON.parse(init.body)});return options.failNetwork ? Promise.reject(Error('offline')) : Promise.resolve({ok:true});}});
  return {requests,handlers,localStorage,sessionStorage,allow:()=>nodes[0].querySelector('[data-analytics="allow"]').handlers.click(),deny:()=>nodes[0].querySelector('[data-analytics="deny"]').handlers.click(),panel:nodes[0]};
}
let tests=0;
function test(name,fn){fn();tests++;console.log('PASS',name);}
test('no pre-consent requests or measurement identifier',()=>{const b=boot();assert.equal(b.requests.length,0);assert.equal(b.sessionStorage.data.size,0);b.handlers['uply:analytics']({detail:{name:'app_store_click'}});assert.equal(b.requests.length,0);});
test('opt-in captures cleaned pageview and outbound click with keepalive',()=>{const b=boot({query:'?utm_source=google&utm_campaign=alarm-test&email=secret@example.com#token',referrer:'https://google.com/search?q=private'});b.allow();b.handlers['uply:analytics']({detail:{name:'app_store_click',placement:'hero',email:'secret@example.com'}});assert.equal(b.requests.length,2);assert.equal(b.requests[0].payload.event,'$pageview');const p=b.requests[1].payload.properties;assert.equal(p.source,'google');assert.equal(p.utm_campaign,'alarm-test');assert.equal(p.surface,'website');assert.equal(p.$process_person_profile,false);assert.equal(p.$geoip_disable,true);assert.equal(p.$current_url,'https://abdulrehman4438.github.io/uply-legal/');assert.equal(b.requests[1].init.keepalive,true);assert.equal(b.requests[1].init.credentials,'omit');assert.equal(b.requests[1].init.referrerPolicy,'no-referrer');assert(!JSON.stringify(b.requests).includes('secret@example.com'));});
test('revocation stops collection and clears measurement identifier',()=>{const b=boot({consent:'granted'});b.deny();b.handlers['uply:analytics']({detail:{name:'app_store_click'}});assert.equal(b.requests.length,1);assert.equal(b.sessionStorage.data.has(sessionKey),false);assert.equal(b.localStorage.getItem(consentKey),'denied');});
test('GPC and DNT override previous approval and new approval',()=>{for(const o of [{gpc:true},{dnt:'1'}]){const b=boot({...o,consent:'granted'});b.allow();assert.equal(b.requests.length,0);}});
test('denied consent and local preview do not emit events',()=>{for(const o of [{consent:'denied'},{hostname:'localhost',consent:'granted'}])assert.equal(boot(o).requests.length,0);});
test('storage denial and failed network never break opt-in or click handler',()=>{const b=boot({blockStorage:true,failNetwork:true});assert.doesNotThrow(()=>{b.allow();b.handlers['uply:analytics']({detail:{name:'app_store_click',placement:'closing'}});b.deny();});});
test('attribution survives page navigation in same opted-in tab',()=>{const first=boot({consent:'granted',query:'?utm_source=chatgpt&utm_medium=referral'});const second=boot({consent:'granted',path:'/uply-legal/pushup-alarm.html',sessionStorage:first.sessionStorage,referrer:'https://abdulrehman4438.github.io/uply-legal/'});const p=second.requests[0].payload;assert.equal(p.distinct_id,first.requests[0].payload.distinct_id);assert.equal(p.properties.source,'chatgpt');assert.equal(p.properties.landing_page,'/uply-legal/');});
test('30-minute window rotates identifier',()=>{const first=boot({consent:'granted'});const saved=JSON.parse(first.sessionStorage.getItem(sessionKey));saved.started=Date.now()-1800001;first.sessionStorage.setItem(sessionKey,JSON.stringify(saved));const second=boot({consent:'granted',sessionStorage:first.sessionStorage});assert.notEqual(first.requests[0].payload.distinct_id,second.requests[0].payload.distinct_id);});
test('unknown events and sensitive campaign strings are not forwarded',()=>{const b=boot({consent:'granted',query:'?utm_source=user@example.com&utm_content=https://private.test/token'});b.handlers['uply:analytics']({detail:{name:'arbitrary',token:'private'}});assert.equal(b.requests.length,1);assert.equal(b.requests[0].payload.properties.utm_source,undefined);assert.equal(b.requests[0].payload.properties.utm_content,undefined);});
test('cross-tab revocation stops future collection',()=>{const b=boot({consent:'granted'});b.handlers.storage({key:consentKey,newValue:'denied'});b.handlers['uply:analytics']({detail:{name:'app_store_click'}});assert.equal(b.requests.length,1);});
console.log(`${tests} privacy/attribution checks passed`);
