const {chromium,devices}=require('playwright');const path=require('path'),assert=require('assert');
(async()=>{const out=process.argv[2];const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:760},hasTouch:true}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=n=>out&&p.screenshot({path:path.join(out,n+'.png')});const url='file://'+path.join(__dirname,'index.html');
await p.goto(url);await shot('1empty');
await p.click('text=Start a game');await p.click('text=Two players');await p.fill('#n1','Alex One');await p.fill('#n2','Sam Two');await p.fill('#opp','Rovers');await p.click('text=Advanced');await p.click('text=Two hands');await shot('2setup');await p.click('text=Bounce the ball');
const btn=(k,i=0)=>p.locator(`[data-k=${k}]`).nth(i);
await btn('kick').click();await btn('kick').click();await btn('hb',1).click();await btn('goal').click();
const hold=async(k,label,i=0,slide=true)=>{const r=await btn(k,i).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.waitForTimeout(420);const o=p.locator('#menu button',{hasText:label}).first();const q=await o.boundingBox();if(slide){await p.mouse.move(q.x+50,q.y+20);await shot('4hold');await p.mouse.up()}else{await p.mouse.up();await p.waitForTimeout(400);await o.click()}};
await shot('3split');await hold('kick','Missed target');await hold('mark','Contested, inside 50',1,false);
const st=()=>p.evaluate(()=>{const i=JSON.parse(localStorage['footy-stats-v1']);const g=Object.values(i).find(x=>x.kind==='game');return{s:g.players.map(q=>g.stats[q]?.[1]),score:g.score,log:g.log.length}});
let s=await st();assert.deepEqual([s.s[0].kick,s.s[0].ek,s.s[0].xk,s.s[0].goal,s.s[1].hb,s.s[1].cm,s.s[1].mi,s.score[1].g],[4,3,1,1,1,1,1,1]);
await p.click('text=Undo');s=await st();assert.equal(s.s[1].mark,0);
await p.click('text=Take one off');await btn('goal').click();s=await st();assert.equal(s.s[0].goal,0);assert.equal(s.score[1].g,0);await p.click('text=Done fixing');
await p.click('text=Options');await p.click('text=Switch to one hand');await shot('5one');
await p.reload();assert(await p.locator('.live').count(),'resumes live game');
await p.click('.sc');await p.locator('[data-a=sc][data-s=og][data-d="1"]').click();await shot('6score');await p.locator('.sheet >> text=Done').click();
for(let i=0;i<3;i++)await p.click('text=End quarter');await p.click('text=Finish game');await shot('7report');assert(!(await p.textContent('main')).includes('undefined'));
// editing a finished game keeps the result
await p.click('text=Change stats');assert(await p.locator('text=Done editing').count());await p.click('text=Close');assert(!(await p.textContent('.game')).includes('Resume'));await p.click('.game');
await p.click('text=Email this game');const h=await p.getAttribute('#mgo','href');assert(h.startsWith('mailto:'));assert(decodeURIComponent(h).includes('ALEX ONE'));await shot('8mail');await p.locator('.sheet >> text=Close').click();
await p.click('text=Back');await p.evaluate(()=>{});await p.click('nav >> text=Settings');await shot('9set');
// slow press, cancel, sideways lift, score floor, early finish and double-tap delete
{const c3=await b.newContext({viewport:{width:390,height:760}}),e=await c3.newPage();e.on('pageerror',x=>errs.push(x.message));await e.goto(url);await e.click('text=Start a game');await e.fill('#n1','Kit');await e.fill('#opp','Rovers');await e.click('text=Advanced');await e.click('text=Bounce the ball');
const S=()=>e.evaluate(()=>{const g=Object.values(JSON.parse(localStorage['footy-stats-v1'])).find(x=>x.kind==='game'&&!x.deleted);return g&&{s:g.stats[g.players[0]]?.[1]||{},score:g.score[1]||{},finished:g.finished}});
const slow=async k=>{const r=await e.locator(`[data-k=${k}]`).boundingBox();await e.mouse.move(r.x+r.width/2,r.y+r.height/2);await e.mouse.down();await e.waitForTimeout(520);await e.mouse.up();await e.waitForTimeout(400)};
await slow('tk');await e.mouse.click(5,5);assert.equal((await S()).s.tk,1,'a slow press still counts');await slow('tk');await e.click('#menu [data-x]');assert.equal((await S()).s.tk,1,'cancel adds nothing');
await e.setViewportSize({width:740,height:360});await slow('kick');assert(!(await S()).s.kick,'lifting without sliding picks nothing');await e.click('#menu [data-x]');await e.setViewportSize({width:390,height:760});
await e.click('[data-k=goal]');await e.click('.sc');const sc=(k,d)=>e.click(`[data-a=sc][data-s=${k}][data-d="${d}"]`);await sc('g',-1);assert.equal((await S()).score.g,1,'team keeps the player goal');await sc('g',1);await sc('g',-1);assert.equal((await S()).score.g,1);await e.click('.sheet >> text=Done');
await e.click('text=Options');await e.click('text=Finish game now');assert.equal(await e.locator('.qb').count(),1,'unplayed quarters are left out');
await e.dblclick('text=Delete game');await e.waitForTimeout(100);assert(await S(),'a double tap never deletes');await e.evaluate(()=>document.querySelector('#layer').innerHTML='');await e.click('text=Delete game');await e.waitForTimeout(750);await e.click('text=Delete for good');assert(!(await S()));await c3.close()}
// samples in a clean profile
const c2=await b.newContext({viewport:{width:390,height:760},colorScheme:'dark'}),d=await c2.newPage();d.on('pageerror',e=>errs.push(e.message));await d.goto(url);await d.click('text=sample season');if(out)await d.screenshot({path:out+'/10games.png'});await d.click('nav >> text=Trends');if(out)await d.screenshot({path:out+'/11trends.png',fullPage:true});await d.selectOption('#tk','eff');await d.selectOption('#ts','all');
for(const w of[320,360,700]){await d.setViewportSize({width:w,height:568});for(const t of['Games','Trends','Settings']){await d.click('nav >> text='+t);const o=await d.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(o<=0,`${t} overflows at ${w}: ${o}`)}}
await d.click('nav >> text=Games');await d.click('.game');await d.click('text=Change stats');await d.setViewportSize({width:320,height:568});
for(const [w,h] of [[390,760],[320,568]]){await d.setViewportSize({width:w,height:h});for(const flip of[0,1]){const o=await d.evaluate(()=>{const P=[...document.querySelectorAll('.pad button')].map(b=>b.getBoundingClientRect()),lb=document.querySelector('.lb').getBoundingClientRect().top;return{over:Math.max(...P.map(r=>r.bottom))-lb,n:P.length}});assert(o.n===14&&o.over<=1,`pad covers the controls at ${w}: ${JSON.stringify(o)}`);const f=out+`/${w}-${flip}.png`;if(out)await d.screenshot({path:f});await d.click('text=Options');await d.click('text=/Switch to/')}}
const row=await d.evaluate(()=>['kick','hb','mark'].map(k=>document.querySelector(`[data-k=${k}]`).getBoundingClientRect().top));assert(row.every(y=>y===row[0]),'main buttons share the bottom row');
assert.deepEqual(errs,[]);console.log('all checks passed');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
