const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1024,height:576}})
p.on('pageerror',e=>console.log(e.message.slice(0,150)))
p.on('console',e=>console.log(e.text().slice(0,150)))
await p.goto(require('url').pathToFileURL(process.cwd()+'/Nusaybin-Aksiyon.html').href+'#test')
await p.waitForFunction(()=>window.debugGame)
const info=()=>p.evaluate(()=>debugGame.musicInfo())
async function wait(key){await p.waitForFunction(k=>debugGame.musicInfo()?.key===k,key,{timeout:10000});console.log(await info())}
await p.click('#play')
await p.evaluate(()=>{debugGame.clear();debugGame.spawn('van',1,-160)})
await wait('carsi')
await p.evaluate(()=>debugGame.spawn('boost',0,-1,1))
await wait('motorSong')
assert.ok((await info()).duration>130)
await p.waitForTimeout(350)
assert.ok(Math.abs((await info()).gain-.96)<.001)
await p.screenshot({path:'motor-music.png'})
await p.keyboard.press('p');assert.equal(await info(),null)
await p.keyboard.press('p');await wait('motorSong')
assert.ok((await info()).offset>0)
await p.click('#sound');assert.ok((await info()).muted)
await p.click('#sound');assert.ok(!(await info()).muted)
await p.evaluate(()=>{let g=debugGame;g.clear();g.spawn('van',1,-180);while(g.data.boost>0)g.tick(.01)})
await wait('carsi')
await p.evaluate(()=>debugGame.spawn('boost',0,-1,1))
await wait('motorSong')
assert.ok((await info()).offset>.3)
for (let [i,key] of [[6,'ova'],[11,'gece']]){
 await p.evaluate(i=>{debugGame.selectStage(i);debugGame.play()},i);await wait(key)
}
console.log('OK')
}finally{await browser.close()}
})()

