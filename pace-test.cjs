const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage()
 await p.goto(require('url').pathToFileURL(process.cwd()+'/public/index.html').href+'#test')
 await p.waitForFunction(()=>window.debugGame)
 console.log(await p.evaluate(()=>{
 const g=debugGame
 let seen=0,full=0,topSpeed=0
 for(let game=0;game<3;game++){
 g.reset();g.screen('run')
 const gates=new Set()
 for(let i=0;i<11500;i++){
 for(let o of g.objects){
 if(o.item)o.z=15
 else if(o.z<-65){
 let at=Math.round((g.data.dist-o.z)*100)
 if(gates.has(at))continue
 gates.add(at);seen++
 let row=g.objects.filter(a=>!a.item&&Math.abs(a.z-o.z)<.001)
 if(new Set(row.map(a=>a.l)).size!==row.length)throw Error('duplicate')
 if(row.length===3){
 full++
 let low=['melon','case','hay','log','picnic','rock','crate','sack','barrier'],roof=['rope','awning','cloth','carpet']
 if(![low,roof].some(arr=>row.every(o=>arr.includes(o.k))))throw Error(row.map(o=>o.k).join())
 }
 }
 }
 if(i%200===0)g.spawn('boost',0,-.1,1)
 g.tick(.01)
 if(g.data.state!=='run')throw Error('stopped')
 topSpeed=Math.max(topSpeed,g.data.pace)
 }
 }
 if(!full||topSpeed!==22.5)throw Error('pace')
 return {seen,full,topSpeed}
 }))
 }finally{await browser.close()}
})()
