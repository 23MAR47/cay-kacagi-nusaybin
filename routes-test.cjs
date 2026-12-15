const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:1024,height:576}})
const errors=[];p.on('pageerror',e=>{console.log(e.message.slice(0,120),e.stack?.slice(0,250));errors.push(e.message)})
p.on('console',e=>console.log(e.text().slice(0,220)))
await p.goto(require('url').pathToFileURL(process.cwd()+'/Nusaybin-12-Bolum.html').href+'#test')
await p.waitForFunction(()=>window.debugGame,null,{timeout:20000})
await p.click('#routeOpen')
await p.screenshot({path:'routes.png'})
assert.equal(await p.locator('#routeGrid button').count(),12)
for(let i=0;i<12;i++){
 if(i>0){await p.evaluate(()=>debugGame.screen('menu'));await p.click('#routeOpen')}
 await p.locator('#routeGrid button').nth(i).click()
 await p.click('#play')
 await p.waitForTimeout(390)
 if(i>=4)await p.screenshot({path:'stage'+(i+1)+'.png'})
 const d=await p.evaluate(()=>debugGame.data)
 console.log(i,d.state,d.activeArea,d.calls)
 assert.equal(d.activeArea,i)
 assert.equal(d.state,'run')
}
console.log(await p.evaluate(()=>{
 let g=debugGame,seen=new Set()
 g.selectStage(0);g.play()
 for(let j=0;j<8000;j++){
 if(j%140===0)g.spawn('boost',0,-.1,1)
 g.tick(.01)
 seen.add(g.data.activeArea)
 if(!g.chunks.some(c=>c.position.z>=0&&c.position.z<=24))throw Error('gap')
 }
 if(seen.size!==12||g.data.dist<1680)throw Error('lap')
 return [seen.size,g.data.dist]
}))
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
