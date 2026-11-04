const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const repo=path.resolve(__dirname,'..'); const output=path.join(repo,'test-results');fs.mkdirSync(output,{recursive:true});
const branches=[
 {title:'守住海湾',change:'从眼前散步逐渐走向保护海湾市集，与居民一起争取公共空间。',basis:'当前已有海边邀请和海湾市集，世界书说明码头更新引发居民争议。',development:['先了解摊主的顾虑','决定如何参与居民与建设方的协商'],cost:'需要投入时间，也可能与支持建设的朋友产生分歧。',draft:'我问她：“晚上去海边时，顺便看看市集怎么样？我想听听那边最近的变化。”'},
 {title:'舞台另一面',change:'从市民歌唱赛认识不同立场的人，逐渐追查比赛资源分配的问题。',basis:'近期正文提到市民歌唱赛，作为可选探索，不代表已报名。',development:['询问海选的参与方式','在接触中选择公平与机会之间的立场'],cost:'可能错过现成机会，还会卷入不熟悉的人际关系。',draft:'我问她：“你听说今晚的歌唱赛了吗？我们路过时先看看，暂时不报名。”'},
 {title:'一起慢下来',change:'通过共同的小计划逐渐改变彼此生活节奏，发展稳定而有边界的陪伴。',basis:'她此前邀请海边散步，当前捧着热饮站在门边，适合先询问想法。',development:['从一次散步听她谈近况','协商能长期坚持的共同安排'],cost:'需要持续付出，也要接受彼此对亲近程度的不同期待。',draft:'我看向她：“今晚你最想怎么过？我想先听听你的打算。”'}
];
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="background:#14151b"></body>');
 await page.evaluate(()=>{
  window.store={};window.calls=0;window.prompts=[];window.input='原有输入';window.handlers={};window.memoryCalls=0;window.actions={};window.toasts=[];
  window.chat={id:9,characters:[{id:11,name:'苏柚宁'}],persona:{id:1,name:'青空'},lorebooks:[{id:9}]};
  window.rows=[{id:1,role:'user',content:'我们可以去海边。'},{id:2,role:'assistant',characterId:11,content:'傍晚，苏柚宁捧着热饮站在门边，问我今晚想去哪。'}];
  window.tavo={utils:{toast:async text=>window.toasts.push(text)},plugin:{onLastMessageAction(id,cb){window.actions[id]=cb;},on(n,cb){window.handlers[n]=cb;},config:{get(){return null;}}},
   ui:{getInsets(){return{topBar:64,bottomInput:88}},onInsetsChanged(){return()=>{}}},
   variable:{get:async(k,s)=>window.store[s+':'+k],set:async(k,v,s)=>{window.store[s+':'+k]=v;}},
   chat:{current:async()=>window.chat},message:{find:async()=>window.rows},
   character:{get:async()=>({id:11,name:'苏柚宁',description:'姓名：苏柚宁\n\n年龄：26\n\n苏柚宁关心海湾居民。',personality:'温和但有主见。'})},persona:{get:async()=>({name:'青空',description:'成年玩家'})},
   memory:{current:async()=>{window.memoryCalls++;return{enabled:true,memories:['青空曾说希望帮助海湾居民，但尚未行动。']};}},
   lorebook:{get:async()=>({id:9,name:'星澜',entries:[{id:1,name:'海湾市集',keys:['海湾','海边','码头'],content:'海湾市集附近的码头更新引发居民争议。',enabled:true},{id:2,name:'歌唱赛',keys:['歌唱赛'],content:'市民歌唱赛今晚开放报名。',enabled:true}]})},
   input:{get:async()=>window.input,append:async text=>{window.input+=text;}},
   generate:(prompt,options)=>{window.calls++;window.prompts.push({prompt,options});return new Promise(resolve=>window.finish=resolve);}
  };
 });

 const manifest=JSON.parse(fs.readFileSync(repo+'/plugin/manifest.json'));assert.equal(manifest.contributes.lastMessageActions.length,2);assert(!manifest.contributes.settings);
 for(const file of manifest.entry)await page.addScriptTag({content:fs.readFileSync(repo+'/plugin/'+file,'utf8')});
 const event={chatId:9,messageId:2};
 await page.evaluate(e=>window.actions['open-long'](e),event);await page.waitForFunction(()=>!document.querySelector('.pc-start').disabled);assert.equal(await page.evaluate(()=>window.calls),0);assert.equal(await page.evaluate(()=>document.activeElement.tagName),'DIALOG');
 await page.getByRole('button',{name:'人物关系',exact:true}).click();assert((await page.locator('textarea').inputValue()).includes('保持各自的边界'));assert.equal(await page.evaluate(()=>window.calls),0);await page.locator('textarea').fill('');
 for(const width of [1440,768,390]){await page.setViewportSize({width,height:900});await page.screenshot({path:output+'/长线输入_'+width+'.png'});if(width===1440)fs.writeFileSync(output+'/长线输入预览.html',await page.content());}
 await page.evaluate(e=>window.actions['open-instant'](e),event);await page.waitForFunction(()=>window.calls===1);await page.screenshot({path:output+'/原版加载_390.png'});assert.equal(await page.evaluate(()=>window.memoryCalls),0);
 await page.evaluate(e=>window.actions['open-long'](e),event);assert.equal(await page.evaluate(()=>window.calls),1);assert.equal(await page.locator('h1').innerText(),'即时罗盘');assert((await page.evaluate(()=>window.toasts.at(-1))).includes('即时罗盘'));
 const shortItems=['我问她，手里的热饮是什么口味。','我问她今天过得怎么样，想先听听她自己的感受。','我提议先坐一会儿，不急着决定今晚去哪。','我看向窗外，问她今晚还想不想去海边。','我笑着看向她，等她先开口。'].map((draft,i)=>({title:['聊聊热饮','问候近况','慢慢决定','海边邀约','等你开口'][i],draft}));const shortRaw=shortItems.map(x=>'<suggestion><title>'+x.title+'</title><draft>'+x.draft+'</draft></suggestion>').join('');
 const specialRaw='<suggestion><direction>特殊</direction><title>再靠近一点</title><draft>我轻声问她，是否愿意再靠近一点，等她明确回应。</draft></suggestion>';
 const parserChecks=await page.evaluate(({normal,special})=>{const full=aozoraShortCore.parse(normal+special);let incomplete=false;try{aozoraShortCore.parse(normal.split('</suggestion>').slice(0,4).join('</suggestion>')+'</suggestion>'+special);}catch(_){incomplete=true;}return {count:full.length,special:full[5].direction,incomplete};},{normal:shortRaw,special:specialRaw});assert.equal(parserChecks.count,6);assert.equal(parserChecks.special,'特殊');assert(parserChecks.incomplete);
 await page.locator('.pc-hide').click();await page.evaluate(raw=>window.finish(raw),shortRaw);await page.waitForFunction(()=>document.querySelectorAll('.pc-option').length===5);assert.equal(await page.locator('dialog').evaluate(x=>x.open),true);
 for(const width of [1440,768,390]){await page.setViewportSize({width,height:900});await page.screenshot({path:output+'/即时结果_'+width+'.png'});if(width===1440)fs.writeFileSync(output+'/即时预览.html',await page.content());const b=await page.locator('dialog').boundingBox();assert(b.x>=0&&b.x+b.width<=width+1);assert.equal(await page.locator('.pc-body').evaluate(x=>x.scrollWidth>x.clientWidth+1),false);}
 await page.locator('.pc-copy').first().click();await page.waitForFunction(()=>window.input.includes('热饮是什么口味'));assert((await page.evaluate(()=>window.input)).startsWith('原有输入\n\n'));assert.equal(await page.locator('dialog').evaluate(x=>x.open),false);
 await page.evaluate(e=>window.actions['open-long'](e),event);assert.equal(await page.evaluate(()=>window.calls),1);assert.equal(await page.locator('textarea').inputValue(),'');
 await page.locator('.pc-start').click();await page.waitForFunction(()=>window.calls===2);const prompt=await page.evaluate(()=>window.prompts[1]);assert(prompt.prompt.includes('玩家希望（可为空）：""'));assert.equal(prompt.options.context,false);assert(await page.evaluate(()=>window.memoryCalls)>0);
 await page.evaluate(e=>window.actions['open-instant'](e),event);assert.equal(await page.locator('h1').innerText(),'长线罗盘');assert.equal(await page.evaluate(()=>window.calls),2);
 await page.locator('.pc-hide').click();await page.evaluate(raw=>window.finish(raw),JSON.stringify({branches}));await page.waitForFunction(()=>document.querySelectorAll('.pc-option').length===3);assert.equal(await page.locator('dialog').evaluate(x=>x.open),true);
 await page.getByRole('button',{name:'记为探索意向'}).first().click();await page.waitForFunction(()=>window.store['chat:aozoraCompass.longIntentV1']);assert.equal(await page.evaluate(()=>window.store['chat:aozoraCompass.longIntentV1'].status),'unrealized-player-intent');
 await page.locator('.pc-copy').first().click();await page.waitForFunction(()=>!document.querySelector('dialog').open);await page.evaluate(e=>window.actions['open-long'](e),event);assert.equal(await page.locator('dialog').evaluate(x=>x.open),true);
 for(const width of [1440,768,390]){await page.setViewportSize({width,height:900});await page.locator('.pc-body').evaluate(x=>x.scrollTop=0);await page.screenshot({path:output+'/长线结果_'+width+'.png'});if(width===1440)fs.writeFileSync(output+'/长线结果预览.html',await page.content());assert.equal(await page.locator('.pc-body').evaluate(x=>x.scrollWidth>x.clientWidth+1),false);}
 await page.locator('.pc-edit').click();await page.locator('textarea').fill('希望逐渐探索码头的变化。');await page.locator('.pc-start').click();await page.waitForFunction(()=>window.calls===3);assert((await page.evaluate(()=>window.prompts[2].prompt)).includes('希望逐渐探索码头'));assert((await page.evaluate(()=>window.prompts[2].prompt)).includes('unrealized-player-intent'));
 await page.evaluate(()=>window.finish('{"branches":[]}'));await page.waitForFunction(()=>!document.querySelector('.pc-reroll').disabled);assert.equal(await page.locator('.pc-option').count(),3);assert((await page.locator('.pc-status').innerText()).includes('上一批结果已保留'));assert.equal(await page.evaluate(()=>window.calls),3);
 await page.locator('.pc-intent button').click();await page.waitForFunction(()=>window.store['chat:aozoraCompass.longIntentV1']===null);
 await page.evaluate(e=>window.actions['open-instant'](e),event);assert.equal(await page.locator('.pc-option').count(),5);assert.equal(await page.evaluate(()=>window.calls),3);
 await page.evaluate(()=>{window.originalAppend=window.tavo.input.append;window.tavo.input.append=async()=>{throw Error('模拟填入失败');};});await page.locator('.pc-copy').first().click();assert.equal(await page.locator('dialog').evaluate(x=>x.open),true);assert((await page.locator('.pc-status').innerText()).includes('模拟填入失败'));await page.evaluate(()=>window.tavo.input.append=window.originalAppend);
 await page.evaluate(()=>window.rows.push({id:3,role:'assistant',characterId:11,content:'故事已经改变'}));await page.locator('.pc-copy').first().click();assert((await page.locator('.pc-status').innerText()).includes('变化'));
 await page.evaluate(()=>window.handlers['chat:closed']());assert.equal(await page.locator('dialog').count(),0);
 await page.evaluate(()=>window.actions['open-instant']({chatId:9,messageId:3}));await page.waitForFunction(()=>window.calls===4);await page.evaluate(()=>window.handlers['chat:closed']());await page.evaluate(()=>window.actions['open-long']({chatId:9,messageId:3}));assert.equal(await page.locator('dialog').count(),0);assert.equal(await page.evaluate(()=>window.calls),4);
 await page.evaluate(async raw=>{window.finish(raw);await new Promise(resolve=>setTimeout(resolve,20));},shortRaw);assert.equal(await page.locator('dialog').count(),0);await page.evaluate(()=>window.actions['open-long']({chatId:9,messageId:3}));await page.waitForFunction(()=>!document.querySelector('.pc-start').disabled);assert.equal(await page.evaluate(()=>window.calls),4);assert.deepEqual(errors,[]);
 await page.evaluate(()=>window.actions['open-instant']({chatId:9,messageId:3}));await page.waitForFunction(()=>window.calls===5);await page.evaluate(raw=>window.finish(raw),shortRaw+specialRaw);await page.waitForFunction(()=>document.querySelectorAll('.pc-option').length===6);assert.equal(await page.locator('.asi-option-special').count(),1);assert.equal(await page.locator('.asi-option-special .asi-direction').innerText(),'特殊走向');await page.locator('.asi-option-special').scrollIntoViewIfNeeded();await page.screenshot({path:output+'/特殊走向_390.png'});
 fs.writeFileSync(output+'/自动验证.json',JSON.stringify({twoDistinctEntries:true,instantStartsOnClick:true,longOpensWithoutGeneration:true,longEmptyAndCustomWish:true,mutualExclusionBothDirections:true,leaseSurvivesChatClose:true,lateResultDoesNotReopen:true,hiddenCompletionReopens:true,independentResults:true,shortExcludesMemory:true,intentIsNotHistory:true,copyDoesNotSend:true,staleCopyBlocked:true,incompleteKeepsPrevious:true,noAutoRetry:true,widths:[1440,768,390]},null,2));console.log('PASS two-compass flow, mutual exclusion, lease lifecycle, results, copy, intent and responsive views');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
