const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '../entry.js'), 'utf8');
const original = fs.readFileSync(path.join(__dirname,'fixtures','v1.0.1.entry.js'),'utf8');
let checks = 0;
function test(name, fn) { fn(); checks++; console.log('PASS '+name); }
const slice = src => src.slice(src.indexOf('  var promptGuide = ['),src.indexOf('  function cleanMessageContent('));
function runner(src) {
  const context = {
    generationRound:1, diagnostic:{log(){}},
    sceneSearchTerms(text) {return {terms:['面包店','新品','合作','订单','咖啡','关系']};}
  };
  vm.runInNewContext(slice(src),context);
  return context;
}
const v1 = runner(original), current = runner(code);
const parseGuide = src => vm.runInNewContext(src.slice(src.indexOf('  var promptGuide = ['),src.indexOf('  function priorPrompt('))+'\npromptGuide;');
const shortGuide = parseGuide(code), longGuide = parseGuide(original);
const story = '傍晚，面包店刚打烊，柜台上还放着当天的新款面包。我和店员讨论了新品试吃与附近咖啡馆合作的可能性，店员问我有没有新的主意。';
const context = {
  sceneAnchor:{currentIdentities:['林澄','我'],identityAliases:[],userIdentity:'我'},canonicalNames:['林澄','我'],
  latestMessage:{speaker:'角色「林澄」',content:story},
  recentMessages:[{speaker:'用户角色「我」',content:'我在面包店帮忙制作新款面包，希望与其他店铺合作。'}, {speaker:'角色「林澄」',content:'店员林澄提议先完成当天的订单。'}, {speaker:'用户角色「我」',content:'我询问下周能否举行新品试吃活动。'}],
  conversationMemory:Array.from({length:9},(_,i)=>'回忆'+i+'：和林澄在面包店的工作经历、以前的合作约定，以及想了解附近咖啡馆的事情。'),
  characters:[{name:'林澄',description:'姓名：林澄\n职业：面包店店员\n愿望：希望面包店能获得更多忠实顾客\n关系：与玩家是同事。',personality:'性格：安静可靠、愿意讨论未来。'}],
  userPersona:{name:'我',description:'职业：面包师\n性格：勤快、自主，有实际工作经验。'},
  relevantWorldbookFacts:Array.from({length:8},(_,i)=>({bookId:'work',entryId:i,entry:'面包店制度'+i,names:['面包店'],fact:'世界设定：本地面包店可和附近咖啡馆合作。\n规则：需要先取得店主许可。\n人物关系：合作前需尊重各自工作安排。'})),
  worldbookDiscoveryFacts:Array.from({length:7},(_,i)=>({bookId:'discover',entryId:i,entry:'咖啡馆与其他角色'+i,names:['咖啡馆'],fact:'咖啡馆经营者希望扩大社区活动，并愿意接触附近面包店。'})),
  characterDirectory:[]
};
const oldPack = v1.compactContext(context,[]);
const newPack = {latestMessage:context.latestMessage,recentMessages:context.recentMessages,route:null};
const oldPrompt = v1.buildPrompt(oldPack,[]);
const newPrompt = current.buildPrompt(newPack,[]);
test('original five directions retained',()=> ['交集','线索','抉择','开拓','亲密'].forEach(route=>assert(shortGuide.includes(route))));
test('optional special, scene time, creative worldbuilding and real consent retained',()=> {
  ['特殊','当前','旧记忆','自愿','新机会','5'].forEach(word=>assert(shortGuide.includes(word),word));
});
test('single XML contract and event for reroll',()=>{
  ['<suggestion>','<direction>','<event>','<title>','<draft>'].forEach(tag=>assert(shortGuide.includes(tag),tag));
});
test('director stays within legacy guide length without removing routes',()=>assert(shortGuide.length<=longGuide.length*1.1,`${shortGuide.length}/${longGuide.length}`));
test('latest story scene retained whole',()=> assert.equal(newPack.latestMessage.content,story));
test('short route reads no worldbook, memory or character profiles',()=>assert.doesNotMatch(code,/tavo\.(?:lorebook|memory|character)\./));
test('short exploration requests new discoveries grounded in the scene',()=>assert.match(newPrompt,/打开新局面.*合理的线索或机会/));
test('nominal prompt budget is respected',()=>assert(newPrompt.length<=8000,'new prompt '+newPrompt.length));
test('nominal prompt is smaller than legacy',()=>assert(newPrompt.length<oldPrompt.length,`new ${newPrompt.length} old ${oldPrompt.length}`));
test('re-roll still references only previous event summaries',()=>{
  const previous=[[{direction:'交集',event:'旧合作机会',draft:'旧的完整长文本不要出现在提示词中'}]];
  current.generationRound=3;
  const redo=current.buildPrompt(newPack,previous);
  assert(redo.includes('旧合作机会'));
  assert(!redo.includes('旧的完整长文本'));
  assert(redo.includes('换一批'));
});
test('no additional generation or silent retries introduced',()=>{
  assert.equal((code.match(/aozoraTextApi\.generate\(/g)||[]).length,1);
  assert(code.includes('context: false'));
  assert(!/max_tokens\s*:|reasoning_effort\s*:|thinking\s*:/.test(code));
});
test('only original compass host action remains',()=>{
  const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.json'),'utf8'));
  assert.equal(manifest.contributes.lastMessageActions, undefined);
  assert.equal(manifest.id,'com.aozora.plot-inspiration');
  assert.equal(manifest.version,'4.0.6');
  assert.deepEqual(manifest.entry,['diagnostics.js','dark-seeds.js','heaven-seeds.js','long-core.js','text-api.js','route.js','journal.js','entry.js']);
});
(async()=>{
  const marker='  async function readRecentMessages(followLatest) {';
  const segment=code.slice(code.indexOf(marker),code.indexOf('  async function shortContext(',code.indexOf(marker)));
  const starts=[];
  const testContext={
    target:{chatId:'chat1',messageId:'message3'},
    readStoryMessages(){starts.push('message.find');return Promise.resolve([
      {id:'message1',role:'user',content:'我进入面包店。'},
      {id:'message2',role:'assistant',content:'店员向我打招呼。'},
      {id:'message3',role:'assistant',content:'店员问我要不要试做新面包。'}]);},
    sdkRequest(fn){return fn();},
    tavo:{chat:{current(){starts.push('chat.current');return Promise.resolve({id:'chat1',characters:[]});}}},
    roleLabel(row){return row.role;},
    cleanMessageContent(value){return String(value||'');},
    excerptMessageContent(value){return String(value||'');},
    diagnostic:{log() {}}
  };
  vm.runInNewContext(segment,testContext);
  const promise=testContext.readRecentMessages();
  test('independent message and chat reads launch concurrently',()=>assert.deepEqual(starts,['message.find','chat.current']));
  const result=await promise;
  test('same anchor and chronological story preserved',()=>{
    assert.equal(result.anchorId,'message3');
    assert.equal(result.messages[2].content,'店员问我要不要试做新面包。');
    assert(result.signature.includes('message3'));
  });
  testContext.target.messageId='message2';
  await assert.rejects(testContext.readRecentMessages(),/当前消息已变化/);
  const refreshed=await testContext.readRecentMessages(true);
  test('reopening short exploration can bind to the latest reply',()=>{
    assert.equal(refreshed.anchorId,'message3');
    assert.equal(testContext.target.messageId,'message3');
    assert.match(code,/sceneChanged \? "重新探索" : "↻ 重试"/);
    assert.match(code,/asiFollowLatest === "true"\) \{ refreshForCurrentScene\(true\)/);
  });
  test('stale chat identity still rejected', async()=>{
    const bad={...testContext,target:{chatId:'different',messageId:'message3'}};
    vm.runInNewContext(segment,bad);
    await assert.rejects(bad.readRecentMessages(),/当前对话已变化/);
  });
  console.log(`Passed ${checks} upgrade checks. Original prompt chars ${oldPrompt.length}, new ${newPrompt.length}; guide ${longGuide.length}->${shortGuide.length}. No live model calls.`);
})().catch(e=>{console.error(e);process.exitCode=1;});

const routeSource = fs.readFileSync(path.join(__dirname, '../route.js'), 'utf8');
const generateStart = routeSource.indexOf('      async function generate()');
const landingStart = routeSource.indexOf('      panel.addEventListener("aozora-long-reopened"', generateStart);
const source = routeSource.slice(generateStart, landingStart);
const landing = routeSource.slice(landingStart, routeSource.indexOf(eolMarker(), landingStart));
function eolMarker() { return '    }' + (routeSource.includes('\r\n') ? '\r\n' : '\n') + '    function close()'; }
for (const [route, draft, expected] of [[{title:'当前长线'}, {}, 'detail'], [null, {routes:[]}, 'results'], [null, {}, 'input']]) {
  const visits = [];
  let reopen;
  const context = { state: {route}, draft, pending: false, panel: {addEventListener(name, handler) { reopen = handler; }},
    detail(current, scroll, active, origin) { assert.equal(current, route); assert.equal(origin, 'results'); assert.equal(active, true); visits.push('detail'); },
    results() { visits.push('results'); }, input() { visits.push('input'); } };
  vm.runInNewContext(landing, context);
  assert.deepEqual(visits, [expected]);
  reopen();
  assert.deepEqual(visits, route ? [expected, 'detail'] : [expected]);
  context.pending = true;
  reopen();
  assert.equal(visits.length, route ? 2 : 1);
}
const calls = [], errors = [], saved = [];
let latest = 'first', changeDuringRequest = true;
const state = {
  pending: false, panel: { open: true, isConnected: true },
  acquire: () => () => {}, status: {}, view: 'results', exploreOrigin: null, results() {}, input() {},
  exploration(message) { if (message) errors.push(message); }, wish: { value: '' }, candidates: () => [],
  history: [], seedRound: 0, bookCache: {}, state: {}, target: { chatId: 'chat1' }, page: 0, hiddenView: false,
  restoreRouteShell() {},
  tavo: { variable: { set: async (key, history) => saved.push(history) } }, historyKey: 'routes',
  aozoraLongCore: {
    uniqueRoutes: x => x,
    prepare: async target => {
      assert.equal(target.messageId, undefined);
      calls.push(latest);
      target.messageId = latest;
      return { anchorId: latest, signature: latest };
    },
    snapshot: async target => {
      assert.equal(target.messageId, undefined);
      return { anchorId: latest, signature: latest };
    },
    parse: () => ({ routes: [{}] })
  },
  aozoraTextApi: { generate: async () => {
    if (changeDuringRequest) latest = 'second';
  } }
};
vm.runInNewContext(source, state);
(async () => {
  await state.generate();
  assert.equal(saved.length, 0);
  assert.match(errors[0], /剧情已经变化/);
  changeDuringRequest = false;
  await state.generate();
  assert.deepEqual(calls, ['first', 'second']);
  assert.equal(saved.length, 1);
  assert.equal(state.target.messageId, undefined);
  console.log('PASS long exploration discards stale results and retries on the latest reply');
})().catch(error => { console.error(error); process.exitCode = 1; });
