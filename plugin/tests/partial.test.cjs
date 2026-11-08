const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const code = fs.readFileSync(path.join(__dirname, '..', 'entry.js'), 'utf8');
const parserStart = code.indexOf('  function cleanText(');
const parserEnd = code.indexOf('  async function stillBound(', parserStart);
const generateStart = code.indexOf('  async function generateOptions(');
const generateEnd = code.indexOf('  async function refreshForCurrentScene(', generateStart);
assert(parserStart > 0 && parserEnd > parserStart && generateStart > parserEnd && generateEnd > generateStart);
const source = code.slice(parserStart, parserEnd) + '\n' + code.slice(generateStart, generateEnd);
const directions = ['交集', '线索', '抉择', '开拓', '亲密'];
const block = (direction, i, draft = `另一位角色发来关于第${i}项合作的邀请，我决定问清楚事情。`) =>
  `<suggestion><direction>${direction}</direction><event>新的邀请${i}</event><title>新事件${i}</title><draft>${draft}</draft></suggestion>`;
let checks=0;
function test(label, fn) { checks++; return Promise.resolve().then(fn).then(() => console.log('PASS '+label)); }
function create(raw) {
  const seen={rendered:null, retry:null, requests:0, notes:[], logs:[], outcomes:[]};
  const scope={
    Date, String, console:{info(){}}, setTimeout, Promise,
    busy:false, items:[], refreshing:false, actions:{hidden:true},
    generatedContextSignature:null, generatedSceneSignature:'', generationRound:0,
    preparedSuggestions:null, target:{chatId:'chat1', messageId:'m3'},
    suggestionHistory:[], boundMessageId:'', regenerateLabel:'',
    diagnostic:{log:(k,detail)=>seen.logs.push([k,detail]),hasRun:()=>true,endRun:v=>seen.outcomes.push(v),beginRun:()=>{},error:e=>({message:e.message})},
    isCurrentView:()=>true, setRegenerateBusy:()=>{}, setPanelNote:s=>seen.notes.push(s), setStatus:()=>{},
    syncSuggestionScene:()=>{}, clearOptions:()=>{}, stillBound:async()=>true,
    compactContext:()=>({}), buildPrompt:()=> 'test',promptGuide:'guide',lastWorldbookStats:{},
    sdkRequest:async fn=>fn(),tavo:{generate:async()=>{seen.requests++;return raw;}},
    compareSuggestionBatch:()=>({overlap:0,repeated:false}),
    renderOptions:items=>{seen.rendered=items;scope.items=items;},
    rememberSuggestions:()=>{},root:{isConnected:true,closest:()=>null,querySelector:()=>null},
    showRetry:(text,note)=>{seen.retry=[text,note]},relayout:()=>{},
  };
  vm.createContext(scope);vm.runInContext(source,scope);
  return {scope,seen,run:()=>scope.generateOptions({anchorId:'m3',signature:'s1'},{user:'a'},Date.now())};
}
(async()=>{
  await test('three complete XML options display successfully, despite missing two directions',async()=>{
    const {run,seen}=create(directions.slice(0,3).map((r,i)=>block(r,i)).join(''));
    await run(); assert.equal(seen.rendered.length,3);assert.equal(seen.retry,null);assert.equal(seen.requests,1);
    assert(seen.logs.find(([k])=>k==='generation.completeness')[1].acceptedPartial);
  });
  await test('one fully parsed option is enough; no extra AI retry',async()=>{
    const {run,seen}=create(block('线索',0));await run();assert.equal(seen.rendered.length,1);assert.equal(seen.requests,1);
  });
  await test('four complete options remain when fifth wrapper is truncated',async()=>{
    const {run,seen}=create(directions.slice(0,4).map((r,i)=>block(r,i)).join('')+'<suggestion><direction>亲密</direction><draft>我');
    await run();assert.equal(seen.rendered.length,4);assert.equal(seen.retry,null);
  });
  await test('one valid special direction is displayed without requiring five ordinary ones',async()=>{
    const {run,seen}=create(block('特殊',0));await run();assert.equal(seen.rendered.length,1);assert.equal(seen.rendered[0].direction,'特殊');
  });
  await test('invalid/empty cards are filtered; valid cards survive',async()=>{
    const {run,seen}=create(block('交集',0)+block('线索',1,'待补充')+block('抉择',2,''));
    await run();assert.equal(seen.rendered.length,1);
  });
  await test('empty return still reports a failure instead of rendering an empty list',async()=>{
    const {run,seen}=create('<suggestion><direction>交集</direction><draft>待补充</draft></suggestion>');
    await run();assert.equal(seen.rendered,null);assert(seen.retry && seen.retry[0].includes('生成失败'));assert.equal(seen.requests,1);
  });
  await test('unclosed XML with no finished cards is not treated as a complete suggestion',async()=>{
    const {run,seen}=create('<suggestion><direction>交集</direction><draft>我');
    await run();assert.equal(seen.rendered,null);assert(seen.retry);
  });
  await test('five directions still work as before',async()=>{
    const {run,seen}=create(directions.map((r,i)=>block(r,i)).join(''));await run();assert.equal(seen.rendered.length,5);assert.equal(seen.retry,null);
  });
  console.log(`Passed ${checks} partial-result integration checks, no live model requests.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
