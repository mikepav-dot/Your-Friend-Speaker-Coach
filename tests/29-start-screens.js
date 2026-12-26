const L=require('./lib'),a=require('assert');L.run(async()=>{
const wide=async(p,t)=>{for(const w of[1280,760,390,320]){await p.setViewportSize({width:w,height:844});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,t+w);a((await p.evaluate(()=>{const d=document.querySelector('#start');return !d.open||d.scrollWidth<=d.clientWidth})),t+'start'+w)}await p.setViewportSize({width:1280,height:800})};
const S=(p,n,f=true)=>p.screenshot({path:L.S+'/st-'+n+'.png',fullPage:f});
// first visit
{const{b,c,p,errs}=await L.open({askName:true});await p.goto(L.U);await p.waitForSelector('#start[open]');a(!await p.isVisible('#nameBox'));
for(const x of['1','2','3','4']){await wide(p,x);await S(p,'d'+x,false);await p.setViewportSize({width:390,height:844});await S(p,'m'+x,false);await p.setViewportSize({width:1280,height:800});
if(x==='1')await p.click('#start >> text=Continue');
if(x==='2'){await p.fill('#nameIn','fuck');await p.keyboard.press('Enter');a.match(await p.innerText('#nameMsg'),/friendly/);await p.fill('#nameIn','maya');await p.keyboard.press('Enter');await p.waitForSelector('text=Hi Maya! What do you need')}
if(x==='3'){a.equal(await p.locator('.st-picks button').count(),3);await p.click('[data-act=start-back]');a.equal(await p.inputValue('#nameIn'),'Maya');await p.click('#start >> text=Continue');await p.click('.st-picks >> text=Practice my answers')}}
await p.reload();await p.waitForSelector('#start[open]');await p.click('#start >> text=Continue');await p.click('#start >> text=Continue');await p.click('.st-picks >> text=Practice my answers');
await p.click('[data-act=start-go]');await p.waitForSelector('text=Start recording');a.match(await p.innerText('main'),/Tell me about yourself/);
await p.goto(L.U);await p.reload();a(!await p.isVisible('#start'));a.match(await p.innerText('.hero'),/Hi, Maya/);
await p.click('.path-more >> text=Not sure');await p.waitForSelector('#start[open]');await p.keyboard.press('Escape');a(!await p.isVisible('#start'));a.equal(await p.evaluate(()=>Name.get()),'Maya');
await p.click('text=Help me start');await p.click('#start >> text=Continue');await p.click('#start >> text=Continue');await p.click('.st-picks >> text=Get interviews');await p.click('[data-act=start-go]');await p.waitForSelector('.write h1');
await p.goto(L.U);await p.click('text=Help me start');await p.click('#start >> text=Continue');await p.click('#start >> text=Continue');await p.click('.st-picks >> text=Learn about');await p.click('[data-act=start-go]');await p.waitForSelector('.pick-tile');a.deepEqual(errs,[]);await b.close()}
// skip, a shared link, someone who already has data
{const{b,p}=await L.open({askName:true});await p.goto(L.U);await p.click('[data-act=start-skip]');await p.reload();a(!await p.isVisible('#start')&&!await p.isVisible('#nameBox'));await b.close()}
{const{b,p}=await L.open({askName:true});await p.goto(L.U+'#companies/deloitte');await p.waitForSelector('h1:has-text("Deloitte")');a(!await p.isVisible('dialog'));await b.close()}
{const{b,p}=await L.open();await p.goto(L.U);await p.waitForSelector('.hero');a(!await p.isVisible('dialog'));
await S(p,'home');a.equal(await p.locator('.path').count(),4);await p.setViewportSize({width:390,height:844});await S(p,'homem');await p.setViewportSize({width:1280,height:800});
await p.click('#menu summary');await p.click('text=Share or give');a(await p.isVisible('#thoughts'));await p.click('.path-more >> text=flashcards');await p.waitForSelector('h1:has-text("Flashcards")');
// companies in steps
await p.goto(L.U+'#companies');a.equal(await p.locator('.pick-tile,.firm').count(),0);await S(p,'c0',false);await p.click('.guide >> text=Continue');await p.waitForSelector('text=What do you like?');await S(p,'c1');await wide(p,'c1');
await p.click('.pick-tile >> text=Working with numbers');await p.waitForSelector('text=What kind of work?');a.equal(await p.evaluate(()=>document.activeElement.className),'step-h');await S(p,'c2');await wide(p,'c2');
const n=+await p.innerText('.pick-tile:has-text("Banking") span');await p.click('.pick-tile:has-text("Banking")');await p.waitForSelector('.firm');a.equal(await p.locator('.firm').count(),12);await S(p,'c3');await p.click('[data-act=firm-more]');a.equal(await p.locator('.firm').count(),n);
await p.evaluate(()=>scrollTo(0,700));await p.waitForTimeout(100);await p.click('.firm h3 a >> nth=5');await p.waitForSelector('.firm-page');await p.goBack();await p.waitForSelector('.firm');a.equal(await p.locator('.firm').count(),n);a((await p.evaluate(()=>scrollY))>300);
await p.goBack();await p.waitForSelector('text=What kind of work?');await p.goBack();await p.waitForSelector('text=What do you like?');
await p.fill('#firm-q','nasa');a.equal(await p.locator('.firm').count(),1);await p.click('.firm h3 a');await p.waitForSelector('.firm-page');await p.goBack();await p.waitForSelector('.firm');a.equal(await p.inputValue('#firm-q'),'nasa');await p.fill('#firm-q','');await p.waitForSelector('.pick-tile');
await p.click('[data-act=firm-all]');await p.waitForSelector('.firm-fold');a.equal(await p.locator('.firm-fold').count(),16);await S(p,'c4');await wide(p,'c4');await p.click('.firm-fold summary >> nth=0');await p.click('.firm-fold[open] .star >> nth=0');a.equal(await p.locator('.firm-fold[open]').count(),1);await p.click('[data-act=firm-saved]');await p.waitForSelector('h2:has-text("My list")');a.equal(await p.locator('.firm').count(),1);
await p.setViewportSize({width:390,height:844});for(const[h,f]of[['companies','c1m'],['companies/kind','c2m'],['companies/list','c4m']]){await p.goto(L.U+'#'+h);await p.waitForTimeout(80);await S(p,f)}await p.setViewportSize({width:1280,height:800});
// interviews in steps
await p.goto(L.U+'#meet');a(!await p.isVisible('#maker'));await p.click('.guide >> text=Continue');let k=0,seen=[],safe='';for(;;){const t=await p.innerText('.step-h');seen.push(t);if(await p.isVisible('text=Stay safe'))safe=t;const hh=await p.evaluate(()=>document.documentElement.scrollHeight/innerHeight);console.log(t,hh.toFixed(1));await wide(p,t);await S(p,'i'+k++);const nx=p.locator('.step-foot .primary');if(!await nx.count())break;await nx.click();await p.waitForTimeout(60)}
a.equal(seen.length,11);a.match(safe,/make a plan/);a.match(seen[10],/real interview/);await p.goto(L.U+'#meet/ways/email');a.match(await p.innerText('.meet-one'),/Email/);await p.click('.todo label >> nth=0');a.match(await p.innerText('#meetCount'),/^1 of/);
await p.setViewportSize({width:390,height:844});for(const[h,f]of[['meet/start','i0m'],['meet/ways/email','i1m'],['meet/write','i2m']]){await p.goto(L.U+'#'+h);await p.waitForTimeout(80);await S(p,f)}
await b.close()}});
