const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1180,height:755}})
 p.setDefaultTimeout(18000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,140))})
 p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,140))})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/public/index.html').href+'#test')
 await p.waitForFunction(()=>window.debugGame)
 await p.click('#garageOpen');await p.click('#gTabs button:nth-child(4)')
 await p.click('#gRun')
 for(let [id,n] of [['ride',5],['traffic',4]]){
 for(let i=1;i<=n;i++){
  await p.click('#'+id+'Grid button:nth-child('+i+')')
  await p.waitForTimeout(180)
  await p.locator('#gStudio').screenshot({path:id+i+'.png'})
 }
 }
 await p.check('#startRide')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cay-style-47-v1')).ride),'classic')
 await p.click('#garageDone');await p.click('#play')
 await p.waitForFunction(()=>debugGame.data.boost>0)
 await p.waitForTimeout(550)
 await p.screenshot({path:'bordo.png'})
 await p.evaluate(()=>{let g=debugGame;g.reset();g.clear();g.screen('run');g.spawn('van',-1,-12);g.spawn('ramp',0,-13);g.spawn('truck',1,-12)})
 await p.waitForTimeout(300)
 await p.screenshot({path:'traffic.png'})
 assert.deepEqual(errors,[])
 console.log('5 rides, 4 traffic previews, classic start OK')
 }finally{await browser.close()}
})()
