const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '..', 'entry.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));

assert.equal(manifest.version, '1.0.11');
assert.equal(manifest.id, 'com.aozora.plot-inspiration');
assert.equal(manifest.contributes.lastMessageActions.length, 1);
assert.equal(manifest.contributes.lastMessageActions[0].id, 'open-inspiration');
assert.equal(Object.prototype.hasOwnProperty.call(manifest.contributes, 'inputActions'), false);
assert(!/prefetch|autoPrefetch|预探索|onInputAction|inputActions/i.test(code), 'all preloading implementation removed');
assert.equal((code.match(/tavo\.generate\(/g) || []).length, 1);
assert(code.includes('context: false'));
assert(code.includes('tavo.plugin.onLastMessageAction("open-inspiration"'));
console.log('PASS manifest: only message action, no plus menu or automatic model calls');

const actions = new Map();
const hooks = new Map();
let opens = 0, disposals = 0;
const scope = {
  diagnostic: {log(){},flush(){}, error(e){return e}},
  tavo: {plugin: {onLastMessageAction(name, fn){actions.set(name,fn)},on(name,fn){hooks.set(name,fn)}}},
  register(name,fn){fn()},
  openCompass(){opens++},
  runAction(){opens++},
  cleanMessageContent(text){return String(text||'')},
  disposeActive(){disposals++},
  active: {target:{chatId:'c1',messageId:'m1',latestContent:'剧情正文'}}
};
const registrationStart = code.indexOf('  register("last-message", function () {');
const registrationEnd = code.indexOf('  function initialize(root, target, dismiss, expandForContent, relayout) {', registrationStart);
assert(registrationStart > 0 && registrationEnd > registrationStart);
vm.createContext(scope);
vm.runInContext(code.slice(registrationStart, registrationEnd), scope);
assert.equal(actions.size, 1);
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
actions.get('open-inspiration')({chatId:'c1',messageId:'m1'});
assert.equal(opens, 1, 'clicking the message action opens the compass');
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
assert(starts.includes('return refreshForCurrentScene();'));
console.log('PASS manual startup: original refresh path only');
