// A button that lifts under the mouse must not shake when the mouse is on its bottom edge.
const L=require('./lib'),a=require('assert');L.run(async()=>{const{b,p,errs}=await L.open();
for(const[hash,sel]of[['companies/kind','.pick-tile'],['home','.path']]){await p.goto(L.U+'#'+hash);if(await p.locator('.st-go').count())await p.click('.st-go');await p.waitForSelector(sel);await p.locator(sel).first().scrollIntoViewIfNeeded();await p.mouse.move(2,2);await p.waitForTimeout(300);
const r=await p.locator(sel).first().boundingBox();await p.mouse.move(r.x+40,r.y+r.height-1);await p.waitForTimeout(500);
const tops=await p.evaluate(s=>new Promise(d=>{const e=document.querySelector(s),o=new Set();let n=0;const f=()=>{o.add(e.getBoundingClientRect().top.toFixed(1));++n<30?requestAnimationFrame(f):d([...o])};f()}),sel);a.equal(tops.length,1,hash+' shakes: '+tops)}
a.deepEqual(errs,[]);await b.close()});
