const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,c,p,errs,nav,shot}=await L.open();
// Build real data in the previous version
const o=await c.newPage();await o.goto(L.OLD);await o.click('main >> text=Load sample data');await o.waitForSelector('.story');
const old=await o.evaluate(()=>{const s=storyById('sample-2');s.sample=false;s.title='My edited story';db.stories.push({id:'mine',title:'My own story',situation:'x',action:'y',result:'z',tags:['Conflict'],createdAt:1,updatedAt:2,sample:false});
 db.attempts.push({id:'r1',storyId:'sample-1',title:'Saved a client',question:'',tag:'',reference:'ref',date:Date.now()-5e3,durationSec:30,transcript:'um I led it',ignored:[],sample:false,kind:'coach',pauses:null},{id:'r2',storyId:'mine',title:'My own story',question:'',tag:'',reference:'ref',date:Date.now(),durationSec:33,transcript:'I led it like well',ignored:[9],sample:false,kind:'ceo',pauses:[{word:3,sec:1.2}]});save();return localStorage.getItem(KEY)});
const oldM=await o.evaluate(()=>db.attempts.map(x=>[x.id,Analysis.analyze(x),x.kind==='ceo'&&Ceo.analyze(x)]).map(x=>JSON.stringify(x)));
const [od]=await Promise.all([o.waitForEvent('download'),(async()=>{await o.click('#menu summary');await o.click('text=Download a backup')})()]);await od.saveAs(L.S+'/old.json');
await p.goto(L.U);await p.evaluate(x=>localStorage.setItem('story-bank-v1',x),old);await p.reload();
a.equal(await p.title(),'Your Friend, Speaker Coach');
a.deepEqual(await p.evaluate(()=>db.stories.map(s=>s.title)),['My edited story','My own story']);
const newM=await p.evaluate(()=>db.attempts.map(x=>[x.id,Analysis.analyze(x),x.kind==='ceo'&&Ceo.analyze(x)]).map(x=>JSON.stringify(x)));a.deepEqual(newM,oldM);a.equal(newM.length,11);
a.equal(await p.evaluate(()=>localStorage.getItem('story-bank-v1-before-v3')),old);
await shot('home');await p.click('.path[data-to=stories]');await p.waitForSelector('.story');a(await p.isVisible('text=Your stories are real experiences you can reuse to answer many interview questions.'));
await p.click('.story:has-text("My own story") >> text=Edit');await p.selectOption('#addAnswer','Tell me about a time you failed.');await p.selectOption('#addAnswer','Tell me about a time you disagreed with your manager.');await p.screenshot({path:L.S+'/editor.png'});
await p.click('text=Save story');await p.waitForTimeout(100);await p.reload();a.equal(await p.locator('.answers li').count(),2);await shot('stories');
a.equal(await p.evaluate(()=>localStorage.getItem('story-bank-v1-before-v3')),old);a.equal(await p.evaluate(()=>db.attempts.length),11);
await p.fill('#q','time you failed');a.equal(await p.locator('.story').count(),1);
for(const id of ['r1','r2']){await nav('Progress');await p.evaluate(i=>renderScorecard(i),id);a(await p.isVisible('.summary'))}
// new-version backup -> wipe -> restore old and new
const[d]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.click('#menu summary');await p.click('text=Download a backup')})()]);await d.saveAs(L.S+'/new.json');
for(const f of ['old','new']){await p.evaluate(()=>localStorage.clear());await p.reload();await p.setInputFiles('#importFile',`${L.S}/${f}.json`);await p.click('#confirm .danger');await p.waitForTimeout(150);a.equal(await p.evaluate(()=>db.attempts.length),11);a.equal(await p.evaluate(()=>db.stories.length),2)}
a.equal(await p.evaluate(()=>storyById('mine').answers.split('\n').length),2);
await p.click('#menu summary');await p.click('text=Remove sample attempts');a.equal(await p.evaluate(()=>db.attempts.length),2);
await p.click('#menu summary');await p.click('text=Load sample attempts');await p.waitForSelector('#c1 svg');a.equal(await p.evaluate(()=>db.stories.length),2);await shot('progress');
await p.click('#menu summary');await p.click('#waveBtn');a(await p.evaluate(()=>document.documentElement.classList.contains('still')||document.body.classList.contains('still')));
await nav('Stories');await p.click('.story:has-text("My own story") >> text=Delete');await p.click('#confirm .danger');await p.waitForTimeout(100);a.equal(await p.locator('.story').count(),1);
await p.evaluate(()=>localStorage.clear());await p.goto(L.U+'#home');await p.reload();await shot('home0');await p.click('.path[data-to=stories]');await p.waitForSelector('#editor[open]');await p.click('#editor >> text=Save story');a(await p.isVisible('#titleErr'));
a.deepEqual(errs,[]);await b.close()});
