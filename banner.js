function localDay(){
 const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'})
 return parts.format(new Date())
}
function liveAd(slot,day=localDay()){
 return !!(slot?.enabled&&slot.name.trim()&&(!slot.from||day>=slot.from)&&(!slot.to||day<=slot.to))
}
function paintBanner(canvas,ad,done){
 canvas.width=1536;canvas.height=256
 const c=canvas.getContext('2d'),base=ad?.color||'#202044'
 const [r,g,b]=base.slice(1).match(/../g).map(v=>parseInt(v,16))
 const light=r*.299+g*.587+b*.114>152
 let ink=light?'#16162a':'#ffffff',accent=light?'#16162a':'#ffce43'
 c.fillStyle=base;c.fillRect(0,0,1536,256)
 for(let side of [0,1]){
 c.save();if(side){c.translate(1536,256);c.rotate(Math.PI)}
 for(let n=0;n<3;n++){
 c.fillStyle=accent;c.globalAlpha=1-.3*n;c.beginPath()
 let x=n*36-44;c.moveTo(x,0);c.lineTo(x+24,0);c.lineTo(x+98,256);c.lineTo(x+74,256);c.fill()}
 c.restore()
 }
 let left=ad?.logo?337:146,span=1536-left-146
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=ink;c.font='italic 900 132px Arial'
 c.fillText(ad?.name||'REKLAM VEREBİLİRSİNİZ',left+span/2,ad&&!ad.slogan?131:97,span)
 c.fillStyle=accent;c.font=ad?'bold 64px Arial':'bold 48px Arial'
 c.fillText(ad?ad.slogan:'ÇAY KAÇAĞI   •   NUSAYBİN',left+span/2,204,span)
 c.strokeStyle='#ffffff55';c.lineWidth=3;c.strokeRect(6,7,1524,242)
 if(ad?.logo){
 let img=new Image()
 img.onload=()=>{
 if(canvas.dataset.logo!==ad.logo)return
 let s=Math.min(194/img.width,194/img.height)
 c.fillStyle='#fff';c.fillRect(112,20,216,216)
 c.drawImage(img,220-img.width*s/2,128-img.height*s/2,img.width*s,img.height*s)
 done?.()}
 canvas.dataset.logo=ad.logo;img.src=ad.logo
 }else canvas.dataset.logo=''
}

