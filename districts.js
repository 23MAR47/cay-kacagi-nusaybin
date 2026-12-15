// The route compresses twelve distinct settings, each section is 24 metres.
const areas=['Kaçakçılar Çarşısı','Lozan Caddesi','Cumhuriyet Meydanı','Çağ Çağ Deresi','Çarşamba Pazarı','Nusaybin İstasyonu','Nusaybin Ovası','Gırnavas Yolu','Çağ Çağ Barajı','Beyazsu','Bagok Geçidi','Gece Çarşısı']


const limestone=0xe6cd99, charcoal=0x34353c, petrol=0x204256
const glass=0x385267,steel=0x596468,turq=0x1b8987
const paints=[0xd9c3a7,0xf0e9d9,0xd39e7f,0xc1cabe,0xf4d28e,0xd1abb0]
function canvasMat(w,h,draw,u=1,v=1,basic=false){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(u,v)
 return basic?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
}
function paving(rgb,cols,rows,u,v){
 return canvasMat(512,512,c=>{
 c.fillStyle='#595353';c.fillRect(0,0,512,512)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 let t=rand()*18-9
 c.fillStyle='rgb('+rgb.map(n=>n+t).join(',')+')'
 c.fillRect(i*512/cols,j*512/rows,512/cols-.95,512/rows-.95)}
 let img=c.getImageData(0,0,512,512)
 for(let i=0;i<img.data.length;i+=4){let n=(rand()-.5)*26;for(let k=0;k<3;k++)img.data[i+k]+=n}
 c.putImageData(img,0,0)},u,v)
}
const tile=paving([191,175,150],8,12,2,6),basalt=paving([115,118,122],6,10,8,5),tarmac=paving([83,82,81],1,1,1,2)
const flag=canvasMat(384,256,c=>{
 c.fillStyle='#da1026';c.fillRect(0,0,384,256)
 for(let [x,r,color] of [[128,64,'white'],[144,51.2,'#da1026']]){
 c.fillStyle=color;c.beginPath();c.arc(x,128,r,0,pi*2);c.fill()}
 c.beginPath();c.fillStyle='white'
 for(let i=0;i<10;i++){let a=pi+i*pi/5,r=i%2?12.2:32;c.lineTo(218+r*cos(a),128+r*sin(a))}
 c.closePath();c.fill()
},1,1,true)
const ac=canvasMat(256,128,c=>{
 c.fillStyle='#ece6d9';c.fillRect(0,0,256,128);c.strokeStyle='#635e5b'
 for(let r=6;r<61;r+=4){c.beginPath();c.arc(75,64,r,0,pi*2);c.stroke()}
 c.fillStyle='#657176';for(let i=0;i<9;i++)c.fillRect(160,46+i*7,73,3)
 c.fillStyle='#c23628';c.fillRect(163,15,53,13)})
function passer(p,x,y,z,facing,walking=false){
 let a=group(p,x,y,z);a.rotation.y=facing;contact(a,0,.022,0,1.21,.887)
 let skin=pick([0xc98b62,0xd99d74,0x9c5e40]),top=pick([0x436881,0x924539,0xfaf2cd,0x398887,0x794365]),skirt=!walking&&rand()<.35
 a.scale.setScalar(.85+rand()*.17)
 oval(a,top,0,1.02,0,.56,.8,.38)
 if(skirt)cyl(a,charcoal,0,.54,0,.49,.84,.45)
 oval(a,skin,0,1.52,0,.345,.432,.355)
 oval(a,skirt?top:ink,0,1.635,-.045,.379,.278,.36)
 if(skirt)oval(a,top,0,1.43,-.1,.438,.54,.342)
 for(let s of [-1,1]){
 oval(a,ink,s*.067,1.53,.163,.029,.042,.026)
 let leg=group(a,s*.11,.78,0)
 line(leg,charcoal,[0,0,0],[0,-.7,0],.175)
 box(leg,ink,0,-.717,.043,.18,.124,.303)
 if(walking)p.userData[s]=leg
 line(a,top,[s*.22,1.247,0],[s*.316,.931,.03],.142)
 line(a,skin,[s*.316,.931,.03],[s*.297,.73,.177],.116)}
 if(rand()<.57)box(a,cream,.328,.54,.178,.21,.352,.35)
}

function tree(p,x,z,h,palm=false){
 let g=group(p,x,0,z)
 cyl(g,0x845637,0,h/2,0,.288,h,.288)
 if(palm){
 for(let i=0;i<12;i++){
 let a=group(g,0,h,0);a.rotation.y=i*2.4
 oval(a,i%2?0x4a712c:0x779637,0,.182,.927,.607,.245,2.14).rotation.x=i%3*.31-.45
 oval(a,0x426d3c,0,-.036,1.851,.458,.142,1.228).rotation.x=.71
 }}else for(let i=0;i<10;i++){
 let a=i*2.4
 box(g,[0x608139,0x456637,0x789241][i%3],cos(a)*.854,h-.743+i*.208,sin(a)*.857,1.23,1.21,1.35,crown)
 }}
const crown=new T.DodecahedronGeometry(1,0)
function skyline(p,s,x,i){
 for(let j=0;j<3;j++){
 let floors=pick([3,4,5,6]),g=group(p,s*(x+rand()*2.32),0,-4-8*j)
 g.rotation.y=-s*pi/2
 let type=[0,1,2,5,6,7,8][(i+j+(s>0?4:0))%7]
 box(g,roofPaint[type],0,1.5*floors,-3,7.94,3*floors,6)
 for(let n=0;n<floors;n++){
 let y=1.5+n*3
 detail(g,'flats',type,0,y,.016,7.94,3)
 detail(g,'flats',type,s*3.983,y,-3,6,3,s*pi/2)
 box(g,roofPaint[type],0,y+1.43,.18,7.935,.152,.41)
 }
 }}
function placard(p,x,z,text){
 for(let s of [-1,1])cyl(p,steel,x+s*1.23,1.6,z,.067,3.2,.067)
 sign(p,text,'#164269',x,3.26,z,3.86,.832)
}
function bazaar(p,i){
 box(p,tile,0,-.13,-12,11.5,.26,24)
 for(let s of [-1,1]){
 for(let x of [1.11,3.34])box(p,0x867970,x*s,.003,-12,.084,.006,24)
 rowOfShops(p,s,i,true)
 skyline(p,s,13,i)
 }
 for(let z of (i===1?[-19]:i===2?[-3,-21]:[-3,-12,-21])){
 for(let n=-6;n<6;n++){
 let x=n*.91,h=5.31+x*x*.043,xx=x+.91
 line(p,ink,[x,h,z],[xx,5.31+xx*xx*.043,z],.024)
 let o=box(p,flag,x+.455,5.05+.043*(x+.455)**2,z,.813,.542,.018)
 o.rotation.z=x*.083;o.rotation.x=.09*sin(n*2+z)
 }}
 if(i===0){
 for(let s of [-1,1])box(p,wood,s*4.97,4.317,-6,.18,.184,1.44)
 box(p,wood,0,4.47,-6,10.41,.155,.22)
 sign(p,'TARİHİ NUSAYBİN ÇARŞISI','#532c20',0,4.412,-5.85,6.838,.895)
 }
}
function avenue(p,i){
 box(p,tarmac,0,-.13,-12,14,.26,24)
 for(let s of [-1,1]){
 box(p,tile,s*6.052,.047,-12,4.41,.171,24)
 box(p,cream,s*3.87,.086,-12,.17,.17,24)
 for(let j=0;j<8;j++){
 box(p,cream,s*1.11,.005,-j*3,.079,.009,1.365)
 if(s<0){let x=-3.531,z=-j*3-.7
 cyl(p,0xf05c20,x,.38,z,.152,.746,.152)
 cyl(p,charcoal,x,.056,z,.322,.112,.322)
 for(let y of [.468,.644])cyl(p,cream,x,y,z,.158,.078,.158)}
 }
 rowOfShops(p,s,i,false)
 if(i===3&&s<0)placard(p,-6,-7,'LOZAN CADDESİ')
 else tree(p,s*4.936,-9,3.457)
 let a=group(p,s*4.37,0,-18);a.rotation.y=-s*pi*.5;lantern(group(a,-2.76,0,-1.7))
 }
 if(i===5)for(let j=-5;j<=5;j++)box(p,cream,j*.678,.007,-20,.381,.01,2.639)
}
function square(p,i){
 box(p,basalt,0,-.13,-12,44,.26,24)
 for(let s of [-1,1]){
 skyline(p,s,21,i)
 for(let x of [1.11,3.338,12.1])box(p,0xd2cbb7,s*x,.003,-12,.082,.006,24)
 for(let j=0;j<3;j++){
 let z=-j*8-2.55-(s<0?1.67:0)-rand()*.72
 let x=s*(j===1?10.54:6.8)+rand()*.94
 cyl(p,limestone,x,.214,z,3.84,.428,3.84)
 cyl(p,wood,x,.444,z,3.942,.128,3.942)
 cyl(p,0x75934a,x,.532,z,3.14,.128,3.14)
 tree(p,x,z,4.4)
 if(j!==1||s>0)passer(p,s*(4.08+rand()*1.25),0,z-1.112,rand()*5)
 if(j!==1)model(p,bench,s*12.41,0,z,2.25,.993,.792).rotation.y=-s*1.3
 if(j===0||s<0)tree(p,s*(14+rand()*3),z-1.214,4+rand()*2,true)
 }
 lantern(group(p,s*4.73-2.76,0,-14))
 }
 if(i===6){
 placard(p,6.846,-9,'CUMHURİYET MEYDANI')
 cyl(p,chrome,-8.5,5,-12,.112,10,.112)
 box(p,flag,-6.98,8.923,-12,3,2,.03)
 }
 for(let j=0;j<6;j++){
 let z=-7-1.18*j
 cyl(p,steel,-5.929,.018,z,.611,.037,.611)
 let h=.62+sin(pi*j/5)*1.17
 cyl(p,0x91ced4,-5.929,h*.5,z,.088,h,.088)
 for(let n=0;n<6;n++)oval(p,0xc0f3f9,-5.929+rand()*.318-.16,h+rand()*.365-.15,z+rand()*.359-.18,.102,.157,.107)
 }
}
const water=canvasMat(512,512,c=>{
 c.fillStyle='#39898a';c.fillRect(0,0,512,512)
 for(let j=0;j<1900;j++){
 c.fillStyle=pick(['#7bcbc2','#48908a','#286c76','#47999b']);c.fillRect(rand()*512,rand()*512,rand()*42,1+rand()*4)
 }},1,3)
function riverside(p,i){
 box(p,road,-1.437,-.13,-12,10.98,.26,24)
 box(p,0x7d984b,-14,-.18,-12,16,.28,24)
 box(p,water,10.581,-.76,-12,12.92,.09,24)
 box(p,0x7c9848,23,-.22,-12,12,.31,24)
 for(let s of [-1,1]){
 skyline(p,s,s===1?25:17,i)
 for(let j=0;j<4;j++){
 let z=-j*6-1-rand()*3
 tree(p,s===1?19+rand()*2:-7.831-rand()*2.3,z,3.45+rand()*2,j%2===0)
 for(let b=0;b<5;b++)box(p,pick([0x607930,0x365833,0x7e953a]),s>0?18.27+rand():-7.427-rand(),.34,z+rand()*1.97,.676,.47+rand()*.439,.764,crown)
 }
 if(i===10)for(let j=0;j<3;j++)tree(p,s*(7.46+j*3.45),-22.56,5.11+rand()*2)
 for(let j=0;j<12;j++){
 let x=(s===1?16.855:4.15)+rand()*.46
 box(p,pick([0xb3a48f,0x9a8568,0xc3ab92]),x,-.612,-j*2-.99,.61+rand()*.57,.48+rand()*.38,1.431,crown)}
 box(p,cream,s*1.11,.01,-12,.074,.018,24)
 }
 box(p,wall,4,-.421,-12,.428,1.17,24)
 for(let j=0;j<24;j++)cyl(p,petrol,3.922,.569,-j,.057,1.13,.057)
 for(let y of [.423,1.1])box(p,petrol,3.922,y,-12,.079,.072,24)
 for(let j=0;j<2;j++){
 model(p,bench,-5.26,0,-5-12*j,2.35,.97,.84).rotation.y=pi*.5
 passer(p,-4.272,0,-8-12*j,.857)
 }
 if(i===8)placard(p,-5.77,-3,'ÇAĞ ÇAĞ DERESİ')
 if(i===9){
 box(p,0x35594b,10.7,.103,-12,14,.325,2.328)
 for(let z of [-11,-13]){
 for(let j=0;j<14;j++){
 box(p,green,4+j,1,z,.091,1.51,.104)
 line(p,green,[4+j,.34,z],[5+j,1.75,z],.108)}
 box(p,green,10.5,1.76,z,13.14,.121,.146)}
 passer(p,9,.267,-12,-1.25)
 }
}
function street(i){
 let p=new T.Group()
 ;[bazaar,avenue,square,riverside,...stageFns][sector(i)](p,i)
 batch(p)
 let walker=new T.Group()
 passer(walker,0,0,0,0,true)
 let side=i%2===0?-1:1
 walker.position.set(side*([3.36,4.38,8.9,3.48][sector(i)]??3.25),sector(i)===1?.133:0,-5)
 walker.rotation.y=side>0?0:pi
 p.add(walker)
 p.userData.walker=walker
 return p
}






