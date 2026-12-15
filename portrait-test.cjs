const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1180,height:755}})
 p.on('pageerror',e=>console.log(e.message.slice(0,120)))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/public/index.html').href+'#test')
 await p.waitForFunction(()=>window.debugGame)
 await p.click('#garageOpen')
 await p.click('#gZoom');for(let i of [5,1,2,3,4,6,7,8]){
 await p.click('#charGrid button:nth-child('+i+')')
 await p.waitForTimeout(200)
 await p.locator('#gStudio').screenshot({path:'model'+i+'.png'})
 }
 await p.click('#charGrid button:nth-child(5)');await p.click('#gBack');await p.waitForTimeout(300);await p.locator('#gStudio').screenshot({path:'rear.png'});await p.click('#garageDone')
 await p.waitForTimeout(600);await p.screenshot({path:'mir.png'})
 }finally{await browser.close()}
})()
