const softShade=canvasMat(128,128,c=>{
 let grad=c.createRadialGradient(64,64,8,64,64,63)
 grad.addColorStop(0,'rgba(30,16,14,.65)');grad.addColorStop(.6,'rgba(40,23,20,.32)');grad.addColorStop(1,'rgba(40,23,20,0)')
 c.fillStyle=grad;c.fillRect(0,0,128,128)
},1,1,true)
softShade.transparent=true;softShade.depthWrite=false
const shadeGeo=new T.PlaneGeometry()
function contact(p,x,y,z,w,d){
 let plane=box(p,softShade,x,y,z,w,d,1,shadeGeo)
 plane.rotation.x=-pi/2;plane.castShadow=false
}
// Ground floors are built separately from the residential storeys.
const atlasPlanes={}
async function loadFronts(){
 for(let key of ['shops','flats']){
 let map=await loader.loadAsync(assets[key+'.png'])
 map.anisotropy=12;map.colorSpace=T.SRGBColorSpace
 let material=key==='shops'?new T.MeshBasicMaterial({map,color:0xeee7df}):new T.MeshLambertMaterial({map})
 atlasPlanes[key]=Array.from({length:9},(_,k)=>{
 let geo=new T.PlaneGeometry()
 let uv=geo.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,(k%3+.025+.95*uv.getX(j))/3,(2-Math.floor(k/3)+.038+.924*uv.getY(j))/3)
 return {geo,material}
 })
 }}
function detail(p,key,k,x,y,z,w,h,angle=0){
 let {geo,material}=atlasPlanes[key][k]
 let panel=box(p,material,x,y,z,w,h,1,geo)
 panel.rotation.y=angle
 return panel
}
const trade=[
 'Demlik|ÇAY OCAĞI','Fırat|MOBİL','İpek|KUMAŞ','Botan|TERMOS','Zümrüt|PARFÜMERİ','Dicle|BAHARAT','Usta|BAKIR','Taş Fırın|EKMEK','Mira|EV ALETLERİ',
 'Sınır|ELEKTRONİK','Çınar|KIRAATHANE','Hevî|TEKSTİL','Güneş|ÇEREZ','Aras|TİCARET','Derya|ÇEYİZ','Misk|KOZMETİK','Saray|BAKLAVA','Baran|KOT',
 'Meydan|İLETİŞİM','Yasemin|ESANS','Mezra|AKTAR','Yıldız|PASTANESİ','Başak|ÇAY','Cihan|ZÜCCACİYE','Nergis|MANİFATURA','Seher|KAHVE','Kaya|ERKEK GİYİM',
 'Sedef|PARFÜM','Güney|MOBİL','Hasat|BAHARAT','Lale|MEFRUŞAT','Lozan|KAHVESİ','Ova|FIRIN','Birlik|BAKIR','Aydın|GİYİM','Dem|ÇAY',
 'Bahar|KUMAŞ','Bereket|ÇAY','Dost|KAHVE','Pınar|PASTANESİ','Ada|TEKNOLOJİ','Narin|KOZMETİK','Şifa|AKTAR','Mirza|ÇELİK','Deniz|MODA']
const contents=[8,4,1,3,5,2,3,7,4,4,8,1,2,0,3,5,7,6,4,5,2,7,0,3,1,8,6,5,4,2,1,8,7,3,6,0,1,0,8,7,4,5,2,3,6]
const fasciaColors=['#163230','#973522','#564234','#203462','#622f46','#66412a','#262832','#066357','#792822','#ece0c7']
function fascia(g,id,w,y,z,h){
 let [brand,category]=trade[id].split('|'),style=id%5,bg=fasciaColors[(id*7+Math.floor(id/4))%10]
 let board=canvasMat(1024,192,c=>{
 c.fillStyle=bg;c.fillRect(0,0,1024,192)
 let fade=c.createLinearGradient(0,0,0,192)
 fade.addColorStop(0,'#0006');fade.addColorStop(.32,'#ffffff08');fade.addColorStop(1,'#0003')
 c.fillStyle=fade;c.fillRect(0,0,1024,192)
 c.fillStyle=c.strokeStyle=bg==='#ece0c7'?'#652927':style===2?'#ffdb8e':'#fff3dd'
 c.textAlign='center';c.textBaseline='middle'
 if(style===0||style===3){
 c.font=style===0?'italic bold 136px Georgia':'900 114px Arial'
 c.fillText(style===0?brand:brand.toLocaleUpperCase('tr'),512,71,948)
 c.font='bold 44px Arial';c.fillText(category.split('').join(' '),512,156,943)
 }else{
 c.font=style===2?'bold 107px Georgia':'900 112px Arial'
 c.fillText(brand.toLocaleUpperCase('tr')+' '+category,512,101,947)}
 if(style===2||style===0){c.lineWidth=3;c.strokeRect(12,10,1000,172)}
 },1,1,true)
 box(g,0x392e29,0,y,z,w,h+.06,.216)
 box(g,board,0,y,z+.112,w-.042,h,.014)
}
const shopGlass=new T.MeshBasicMaterial({color:0x9bcbe1,transparent:true,opacity:.13,depthWrite:false})
const bolt=0x908678
function shopfront(g,id,w,bazaar,top)
{
 let type=contents[id],frame=[0x292526,0x78472f,0xd1d2ca,0x3c4546][id%4]
 let base=bazaar?0:.132,header=.53+.12*(id%4),h=top-header-base-.18
 let opening=(id%3-1)*w*.21
 let width=w-.38
 let recess=.24+id%3*.14
 // Side reveals, threshold and shop interior
 box(g,ink,0,base+h/2,.014,w,h,.036)
 detail(g,'shops',type,0,base+h/2,.041,width,h)
 box(g,0xa09688,0,base+.048,.34,w,.096,.75)
 box(g,frame,0,base+h,.31,w,.15,.7)
 for(let s of [-1,1]){
 box(g,id%3?wall:frame,s*(w*.5-.094),top/2,.29,.188,top,.62)
 let q=opening+s*.52
 box(g,frame,q,base+h*.46,recess+.12,.077,h*.92,.075)
 let edge=s*width*.5,span=abs(edge-q)
 box(g,shopGlass,(edge+q)/2,base+h*.465,recess+.106,span,h*.91,.025)
 box(g,frame,(edge+q)/2,base+.165,recess+.12,span,.244,.075)
 if(span>2.25)box(g,frame,(edge+q)/2,base+h*.47,recess+.12,.055,h*.9,.06)
 }
 box(g,frame,0,base+h*.91,recess+.12,width,.08,.084)
 if(id%2===0&&!goods[id]){
 let door=group(g,opening-.51,base,recess+.1);door.rotation.y=-.96
 box(door,shopGlass,.49,h*.455,0,.986,h*.9,.025)
 box(door,frame,.976,h*.455,0,.058,h*.897,.061)
 for(let t of [.09,h*.885])box(door,frame,.49,t,0,.98,.067,.07)
 cyl(door,chrome,.88,1.12,.063,.043,.511,.043)
 }
 if(id%11===6||id%13===10){
 let sh=id===6?.33:.78
 box(g,bolt,0,base+h*(1-sh/2),.704,width,h*sh,.081)
 for(let j=0;j<h*sh;j+=.075)box(g,0x655f57,0,base+h-j,.753,width,.016,.018)
 }
 fascia(g,id,w-.17,top-header/2-.061,.446,header)
 if(id%4===1||id%7===2){
 let a=group(g,w/2-.23,top-.11,1.07);a.rotation.y=pi*.5
 box(a,ink,0,.556,0,1.378,.052,.053)
 let blade=['GİRİŞ','SERVİS','ŞAL','TERMOS','ESANS','AKTAR','BAKIR','SİMİT','EV ALETLERİ','TEKNİK','KAHVE','PERDE','ÇEREZ','ÇAY','ÇEYİZ','ESANS','TATLI','GİYİM','GSM','KOKU','AKTAR','KEK','ÇAY','MUTFAK','İPEK','MİRRA','KOT','KOZMETİK','GSM','ÇEREZ','ÇEYİZ','MİRRA','SİMİT','KAZAN','KOT','DEM','ŞAL','DEM','MİRRA','TATLI','GSM','ESANS','ÇEREZ','MUTFAK','KOT'][id]
 sign(a,blade,fasciaColors[id%9],0,0,0,1.344,.69)
 sign(a,blade,fasciaColors[id%9],0,0,-.058,1.344,.69).rotation.y=pi
 }
 let canopy=goods[id]!=='vacuum'&&(bazaar?id%5!==2:id%3===0)
 if(canopy){
 let len=.68+.23*(id%5),y=base+h-.022,shade=[0x743027,0x133f38,0xb89d72,0x384052,0x905633][id%5]
 let stripes=id%3===0?13:1
 for(let j=0;j<stripes;j++){
 let col=j%2?0xe7d6b9:shade,x=(j+.5-stripes*.5)*(w-.18)/stripes
 box(g,col,x,y-len*.099,.59+len*.5,(w-.18)/stripes,.049,len*1.024).rotation.x=.202
 box(g,col,x,y-len*.2-.116,.59+len,(w-.18)/stripes,.24,.037)
 }
 for(let s of [-1,1])line(g,bolt,[s*(w/2-.17),y-.641,.51],[s*(w/2-.17),y-len*.205,len+.58],.038)
 }
 if(goods[id]){displayGoods(g,id,w,base,bazaar);return}
 let stand=group(g,opening>0?-w*.21:w*.21,base,1.126)
 if(type===8){let t=group(g,0,base,.218);t.scale.setScalar(.89);teaHouse(t)}
 if(type===2){
 for(let j=-1;j<=1;j++){
 let a=group(stand,j*.648,0,rand()*.181);a.scale.setScalar(.762+rand()*.17)
 sack(a,0,0,0);oval(a,[gold,red,0x886337][j+1],0,.863,0,.67,.176,.67)}
 for(let j=0;j<7;j++)for(let e=0;e<8;e++)oval(g,e%3?0x8b1f13:0xc64a19,w*.39-j*.12,base+h-.18-e*.091,.853,.092,.151,.093)
 }
 if(type===1||type===6){
 let a=stand;a.rotation.y=.27
 for(let s of [-1,1])cyl(a,chrome,s*.712,.828,0,.043,1.65,.043)
 box(a,chrome,0,1.662,0,1.56,.057,.051)
 for(let j=0;j<10;j++){
 let b=group(a,j*.141-.634,0,0);b.rotation.y=-.68
 box(b,wood,0,1.56,0,.054,.152,.04)
 detail(b,'shops',type,0,1.018,.034,.38,.973)
 box(b,[0x36465e,0xb9916d,0x753838,0x373833][j%4],0,1.018,0,.394,.989,.06)}
 }
 if(type===3){
 for(let j=-1;j<2;j++)for(let t=0;t<3-j%2;t++){
 cyl(stand,j?0xa85e36:chrome,j*.49,.167+t*.243,0,.466,.246,.466)
 cyl(stand,cream,j*.49,.284+t*.243,0,.484,.028,.484)}
 }
 if(type===0){
 model(stand,crate,0,0,0,.981,.677,.712)
 for(let j=-1;j<=1;j++){
 box(stand,j?0x562018:0x1c281f,j*.303,.865,0,.288,.39,.425)
 box(stand,gold,j*.303,.876,.216,.239,.097,.014)
 }
 }
 if(type===7){
 box(stand,0x72412a,0,.392,0,1.84,.784,.753)
 for(let j=-4;j<=4;j++)box(stand,wood,j*.192,.394,.387,.165,.618,.025)
 box(stand,0x735032,0,1.087,0,1.829,.684,.729)
 detail(stand,'shops',7,0,1.09,.383,1.84,.694)
 for(let s of [-1,1]){
 detail(stand,'shops',7,s*.919,1.09,0,.733,.691,s*pi/2)
 for(let back of [-1,1])box(stand,chrome,.925*s,1.082,back*.381,.043,.75,.044)
 }
 for(let y of [.75,1.447])box(stand,chrome,0,y,0,1.94,.073,.848)
 }
 if([0,1,2,3,6,7].includes(type))contact(stand,0,.021,0,2.73,1.41)
 if(id%3!==1)passer(g,opening>0?w*-.39:w*.39,base,1.87,rand()*3-1.5)
}
const roofPaint=[0xb7a698,0xd59773,0xc1bdb2,0xd3b78a,0x555962,0xca9283,0x9c8e7c,0xdbceb1,0xaab194]
function storey(g,type,w,y,h,depth,side){
 let tint=roofPaint[type]
 box(g,tint,0,y,depth/2,w,h,depth+.04)
 detail(g,'flats',type,0,y,depth+.026,w-.05,h-.04)
 detail(g,'flats',type,side*(w*.5+.009),y,-2.94,6,h-.07,side*pi/2)
 box(g,tint,0,y-h*.5,depth/2,w+.076,.135,depth+.346)
 if(type===1||type===6){
 let b=group(g,0,y-h*.5,depth)
 box(b,tint,0,.065,.418,w,.157,.916)
 box(b,charcoal,0,1.087,.84,w,.048,.055)
 for(let j=-w*.5;j<w*.5;j+=.263)box(b,charcoal,j,.575,.84,.026,1.023,.026)
 for(let s of [-1,1]){
 box(b,tint,s*(w/2-.08),.52,.428,.121,.937,.85)
 box(b,wood,s*w*.314,.312,.686,.96,.312,.291)
 for(let v=-2;v<=2;v++)oval(b,v%2?0x4c7438:0x305932,s*w*.314+.17*v,.526,.73,.294,.356,.348)
 }}
 if(type===0||type===5)box(g,ac,.14*w,y-h*.267,depth+.17,.964,.51,.327)
}
function block(p,side,x,z,w,id,bazaar=false){
 let g=group(p,side*x,0,z);g.rotation.y=-side*pi/2
 let top=(bazaar?3.48:3.82)+[.21,-.145,.018,.381][id%4]
 let floors=bazaar?[1,2,1,0,2,1,1,0,2,1,1][id%11]:[4,2,3,5,3,2,4][id%7]
 let type=[3,8,1,0,6,5,2,7,0,1,3,4,8,2,5,7,6][id%17]
 let gap=id%4===0?.77:type===2?.879:.125
 let fh=2.744+.1*(id%4),h=top+floors*fh
 box(g,roofPaint[type],0,h/2,-3.017,w,h,6)
 shopfront(g,id,w,bazaar,top)
 contact(g,0,bazaar?.014:.149,.534,w*1.45,2.317)
 for(let j=0;j<floors;j++)storey(g,j===0&&type===2&&id%2?7:type,w,top+fh*(j+.5),fh,gap,side)
 box(g,roofPaint[type],0,h,.107,w+.145,.217,.716+gap*2)
 if(id%2===0||!bazaar){
 let a=group(g,w*.23,h,-1.35)
 cyl(a,bolt,0,.694,0,.044,1.46,.049)
 oval(a,0xddd5c6,0,1.158,.09,.934,.964,.147).rotation.x=-.58
 line(a,steel,[0,1,0],[0,1.41,.69],.036)
 if(id%3!==0){
 box(g,petrol,-1.12,h+.61,-1.23,1.775,1.349,.13).rotation.x=-.63
 cyl(g,chrome,-1.12,h+1.338,-1.78,.523,1.886,.523).rotation.z=pi/2}
 }
 let edge=w*.5-.095
 cyl(g,bolt,edge,h/2,.636,.091,h,.091)
 if(id%2){
 box(g,charcoal,-edge+.114,2.58,.72,.257,.451,.213)
 box(g,lamp,-edge+.114,2.58,.835,.178,.343,.025)}
 if(floors>0){
 for(let i=0;i<6;i++){
 let point=n=>[w*(n/6-.5),top+.418-.374*sin(n*pi/6),gap+.276]
 line(g,ink,point(i),point(i+1),.022)}
 }
}
function rowOfShops(p,s,i,bazaar){
 let n=bazaar?(s<0?4:5):3
 let start=bazaar?i*9+(s<0?0:4):27+(i-3)*6+(s<0?0:3)
 let alley=(i===1&&s>0)||(i===4&&s<0)
 let widths=Array.from({length:n},()=>.79+rand()*.54),sum=widths.reduce((a,b)=>a+b)
 let z=0
 for(let j=0;j<n;j++){
 if(alley&&j===1){
 box(p,tile,s*9,.012,-z-1.535,9,.058,3.091)
 for(let q of [-1,1])box(p,wall,s*10,2.052,-z-1.54+q*1.52,6,4.13,.13)
 passer(p,s*7.32,0,-z-1.466,-s*1.432)
 z+=3.08
 }
 let w=widths[j]*(alley?20.92:24)/sum,id=start+j
 let x=(bazaar?5.576:7.687)+rand()*(bazaar?.665:1.42)
 block(p,s,x,-z-w/2,w,id,bazaar)
 box(p,bazaar?tile:0xb5aaa0,s*(x-1.28),bazaar?-.036:.091,-z-w/2,3.12,.071,w)
 z+=w
 }
}




// Product displays use the same instancing pass as the storefronts.
const goods={1:'audio',3:'bottle',4:'scent',8:'vacuum',9:'audio',14:'bottle',15:'dryer',18:'audio',23:'bottle',27:'dryer',28:'vacuum',33:'bottle',40:'audio',41:'scent',43:'bottle'}
const palettes=[0x618c72,0xe68191,0x3f465c,0xd7c5a5,0x77bcca,0xaa8ccb]
const mugNeck=new T.CylinderGeometry(.5,.36,1,16)
const earBand=new T.TorusGeometry(.17,.024,6,18,pi)
const ventRing=new T.TorusGeometry(.104,.041,8,18)
function tumbler(p,c,classic){
 if(classic){
 cyl(p,c,0,.308,0,.228,.59,.228)
 for(let y of [.031,.535,.592])cyl(p,chrome,0,y,0,.24,.033,.24)
 cyl(p,ink,0,.631,0,.191,.08,.191)
 cyl(p,chrome,0,.73,0,.205,.144,.205)
 for(let y of [.185,.474])box(p,ink,.155,y,0,.132,.044,.063)
 box(p,ink,.208,.33,0,.047,.305,.064)
 }else{
 cyl(p,c,0,.105,0,.173,.21,.173)
 box(p,c,0,.256,0,.241,.125,.241,mugNeck)
 cyl(p,c,0,.42,0,.241,.246,.241)
 cyl(p,chrome,0,.549,0,.249,.025,.249)
 cyl(p,cream,0,.579,0,.253,.039,.253)
 box(p,c,0,.607,0,.203,.024,.069)
 cyl(p,cream,-.066,.694,0,.025,.199,.025)
 for(let y of [.237,.488])box(p,c,.166,y,0,.162,.042,.063)
 box(p,c,.231,.36,0,.044,.274,.066)
 }
 box(p,cream,0,.421,.12,.099,.018,.009)
}
function vacuum(p,c,wand){
 soft(p,0x383847,0,.083,.112,.533,.144,.324)
 cyl(p,c,0,.081,.241,.103,.49,.103).rotation.z=pi/2
 for(let s of [-1,1])cyl(p,ink,s*.206,.071,.007,.127,.052,.127).rotation.z=pi/2
 let a=group(p,0,.115,0);a.rotation.x=-.121
 cyl(a,steel,0,.088,0,.117,.196,.117)
 cyl(a,wand,0,.64,0,.066,1.015,.066)
 for(let y of [.21,1.094])cyl(a,ink,0,y,0,.09,.108,.09)
 cyl(a,chrome,0,1.26,0,.182,.29,.182)
 cyl(a,0x66747e,0,1.256,0,.186,.15,.186)
 cyl(a,c,0,1.425,0,.252,.093,.252)
 for(let j=0;j<9;j++)cyl(a,0x535766,.118*cos(j*.698),1.472,.118*sin(j*.698),.069,.123,.069)
 cyl(a,ink,0,1.553,0,.242,.062,.242)
 cyl(a,c,0,1.635,0,.221,.111,.221)
 line(a,ink,[0,1.49,-.057],[0,1.222,-.265],.092)
 soft(a,0x3b3a44,0,1.207,-.212,.172,.092,.252)
}
function accessories(p,c,kind){
 if(kind==='dryer'){
 cyl(p,chrome,0,.247,0,.097,.456,.097)
 cyl(p,ink,0,.06,0,.102,.074,.102)
 for(let z of [-.094,-.048,0,.048,.094])box(p,z===.094?c:steel,0,.534,z,1,1,1,ventRing)
 }else if(kind==='audio'){
 box(p,c,0,.298,0,1,1,1,earBand)
 for(let s of [-1,1]){
 box(p,chrome,s*.168,.241,0,.034,.141,.047)
 oval(p,ink,s*.132,.149,0,.114,.23,.203)
 oval(p,c,s*.187,.15,0,.095,.213,.19)}
 }else{
 soft(p,c,0,.117,0,.207,.23,.127)
 cyl(p,gold,0,.266,0,.093,.088,.093)
 box(p,cream,0,.117,.064,.118,.087,.013)
 }
}
function displayGoods(g,id,w,base,bazaar){
 let kind=goods[id],vac=kind==='vacuum',cups=kind==='bottle',small=kind==='scent'
 let title={bottle:'TERMOS',vacuum:'ŞARJLI SÜPÜRGE',dryer:'SAÇ KURUTMA',audio:'KULAKLIK',scent:'PARFÜM'}[kind]
 let a=group(g,0,base,bazaar?1.207:1.751)
 a.rotation.y=-Math.sign(g.rotation.y)*.504
 let color=vac?0x272631:cups?0x234f47:0x403745
 let ht=vac?.223:.704
 box(a,color,0,ht/2,0,2.136,ht,.724)
 box(a,0xe8decd,0,ht,0,2.19,.064,.788)
 contact(a,0,.018,0,2.78,1.342)
 if(vac){
 box(a,color,0,1.154,-.371,2.058,1.966,.066)
 for(let i=0;i<4;i++)box(a,0x454558,(i-1.5)*.5,1.16,-.321,.446,1.746,.057)
 sign(a,title,'#63298d',0,2.081,-.293,2.156,.347)
 }else{
 sign(a,title,cups?'#1b433a':'#312940',0,.403,.375,1.925,.413)
 box(a,color,0,ht+.154,-.17,2.106,.302,.357)
 }
 let n=small?7:vac?3:cups?5:4
 for(let row=0;row<(vac?1:2);row++)for(let i=0;i<n;i++){
 let b=group(a,(i-(n-1)*.5)*(2.032/n)-(cups?.052:0),ht+.034+row*.294,vac?.124:row?-.156:.178)
 let c=palettes[(i+id+row*3)%6]
 if(cups)tumbler(b,c,row===1)
 else if(vac){b.rotation.y=-.46;vacuum(b,[0x8229d5,0xf63272,0x2877cf][i],[0xe58616,0xad39d5,0x247cdb][i])}
 else accessories(b,c,kind)
 }
 if(w>4.1)passer(g,-Math.sign(g.rotation.y)*(w*.5-.493),base,1.21,.29)
}


