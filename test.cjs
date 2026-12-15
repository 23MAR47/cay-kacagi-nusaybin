const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:1024,height:576}})
p.on('pageerror',e=>console.log(e.message.slice(0,250)))
p.on('console',e=>console.log(e.text().slice(0,160)))
await p.goto(require('url').pathToFileURL(process.cwd()+'/Oyna.html').href+'#test')
await p.waitForFunction(()=>window.debugGame,null,{timeout:15000})
await p.screenshot({path:'menu.png'})
await p.keyboard.press('Space')
await p.waitForTimeout(650)
console.log(await p.evaluate(()=>[debugGame.data,Object.values(debugGame.clips).map(a=>[a.readyState,a.currentTime])]))
await p.screenshot({path:'run.png'})
await p.evaluate(()=>{
 const g=debugGame;g.clear();g.spawn('truck',-1,-7);g.spawn('van',1,-8);g.spawn('bike',0,-8);g.move('down')
})
await p.waitForTimeout(165)
await p.screenshot({path:'vehicles.png'})
for(const [name,d] of [['lozan',68],['meydan',137],['dere',194]]){
 await p.evaluate(d=>debugGame.preview(d),d)
 await p.waitForTimeout(340)
 await p.screenshot({path:name+'.png'})
}
await p.keyboard.press('p')
const tests=await p.evaluate(()=>{
 const g=debugGame,out={}
 function run(n){for(let i=0;i<n&&g.data.state==='run';i++)g.tick(.01)}
 function fresh(){g.screen('run');g.reset();g.clear();g.spawn('van',-1,-120)}
 function check(name,pass){out[name]=pass?'ok':JSON.stringify(g.data)}
 g.screen('run');g.reset();run(136);check('first products',g.data.products.join(',')==='bottle,vacuum'&&g.data.points>=500)
 fresh();for(let k of ['bottle','vacuum','audio','dryer','scent']){g.spawn(k,0,-1,1);run(10)}
 check('collection',g.data.products.length===5&&g.data.points>=2250)
 fresh();g.move('right');run(12);check('lane',Math.abs(g.data.x-2.22)<.001)
 fresh();g.move('up');run(32);g.move('down');check('fast fall',g.data.y===0&&g.data.roll>0)
 fresh();g.move('up');run(59);g.move('up');run(11);check('buffer',g.data.vy>0)
 fresh();g.spawn('crate',0,-1);run(20);check('hit',g.data.state==='caught'&&g.data.shake>0)
 fresh();g.spawn('barrier',0,-3);g.move('up');run(50);check('jump',g.data.state==='run')
 fresh();g.spawn('awning',0,-3);g.move('down');run(50);check('slide',g.data.state==='run')
 fresh();g.spawn('ramp',0,-7);run(76);check('roof',g.data.y>2.2)
 fresh();g.spawn('crate',0,-1.15);g.move('right');run(20);check('side',g.data.danger>4)
 g.spawn('sack',1,-1.15);g.move('left');run(20);check('second',g.data.state==='caught')
 fresh();g.spawn('crate',0,-1.15);g.move('right');run(540);check('escape',g.data.danger===0&&g.data.state==='run')
 fresh();g.spawn('mag',0,-1,1);g.spawn('tea',1,-4,1);run(50);check('mag',g.data.tea===1)
 fresh();g.spawn('boost',0,-1,1);g.spawn('van',0,-5);run(50);check('motor',g.data.state==='run'&&g.data.boost>3)
 fresh();g.spawn('super',0,-1,1);g.spawn('truck',0,-6);run(9);g.move('up');run(77);check('super',g.data.state==='run'&&g.data.y>2.3)
 fresh();g.spawn('bike',0,-4);run(36);check('bike',g.data.state==='caught')
 fresh();g.spawn('bonus',0,-1,1);run(15);check('bonus',g.data.points>=500)
 fresh();g.reset()
 for(let i=0;i<12000;i++){
 if(i%180===0)g.spawn('boost',0,-.1,1)
 g.tick(.01)
 if(g.data.state!=='run'||!g.chunks.some(c=>c.position.z>=0&&c.position.z<=24))throw Error('road or speed problem')
 }
 check('endless',g.data.dist>3000&&g.objects.length<130)
 fresh();g.spawn('crate',0,-1);run(10)
 return out
})
console.log(tests);if(Object.values(tests).some(x=>x!=='ok'))process.exitCode=1
await p.waitForFunction(()=>debugGame.data.state==='lost')
await p.screenshot({path:'lost.png'})
await p.click('#play')
await p.waitForFunction(()=>debugGame.data.state==='run')
console.log('restart ok',await p.evaluate(()=>localStorage.cay47))
await p.reload();await p.waitForFunction(()=>window.debugGame)
console.log('record after reload',await p.locator('#best').innerText())
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);await p.screenshot({path:'mobile.png'})
}finally{await browser.close()}
})()







