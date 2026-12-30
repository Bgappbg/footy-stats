// Loads once online, kills the server, then records a game and restarts with no network.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
(async()=>{const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url==='/'?'index.html':path.basename(q.url));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(fs.readFileSync(f))}).listen(0);
const url=`http://localhost:${srv.address().port}/`,b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:760}}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.click('nav >> text=Settings');await p.waitForFunction(()=>document.querySelector('#offmsg').textContent.includes('Ready'));await p.click('nav >> text=Games');
srv.closeAllConnections();srv.close();await c.setOffline(true);await p.reload();
await p.click('text=Start a game');await p.fill('#n1','Alex');await p.fill('#opp','Rovers');await p.click('text=Bounce the ball');await p.click('[data-k=kick]');
await p.close();const n=await c.newPage();await n.goto(url);await n.click('.game');assert.equal(await n.textContent('[data-c=kick]'),'1');
assert.deepEqual(errs,[]);console.log('offline check passed');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
