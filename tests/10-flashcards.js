const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs}=await L.open();const n=t=>p.locator(t),count=async()=>+(await n('.deck-top p').innerText()).match(/of (\d+)/)[1];
await p.goto(L.U);await p.click('text=42 flashcards');await p.waitForSelector('.guide .hi:has-text("June")');a.equal(await count(),42);
// every card can be reached, and both sides hold its words
const seen=await p.evaluate(()=>{const t=[];for(let i=0;i<42;i++){t.push([document.querySelector('.front h2').textContent,document.querySelector('.back .lesson').textContent]);document.querySelector('[data-act=card-move][data-val="1"]').click()}return [t,CARDS.map(c=>[c.title,c.lesson])]});a.deepEqual(seen[0],seen[1]);
a(await p.evaluate(()=>document.querySelector('.back').inert));await p.click('#flipBtn');a(await p.evaluate(()=>document.querySelector('.front').inert&&!document.querySelector('.back').inert));
await p.waitForTimeout(700);await p.click('#flip');a(await p.evaluate(()=>document.querySelector('.back').inert));
await p.keyboard.press('ArrowRight');a.match(await n('.deck-top p').innerText(),/Card 2 /);await p.keyboard.press('ArrowLeft');a.match(await n('.deck-top p').innerText(),/Card 1 /);
for(const [s,c] of [['Speaking',10],['Listening',6],['Leadership',13],['Conflict',5],['Confidence',8]]){await p.click(`[data-act=card-skill][data-val="${s}"]`);a.equal(await count(),c)}
await p.click('[data-act=card-skill][data-val=""]');await p.click('[data-act=card-show][data-val=story]');a.equal(await count(),18);await p.click('[data-act=card-show][data-val=tip]');a.equal(await count(),24);await p.click('[data-act=card-show][data-val=""]');
await p.click('.deck-mark .again');await p.click('.deck-mark .again');await p.click('.deck-mark .got');await p.reload();a.match(await n('.deck-sum').innerText(),/1 of 42/);
await p.click('[data-act=card-show][data-val=again]');a.equal(await count(),2);await p.click('.deck-mark .got');a.equal(await count(),1);await p.click('.deck-mark .got');await p.waitForSelector('.deck-none');await p.click('[data-act=card-all]');
await p.click('[data-act=card-shuffle]');a.equal(await count(),42);
const main=await p.evaluate(()=>localStorage.getItem('story-bank-v1'));await p.click('[data-act=card-reset]');await p.click('#confirm button:has-text("Clear marks")');await p.waitForFunction(()=>/0 of 42/.test(document.querySelector('.deck-sum').textContent));a.equal(await p.evaluate(()=>localStorage.getItem('story-bank-v1')),main);
for(const w of[320,390,760,1000,1101,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,'w'+w)}
await p.evaluate(()=>localStorage.setItem('speaker-coach-cards','[bad'));await p.reload();a.equal(await count(),42);a.deepEqual(errs,[]);await b.close()});
