const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '..', 'entry.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));

assert.equal(manifest.version, '4.0.7');
assert.equal(manifest.id, 'com.aozora.plot-inspiration');
assert.equal(manifest.contributes.lastMessageActions, undefined);
assert.equal(Object.prototype.hasOwnProperty.call(manifest.contributes, 'inputActions'), false);
assert(!/prefetch|autoPrefetch|预探索|onInputAction|inputActions/i.test(code), 'all preloading implementation removed');
assert.equal((code.match(/tavo\.generate\(/g) || []).length, 1);
assert(code.includes('context: false'));
console.log('PASS manifest: only message action, no plus menu or automatic model calls');

const actions = new Map();
const hooks = new Map();
const domEvents = new Map();
let opens = 0, disposals = 0;
const scope = {
  document: {addEventListener(name,fn){domEvents.set(name,fn)}},
  createCompassShell() {},
  aozoraRoute: {mount(){return async function(){}},guidance:async()=>""},
  diagnostic: {log(){},flush(){}, error(e){return e}},
  tavo: {plugin: {onLastMessageAction(name, fn){actions.set(name,fn)},on(name,fn){hooks.set(name,fn)}}},
  register(name,fn){fn()},
  openCompass(){opens++},
  runAction(){opens++},
  cleanMessageContent(text){return String(text||'')},
  disposeActive(){disposals++},
  active: {target:{chatId:'c1',messageId:'m1',latestContent:'剧情正文'}}
};
const registrationStart = code.indexOf('  var sceneGeneration = null;');
const registrationEnd = code.indexOf('  function initialize(root, target, dismiss, expandForContent, relayout) {', registrationStart);
assert(registrationStart > 0 && registrationEnd > registrationStart);
vm.createContext(scope);
vm.runInContext(code.slice(registrationStart, registrationEnd), scope);
assert.equal(actions.size, 0);
assert.equal(opens, 0, 'registering actions must not open compass');
hooks.get('chat:updated')({});
assert.equal(opens, 0);
assert.equal(disposals, 0);
hooks.get('message:changed')({change:'added',chatId:'c1',message:{id:'m1',role:'assistant',content:'剧情正文'}});
assert.equal(opens, 0, 'story events must not generate');
// metadata update for same story should not interrupt the user's open panel
hooks.get('message:changed')({change:'updated',chatId:'c1',message:{id:'m1',role:'assistant',content:'剧情正文'}});
assert.equal(disposals, 0);
hooks.get('message:changed')({change:'updated',chatId:'c1',message:{id:'m1',role:'assistant',content:'更新后的剧情'}});
assert.equal(disposals, 1, 'real story revision invalidates previous panel');
assert.equal(opens, 0, 'revision must not pre-generate');
domEvents.get('aozora-compass-short')();
assert.equal(opens, 1, 'clicking the inline short action opens the compass');
console.log('PASS event integration: no unsolicited requests; manual action opens; metadata harmless');

const layoutStart = code.indexOf('    function layout(insets) {');
const layoutEnd = code.indexOf('    function onResize() {', layoutStart);
const dialog = {isConnected:true,dataset:{asiPending:'false',asiFailure:'false'},style:{},open:true,getBoundingClientRect(){return {height:140}}};
const layoutScope = {
  dialog, currentInsets:null, lastBounds:'',content:{querySelector(){return null}},
  window:{innerHeight:900},document:{documentElement:{clientHeight:900}},
  isFinite,Number,Math,diagnostic:{log(){}},expandedForContent:false
};
vm.createContext(layoutScope);
vm.runInContext(code.slice(layoutStart,layoutEnd),layoutScope);
layoutScope.layout({topBar:60,bottomInput:90});
const top1=dialog.style.top,max1=dialog.style.maxHeight;
layoutScope.layout({topBar:60,bottomInput:410});
assert.equal(dialog.style.top,top1);
assert.equal(dialog.style.maxHeight,max1);
console.log('PASS layout: text-area height does not shift or shrink the dialog');

const begin = code.indexOf('  return { isCurrentView: isCurrentView, handleClick: handleClick, endTrace:');
const end = code.indexOf('\n  }\n})();',begin);
assert(begin>0&&end>begin);
const starts = code.slice(begin,end);
assert(!starts.includes('backgroundPrefetch'));
assert(starts.includes('return refreshForCurrentScene(target.followLatest);'));
console.log('PASS manual startup: original refresh path only');


(async function checkThoughts() {
  const values = new Map();
  let body = '小林挥了挥手。', calls = 0;
  scope.tavo.chat = {current: async () => ({id:'c1', persona:{name:'玩家'}})};
  scope.tavo.message = {find: async () => [{id:'m1',role:'assistant',content:body}]};
  scope.tavo.variable = {get:async key => values.get(key),set:async (key,value)=>values.set(key,value)};
  scope.aozoraTextApi = {generate:async () => { calls++; return '[{"name":"小林","text":"明天还能再见吗？"}]'; }};
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../journal.js'),'utf8'),scope);
  const injected = [];
  await hooks.get('generation:prepare')({chatId:'c1',addContext:x=>injected.push(x)});
  assert.match(injected[0].text,/周边见闻/);
  assert(hooks.has('generation:success'));
  const readiness = [];
  scope.tavo.plugin.emit = (name, value) => { if (name === 'compass-scene-state') readiness.push(value.ready); };
  hooks.get('compass-scene-request')();
  hooks.get('generation:success')({chatId:'c1'});
  assert.deepEqual(readiness, [false]);
  hooks.get('message:changed')({chatId:'c1',change:'added',message:{id:'u2',role:'user'}});
  assert.deepEqual(readiness, [false]);
  hooks.get('message:changed')({chatId:'c1',change:'updated',message:{id:'m1',role:'assistant',content:'最终回复'}});
  assert.deepEqual(readiness, [false,true]);
  await hooks.get('generation:prepare')({chatId:'c1',generationId:'stopped',addContext(){}});
  hooks.get('generation:cancelled')({chatId:'c1',generationId:'stopped',partial:true});
  assert.equal(readiness.at(-1),false);
  hooks.get('message:changed')({chatId:'c1',change:'added',message:{id:'m2',role:'assistant',content:'半截回复'}});
  assert.equal(readiness.at(-1),true);
  assert.equal(calls,0);
  const target = await scope.aozoraJournal.scene('c1');
  assert.equal(calls,0);
  const request = () => scope.aozoraJournal.explore('c1',target);
  await Promise.all([request(),request()]);
  assert.equal((await request())[0].name,'小林');
  assert.equal(calls,1);
  body = '房间只剩下玩家。';
  const reroll = await scope.aozoraJournal.scene('c1');
  assert.notEqual(target.key,reroll.key);
  scope.aozoraTextApi.generate = async () => { calls++; return '[]'; };
  await scope.aozoraJournal.explore('c1',reroll);
  await scope.aozoraJournal.explore('c1',reroll);
  assert.equal(calls,2);
  console.log('PASS manual thoughts, duplicate clicks, saved result, reroll and empty cast');
})().catch(error=>{console.error(error);process.exitCode=1;});
