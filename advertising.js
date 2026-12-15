const campaigns=JSON.parse($('campaigns').textContent)
const bannerMaps=[],overhead=[]
let campaignDay=''
function updateAds(){
 campaignDay=localDay()
 for(let i=0;i<areas.length;i++){
 let slot=campaigns.slots[i],active=liveAd(slot,campaignDay)
 let map=bannerMaps[i]
 paintBanner(map.image,active?slot:null,()=>map.needsUpdate=true)
 map.needsUpdate=true
 $('zone').options[i].textContent=areas[i]+(active?' · '+slot.name:' · Reklam alanı')
 }
}
function addBanners(){
 for(let label of areas){
 $('zone').add(new Option(label,label))
 let map=new T.CanvasTexture(document.createElement('canvas'))
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;bannerMaps.push(map)
 }
 updateAds()
 for(let i of [1,2,3,5,6,8,10,12,15,18,21,24,27,30,33]){
 let section=sector(i),p=chunks[i],z=i===1?-10:-12.8
 let w=[8.25,9.6,9,8][section]??8,h=w/6
 let cloth=new T.PlaneGeometry(w,h,32,4),coords=cloth.attributes.position
 for(let j=0;j<coords.count;j++){
 let u=coords.getX(j)/w
 coords.setY(j,coords.getY(j)+u*u*.72)
 coords.setZ(j,.055*Math.sin(u*31)+.034*Math.sin(u*11+coords.getY(j)))
 }
 let mesh=new T.Mesh(cloth,new T.MeshBasicMaterial({map:bannerMaps[section]}))
 overhead.push(mesh);put(p,mesh,0,4.94,z)
 for(let s of [-1,1]){
 let edge=s*(section===0?5.98:w/2+.49)
 if(section)cyl(p,0x303444,edge,3.05,z,.092,6.1,.092)
 for(let dir of [-1,1])line(p,ink,[s*w/2,5.12+dir*h/2,z],[edge,5.19+dir*h/2,z],.037)
 }}
 setInterval(()=>{if(localDay()!==campaignDay)updateAds()},60000)
}
function offerText(){
 let brand=$('business').value.trim()
 return 'Merhaba, '+(brand?brand+' için ':'')+'Çay Kaçağı oyununda '+$('zone').value+' bölgesine reklam vermek istiyorum. '+$('duration').value+' için fiyat ve uygunluk bilgisi alabilir miyim?'
}
function offerLink(){
 const value=campaigns.contact.trim(),num=value.replace(/\D/g,'').replace(/^0(?=5\d{9}$)/,'90').replace(/^5(?=\d{9}$)/,'905')
 let dest=value.includes('@')?'mailto:'+value+'?subject=Nusaybin%20Sponsorluk&body=':num?'https://wa.me/'+num+'?text=':''
 $('contactText').textContent=value||'Talebini kopyalayıp oyun sahibine iletebilirsin.'
 $('sendOffer').hidden=!dest
 $('sendOffer').textContent=value.includes('@')?'E-posta yaz':'WhatsApp’ta aç'
 $('sendOffer').href=dest+encodeURIComponent(offerText())
 $('copyOffer').textContent='Talebi kopyala'
 $('proposal').value=offerText()
}
$('offers').onclose=()=>$('advertise').blur()
$('advertise').onclick=()=>{offerLink();$('offers').showModal()}
$('offers').oninput=offerLink
$('closeOffer').onclick=()=>$('offers').close()
$('copyOffer').onclick=async()=>{
 try{await navigator.clipboard.writeText(offerText());$('copyOffer').textContent='Kopyalandı'}
 catch{$('proposal').focus();$('proposal').select();$('copyOffer').textContent='Metni seçip kopyala'}
}


