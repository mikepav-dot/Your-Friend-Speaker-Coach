const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs}=await L.open();
for(const [v,n] of [['stories','Rosa'],['resume','Priya'],['progress','Kai'],['cards','June']]){await p.goto(L.U+'#'+v);await p.waitForSelector(`.guide .hi:has-text("${n}")`);
 await p.click(v==='cards'?'.guide .st-go':'.guide [data-act=guide]');await p.waitForSelector(`.guide-min:has-text("${n}")`);a.equal(await p.locator('.guide').count(),0);
 await p.reload();await p.waitForSelector('.guide-min');if(v!='resume'){await p.click('.guide-min');await p.waitForSelector('.guide');a.equal(await p.evaluate(()=>document.activeElement.dataset.act),'guide')}
 for(const w of[320,390,760,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,v+w)}}
for(const [v,n] of[['coach','Marcus'],['ceo','Diane']]){await p.goto(L.U+'#'+v);await p.waitForSelector(`.ask-say:has-text("${n} asks you")`);await p.click('.how-it summary');a(await p.isVisible('.how-it li >> nth=2'));for(const w of[320,390,760,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,v+w)}}
await p.click('text=Practice this');await p.waitForSelector('.guide-note:has-text("real project of your own")');
await p.goto(L.U+'#home');a.equal(await p.locator('.guide').count(),0);
await p.evaluate(()=>localStorage.setItem('speaker-coach-guides','{bad'));await p.goto(L.U+'#stories');await p.reload();await p.waitForSelector('.guide');a.deepEqual(errs,[]);await b.close()});
