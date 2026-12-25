const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs,nav,shot}=await L.open();
await p.goto(L.U);await p.evaluate(()=>{localStorage.setItem('story-bank-v1',JSON.stringify({stories:[{id:'m',title:'Cut costs',situation:'s',action:'a',result:'r',answers:'Tell me about a time you failed.',tags:['Analysis']}],attempts:[]}));});await p.reload();
await nav('Coach');a.equal(await p.locator('.ask-list li').count(),85);a((await p.innerText('.asks h2')).length>9);{const q=await p.innerText('.asks h2');await p.click('text=Ask me another');a.notEqual(await p.innerText('.asks h2'),q)};await shot('pick');
for(const [k,n] of Object.entries({Consulting:13,'Accounting & Finance':14,'Client/Presentation':12})){await p.click(`.cats button:text-is("${k}")`);a.equal(await p.locator('.ask-list li').count(),n)}
await p.click('text=Ask me another');await p.click('text=Practice this');const cat=await p.evaluate(()=>setups.coach.q.tag);a.equal(cat,'Client/Presentation');await p.click('text=Another question');a.equal(await p.evaluate(()=>setups.coach.q.tag),cat);
await p.click('text="Back"');await p.click('.cats button:text-is("All")');await p.click('.ask-list >> text="Tell me about a time you failed."');a(await p.isVisible('text=My story: Cut costs'));a.equal(await p.innerText('.steps [aria-current] span'),'Get ready');await shot('ready');
await p.click('text=Start recording');await p.waitForSelector('.breath');a.equal(await p.innerText('#state'),'Breathe in');await p.waitForTimeout(3000);await shot('breath1',0);await p.waitForTimeout(1600);a.equal(await p.innerText('#state'),'Breathe out');await shot('breath2',0);
await p.click('#recBtns >> text=Cancel');a(await p.isVisible('text=Start recording'));await p.selectOption('#pickWait','3');await p.evaluate(()=>window.__fast=1);
await p.click('text=Start recording');await p.waitForSelector('text=Stop and score');a.equal(await p.locator('.breath').count(),0);
await p.evaluate(()=>{location.hash='stories'});await p.waitForTimeout(150);a(await p.isVisible('text=Stop and score'));
await p.waitForTimeout(1800);a.equal(await p.innerText('.steps [aria-current] span'),'Record');await shot('rec',0);await p.evaluate(()=>session.t0-=40000);await p.click('text=Stop and score');await p.waitForSelector('.summary');a.equal(await p.innerText('.steps [aria-current] span'),'Scorecard');await shot('score');console.log(await p.innerText('.summary'));
a.equal(await p.locator('.kpi small').count()>=4,true);
await p.click('button.hl.filler >> nth=0');a.equal(await p.locator('.hl[aria-pressed=false]').count(),1);await p.click('text=Edit transcript');await p.fill('#fixText',(await p.inputValue('#fixText'))+' uh');await p.click('text=Save and rescore');a.equal(await p.locator('button.hl.filler').count(),4);
await p.click('text=Copy for Claude');await p.waitForTimeout(100);a((await p.evaluate(()=>navigator.clipboard.readText())).includes('QUESTION\nTell me about a time you failed.'));
await p.click('text=Practice again');await p.waitForSelector('text=Start recording');a.equal(await p.innerText('.prompt .q'),'Tell me about a time you failed.');
await p.click('text=Start recording');await p.waitForSelector('text=Stop and score');await p.waitForTimeout(1800);await p.click('text=Stop and score');await p.waitForSelector('.summary');
await p.click('text=See progress');await p.waitForSelector('#c1 svg');a.equal(await p.locator('tbody tr').count(),2);await p.selectOption('#pickProgress',{label:'Tell me about a time you failed.'});a.equal(await p.locator('tbody tr').count(),2);
await p.click('text=Practice this');await p.waitForSelector('text=Start recording');
// silence is not saved
await p.evaluate(()=>window.__say='  ');await p.click('text=Start recording');await p.waitForSelector('text=Stop and score');await p.waitForTimeout(1500);await p.click('text=Stop and score');await p.waitForSelector('text=did not give us your words');a.equal(await p.evaluate(()=>db.attempts.length),2);
// saved story
await nav('Stories');await p.click('[data-act=practice]');await p.waitForSelector('text=Start recording');a.equal(await p.innerText('.prompt .q'),'Cut costs');
await nav('Coach');await p.click('.seg >> text=Saved story');await p.click('.ask-list >> text=Cut costs');a.equal(await p.innerText('.prompt .q'),'Cut costs');
a.deepEqual(errs,[]);await b.close()});
