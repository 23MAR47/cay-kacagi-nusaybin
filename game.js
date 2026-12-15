import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const assets=ASSETS,$=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,145)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.setSize(innerWidth,innerHeight)}
resize();window.onresize=resize
scene.fog=new T.FogExp2(0xfce2c3,.017)
const ambient=new T.HemisphereLight(0xfff9ef,0xf3d8c2,1.82);scene.add(ambient)
const sun=new T.DirectionalLight(0xffebc6,2.04)
sun.position.set(-7,14,-6);scene.add(sun)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-15,right:15,top:19,bottom:-19,near:.5,far:64})
sun.target.position.z=-9;sun.position.set(-12,28,-19);scene.add(sun.target);sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00035;sun.shadow.normalBias=.022
const pi=Math.PI,{sin,cos,abs,max,min}=Math,rand=Math.random,pick=a=>a[Math.floor(rand()*a.length)],lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,9),tube=new T.CylinderGeometry(.5,.5,1,16),round=new RoundedBoxGeometry(1,1,1,2,.16)
const mats=new Map(),ink=0x211f2c,wood=0x803f23,gold=0xffb411,cream=0xffefc7,red=0xd43822,green=0x007776
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...v){return put(p,new T.Group(),...v)}
function box(p,c,x,y,z,w,h,d,geo=cube){let o=put(p,new T.Mesh(geo,mat(c)),x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o}
const oval=(...v)=>box(...v,ball),soft=(...v)=>box(...v,round),cyl=(...v)=>box(...v,tube)
function line(p,c,a,b,r=.035){let v=new T.Vector3(...a),w=new T.Vector3(...b),m=v.clone().lerp(w,.5);cyl(p,c,...m.toArray(),r,v.distanceTo(w),r).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize())}
const tinted=o=>o.material.isMeshLambertMaterial&&!o.material.map
function batch(p){
 p.updateMatrixWorld(true)
 let sets=new Map()
 p.traverse(o=>{if(o.isMesh){let key=o.geometry.uuid+(tinted(o)?'':o.material.uuid);if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)}})
 p.clear()
 for(let arr of sets.values()){
 let a=arr[0],mesh=new T.InstancedMesh(a.geometry,tinted(a)?mat(0xffffff):a.material,arr.length)
 arr.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrixWorld);if(tinted(o))mesh.setColorAt(i,o.material.color)})
 mesh.receiveShadow=true;mesh.castShadow=!a.material.transparent;p.add(mesh)}
 return p
}
const labels={}
function sign(p,txt,bg,x,y,z,w,h,fg='#fff4cf'){
 let key=txt+bg+fg
 if(!labels[key]){
 let cn=document.createElement('canvas');cn.width=512;cn.height=128;let c=cn.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle=c.fillStyle=fg;c.lineWidth=4;c.strokeRect(7,7,498,114);c.font='bold 83px Arial';c.textBaseline='middle';c.textAlign='center';c.fillText(txt,256,69,470)
 let map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;labels[key]=new T.MeshBasicMaterial({map})}
 return box(p,labels[key],x,y,z,w,h,.04)
}
const loader=new T.TextureLoader()
function surface(file,u,v,c){let map=loader.load(assets[file+'.jpg']);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(u,v);map.anisotropy=4;return new T.MeshLambertMaterial({map,color:c})}
let wall=surface('large_sandstone_blocks',1.5,1.7,0xffdf98),road=surface('cobblestone_floor_08',2,6,0xffebd9),barrel=surface('wooden_barrel',1,1,0xffffff)
let crate,bench
function model(p,m,x,y,z,w,h,d){
 let obj=m.clone(),bounds=new T.Box3().setFromObject(obj),s=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 let g=group(p,x,y,z);g.scale.set(w/s.x,h/s.y,d/s.z);put(g,obj,-center.x,-bounds.min.y,-center.z)
 obj.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g
}
function sack(p,x,y,z){oval(p,0xc68e53,x,y+.38,z,.87,.87,.83);cyl(p,0xe9bc78,x,y+.73,z,.7,.13,.7);oval(p,red,x,y+.79,z,.6,.18,.6)}
function awning(g,w,y,shade){
 for(let j=0;j<10;j++){let x=w*((j+.5)/10-.5),col=j%2?cream:shade
 box(g,col,x,y,.63,w/10,.09,1.48).rotation.x=.27
 box(g,col,x,y-.29,1.32,w/10,.24,.08)
 oval(g,col,x,y-.4,1.32,w/10,.19,.08)}
}
const shades=[0xc03220,green,0xed8620,0x246295],names=['ÇAY OCAĞI','BAKKAL','BAHARATÇI','MİRRA','KÜNEFE','NUSAYBİN','SİMİT','TERZİ']
const lamp=new T.MeshBasicMaterial({color:0xfff0ac}),chrome=0xb5c3c9
function balcony(g){
 box(g,0xe5bb80,0,3.98,.57,4.9,.17,1.37)
 for(let s of [-1,1]){
 line(g,ink,[2.35*s,4,0],[2.35*s,4,1.24],.08)
 line(g,ink,[2.35*s,4.93,0],[2.35*s,4.93,1.24],.08)
 for(let i=0;i<6;i++)box(g,ink,2.35*s,4.49,.2*i,.035,.89,.035)
 box(g,wood,s*1.61,4.39,1.27,1.1,.28,.28)
 for(let i=-2;i<=2;i++){
 oval(g,0x427440,s*1.61+i*.21,4.55,1.29,.37,.38,.42)
 oval(g,i%2?red:cream,s*1.61+i*.21,4.68,1.43,.16,.14,.16)}
 }
 for(let y of [4.16,4.84,4.94])box(g,ink,0,y,1.24,4.78,.054,.054)
 for(let j=-10;j<=10;j++){let x=j*.234
 box(g,ink,x,4.49,1.24,.038,.88,.038)
 if(j%2===0)box(g,ink,x,4.5,1.24,.15,.15,.04).rotation.z=.785}
}
function teaHouse(g){
 box(g,wood,0,.55,.69,1.84,.82,.76)
 box(g,cream,0,1,.69,1.96,.094,.85)
 cyl(g,0xc9773f,0,1.44,.66,.63,.74,.63)
 for(let y of [1.12,1.72,1.82])cyl(g,gold,0,y,.66,.68,.055,.68)
 oval(g,0xc76e39,0,1.84,.66,.65,.23,.65)
 oval(g,ink,0,2,.66,.12,.11,.12)
 line(g,chrome,[0,1.34,.94],[0,1.34,1.15],.066)
 cyl(g,chrome,0,1.33,1.15,.071,.19,.071)
 for(let s of [-1,1]){
 oval(g,ink,s*.36,1.61,.66,.2,.085,.11)
 cyl(g,cream,s*.61,1.07,.89,.26,.04,.26)
 cyl(g,0x7f180c,s*.61,1.17,.89,.13,.18,.13)
 cyl(g,cream,s*.61,1.27,.89,.15,.02,.15)
 let stool=group(g,s*1.26,.14,1.32);stool.rotation.y=s*.36
 let c=s<0?red:0x187daf
 box(stool,c,0,.46,0,.49,.1,.49)
 for(let x of [-1,1])for(let z of [-1,1])line(stool,c,[x*.22,0,z*.22],[x*.155,.45,z*.155],.08)
 }
}
function lantern(g){
 let p=group(g,2.76,0,1.7)
 cyl(p,ink,0,1.94,0,.097,3.85,.097)
 for(let y of [.22,.77,3.48,3.75])cyl(p,ink,0,y,0,.22,.13,.22)
 line(p,ink,[0,3.81,0],[0,3.81,.54],.08)
 line(p,ink,[0,3.36,0],[0,3.81,.4],.045)
 cyl(p,lamp,0,3.47,.55,.36,.45,.36)
 cyl(p,ink,0,3.23,.55,.44,.07,.44);oval(p,ink,0,3.7,.55,.54,.2,.54)
 for(let x of [-.13,.13])for(let z of [.42,.68])box(p,ink,x,3.48,z,.033,.48,.033)
}
// DISTRICT_MODELS
// AD_MODULE
function person(police=false){
 let root=new T.Group(),pivot=group(root,0,.68,0),body=group(pivot,0,.27,0),skin=0xc67b4e,shirt=police?0x183764:0xe23c14,pants=police?0x15233e:0x272038,shoe=police?ink:red
 soft(body,shirt,0,.34,0,.63,.76,.42);soft(body,pants,0,.015,0,.59,.27,.44)
 soft(body,ink,0,.09,0,.66,.12,.47)
 let head=group(body,0,.97,0)
 soft(body,police?0x213e6d:0xff5a22,0,.54,0,.71,.36,.45)
 soft(body,chrome,0,.075,-.237,.16,.094,.035)
 cyl(body,skin,0,.75,0,.24,.24,.24)
 oval(head,skin,0,.015,0,.61,.66,.59)
 soft(head,skin,0,-.091,-.043,.485,.36,.46)
 oval(head,ink,0,.15,.048,.652,.5,.61)
 oval(head,ink,0,.047,.174,.57,.42,.28)
 oval(head,skin,0,-.065,-.288,.126,.12,.12)
 oval(head,0x602e28,0,-.18,-.267,.13,.03,.025)
 for(let s of [-1,1]){
 oval(head,cream,s*.111,.002,-.273,.102,.119,.044)
 oval(head,ink,s*.103,.002,-.291,.063,.092,.033)
 oval(head,ink,s*.114,.085,-.275,.152,.041,.047).rotation.z=s*.19
 oval(head,ink,s*.099,-.134,-.273,.216,.081,.055).rotation.z=-s*.22
 oval(head,ink,s*.258,.077,-.09,.073,.204,.141)
 soft(body,police?ink:0x762718,s*.298,.6,.019,.105,.29,.48)
 if(police){
 soft(body,ink,s*.329,.087,0,.133,.182,.25)
 soft(body,gold,s*.282,.706,0,.122,.024,.19)
 }else{
 soft(body,0x004743,s*.313,.29,.397,.126,.277,.221)
 soft(body,gold,s*.207,.428,.548,.057,.14,.05)
 }
 }
 if(police){
 oval(head,shirt,0,.366,0,.74,.292,.708);cyl(head,ink,0,.283,0,.708,.096,.701);cyl(head,gold,0,.31,0,.714,.018,.714);oval(head,ink,0,.26,-.26,.61,.07,.51)
 sign(body,'KOM','#17233b',0,.46,-.226,.47,.18).rotation.y=pi;oval(head,gold,0,.38,-.351,.11,.13,.03);soft(body,0x10203a,0,.42,.16,.67,.57,.19)
 sign(body,'KOM','#17233b',0,.5,.269,.52,.21)
 box(body,0xcee73c,0,.27,.259,.6,.05,.025)
 }else{
 for(let j=-2;j<=2;j++){
 oval(head,j%2?0x32242a:ink,j*.108,.33-.022*j*j,-.105,.257,.293,.45).rotation.x=-.45}
 soft(body,0x004c49,0,.752,.377,.275,.136,.085)
 soft(body,0xb26433,0,.094,.327,.71,.165,.476)
 cyl(body,gold,0,.7,0,.57,.15,.59)
 soft(body,0x48211e,0,.36,.32,.67,.8,.39)
 soft(body,0x008e84,0,.38,.37,.63,.74,.37)
 soft(body,0x005a60,0,.22,.55,.52,.3,.13)
 box(body,gold,0,.32,.617,.46,.027,.02)
 sign(body,'ÇAY','#a72913',0,.55,.565,.385,.164)
 soft(body,0x15afa0,0,.678,.457,.57,.103,.199)
 soft(body,cream,.159,.284,.634,.04,.096,.024)
 }
 let limbs=[]
 for(let s of [-1,1]){
 oval(head,skin,s*.265,-.025,0,.112,.17,.1)
 if(!police)soft(body,0x532e25,s*.27,.4,.02,.105,.76,.51)
 let leg=group(body,s*.167,0,0),shin=group(leg,0,-.44,0)
 oval(leg,pants,0,-.21,0,police?.3:.396,.63,.41)
 oval(shin,pants,0,-.155,0,.273,.483,.316)
 cyl(shin,police?ink:0x443555,0,-.317,0,.262,.104,.262)
 soft(shin,police?0x374560:gold,0,-.37,.122,.179,.068,.045)
 soft(shin,shoe,0,-.39,-.08,.28,.19,.44);soft(shin,police?ink:cream,0,-.47,-.08,.29,.066,.46)
 let arm=group(body,s*.391,.59,0),wrist=group(arm,0,-.33,0)
 oval(arm,shirt,0,-.126,0,.272,.459,.321);cyl(arm,police?ink:0x981e13,0,-.271,0,.244,.074,.244)
 if(police)box(arm,gold,0,-.13,.01,.25,.07,.27)
 oval(wrist,skin,0,-.15,0,.196,.38,.212);cyl(wrist,police?ink:gold,0,-.254,0,.193,.061,.193);oval(wrist,skin,0,-.34,0,.21,.24,.23)
 limbs.push({s,arm,wrist,leg,shin})
 }
 function pose(t,run,jump,slide,lean,trip,ride,turn=0){
 let stride=run*sin(t+.105*sin(2*t))
 pivot.rotation.x=-2*pi*turn
 pivot.position.y=.68-.146*slide
 pivot.scale.set(1,.999-.23*slide,1-.25*slide)
 body.position.y=.279-.069*run*cos(2*t)+.022*sin(t*1.6)*(1-run)-.64*slide+.07*ride
 body.rotation.set(-.18*run-.66*trip-.58*slide-.17*ride,.14*stride,-lean*.27+trip*.3)
 head.rotation.x=.16*run-.71*slide;head.position.y=.97-.22*slide
 for(let {s,arm,wrist,leg,shin} of limbs){
 let a=stride*s
 leg.rotation.x=1.01*a+.245*run+jump*(.44+.62*s)+slide*(2.41+s*.1)+ride*1.26
 shin.rotation.x=-.08-slide*2.1-run*max(0,.7-s*cos(t)*.95)-jump*.56-ride*1.55
 arm.rotation.x=-a*1.01-.26*run+ride*1.08+slide*.96+trip*1.4
 arm.rotation.z=s*(.12+jump*.92+trip*.83+slide*.09)
 wrist.rotation.x=.2+run*1.09+ride*.36+slide*1.11
 }}
 return {root,pose}
}
const tire=new T.TorusGeometry(.273,.088,9,24)
function wheel(p,x,z,r){
 let a=group(p,x,r,z);a.name='wheel';a.scale.setScalar(r/.36)
 box(a,0x151622,0,0,0,1,1,1,tire).rotation.y=pi/2
 cyl(a,0x374252,0,0,0,.435,.108,.435).rotation.z=pi/2
 cyl(a,chrome,0,0,0,.16,.196,.16).rotation.z=pi/2
 for(let i=0;i<4;i++)box(a,chrome,0,0,0,.14,.411,.034).rotation.x=pi*i/4
}
function scooter(){
 let p=new T.Group()
 for(let z of [-.7,.69])wheel(p,0,z,.36)
 soft(p,ink,0,.55,0,.43,.27,1.51)
 oval(p,gold,0,.69,.42,.57,.5,1.14)
 soft(p,ink,0,.91,.31,.56,.18,.89)
 soft(p,gold,0,1.02,-.62,.56,.85,.32).rotation.x=.28
 oval(p,gold,0,.765,-.73,.35,.14,.75)
 for(let s of [-1,1]){
 line(p,chrome,[s*.125,.34,-.7],[s*.125,1.43,-.52],.064)
 line(p,ink,[s*.46,1.45,-.56],[s*.61,1.75,-.57],.032)
 oval(p,ink,s*.61,1.74,-.57,.22,.139,.102)
 oval(p,lamp,s*.305,1.27,-.72,.104,.102,.122)}
 oval(p,ink,0,1.36,-.69,.525,.459,.362)
 oval(p,lamp,0,1.36,-.83,.415,.315,.186)
 box(p,ink,0,1.45,-.56,1.12,.074,.1)
 soft(p,red,0,.74,.97,.37,.16,.115)
 sign(p,'47 ÇAY','#eeeeee',0,.565,.985,.352,.13,'#132336')
 return p
}
function obstacle(k){
 let p=new T.Group()
 if(k==='crate')for(let x of [-.44,.44])model(p,crate,x,0,0,.86,.88,.8)
 if(k==='sack')for(let x of [-.49,.49,0])sack(p,x,0,x===0?.26:0)
 if(k==='barrier'){
 for(let x of [-.7,.7])box(p,wood,x,.43,0,.11,.86,.2)
 for(let j=-4;j<=4;j++)box(p,j%2?red:cream,j*.2,.68,0,.2,.42,.18)}
 if(k==='awning'||k==='rope'){
 for(let x of [-.955,.955])box(p,wood,x,1.24,0,.08,2.48,.08)
 if(k==='awning'){awning(p,1.94,1.74,red);sign(p,'↓  EĞİL  ↓','#a32015',0,1.78,1.38,1.96,.55)}
 else{box(p,ink,0,2.1,0,1.99,.06,.05)
 for(let i=-1;i<=1;i++)box(p,[green,red,cream][i+1],i*.62,1.59,0,.58,1.05,.07)
 sign(p,'↓  EĞİL  ↓','#173f50',0,1.62,.07,1.6,.49)}
 }
 if(['van','truck','ramp'].includes(k)){
 let van=k==='van',color=van?cream:k==='truck'?0x3b90a1:0xef8124
 for(let x of [-.943,.943])for(let z of [-1.34,1.34])wheel(p,x,z,.414)
 for(let s of [-1,1]){
 soft(p,ink,1.09*s,1.72,-1.82,.204,.34,.154)
 box(p,chrome,s*.994,1.309,-.93,.035,.054,.28)
 box(p,van?green:cream,s*.993,1.16,0,.026,.117,4.12)
 box(p,chrome,s*.945,.56,0,.11,.12,4.2)
 soft(p,lamp,s*.68,.958,-2.21,.396,.201,.083)
 soft(p,gold,s*.81,1.106,2.28,.199,.1,.071)
 if(!van)for(let j=0;j<4;j++)box(p,chrome,s*.991,1.465,.18+j*.54,.034,.42,.057)
 }
 soft(p,0x294961,0,1.805,-2.14,1.74,.824,.095).rotation.x=-.095
 soft(p,chrome,0,.489,2.315,1.792,.076,.065)
 soft(p,ink,0,1.196,2.227,.31,.057,.045)
 if(van){
 box(p,green,0,1.257,2.222,1.83,.102,.053)
 soft(p,red,0,2.252,2.173,.55,.058,.036)
 for(let s of [-1,1])box(p,ink,s*.698,2.41,0,.067,.096,3.61)
 for(let z of [-1.5,0,1.5])box(p,chrome,0,2.458,z,1.548,.056,.078)
 }else{
 for(let j=-4;j<=4;j++)box(p,wood,j*.21,1.488,1,.18,.035,2.34)
 for(let j=-3;j<=3;j++)box(p,chrome,j*.189,1.025,2.21,.045,.164,.037)
 }
 soft(p,color,0,.87,0,1.98,1.09,4.42)
 soft(p,color,0,1.68,van?0:-1.18,1.95,1.39,van?4.35:1.96)
 if(!van){box(p,wood,0,1.44,.99,1.96,.07,2.41)
 for(let x of [-.93,.93])box(p,color,x,1.57,1,.1,.3,2.41)}
 for(let x of [-.977,.977])for(let i=0;i<(van?3:1);i++)soft(p,0x203448,x,1.79,-1.35+i*1.35,.045,.76,1.16)
 soft(p,0x24354a,0,1.76,van?2.17:-.19,1.69,.83,.08)
 if(van)sign(p,'NUSAYBİN','#104c66',0,1.85,2.23,1.62,.35)
 box(p,ink,0,.48,2.23,1.98,.21,.15);sign(p,'47 ÇAY 01','#ffffff',0,.8,2.24,.81,.2,'#111111')
 for(let x of [-.81,.81])box(p,red,x,.94,2.24,.23,.41,.1)
 if(k==='ramp'){
 for(let i=-1;i<=1;i++)box(p,i?gold:wood,i*.65,.7,3.96,.65,.13,3.94).rotation.x=.389
 for(let j=0;j<3;j++)for(let s of [-1,1]){
 let o=box(p,cream,s*.21,.32+j*.41,5.2-j,.52,.05,.16);o.rotation.set(.39,-s*.52,0)}
 }}
 if(['van','truck','ramp','barrier','awning','rope','sack'].includes(k))return batch(p)
 if(k==='bike'){let bike=scooter();put(p,bike);let rider=person();rider.pose(0,0,0,0,0,0,1)
 oval(rider.root,0x106078,0,2.163,-.192,.808,.69,.831)
 oval(rider.root,0x182638,0,2.083,-.432,.76,.392,.511)
 put(p,batch(rider.root));p.rotation.y=pi}
 return p
}
const prizes={bottle:'Termos',vacuum:'Süpürge',audio:'Kulaklık',dryer:'Kurutma',scent:'Parfüm'}
const basket=new Set()
function buildProducts(){
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-.97,.97,.97,-.97,.01,20)
 stage.add(new T.HemisphereLight(0xffffff,0xffe7dc,2.16))
 const key=new T.DirectionalLight(0xffffff,2.25);key.position.set(-3,5,4);stage.add(key)
 camera.position.set(.38,.43,4);camera.lookAt(0,0,0)
 renderer.setSize(148,148,false)
 stage.background=new T.Color(0x19172b)
 for(let [name,label] of Object.entries(prizes)){
 let root=new T.Group(),a=group(root)
 if(name==='bottle')tumbler(a,0x64c4a5,false)
 else if(name==='vacuum')vacuum(a,0x9944ff,0xf8a51b)
 else accessories(a,{audio:0x37c5ff,dryer:0xff4a93,scent:0xec7351}[name],name)
 a.rotation.y=name==='vacuum'?-.76:name==='dryer'?-.4:.37
 let bounds=new T.Box3().setFromObject(a),size=bounds.getSize(new T.Vector3())
 a.position.copy(bounds.getCenter(new T.Vector3())).negate()
 root.scale.setScalar(1.67/max(size.x,size.y))
 root.rotation.z=name==='vacuum'?-.265:-.11
 stage.add(root);renderer.render(stage,camera)
 let div=document.createElement('div'),img=new Image()
 img.src=renderer.domElement.toDataURL();img.alt=label;div.id='prize-'+name;div.append(img,label);$('products').append(div)
 stage.remove(root)
 let token=new T.Group();root.scale.multiplyScalar(.778);token.add(root)
 let ring=new T.Mesh(new T.TorusGeometry(.805,.032,6,32),new T.MeshBasicMaterial({color:0xffd345}))
 token.add(ring)
 templates[name]=token
 }
 resize()
}
function pickup(k){
 let p=new T.Group()
 if(k==='tea'){
 soft(p,gold,0,0,0,.53,.65,.21);soft(p,red,0,0,0,.49,.51,.226)
 sign(p,'ÇAY','#aa180c',0,-.05,.126,.45,.21)
 oval(p,0x90db27,0,.136,.133,.21,.09,.04).rotation.z=.4
 }else{
 let c={mag:0xff3655,boost:0x11dce9,super:0x90ff41,bonus:gold}[k]
 let m=new T.MeshBasicMaterial({color:c})
 box(p,m,0,0,0,1,1,1,new T.TorusGeometry(.56,.067,8,28))
 sign(p,{mag:'Mıknatıs',boost:'MOTOR',super:'ZIPLA',bonus:'+500'}[k],'#25173d',0,0,.1,1.1,.42)
 }
 return p
}
let audio,muted=false
// MUSIC_MODULE
const clips={},volumes={duduk:.23,siren:.17,adim:.17,toplama:.25}
let audioUnlocked=false
for(let key in volumes){
 const clip=new Audio(assets[key])
 clip.loop=false;clip.playsInline=true;clip.setAttribute('playsinline','')
 clip.volume=volumes[key]
 clips[key]=clip
}
function unlockAudio(){
 if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}
 const AC=window.AudioContext||window.webkitAudioContext
 if(AC){
  audio??=new AC()
  if(audio.state!=='running')audio.resume().catch(()=>{})
  if(!audioUnlocked){
   audioUnlocked=true
   try{const b=audio.createBuffer(1,1,22050),s=audio.createBufferSource();s.buffer=b;s.connect(audio.destination);s.start(0)}catch{}
  }
 }
 const activeKey=boost>0?'motorSong':activeArea<5?'carsi':activeArea<10?'ova':'gece'
 unlockMusic(activeKey)
}
function sample(key,rate=1){
 let a=clips[key]
 if(muted||!audio)return
 a.currentTime=0;a.playbackRate=rate
 a.play().catch(()=>{})
}
function stepSound(){sample('adim',.94+rand()*.12+min(.22,(pace-10)*.02))}
function tone(f,end,d,type='sine',vol=.08,delay=0){
 if(muted||!audio)return
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)
}
function siren(){sample('siren')}
$('sound').onclick=()=>{muted=!muted;unlockAudio();setMusicMuted(muted);for(let a of Object.values(clips))a.muted=muted;$('wave').style.opacity=muted?0:1;tone(500,900,.2)}
const runner=person(),cop=person(true),motor=scooter()
scene.add(runner.root,cop.root,motor)
function shadow(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=96
 let ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(48,48,3,48,48,48)
 grad.addColorStop(0,'rgba(32,12,16,.73)');grad.addColorStop(1,'rgba(37,12,9,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 let mesh=put(scene,new T.Mesh(new T.PlaneGeometry(1.8,1.32),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})))
 mesh.rotation.x=-pi/2;return mesh
}
const playerShadow=shadow(),policeShadow=shadow()
const teaBatches=[]
function initTea(){
 templates.tea.children.forEach(child=>{
 let b=new T.InstancedMesh(child.geometry,child.material,90);b.frustumCulled=false;scene.add(b);teaBatches.push(b)
 })
}
function drawTea(){
 let n=0
 for(let o of objects)if(o.k==='tea'&&o.z>-78){
 o.mesh.updateMatrix()
 teaBatches.forEach((b,j)=>{let c=o.mesh.children[j];c.updateMatrix();b.setMatrixAt(n,new T.Matrix4().multiplyMatrices(o.mesh.matrix,c.matrix))})
 n++
 }
 for(let b of teaBatches){b.count=n;b.instanceMatrix.needsUpdate=true}
}
const chunks=[],templates={},objects=[],bits=[],pool={},L=2.22
let state='menu',time=0,dist,pace,speed,x,lane,y,vy,roll,slide,phase,trip,danger,gap,mag,boost,high,points,tea,bonus,combo,notice,msg,step,prevLane,ground,death=0,policeX=0,record=0
try{record=Number(localStorage.cay47)||0}catch{}
function spawn(k,l,z,h=0){
 let mesh=pool[k]?.pop()||templates[k].clone()
 put(scene,mesh,l*L,h,z)
 let wheels=[];if(k==='bike')mesh.traverse(o=>{if(o.name==='wheel')wheels.push(o)})
 mesh.visible=k!=='tea';objects.push({k,l,wheels,z,h,mesh,item:k in prizes||['tea','bonus','boost','mag','super'].includes(k)})
}
function remove(i){
 let {mesh,k}=objects[i];scene.remove(mesh);(pool[k]??=[]).push(mesh);objects.splice(i,1)
}
function row(z){
 let l=step===0?0:pick([-1,0,1]),kind=['crate','rope','ramp','van','bike','awning'][step]||pick(['crate','sack','barrier','rope','awning','truck','van','ramp','bike'])
 let zone=zoneAt(dist-z),pedestrian=![1,6,10].includes(zone)
 if(step&&zone>=4)kind=pick([['crate','sack','awning'],['barrier','crate','rope'],['truck','ramp','bike'],['sack','barrier','rope'],['crate','barrier','awning'],['rope','crate','sack'],['bike','truck','barrier'],['awning','rope','sack']][zone-4])
 if(pedestrian&&['bike','van','truck','ramp'].includes(kind))kind=pick(['barrier','sack','awning','rope'])
 if(zone>=4&&(!step||step%2===0))kind=regionalHazards[zone-4]
 spawn(kind,l,z)
 let others=[-1,0,1].filter(v=>v!==l)
 if(step>1&&rand()<.67)spawn(pick(['crate',pedestrian?'sack':'van','barrier','sack','rope']),others.pop(),z)
 let route=kind==='ramp'?l:pick(others)
 for(let i=0;i<5;i++){
 let product=i===2?(step===0?'vacuum':['audio','dryer','scent','bottle','vacuum'][(step-1)%5]):'tea'
 spawn(product,step===0?0:route,z+8+i*2.12,product==='tea'?.92:1.84)
 }
 if(!step)spawn('bottle',0,-4.6,1.84)
 if(kind==='ramp'){for(let j=0;j<3;j++)spawn('tea',l,z+3-j*1.36,2.15+j*.48)}
 else for(let j=-1;j<=1;j++)spawn('tea',route,z+j*2,.88)
 if(step%2===1)spawn(['mag','boost','super','bonus'][Math.floor(step/2)%4],route,z-5,1.04)
 step++
}
function reset(){
 basket.clear()
 while(objects.length)remove(objects.length-1)
 dist=x=lane=y=vy=roll=slide=phase=trip=danger=mag=boost=high=points=tea=bonus=notice=step=ground=death=policeX=0
 buffer=shake=zoom=foot=0
 for(let a of particles)a.life=0
 pace=speed=10;combo=1;gap=2.15
 activeArea=selected;progress=0
 chunks.forEach((c,i)=>c.position.z=12-(24*i-routeOffset+lapLength)%lapLength)
 for(let j=0;j<5;j++)row(-24-j*23)
 for(let b of bits)b.mesh.visible=false
}
function screen(mode){
 state=mode
 $('routeOpen').hidden=!['menu','lost'].includes(mode)
 $('routeOpen').textContent='BÖLÜM SEÇ  •  '+number(selected)+' / 12   •   '+areas[selected]
 $('advertise').hidden=mode==='run'||mode==='caught'
 for(let o of objects)if(o.k in prizes)o.mesh.visible=mode!=='menu'
 $('productTitle').textContent=mode==='menu'?'ÇARŞI KOLEKSİYONU • HER ÜRÜN +250':'KOLEKSİYON • '+basket.size+' / 5'
 for(let k in prizes)$('prize-'+k).classList.toggle('found',basket.has(k))
 syncMusic()
 if(mode!=='run')for(let a of Object.values(clips))a.pause()
 let paused=mode==='paused',lost=mode==='lost',playing=mode==='run'
 $('menu').hidden=playing||mode==='caught';$('hud').hidden=$('pause').hidden=!playing;$('toast').hidden=true
 $('title').innerHTML=lost?'OYUN<br><em>BİTTİ!</em>':paused?'MOLA':'ÇAY<br><em>KAÇAĞI</em>'
 $('hint').textContent=lost?'KOM yakaladı! Skor '+points+'   •   '+tea+' paket çay   •   '+Math.floor(dist)+' m':paused?'Çay soğumadan geri dön.':'Çayı kap, KOM’a yakalanma!'
 $('best').innerHTML='<em>★</em>　REKOR　'+record
 $('play').textContent=paused?'▶　DEVAM ET':lost?'↻　TEKRAR OYNA':'▶　OYNA'
}
function play(){
 if(state==='run'||state==='caught')return
 unlockAudio()
 if(state!=='paused'){reset();restartScore();sample('duduk');siren()}
 screen('run')
}
$('play').onclick=play
function pause(){if(state==='run')screen('paused');else if(state==='paused')play()}
$('pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')pause()})
let buffer=0,shake=0,zoom=0,foot=0
const rollTime=.57
function jumpNow(){
 if(!boost&&buffer>0&&y<=ground+.018&&vy<=0){
 mission('jump');roll=slide=buffer=0;vy=high?16:10.8;tone(290,880,.23,'triangle',.14)
 }
}
function move(key){
 if(state!=='run')return
 if(key==='left'||key==='right'){
 let next=clamp(lane+(key==='left'?-1:1),-1,1)
 if(next!==lane){mission('lane');lane=next;tone(300,84,.14,'triangle')}
 }else if(key==='up'&&!boost){
 buffer=.145;jumpNow()
 }else if(key==='down'&&!boost){
 if(!roll)mission('roll');buffer=0;roll=rollTime;y=ground;vy=0;burst(false,8);tone(235,48,.23,'sawtooth',.036)}
}
window.onkeydown=e=>{
 if($('routes').open||e.target===$('routeOpen')&&['Space','Enter'].includes(e.code)||$('offers').open||e.target===$('advertise')&&['Space','Enter'].includes(e.code))return
 if(e.repeat)return
 if(['Space','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
 if(e.code==='KeyP'||e.code==='Escape')return pause()
 if(state!=='run'&&['Space','Enter'].includes(e.code))return play()
 move(({KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ArrowUp:'up',Space:'up',KeyW:'up',KeyS:'down',ArrowDown:'down'})[e.code])
}
let start
window.onpointerdown=e=>{start=[e.clientX,e.clientY];if(state==='run')unlockAudio()}
window.onpointerup=e=>{if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];if(max(abs(dx),abs(dy))>24)move(abs(dx)>abs(dy)?dx<0?'left':'right':dy<0?'up':'down');start=null}
function flash(s,t=1.2){notice=t;msg=s}
function hit(side,o){
 shake=side?.155:.31
 tone(154,29,.34,'sawtooth',.16)
 if(side&&!danger){
 danger=5;trip=.54;lane=clamp(o.l+Math.sign(x-o.l*L),-1,1);o.skip=true
 flash('KOM ensende!');siren()
 }else{
 screen('caught');siren();record=max(record,points)
 try{localStorage.cay47=record}catch{}
 }
}
const particles=Array.from({length:96},()=>({life:0,p:new T.Vector3(),v:new T.Vector3()}))
const dust=new T.InstancedMesh(ball,new T.MeshBasicMaterial({transparent:true,opacity:.48,depthWrite:false}),96)
const stars=new T.InstancedMesh(new T.OctahedronGeometry(.6),new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),96)
dust.frustumCulled=stars.frustumCulled=false
scene.add(dust,stars)
function burst(light,n){
 for(let i=0;i<n;i++){
 let a=particles.find(b=>b.life<=0)
 if(!a)break
 a.light=light;a.life=a.max=.21+rand()*.2
 a.p.set(x+(rand()-.5)*.52,y+(light?1.06:.09),light?-.23:.33)
 a.v.set((rand()-.5)*(light?5:2),rand()*(light?4:1.26),rand()*2+1)
 a.color=new T.Color(light?(i%3?0xffbf25:0xfff6ce):0xd6b787)
 }}
const fxObj=new T.Object3D()
function drawFx(dt){
 dust.count=stars.count=0
 for(let a of particles){
 if((a.life-=dt)<=0)continue
 a.p.addScaledVector(a.v,dt);a.v.y-=dt*4
 let b=a.light?stars:dust,m=a.life/a.max,r=a.light?.139*m:.27*(1-m)+.03
 fxObj.position.copy(a.p);fxObj.rotation.z=a.life*10;fxObj.scale.set(r,a.light?r*2:r*.72,r);fxObj.updateMatrix()
 b.setColorAt(b.count,a.color);b.setMatrixAt(b.count++,fxObj.matrix)
 }
 for(let b of [stars,dust])if(b.count){b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true}
}
function collect(k){
 burst(true,k==='tea'?12:24)
 sample('toplama',1+(tea%5)*.04)
 if(k in prizes){
 let complete=basket.size===4&&!basket.has(k)
 basket.add(k);bonus+=complete?1250:250
 flash(complete?'Koleksiyon tamam! +1250':prizes[k]+' +250  •  '+basket.size+'/5',.73);mission('item')
 return
 }
 if(k==='tea'){mission('tea');tea++;bonus+=10*combo;return}
 if(k==='bonus'){bonus+=500;flash('+500 PUAN')}
 if(k==='mag')mag=9
 if(k==='super')high=10
 if(k==='boost'){boost=5;y=vy=roll=0;syncMusic();tone(60,260,.34,'sawtooth',.042)}
}
function smash(o){
 tone(90,24,.23,'square',.055);bonus+=50
 for(let i=0;i<12;i++){
 let b=bits.find(a=>!a.mesh.visible)
 if(!b){b={mesh:box(scene,pick([gold,red,cream,wood]),0,0,0,.18,.23,.19)};bits.push(b)}
 b.mesh.visible=true;b.mesh.position.set(o.l*L,1,-1);b.v=new T.Vector3(rand()*12-6,rand()*8,rand()*7);b.age=0}
}
function tick(dt){
 let oldX=x
 for(let b of bits)if(b.mesh.visible){b.age+=dt;b.mesh.position.addScaledVector(b.v,dt);b.mesh.rotation.x+=dt*8;b.v.y-=19*dt;b.mesh.visible=b.age<.67}
 pace=min(21,10+dist*.0045);speed=boost?pace*1.85:pace
 let dz=dt*speed;dist+=dz
 if(zoneAt(dist)!==activeArea){activeArea=zoneAt(dist);progress=0}
 phase+=dt*(12.6+pace*.42)
 combo=1+Math.floor((pace-10)/3)
 points=Math.floor(dist*5)+bonus
 trip=max(0,trip-dt);danger=max(0,danger-dt);mag=max(0,mag-dt);boost=max(0,boost-dt);high=max(0,high-dt);notice=max(0,notice-dt)
 gap=lerp(gap,danger?1.36:5.95,dt*(danger?6:.45));policeX=lerp(policeX,x+(x>1?-.54:.54),dt*5)
 x+=clamp(lane*L-x,-dt*18.5,dt*18.5)
 roll=max(0,roll-dt);slide=lerp(slide,roll?1:0,min(1,dt*36))
 let prevY=y
 vy-=32*dt;y+=vy*dt;ground=0
 for(let c of chunks){c.position.z+=dz;if(c.position.z>=48)c.position.z-=24*chunks.length}
 let far=0
 for(let i=objects.length-1;i>=0;i--){
 let o=objects[i],{k,l,mesh,item}=o
 o.z+=dz+(k==='bike'&&o.z>-23?dt*6:0);mesh.position.z=o.z
 if(k==='bike'&&o.z>-23)for(let wheel of o.wheels)wheel.rotation.x-=dt*6/.36
 if(o.z>11){remove(i);continue}
 far=min(far,o.z)
 let dx=abs(l*L-x),z=-o.z
 if(item){
 mesh.rotation.y=.44*sin(time*4+o.z*.22)
 mesh.position.y=o.h+.095*sin(time*4+o.z)
 let pull=(k==='tea'||k in prizes)&&(mag||boost)&&abs(z)<7
 if(pull){mesh.position.x=lerp(x,l*L,abs(z)/7);mesh.position.y=lerp(y+1,o.h,abs(z)/7)}
 if(abs(z)<.82&&(pull||(dx<.82&&abs(y+.9-o.h)<1.14))){collect(k);remove(i)}
 continue
 }
 mesh.visible=o.z>-65
 if(o.skip)continue
 let car=['van','truck','ramp'].includes(k),roof=['awning','rope','cloth','carpet'].includes(k)
 let front=car?2.45:k==='awning'?1.53:k==='bike'?1.27:.7
 if(dx>(k==='bike'?.73:1.14)||z<-(car?2.35:k==='bike'?1.15:.63)||z>(k==='ramp'?5.98:front))continue
 if(boost){smash(o);remove(i);continue}
 let height=car?2.38:roof?2.22:k==='bike'?2.4:.9
 if(k==='ramp'){
 height=z>2.2?(6-z)*.39:z>.15?1.49:2.38
 if(z>.15&&vy<=0&&prevY>=height-.22){ground=height;continue}
 if(z<=.15&&prevY>=1.44&&vy<=0){ground=height;continue}
 }
 if(roof&&roll&&y<.15)continue
 if(prevY>=height-.045||y>=height){if(car||roof)ground=height;continue}
 let side=dx>(k==='bike'?.42:.74)||abs(oldX-l*L)>1.13
 hit(side,o)
 if(state!=='run')return
 }
 if(y<=ground&&vy<=0){
 if(vy<-5)burst(false,8)
 y=ground;vy=0;jumpNow()
 }
 buffer=max(0,buffer-dt)
 foot-=dt
 if(foot<=0&&y<=ground&&!boost&&!roll){
 foot=pi/(12.6+pace*.42);burst(false,3);stepSound()
 }
 if(far>-92)row(far-24)
}
const district=document.createElement('div')
district.style.cssText='position:fixed;left:3vw;bottom:4vh;padding:7px 15px;background:#18162be0;border-left:4px solid #ffc83d;border-radius:3px 10px 10px 3px;font-size:clamp(16px,2vw,27px);pointer-events:none'
$('hud').append(district)
function hud(){
 let [action,n]=tasks[activeArea]
 let locationName=number(activeArea)+' / 12  •  '+areas[activeArea]+'\n'+(progress===n?'✓ Görev tamam  +750':progress+'/'+n+' '+verbs[action])
 district.style.whiteSpace='pre-line'
 if(district.textContent!==locationName)district.textContent=locationName
 $('score').textContent=String(points).padStart(6,'0');$('tea').textContent=tea;$('speed').textContent=Math.round(speed*3.6);$('multi').textContent='×'+combo
 let s=[notice?msg:'',danger?'KOM '+Math.ceil(danger)+' sn':'',mag?'Mıknatıs '+Math.ceil(mag):'',boost?'♫ Kaçaxçine • Motor '+Math.ceil(boost):'',high?'Süper zıplama '+Math.ceil(high):''].filter(Boolean)
 $('toast').hidden=!s.length;$('toast').textContent=s.join('  •  ')
}
let last=0
function frame(now){
 requestAnimationFrame(frame)
 let dt=min(.07,(now-last)/1000);last=now
 if(state==='paused')return
 time+=dt;skyLight(dt)
 if(state==='run'){
 for(let left=dt;left>0&&state==='run';left-=1/100)tick(min(left,.01))
 if(state==='run'){syncMusic();hud()}
 }
 let menu=state==='menu',lost=state==='caught'||state==='lost',portrait=cam.aspect<1
 if(lost){
 death=min(1,death+dt*1.55);gap=lerp(gap,.84,dt*7);policeX=lerp(policeX,x+.52,dt*7)
 if(death===1&&state==='caught')screen('lost')
 }
 for(let cloth of overhead)cloth.visible=!(menu&&portrait)
 let run=menu||lost?0:1,air=clamp((y-ground)*2,0,1),ride=boost>0?1:0
 runner.root.position.set(x,y,0);runner.root.rotation.y=menu?-.64:0
 runner.pose(run?phase:time,run*(1-slide)*(1-air)*(1-ride),air,slide,clamp(lane*L-x,-1,1),lost?.7:trip*1.65,ride,roll?T.MathUtils.smoothstep(1-roll/rollTime,.025,.95):0)
 if(ride&&run)for(let w of motor.children)if(w.name==='wheel')w.rotation.x=-dist/.36
 motor.visible=!!ride;motor.position.set(x,y,0)
 cop.root.position.set(menu?(portrait?1.26:1.49):policeX,menu?0:y*.45,menu?-1.26:gap);cop.root.rotation.y=menu?2.41:0
 cop.pose(run?phase-.54:time+.5,run,0,0,0,lost?.35:0,0)
 playerShadow.position.set(x,ground+.018,0)
 playerShadow.material.opacity=1-air*.54
 policeShadow.position.set(cop.root.position.x,.018,cop.root.position.z)
 let cf=portrait?72:58
 if(menu){
 cam.position.set(portrait?.86:.48,portrait?1.93:1.31,portrait?5.98:max(4.72,7.9/cam.aspect))
 cam.lookAt(portrait?.61:-.89,portrait?-.02:1.14,0)
 cf=portrait?53:41
 }else{
 cam.position.set(x*.77+death*2.4,3.66+min(1.7,y*.43)-death*1.69,5.68-death*1.36)
 cam.lookAt(x*.87-death*2,1.19+y*.29,-4.1+death*4)
 zoom=lerp(zoom,(pace-10)*.42+ride*7,1-Math.exp(-dt*7))
 cf+=zoom
 shake=max(0,shake-dt)
 if(shake){cam.position.x+=shake*.47*sin(time*127);cam.position.y+=shake*.28*cos(time*95);cam.rotateZ(shake*.064*sin(time*103))}
 }
 cam.fov=cf;cam.updateProjectionMatrix();water.map.offset.y=time*.093;for(let c of chunks){
 c.visible=c.position.z<34&&c.position.z>-94
 if(!c.visible)continue
 let a=c.userData.walker,t=time+a.id%13
 let dz=7.85*sin(t*.142)
 a.position.z=-12+dz
 a.rotation.y=cos(t*.142)<0?pi:0
 for(let s of [-1,1])if(a.userData[s])a.userData[s].rotation.x=s*.451*sin(6*dz)
 }drawFx(dt);drawTea();renderer.render(scene,cam)
}
async function init(){
 let loader=new GLTFLoader()
 let [a,b,sky]=await Promise.all([loader.parseAsync(assets['wooden_crate_01.gltf'],''),loader.parseAsync(assets['painted_wooden_bench.gltf'],''),new RGBELoader().loadAsync(assets['sky.hdr']),document.fonts.load('36px B'),loadFronts()])
 crate=a.scene;bench=b.scene;sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky
 for(let i=0;i<sectionCount;i++){let c=street(i);scene.add(c);chunks.push(c)}
 for(let k of regionalHazards)templates[k]=localObstacle(k)
 for(let k of ['crate','sack','barrier','van','truck','ramp','rope','bike','awning'])templates[k]=obstacle(k)
 for(let k of ['tea','bonus','boost','mag','super'])templates[k]=pickup(k)
 addBanners();buildProducts();initTea();prepareMusic();reset();screen('menu');$('loading').hidden=true
 requestAnimationFrame(frame)
 if(location.hash==='#test')window.debugGame={tick,play,screen,clips,musicInfo,reset,chunks,selectStage,preview(d){routeOffset=selected=0;reset();dist=d;activeArea=zoneAt(d);for(let c of chunks){c.position.z+=d;while(c.position.z>=48)c.position.z-=lapLength}screen("run")},move,spawn,objects,clear(){while(objects.length)remove(objects.length-1)},get data(){return {state,dist,activeArea,progress,x,y,tea,danger,boost,mag,high,points,vy,roll,shake,zoom,products:[...basket],calls:renderer.info.render.calls}}}
}
init().catch(e=>{$('loading').textContent=e.message;console.error(e)})















