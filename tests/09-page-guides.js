const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs}=await L.open();
for(const [v,n] of [['stories','Rosa'],['coach','Marcus'],['resume','Priya'],['ceo','Diane'],['progress','Kai'],['cards','June']]){await p.goto(L.U+'#'+v);await p.waitForSelector(`.guide .hi:has-text("${n}")`);
 await p.click('.guide [data-act=guide]');await p.waitForSelector(`.guide-min:has-text("${n}")`);a.equal(await p.locator('.guide').count(),0);
 await p.reload();await p.waitForSelector('.guide-min');if(v!='coach'){await p.click('.guide-min');await p.waitForSelector('.guide');a.equal(await p.evaluate(()=>document.activeElement.dataset.act),'guide')}
 for(const w of[320,390,760,1280]){await p.setViewportSize({width:w,height:900});a((await p.evaluate(()=>document.documentElement.scrollWidth))<=w,v+w)}}
await p.goto(L.U+'#ceo');await p.click('.qlist button');await p.waitForSelector('.guide-note:has-text("real project of your own")');
await p.goto(L.U+'#home');a.equal(await p.locator('.guide').count(),0);
await p.evaluate(()=>localStorage.setItem('speaker-coach-guides','{bad'));await p.goto(L.U+'#coach');await p.reload();await p.waitForSelector('.guide');a.deepEqual(errs,[]);await b.close()});
