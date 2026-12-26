const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs,nav,topics,topic,pick,wait,part}=await L.open();
await p.goto(L.U);
const r=await p.evaluate(()=>{const S=(t,l)=>Words.suggest(t,l).map(o=>o.from+'>'+o.to),R=(...t)=>t.map(transcript=>({transcript})),at={transcript:'um I joined delight and delight grew um fast',ignored:[0,37],pauses:[{word:2,sec:1},{word:6,sec:1}]};const n=Words.change(at,'delight','Plante Moran');
return{names:Words.names('Why Deloitte? I worked at Plante Moran with QuickBooks. Then KPMG called.'),none:Words.names('Tell me about a time you failed. What did you learn?'),
s1:S('I want to join delight because',['Deloitte']),s2:S('I was at plant moran last year',['Plante Moran']),s3:S('I like Deloitte',['Deloitte']),s4:S('we used quick books daily',['QuickBooks']),s5:S('I led a team and we did it',['Deloitte','Plante Moran','QuickBooks','KPMG']),
p1:Words.pick(R('I like delight','I like Deloitte'),['Deloitte']),p2:Words.pick(R('one','two'),['Deloitte']),n,at,um:at.transcript.slice(at.ignored[1],at.ignored[1]+2),
m:[Words.mic([],Array(100).fill(.002)),Words.mic(Array(50).fill(.04),Array(100).fill(.05)),Words.mic(Array(50).fill(.002),Array(100).fill(.08)),Words.mic([],[.001])]}});
a.deepEqual(r.names,['Deloitte','Plante Moran','QuickBooks','KPMG']);a.deepEqual(r.none,[]);a.deepEqual(r.s1,['delight>Deloitte']);a.deepEqual(r.s2,['plant moran>Plante Moran']);a.deepEqual(r.s3,[]);a.deepEqual(r.s4,['quick books>QuickBooks']);a.deepEqual(r.s5,[]);
a.equal(r.p1,'I like Deloitte');a.equal(r.p2,'one');a.equal(r.n,2);a.equal(r.at.transcript,'um I joined Plante Moran and Plante Moran grew um fast');a.equal(r.um,'um');a.deepEqual(r.at.pauses.map(x=>x.word),[2,8]);a(/hard to hear/.test(r.m[0])&&/background/.test(r.m[1])&&!r.m[2]&&!r.m[3]);
// record: suggestion, fix, learned next time
await p.evaluate(()=>{window.__say='I want to join delight because I like audit|delight feels like home and plant moran too';window.__fast=1});
await p.evaluate(()=>{go('companies/deloitte')});await p.click('text=Practice this answer');await wait('3');
if(!await p.isVisible('.mywords'))await p.click('.more-ready summary');await p.click('.mywords summary');await p.fill('#wordIn','Plante Moran, <b>x</b>');await p.click('#wordForm button');a.equal(await p.locator('.wordlist li').count(),2);a.equal(await p.locator('.wordlist b').count(),0);await p.locator('.wordlist button').nth(1).click();a.equal(await p.locator('.wordlist li').count(),1);
for(const w of[320,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,'su'+w)}await p.screenshot({path:L.S+'/w-setup.png',fullPage:true});
const rec=async()=>{await p.click('text=Start recording');await p.waitForSelector('text=Stop and score');await p.waitForTimeout(2500);await p.click('text=Stop and score');await p.waitForSelector('.summary');await part('What I said');await p.waitForSelector('.fixer')};await rec();await part('My score');await p.click('text=Check my words');
a.equal(await p.locator('.fixer li').count(),2);await p.locator('.fixer').scrollIntoViewIfNeeded();await p.locator('main').screenshot({path:L.S+'/w-card.png'});
await p.click('.fixer li:has-text("Deloitte") button');let t=await p.innerText('.transcript');a(!/delight/i.test(t)&&t.match(/Deloitte/g).length===2,t);
// select a word in the transcript, then fix it by hand
await p.evaluate(()=>{const n=[...document.querySelector('.transcript').childNodes].find(x=>x.data?.includes('audit')),i=n.data.indexOf('audit'),r=document.createRange();r.setStart(n,i);r.setEnd(n,i+5);getSelection().removeAllRanges();getSelection().addRange(r)});await p.waitForFunction(()=>document.querySelector('#fixFrom').value==='audit');await p.fill('#fixTo','tax');await p.click('#fixForm button');a(/tax/.test(await p.innerText('.transcript')));
await p.fill('#fixFrom','zebra');await p.fill('#fixTo','x');await p.click('#fixForm button');a(/not in this transcript/.test(await p.innerText('body')));
for(const w of[320,390,800,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,'fx'+w);if(w===390)await p.locator('.fixer').screenshot({path:L.S+'/w-phone.png'})}
await p.reload();await p.evaluate(()=>{window.__say='delight is great';window.__fast=1;go('companies/deloitte')});await p.click('text=Practice this answer');await wait('3');await rec();a(/Deloitte is great/.test(await p.innerText('.transcript')));a(!/audit → tax/.test(await p.evaluate(()=>localStorage['speaker-coach-words'])));
// CEO Mode
await p.evaluate(()=>{window.__say='we moved the wheat forecast|and it saved money'});await nav('CEO Mode');await pick(0);await wait('3');await rec();await p.fill('#fixFrom','wheat');await p.fill('#fixTo','weekly sales');await p.check('#fixAlways');await p.click('#fixForm button');a(/weekly sales forecast/.test(await p.innerText('.chunks')));
await p.evaluate(()=>{localStorage['speaker-coach-words']='{"mine":5,"fixes":[null,{"from":"("}]}'});await p.reload();await nav('Coach');await p.waitForSelector('.asks');
a.deepEqual(errs,[]);await b.close()});
