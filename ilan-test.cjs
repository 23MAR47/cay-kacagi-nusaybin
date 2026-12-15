const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:880}})
const url=f=>pathToFileURL(process.cwd()+'/'+f).href
p.on('pageerror',e=>console.log(e.message.slice(0,190)))
await p.goto(url('Sponsor-Paneli.html'))
assert.equal(await p.locator('#tabs button').count(),12)
const title='REKLAMIN BURADA',slogan='WhatsApp • 0553 977 16 47'
await p.fill('#name',title)
await p.fill('#slogan',slogan)
await p.locator('#color').evaluate(a=>{a.value='#073f46';a.dispatchEvent(new Event('input'))})
const logo=await p.evaluate(()=>{
 const c=document.createElement('canvas');c.width=c.height=240
 const ctx=c.getContext('2d')
 ctx.fillStyle='#ffcf44';ctx.fillRect(0,0,240,240)
 ctx.textAlign='center';ctx.fillStyle='#073f46';ctx.font='italic 900 163px Arial';ctx.fillText('47',116,162)
 ctx.font='bold 29px Arial';ctx.fillText('NUSAYBİN',120,211)
 return c.toDataURL().split(',')[1]
})
await p.setInputFiles('#logo',{name:'47.png',mimeType:'image/png',buffer:Buffer.from(logo,'base64')})
await p.waitForFunction(()=>document.querySelector('#ad').dataset.logo?.length>1000)
await p.click('#save');await p.reload()
assert.equal(await p.inputValue('#name'),title)
assert.equal(await p.innerText('#status'),'Yayında')
async function get(button,name){
 let wait=p.waitForEvent('download');await p.click(button);await (await wait).saveAs(name)
}
await get('#backup','Nusaybin-Ilan.json')
await p.fill('#name','Test')
p.once('dialog',d=>d.accept())
await p.setInputFiles('#json','Nusaybin-Ilan.json')
await p.waitForFunction(()=>document.querySelector('#name').value==='REKLAMIN BURADA')
await p.screenshot({path:'ilan-panel.png'})
await p.locator('#ad').screenshot({path:'ilan.png'})
await get('#export','Nusaybin-Ilanli.html')
let cfg=JSON.parse(fs.readFileSync('Nusaybin-Ilan.json','utf8'))
let panel=fs.readFileSync('Sponsor-Paneli.html','utf8').replace('try{let data=localStorage.getItem(key)',()=> 'cfg=check('+JSON.stringify(cfg).replaceAll('<','\\u003c')+');try{let data=localStorage.getItem(key)')
fs.writeFileSync('Ilan-Paneli.html',panel)
await p.goto(url('Ilan-Paneli.html'))
assert.equal(await p.inputValue('#name'),title)
await p.locator('#tabs button').nth(11).click()
await p.fill('#name','Zamanlama kontrolü')
for(let [a,b,result] of [['2099-01-01','','Planlandı'],['','2000-01-01','Süresi doldu'],['2099-01-01','2000-01-01','Tarih hatası']]){
 await p.fill('#from',a);await p.fill('#to',b);assert.equal(await p.innerText('#status'),result)
}
await p.uncheck('#enabled');assert.equal(await p.innerText('#status'),'Kapalı')
await p.goto(url('Nusaybin-Ilanli.html')+'#test')
await p.waitForFunction(()=>window.debugGame)
let data=await p.evaluate(()=>JSON.parse(document.querySelector('#campaigns').textContent))
assert.equal(data.slots[0].name,title);assert.equal(data.slots.filter(Boolean).length,1)
await p.click('#advertise')
assert.match(await p.innerText('#zone'),/REKLAMIN BURADA/)
await p.fill('#business','İlan kontrolü')
assert.ok((await p.getAttribute('#sendOffer','href')).startsWith('https://wa.me/905539771647?text='))
await p.click('#closeOffer')
await p.click('#play')
await p.waitForFunction(()=>debugGame.data.dist>11)
await p.screenshot({path:'ilan-oyun.png'})
console.log('OK: 12 zones, ad, logo, save/reload, backup and restore, dates, disable, prefilled panel, export and WhatsApp URL')
}finally{await browser.close()}
})()
