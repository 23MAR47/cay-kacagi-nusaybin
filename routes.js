// Route sections are 24 m. The runner can enter at any section boundary.
const stageStarts=[0,3,6,8,11,14,17,20,23,26,29,32]
const sectionCount=35,lapLength=sectionCount*24
let selected=0,routeOffset=0
function sector(i){return stageStarts.findLastIndex(a=>a<=i)}
function zoneAt(d){return sector(Math.floor((d+routeOffset+12)/24)%sectionCount)}
const straw=0xdbab53,sand=0xc39b68,olive=0x63763c
const slate=0x394551,rust=0x9b4225,stone=0xb99b79
const bulb=new T.MeshBasicMaterial({color:0xffe398})
const roofGeo=new T.ConeGeometry(1,1,4)
const fieldMat=paving([159,122,78],1,1,3,2)
const reeds=paving([174,144,61],24,1,5,1)
function strip(p,m,w=8.4,marks=0xf2d8a9){
 box(p,m,0,-.115,-12,w,.23,24)
 for(let s of [-1,1]){
 for(let j=0;j<8;j++)box(p,marks,s*1.11,.006,-1.5-j*3,.052,.01,1.6)
 box(p,marks,s*3.44,.011,-12,.115,.016,24)
 }}
function deck(p,width=8){
 for(let j=0;j<60;j++)box(p,[0x945735,0xb27549,0xa46a44,0xbc8250][j%4],0,-.117,-.2-j*.4,width,.234,.394)
 for(let x of [-3.52,-1.11,1.11,3.52])box(p,0xefce8f,x,.008,-12,.062,.012,24)
}
function railing(p,x,c){
 for(let j=0;j<12;j++)box(p,c,x,.52,-j*2,.126,1.21,.13)
 for(let y of [.39,1.05])box(p,c,x,y,-12,.128,.109,24)
}
function mountains(p,s,x,h){
 for(let j=0;j<4;j++){
 let z=-3-j*6
 let m=box(p,[0xb68e6c,0xa58065,0x846b5d,0x927455][j],s*(x+rand()*4),-2,z,7,h*(.7+rand()*.49),7.2,crown)
 m.rotation.y=j
 }}
function festoon(p,z,night=false){
 for(let s of [-1,1])cyl(p,ink,s*4.8,2.95,z,.082,5.93,.082)
 for(let j=-8;j<8;j++){
 let x=j*.6,h=4.94+.04*x*x
 line(p,ink,[x,h,z],[x+.6,4.94+.04*(x+.6)**2,z],.022)
 if(night){
 cyl(p,ink,x,h-.153,z,.039,.311,.039)
 oval(p,bulb,x,h-.347,z,.18,.26,.18)
 }else{
 box(p,[0xc54225,0xefb436,0x2f7476,0xeca56a][(j+8)%4],x,h-.207,z,.417,.445,.031).rotation.z=x*.076
 }
 }}
function streetMarket(p,i){
 strip(p,tarmac,27)
 for(let s of [-1,1]){
 skyline(p,s,12,i)
 for(let j=0;j<5;j++){
 let a=group(p,s*(5.32+rand()*.6),0,-2.4-j*4.8)
 a.rotation.y=-s*pi/2
 if((i+j*2+s)%5===0){tree(p,s*6.66,-2.4-j*4.8,4.749);continue}
 let cover=[0xae272a,0x165d70,0xdf9b25,0x2d7641,0xe3d5b5][(j+i+(s<0?2:0))%5]
 for(let u of [-1,1]){
 box(a,cover,0,2.95,u*1.164,4.72,.086,2.53).rotation.x=u*.352
 for(let side of [-1,1])cyl(a,steel,side*2.185,1.346,u*1.946,.058,2.695,.058)
 }
 box(a,cover,0,2.408,2.35,4.71,.274,.044)
 box(a,wood,0,.56,.732,3.89,1.074,1.37)
 for(let b=-1;b<=1;b++){
 let fruit=[0xd5371a,0x559334,0xf4991f,0xf5d052,0x541c43][(b+j+i+(s===1?3:1))%5]
 box(a,0xbb8a54,b*1.25,1.103,.7,1.173,.185,1.22)
 for(let n=0;n<16;n++)oval(a,fruit,b*1.25+(n%4-1.5)*.259,1.24+rand()*.106,.314+Math.floor(n/4)*.258,.283,.254,.274)
 }
 passer(a,.39,0,-.185,0)
 if((j+i+s)%3===0)passer(a,-1.54,0,1.67,2.97)
 sign(a,['KARPUZ','DOMATES','BİBER','ÜZÜM','KÖY PAZARI'][(i+j+(s<0?3:0))%5],'#4b3030',0,.852,1.443,1.64,.437)
 }}
 if(i!==12)festoon(p,-9)
}
function station(p,i){
 strip(p,tile,28)
 for(let n=0;n<32;n++)box(p,wood,5.938,.054,-.375-n*.75,2.695,.152,.258)
 for(let s of [-1,1])box(p,steel,5.938+s*.82,.175,-12,.091,.138,24)
 for(let j=0;j<2;j++){
 let z=-6-12*j
 let a=group(p,5.95,0,z)
 let passenger=i!==16
 box(a,passenger?0xe6d2ab:0x963b20,0,2.134,0,3.087,2.808,11.642)
 box(a,slate,0,3.612,0,3.199,.225,11.842)
 box(a,passenger?red:0x7a301d,0,1.536,0,3.112,.304,11.681)
 for(let n=-4;n<=4;n++){
 if(passenger){
 box(a,cream,-1.56,2.527,n*1.156,.048,1.054,.897)
 box(a,petrol,-1.599,2.52,n*1.156,.055,.929,.812)
 }else box(a,0x602e26,-1.579,2.195,n*1.173,.091,2.55,.079)
 }
 for(let t of [-4.24,-3.31,3.31,4.24])cyl(a,ink,0,.583,t,.955,2.17,.955).rotation.z=pi/2
 }
 if(i===15){
 let g=group(p,-8.4,0,-12);g.rotation.y=pi/2
 box(g,wall,0,3.84,-2,21,7.68,5)
 for(let x=-9;x<=9;x+=3)for(let y of [1.67,5.537]){
 box(g,limestone,x,y,.61,1.764,2.854,.225)
 box(g,petrol,x,y,.77,1.381,2.495,.127)
 box(g,cream,x,y,.847,.071,2.51,.07)
 box(g,cream,x,y+.409,.851,1.398,.081,.058)
 }
 box(g,stone,0,7.68,-2,21.581,.378,5.785)
 sign(g,'NUSAYBİN','#184872',0,3.676,.876,5.924,1.131)
 }else {
 for(let j=0;j<4;j++){tree(p,-9,-3-j*6,4);model(p,bench,-5.46,0,-3-j*6,2,.94,.71).rotation.y=pi/2}
 placard(p,-5.723,-14,'NUSAYBİN')
 }
 for(let j=0;j<4;j++)box(p,steel,-4.605,2.119,-2-j*6,.168,4.238,.149)
 box(p,slate,-6.32,4.19,-12,5.45,.197,24)
 mountains(p,1,23,8)
}
function plain(p,i){
 box(p,reeds,0,-.289,-12,100,.476,24)
 strip(p,fieldMat)
 for(let s of [-1,1]){
 for(let k=0;k<9;k++){
 let x=s*(5.43+rand()*13),z=-1-rand()*22
 cyl(p,straw,x,.709,z,1.51,1.51,1.637).rotation.z=pi/2
 for(let off of [-.412,.412])cyl(p,0xc08839,x+off,.709,z,1.54,.058,1.66).rotation.z=pi/2
 }
 for(let j=0;j<38;j++){
 let x=s*(4.29+rand()*1.24),z=-24*rand()
 cyl(p,olive,x,.335,z,.036,.831,.036)
 oval(p,0xf4de86,x,.797,z,.141,.369,.124)
 }
 mountains(p,s,41,7)
 }
 let a=group(p,-7,0,-11)
 box(a,red,0,1.12,0,1.77,.88,3.39);box(a,petrol,0,2.01,.563,1.687,1.395,1.529)
 box(a,cream,0,2.789,.573,1.94,.188,1.767)
 for(let x of [-.947,.947])for(let z of [-1.12,1.044]){
 let r=z>0?1.84:1.02
 cyl(a,ink,x,r/2,z,r,.54,r).rotation.z=pi/2
 cyl(a,red,x,r/2,z,r*.51,.56,r*.51).rotation.z=pi/2
 }
 if(i===18)placard(p,6.28,-15,'NUSAYBİN OVASI')
}
function mound(p,i){
 strip(p,fieldMat,9.3)
 box(p,0x8c964b,0,-.19,-12,85,.311,24)
 for(let s of [-1,1]){
 box(p,wall,4.721*s,.332,-12,.518,.665,24)
 for(let j=0;j<4;j++){
 let z=-2-j*6
 if(s===-1||i!==21)tree(p,7.6*s,z,3.69+rand())
 for(let k=0;k<3;k++)box(p,olive,s*(5.614+rand()),.264,z-k,.696,.395,.743,crown)
 }
 mountains(p,s,31,10)
 }
 if(i===21){
 oval(p,0x958b4a,16.722,-1,-12,21,16,23)
 for(let j=0;j<6;j++)box(p,stone,9.992+rand()*3,1.8+rand(),-3-j*3,.97,1.090,3.094)
 placard(p,6.21,-4,'GIRNAVAS HÖYÜĞÜ')
 }
 for(let j=0;j<4;j++)tree(p,-11,-3-j*6,5.9)
 box(p,water,-5.911,-.021,-12,1.81,.04,24)
}
const rug=canvasMat(256,256,c=>{
 c.fillStyle='#912a25';c.fillRect(0,0,256,256)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
 c.save();c.translate(32+i*64,32+j*64);c.rotate(.785)
 for(let r of [21,17,11,6]){c.fillStyle=({21:'#dfb16a',17:'#173643',11:'#dc6952',6:'#ede0bc'})[r];c.fillRect(-r,-r,2*r,2*r)}
 c.restore()}
},1,1)
function shelter(p,x,z,s,dining){
 let a=group(p,x,0,z);a.rotation.y=-s*pi/2
 box(a,wood,0,.147,0,4.89,.276,4.174)
 for(let u of [-1,1])for(let v of [-1,1])box(a,wood,u*2.237,1.21,v*1.871,.128,3.782,.127)
 let roof=box(a,dining?pick([0xad3730,0x326b47,0xc19557]):0x764329,0,3.512,0,3.954,1.367,3.953,roofGeo)
 roof.rotation.y=.785
 if(dining){
 box(a,rug,0,.315,0,4.592,.078,3.91)
 for(let u of [-1,1]){
 box(a,rug,u*1.789,.526,0,.861,.329,3.77)
 box(a,rug,u*2.141,.836,0,.209,.723,3.771)
 }
 cyl(a,0xe7c886,0,.691,.167,1.742,.157,1.742)
 cyl(a,wood,0,.491,.167,.285,.482,.285)
 for(let x of [-.445,0,.445])cyl(a,cream,x,.781,.164,.387,.061,.387)
 }else{
 box(a,wood,0,1,0,2.69,.156,1.197)
 for(let u of [-1,1]){
 box(a,wood,u,.665,0,.15,.764,.836)
 box(a,wood,0,.616,u*.979,2.614,.14,.444)}
 }
}
function lake(p,i){
 box(p,water,17,-.422,-12,27,.217,24)
 box(p,olive,-14,-.212,-12,22,.336,24)
 strip(p,road,8)
 railing(p,3.853,steel)
 mountains(p,1,33,12);mountains(p,-1,19,11)
 for(let j=0;j<3;j++){
 shelter(p,-7.684,-4-j*8,-1,false)
 tree(p,-5.117,-.77-j*8,4.612)
 }
 let boat=group(p,11+rand()*6,-.22,-11);boat.rotation.y=1.15
 oval(boat,0xd35434,0,0,0,1.791,1.016,4.64)
 oval(boat,cream,0,.264,0,1.634,.576,4.14)
 cyl(boat,wood,0,2.014,0,.081,4,.081)
 for(let j=0;j<11;j++)box(boat,cream,0,.944+j*.25,.087*(11-j),.042,.254,.171*(11-j))
}
function whitewater(p,i){
 box(p,water,0,-.491,-12,29,.284,24)
 deck(p)
 for(let s of [-1,1]){
 mountains(p,s,19,12)
 for(let j=0;j<3;j++){
 if((i+j+s)%4===0){tree(p,s*7.22,-4-j*8,4.55)}else shelter(p,s*6.824,-4-j*8+s*.639,s,true)
 tree(p,s*10.19,-1-8*j,5.422)
 tree(p,s*12.19,-3-8*j,6.55)
 for(let n=0;n<6;n++){
 let x=4.19+rand()*.394,z=-8*j-n-1
 box(p,0x8e8881,s*x,-.416,z,.488,.558,.626,crown)
 oval(p,0xc4efea,s*(x-.143),-.294,z+.331,.535,.065,1.151)
 }}
 }
 if(i!==27)festoon(p,-7,false)
}
function ridge(p,i){
 strip(p,road,9)
 for(let s of [-1,1]){
 box(p,stone,s*15,-1,-12,22,1.78,24)
 mountains(p,s,s===1?11:24,s===1?15:9)
 for(let j=0;j<8;j++){
 box(p,pick([0xaa825c,0xe1bb88,0xa57652]),s*(4.95+rand()*2),.116,-j*3,1.119,rand()*1.452+.571,1.732,crown)
 }
 }
 if(i===30){
 let a=group(p,0,0,-13)
 for(let s of [-1,1]){box(a,wall,s*5.435,2.46,0,2.65,5.16,9.47)}
 for(let j=0;j<18;j++){
 let ang=(j+.5)*pi/18
 box(a,wall,cos(ang)*5.145,4.91+sin(ang)*2.93,0,1.08,1.982,9.39).rotation.z=ang-pi/2
 }
 for(let z of [-4,-1,2,4])for(let s of [-1,1])box(a,bulb,s*4.067,3.26,z,.184,.417,.292)
 }else{
 for(let j=0;j<3;j++)tree(p,-7.82,-j*8-1,3.951)
 }
}
const neon=[0xf68444,0x41daca,0xe95687].map(color=>new T.MeshBasicMaterial({color}))
function nightMarket(p,i){
 strip(p,basalt,22,0xf8d68c)
 for(let s of [-1,1]){
 skyline(p,s,10,i)
 for(let j=0;j<4;j++){
 let g=group(p,s*5.759,0,-3-j*6);g.rotation.y=-s*pi/2
 let c=neon[(j+i+(s===1?1:0))%3]
 box(g,ink,0,2.754,-1.676,6,5.51,3.313)
 detail(g,'shops',j%2?6:1,0,1.526,.051,5.538,2.982)
 for(let x of [-2.822,2.822])box(g,c,x,1.688,.163,.064,3.376,.071)
 box(g,c,0,3.821,.224,5.876,.058,.087)
 sign(g,['GİYİM','KUMAŞ','ÇEYİZ','KOT'][(j+i+(s>0?1:0))%4],'#211937',0,3.398,.23,4.781,.724)
 for(let x of [-1.771,1.771])cyl(g,steel,x,1,.977,.06,2,.06)
 box(g,chrome,0,1.971,.977,3.621,.052,.084)
 for(let n=-5;n<=5;n++){
 let shirt=group(g,n*.312,1.312,.977);shirt.rotation.y=.328
 let col=pick([0xe36c38,0x31897a,0x733558,0xeee3ae,0x343762])
 box( shirt,col,0,0,0,.287,1.159,.311)
 box( shirt,chrome,0,.59,0,.028,.15,.03)
 }
 if(j%2)passer(g,2.012,0,1.457,-1.57)
 }
 }
 for(let z of (i===33?[-18,-22]:[-3,-9,-16,-22]))festoon(p,z,true)
}
const stageFns=[streetMarket,station,plain,mound,lake,whitewater,ridge,nightMarket]

// Stage challenges and the start selector
const tasks=[['tea',5],['lane',4],['item',1],['jump',2],['tea',7],['roll',2],['lane',5],['item',2],['jump',3],['tea',8],['roll',3],['item',2]]
const verbs={tea:'çay topla',lane:'şerit değiştir',jump:'kez zıpla',item:'ürün topla',roll:'kez yuvarlan'}
let activeArea=0,progress=0,completed=[],night=0
try{completed=JSON.parse(localStorage.getItem('cayStages')||'[]');if(!Array.isArray(completed))completed=[]}catch{}
const number=i=>String(i+1).padStart(2,'0')
function mission(key){
 if(state!=='run')return
 let [action,n]=tasks[activeArea]
 if(key!==action||progress>=n)return
 if(++progress===n){
 bonus+=750;flash('Görev tamam! +750',1.3);tone(685,1430,.28)
 if(!completed.includes(activeArea)){
 completed.push(activeArea)
 try{localStorage.setItem('cayStages',JSON.stringify(completed))}catch{}
 }
 }
}
function skyLight(dt){
 let id=zoneAt(dist),target=id===11?1:id===10?.35:0
 night=lerp(night,target,1-Math.exp(-dt*3))
 scene.backgroundIntensity=1-night*.992
 sun.intensity=2.04-night*1.36;ambient.intensity=1.82-night*.65
 sun.color.setRGB(1,.827-night*.48,.563+night*.27)
 ambient.color.setRGB(1-night*.62,.947-night*.56,.864)
 scene.fog.color.setRGB(lerp(.974,.017,night),lerp(.761,.013,night),lerp(.546,.078,night))
}
function selectStage(i){
 selected=i;routeOffset=stageStarts[i]*24
 night=i===11?1:i===10?.35:0
 reset();screen('menu');skyLight(1)
 $('routes').close();$('routeOpen').blur()
}
$('routeOpen').onclick=()=>{
 let grid=$('routeGrid');grid.replaceChildren()
 areas.forEach((name,i)=>{
 let b=document.createElement('button'),[action,n]=tasks[i]
 b.setAttribute('aria-pressed',i===selected)
 b.innerHTML='<span>'+number(i)+(completed.includes(i)?' ✓':'')+'</span><b>'+name+'</b><small>'+n+' '+verbs[action]+'</small>'
 b.onclick=()=>selectStage(i);grid.append(b)
 })
 $('stamps').textContent=completed.length+' / 12 görev tamamlandı'
 $('routes').showModal()
}
$('routeClose').onclick=()=>$('routes').close()
$('routes').onclose=()=>$('routeOpen').blur()


const regionalHazards=['melon','case','hay','log','picnic','carpet','rock','cloth']
function localObstacle(k){
 let a=new T.Group()
 if(k==='melon'){
 for(let s of [-1,1]){
 let p=group(a,s*.449,0,0)
 for(let j=0;j<3;j++)box(p,wood,0,.089+.157*j,0,.877,.13,.742)
 for(let x of [-.364,.364])box(p,0xd6a262,x,.241,.397,.098,.475,.065)
 for(let j=-1;j<=1;j++)oval(p,j?olive:0x348231,j*.247,.552,0,.317,.44,.65)
 }}
 if(k==='case'){
 for(let j=-1;j<=1;j++){
 let p=group(a,j*.547,0,0),h=j===0?.764:.598
 soft(p,[0xc44936,0x32778b,0xf29437][j+1],0,h/2+.056,0,.523,h,.379)
 for(let s of [-1,1]){
 box(p,ink,s*.148,.054,0,.066,.106,.095)
 box(p,0x604437,s*.148,h/2+.056,.193,.046,h,.032)
 }
 soft(p,ink,0,h+.092,0,.199,.074,.075)
 }}
 if(k==='hay'||k==='log'){
 let r=k==='hay'?.89:.429
 for(let j=0;j<(k==='hay'?1:3);j++){
 let y=r*.5+(j===2?.359:0),z=k==='hay'||j===2?0:j?.215:-.215
 cyl(a,k==='hay'?straw:wood,0,y,z,r,1.826,r).rotation.z=pi/2
 for(let s of [-1,1])cyl(a,k==='hay'?0x82572d:ink,s*.57,y,z,r+.022,.068,r+.022).rotation.z=pi/2
 }}
 if(k==='picnic'){
 for(let s of [-1,1])box(a,wood,s*.643,.346,0,.126,.696,.646)
 box(a,wood,0,.701,0,1.86,.115,.786)
 box(a,rug,0,.782,0,1.733,.052,.795)
 for(let x of [-.494,0,.494])cyl(a,cream,x,.841,0,.286,.074,.286)
 }
 if(k==='rock'){
 for(let j=-1;j<=1;j++)box(a,j===0?0x87593c:0xb68b56,j*.554,.307,.046,.41,j?.449:.601,.454,crown)
 }
 if(k==='cloth'||k==='carpet'){
 for(let s of [-1,1])cyl(a,wood,s*.965,1.196,0,.079,2.39,.079)
 box(a,steel,0,2.223,0,2.039,.072,.078)
 for(let j=-1;j<=1;j++)box(a,k==='cloth'?neon[j+1]:rug,j*.624,1.673,0,.603,1.098,.072)
 sign(a,'↓  EĞİL  ↓','#482239',0,1.612,.061,1.38,.426)
 }
 return batch(a)
}
