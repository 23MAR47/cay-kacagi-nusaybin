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
 c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle=c.fillStyle=fg;c.lineWidth=4;c.strokeRect(7,7,498,114);c.font='bold 83px Arial';c.textBaseline='middle';c.textAlign='center'
 if(txt==='47'){c.translate(256,69);c.scale(3.5,1.14);c.fillText(txt,0,0)}else c.fillText(txt,256,69,470)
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
const CHARS=[
 {id:'cayci',name:'Çaycı',desc:'Klasik kırmızı',icon:'🍵',shirt:0xe23c14,shoulder:0xff5a22,pants:0x272038,shoe:0xd92626,pack:0x008e84,packDark:0x005a60},
 {id:'dilan',name:'Dilan',desc:'Pist yıldızı',icon:'🏃‍♀️',shirt:0x007b83,shoulder:0x15c9b6,pants:0x222147,shoe:0xff5086,pack:0xe34073,packDark:0x8f244d},
 {id:'baran',name:'Baran',desc:'Sokak stili',icon:'🏀',shirt:0x2442ad,shoulder:0x4275ef,pants:0x182044,shoe:0xffffff,pack:0xff7320,packDark:0x84320c},
 {id:'usta',name:'Lokumcu',desc:'Çarşı ustası',icon:'👨‍🍳',shirt:0xfff2d9,shoulder:0xffffff,pants:0x632031,shoe:0x451d31,pack:0x771433,packDark:0x40132b},
 {id:'mir',name:'Mir',desc:'Siyah takım',icon:'🕴️',shirt:0x211f22,shoulder:0x1a191e,pants:0x1d1c20,shoe:0x161518,pack:0x29272b,packDark:0x161519},
 {id:'aga',name:'Nusaybin Ağa',desc:'Yöresel yelek',icon:'🕌',shirt:0xf0e4c8,shoulder:0x7d1c24,pants:0x1b1a24,shoe:0x1e1b24,pack:0x7a421d,packDark:0x4f2710},
 {id:'kurye',name:'Gece Kuryesi',desc:'Neon turkuaz',icon:'⚡',shirt:0x171c2b,shoulder:0x00d4c8,pants:0x333c4d,shoe:0xfacc15,pack:0x0f766e,packDark:0x134e4a},
 {id:'altin',name:'Altın Kaçakçı',desc:'VIP lacivert',icon:'👑',shirt:0x172554,shoulder:0xf5b31a,pants:0x5c1824,shoe:0xf5b31a,pack:0xd99b18,packDark:0x8f5f0c}
]
const ACCS=[
 {id:'none',name:'Sade',desc:'Aksesuarsız',icon:'✨'},
 {id:'cap',name:'Nusaybin 47',desc:'Kırmızı kep',icon:'🧢'},
 {id:'dj',name:'DJ',desc:'Neon kulaklık',icon:'🎧'},
 {id:'crown',name:'Taç',desc:'Yakut işlemeli',icon:'👑'},
 {id:'posu',name:'Poşu',desc:'Mardin şalı',icon:'🧣'},
 {id:'helmet',name:'Kask',desc:'Yarış kaskı',icon:'⛑️'},
 {id:'fez',name:'Kasket',desc:'Altın zincirli',icon:'🧢'}
]
const BAGS=[
 {id:'cay',name:'Çay Çantası',desc:'Klasik turkuaz',icon:'🎒'},
 {id:'speaker',name:'Sokak Ritmi',desc:'Çift hoparlör',icon:'🔊'},
 {id:'basket',name:'Çay Sepeti',desc:'Hasır örgü',icon:'🧺'},
 {id:'heybe',name:'Kilim Heybe',desc:'Yöresel dokuma',icon:'🧶'},
 {id:'termal',name:'Kurye Kutusu',desc:'47 sıcak servis',icon:'📦'},
 {id:'altin',name:'Altın VIP',desc:'Altın işlemeli',icon:'💼'},
 {id:'roket',name:'Jetpack',desc:'Çift roket tüp',icon:'🚀'}
]
const RIDES=[
 {id:'scooter',name:'Sarı 47',desc:'Şehir scooterı',icon:'🛵'},
 {id:'turbo',name:'Turbo Mavi',desc:'Çift egzoz ve LED',icon:'🏍️'},
 {id:'donkey',name:'Nusaybin Eşeği',desc:'Kilim semerli!',icon:'🫏'},
 {id:'triportor',name:'Triportör',desc:'3 teker çay kasalı',icon:'🛺'},
 {id:'classic',name:'Bordo 47',desc:'Klasik motosiklet',icon:'🏍️'}
]
let style={char:'mir',acc:'none',bag:'cay',ride:'scooter',startRide:false,glasses:false,shoe:null}
try{let s=JSON.parse(localStorage.getItem('cay-style-47-v1')||'null');if(s&&typeof s==='object')style={...style,...s}}catch{}
const shoes=[null,0xffffff,0x252334,0xff403b,0x05dfca,0xffbf1b,0xeb5692]
if(style.acc==='shades'){style.acc='none';style.glasses=true}
if(style.ride==='scooter'&&!style.version)style.startRide=false
style.version=2
for(let [key,list] of Object.entries({char:CHARS,bag:BAGS,acc:ACCS,ride:RIDES}))if(!list.some(x=>x.id===style[key]))style[key]=list[0].id
if(!shoes.includes(style.shoe))style.shoe=null
function saveStyle(){try{localStorage.setItem('cay-style-47-v1',JSON.stringify(style))}catch{}}
// Elliptical sections, bottom to top. Optional front and rear projections
// use pixel coordinates on the supplied 2240 x 1120 turnaround sheet.
const profiles=new Map()
const portraitMap=loader.load(assets['turnaround.png'])
portraitMap.colorSpace=T.SRGBColorSpace
portraitMap.anisotropy=4
const portraitMat=new T.MeshBasicMaterial({map:portraitMap})
function form(parent,color,rings,projection){
 const key=JSON.stringify([rings,projection])
 let geo=profiles.get(key)
 if(!geo){
  const pos=[],uv=[],indices=[],n=24
  for(let side of [-1,1]){
   const offset=pos.length/3
   rings.forEach(([y,rx,rz,z=0],i)=>{
    for(let j=0;j<=n;j++){
     const a=(j/n-.5)*pi,u=sin(a),v=cos(a)

     pos.push(rx*u,y,z+side*(rz*v))
     if(projection){
      const [cx,cy,w]=projection[side<0?'front':'back'][i]
      uv.push((cx+w*u)/2240,1-cy/1120)
     }
     if(i&&j){
      let k=offset+i*(n+1)+j,b=k-n-1
      indices.push(...(side<0?[b-1,k-1,k,k,b,b-1]:[b-1,b,k,k,k-1,b-1]))
     }
    }
   })
  }
  geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(projection)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  profiles.set(key,geo)
 }
 return box(parent,color,0,0,0,1,1,1,geo)
}
const heads=JSON.parse(assets.heads),headMeshes=new Map()
const faceMap=loader.load(assets['faces.png'])
faceMap.colorSpace=T.SRGBColorSpace
faceMap.anisotropy=4
const faceMaterial=new T.MeshStandardMaterial({map:faceMap,roughness:.82,emissiveMap:faceMap,emissive:0x777777})
function sculptHead(head,id){
 if(!headMeshes.has(id)){
  const [positions,uv]=heads[id],grey=id==='aga'||id==='usta'
  const parts=[]
  for(const rear of [false,true]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(rear&&!grey?heads.back:uv,2))
   geo.setIndex(rear?heads.rearIndices:heads.frontIndices)
   geo.computeVertexNormals()
   parts.push([geo,rear&&!grey?portraitMat:faceMaterial])
  }
  headMeshes.set(id,parts)
 }
 for(const [geo,material] of headMeshes.get(id))box(head,material,0,0,0,1,1,1,geo)
}
function clothUV(side,points){
 const view=points.map(([x,y,r])=>{
  if(y>730)x=236
  return [side===1?x:596-x,y,r]
 })
 return {front:view,back:view}
}
const jacketUV={front:[[297,609,98],[297,586,96],[297,511,86],[297,449,84],[297,361,99],[297,308,104],[297,285,87],[297,263,48],[297,255,20]],back:[[1941,610,98],[1941,589,98],[1941,513,87],[1941,446,85],[1941,360,100],[1941,309,105],[1941,284,84],[1941,260,53],[1941,245,26]]}
function person(police=false,pal=null){
 let root=new T.Group(),pivot=group(root,0,.68,0),body=group(pivot,0,.27,0),skin=0xc67b4e
 let shirt=police?0x183764:(pal?.shirt??0xe23c14),shoulder=police?0x213e6d:(pal?.shoulder??0xff5a22),pants=police?0x15233e:(pal?.pants??0x272038),shoe=police?ink:(pal?(style.shoe??pal.shoe):red)
 let packCol=pal?.pack??0x008e84,packDark=pal?.packDark??0x005a60
 const id=pal?.id,suit=id==='mir',dilan=id==='dilan',broad=id==='aga'||id==='usta',long=suit||police||id==='baran'||id==='altin'
 skin=({dilan:0xd89a73,mir:0xcb8861,aga:0xba714c,baran:0xb46c4b,usta:0xda976b})[id]||0xca8258
 const hair=id==='aga'?0x59504b:dilan?0x321c19:0x21191a
 const torso=group(body,0,0,0)
 torso.scale.x=dilan?.89:broad?1.11:1
 const waist=dilan?.189:broad?.26:.222
 form(torso,suit?portraitMat:shirt,[[suit?-.139:.026,.257,.168],[suit?-.09:.04,.264,.168],[.071,waist+.01,.144],[.222,waist,.143],[.445,.266,.164],[.58,.291,.153],[.644,.249,.132],[.705,.145,.109],[.72,.081,.092]],suit?jacketUV:null)
 form(body,skin,[[.653,.132,.112],[.732,.089,.094],[.829,.097,.104],[.866,.09,.095]])
 if(!suit)form(torso,pants,[[-.142,.094,.094],[-.087,.212,.148],[.006,.253,.153],[.048,waist+.012,.144]])
 if(!suit){
  cyl(torso,shoulder,0,.69,0,.315,.068,.253)
  cyl(torso,ink,0,.046,0,waist*2+.055,.064,.307)
  soft(torso,gold,0,.05,-.154,.093,.049,.015)
  if(police){
   sign(torso,'KOM','#122039',0,.454,.171,.376,.127)
   sign(torso,'KOM','#122039',-.119,.477,-.158,.17,.072).rotation.y=pi
   oval(torso,gold,.117,.495,-.155,.073,.088,.02)
   box(torso,0xd2ed38,0,.355,.163,.406,.029,.015)
  }else if(id==='aga'||id==='altin'){
   for(let s of [-1,1]){
    soft(torso,shoulder,s*.145,.367,-.117,.164,.526,.091)
    line(torso,gold,[s*.065,.113,-.166],[s*.065,.617,-.166],.013)
   }
  }else if(id==='baran'){
   oval(torso,0x18337c,0,.652,.062,.516,.186,.342)
   for(let s of [-1,1])line(body,cream,[s*.062,.67,-.141],[s*.083,.425,-.181],.014)
  }else if(id==='usta'){
   for(let s of [-1,1])for(let i=0;i<4;i++)oval(body,pants,s*.077,.256+i*.097,-.161,.028,.028,.016)
   cyl(body,pants,0,.115,0,.574,.11,.322)
  }else{
   for(let s of [-1,1])line(torso,shoulder,[0,.386,-.173],[s*.204,.54,-.119],.051)
   sign(torso,'47','#192439',0,.285,-.15,.123,.064).rotation.y=pi
  }
 }
 const head=group(body,0,.971,0)
 head.scale.set(suit?.55:dilan?.571:broad?.672:.607,.577,.586)
 sculptHead(head,police?'kom':id||'kurye')
 let pony
 for(let s of [-1,1]){
  oval(head,skin,s*.232,-.052,.002,.073,.154,.085)
  oval(head,0x9e5742,s*.254,-.05,-.014,.029,.084,.054)
  if(dilan)oval(head,gold,s*.253,-.134,.002,.035,.051,.038)
 }
 if(dilan){
  pony=group(head,0,.162,.282)
  oval(pony,0xff5380,0,0,.031,.176,.158,.176)
  oval(pony,hair,0,-.237,.127,.238,.665,.277).rotation.x=-.31
 }
 if(police){
  oval(head,shirt,0,.318,0,.621,.316,.657)
  oval(head,ink,0,.231,-.225,.548,.051,.447)
  cyl(head,gold,0,.25,0,.611,.022,.639)
  oval(head,gold,0,.33,-.321,.082,.098,.026)
 }
 const limbs=[]
 for(let s of [-1,1]){
  if(!police){
   const strap=suit?0x19191d:0x4a3231
   line(torso,strap,[s*.181,.659,-.104],[s*.203,.232,-.106],.045)
   line(torso,strap,[s*.181,.659,-.104],[s*.197,.57,.251],.045)
   line(torso,strap,[s*.203,.232,-.106],[s*.243,.14,.221],.042)
  }
  const leg=group(body,s*(broad?.141:.127),0,0),shin=group(leg,0,-.487,0)
  form(leg,suit?portraitMat:pants,[[-.55,.048,.058],[-.49,.092,.094],[-.41,.095,.103],[-.184,broad?.155:.122,.139],[-.045,.134,.151],[.079,.112,.119],[.091,.001,.001]],suit?clothUV(s,[[251,786,24],[251,764,23],[251,738,25],[249,651,28],[249,625,39],[249,624,37],[249,624,30]]):null)
  form(shin,suit?portraitMat:pants,[[-.45,.076,.078],[-.382,.078,.075],[-.344,.085,.083],[-.31,.074,.079],[-.175,.092,.104,.019],[-.092,.093,.101,.014],[.009,.092,.092],[.064,.046,.056]],suit?clothUV(s,[[246,957,19],[246,932,19],[246,914,19],[245,887,18],[246,836,22],[248,803,22],[250,764,22],[251,744,22]]):null)
  const sole=suit||police?0x141318:cream
  soft(shin,sole,0,-.546,-.069,.186,.048,.344)
  oval(shin,shoe,0,-.492,-.088,.189,.119,.331)
  oval(shin,shoe,0,-.463,-.012,.17,.163,.22)
  if(!suit)for(let j=0;j<3;j++)line(shin,sole,[-.059,-.42-j*.013,-.098-j*.024],[.059,-.42-j*.013,-.098-j*.024],.012)
  const arm=group(body,s*(broad?.317:dilan?.254:.285),.556,0),wrist=group(arm,0,-.358,0)
  const sleeve=suit?0x211f22:shirt
  form(arm,suit?portraitMat:sleeve,[[long?-.398:-.245,.048,.055],[long?-.342:-.242,.077,.078],[-.18,.092,.101],[-.046,.101,.12],[.034,.088,.092],[.084,.041,.051],[.087,.001,.001]],suit?clothUV(s,[[176,456,22],[176,440,24],[182,382,20],[189,336,17],[191,311,13],[195,296,8],[196,293,1]]):null)
  if(!long)form(arm,skin,[[-.391,.051,.058],[-.334,.074,.077],[-.225,.081,.087]])

  if(!suit)cyl(arm,police?gold:shoulder,0,-.224,0,.189,.046,.204)
  form(wrist,suit?portraitMat:long?sleeve:skin,[[-.31,.057,.064],[-.26,.061,.065],[-.131,.077,.084],[-.047,.081,.083],[.016,.075,.075],[.052,.038,.037]],suit?clothUV(s,[[168,581,19],[168,563,19],[169,515,24],[172,475,23],[175,445,22],[175,433,19]]):null)
  cyl(wrist,suit?0x18171b:ink,0,-.271,0,.133,.039,.144)
  oval(wrist,skin,0,-.382,0,.109,.202,.133)
  oval(wrist,skin,-s*.035,-.366,-.057,.061,.115,.066).rotation.x=-.38
  limbs.push({s,arm,wrist,leg,shin})
 }

 function pose(t,run,jump,slide,lean,trip,ride,turn=0){
 if(pony)pony.rotation.set(-.15+run*.32*cos(t*2),0,.19*sin(t))
 let stride=run*sin(t+.105*sin(2*t))
 pivot.rotation.x=-2*pi*turn
 pivot.position.y=.68-.146*slide
 pivot.scale.set(1,.999-.23*slide,1-.25*slide)
 body.position.y=.373-.056*run*cos(2*t)+.006*sin(t*1.6)*(1-run)-.73*slide-.038*ride
 body.rotation.set(-.18*run-.66*trip-.58*slide-.17*ride,.14*stride,-lean*.27+trip*.3)
 head.rotation.y=-.087*stride;head.rotation.x=.16*run-.71*slide;head.position.y=.936-.184*slide;head.position.z=-.021-.04*run
 for(let {s,arm,wrist,leg,shin} of limbs){
 let a=stride*s
 leg.position.x=s*((broad?.141:.127)+.089*ride)
 leg.rotation.z=s*.31*ride;shin.rotation.z=-s*.31*ride
 leg.rotation.x=1.01*a+.245*run+jump*(.44+.62*s)+slide*(2.41+s*.1)+ride*1.26
 shin.rotation.x=-.08-slide*2.1-run*max(0,.7-s*cos(t)*.95)-jump*.56-ride*1.55
 arm.rotation.x=-a*1.01-.26*run+ride*.251+slide*.96+trip*1.4
 arm.rotation.z=s*(.105+jump*.92+trip*.83+slide*.09+ride*.145)
 wrist.rotation.x=.104+run*1.09+ride*1.71+slide*1.11
 }}
 let headAcc=group(head,0,0,0),bodyAcc=group(body,0,0,0),bagGroup=group(body,0,0,0)
 headAcc.scale.set(.858,.929,.972)
 bodyAcc.scale.set(.83,.969,.79)
 bagGroup.scale.set(.76,.838,.79)
 bagGroup.position.y=.036
 function setBag(id){
  bagGroup.clear()
  if(police)return
  if(suit&&id==='cay'){
   soft(bagGroup,0x17161a,0,.358,.373,.611,.721,.328)
   soft(bagGroup,0x302b28,0,.277,.529,.526,.348,.088)
   box(bagGroup,0xb89b67,0,.406,.578,.465,.014,.018)
   soft(bagGroup,gold,.18,.376,.587,.024,.058,.017)
   return
  }
  if(!id||id==='cay'){
   soft(bagGroup,0x004c49,0,.752,.377,.275,.136,.085)
   soft(bagGroup,0xb26433,0,.094,.327,.71,.165,.476)
   soft(bagGroup,0x48211e,0,.36,.32,.67,.8,.39)
   soft(bagGroup,packCol,0,.38,.37,.63,.74,.37)
   soft(bagGroup,packDark,0,.22,.55,.52,.3,.13)
   box(bagGroup,gold,0,.32,.617,.46,.027,.02)
   sign(bagGroup,'ÇAY','#a72913',0,.55,.565,.385,.164)
   soft(bagGroup,0x15afa0,0,.678,.457,.57,.103,.199)
   soft(bagGroup,cream,.159,.284,.634,.04,.096,.024)
  }else if(id==='speaker'){
   soft(bagGroup,ink,0,.38,.405,.75,.68,.4)
   soft(bagGroup,0x48465c,0,.71,.39,.41,.15,.13)
   for(let side of [-1,1]){
    for(let [i,c] of [0x13e3d9,ink,0xd94286].entries())cyl(bagGroup,c,side*.18,.32,.61+i*.024,.31-i*.105,.04,.31-i*.105).rotation.x=pi/2
    for(let j=0;j<4;j++)box(bagGroup,j===3?gold:0x13e3d9,side*(.05+j*.08),.56,.61,.04,.055+.042*sin(j),.03)
   }
  }else if(id==='basket'){
   for(let i=0;i<8;i++)soft(bagGroup,i%2?0xdf9a45:0xb96a30,0,.09+i*.07,.4,.57+i*.03,.089,.44)
   for(let j=-2;j<=2;j++)soft(bagGroup,0x85411a,j*.119,.33,.617,.035,.52,.026)
   for(let j=-1;j<=1;j++){
    soft(bagGroup,j===0?red:green,j*.22,.63,.4,.212,.32,.3).rotation.z=-j*.21
    box(bagGroup,gold,j*.24,.723,.4,.198,.038,.31)
   }
  }else if(id==='heybe'){
   soft(bagGroup,0x8f1d1d,0,.36,.37,.68,.72,.34)
   box(bagGroup,gold,0,.46,.55,.64,.11,.03)
   box(bagGroup,0x0d7a74,0,.30,.55,.64,.12,.03)
   box(bagGroup,cream,0,.18,.55,.64,.06,.03)
   for(let s of [-1,1])oval(bagGroup,gold,s*.24,.02,.46,.09,.15,.09)
   sign(bagGroup,'47 HEYBE','#5e1010',0,.61,.55,.46,.15)
  }else if(id==='termal'){
   soft(bagGroup,0xffbe18,0,.42,.44,.72,.76,.48)
   box(bagGroup,0xd92626,0,.42,.69,.64,.24,.03)
   soft(bagGroup,0x222533,0,.78,.44,.74,.10,.50)
   sign(bagGroup,'47 HIZLI','#b91c1c',0,.44,.70,.52,.18)
  }else if(id==='altin'){
   soft(bagGroup,0x181b2a,0,.38,.37,.64,.76,.36)
   soft(bagGroup,0xf5b31a,0,.38,.40,.58,.68,.33)
   box(bagGroup,0x181b2a,0,.24,.57,.50,.18,.04)
   sign(bagGroup,'VIP 47','#15192b',0,.56,.57,.44,.16,'#ffd352')
  }else if(id==='roket'){
   soft(bagGroup,0x242838,0,.44,.32,.56,.46,.16)
   for(let s of [-1,1]){
    cyl(bagGroup,chrome,s*.20,.44,.44,.22,.68,.22)
    cyl(bagGroup,0xe23c14,s*.20,.79,.44,.18,.12,.18)
    cyl(bagGroup,ink,s*.20,.08,.44,.16,.12,.16)
    oval(bagGroup,0xff7a1a,s*.20,-.04,.44,.13,.22,.13)
   }
  }
 }
 function setAcc(id){
  headAcc.clear();bodyAcc.clear()
  if(police)return
  if(pal&&style.glasses&&id!=='helmet'){
   for(let s of [-1,1]){
    soft(headAcc,0x101218,s*.118,.006,-.308,.19,.121,.045)
    line(headAcc,0x53617c,[s*.157,.04,-.333],[s*.11,-.024,-.333],.014)
   }
   box(headAcc,0x101218,0,.025,-.306,.09,.028,.03)
   box(headAcc,0x101218,0,.02,-.16,.58,.026,.28)
  }
  if(id==='none'&&pal?.id==='usta'){
   cyl(headAcc,cream,0,.426,0,.68,.33,.68)
   for(let j=-1;j<=1;j++)oval(headAcc,0xffffff,j*.213,.599-.051*j*j,0,.42,.334,.72)
   cyl(headAcc,0x92233d,0,.317,0,.692,.046,.692)
  }else if(id==='cap'){
   oval(headAcc,red,0,.292,0,.733,.49,.76)
   oval(headAcc,0xa31823,0,.216,-.312,.71,.065,.55)
   sign(headAcc,'47','#a31823',0,.345,-.383,.207,.133).rotation.y=pi
   oval(headAcc,cream,0,.537,0,.091,.05,.091)
  }else if(id==='dj'){
   for(let side of [-1,1]){
    for(let j=0;j<8;j++){
     let pt=a=>[side*.366*sin(a),.046+.465*cos(a),0]
     line(headAcc,ink,pt(j*pi/16),pt((j+1)*pi/16),.075)
    }
    for(let [i,c] of [ink,0x00efd7,ink].entries())cyl(headAcc,c,side*(.34+.046*i),.012,0,.3-i*.051,.077,.3-i*.051).rotation.z=pi/2
   }
  }else if(id==='crown'){
   cyl(headAcc,gold,0,.33,0,.722,.156,.722)
   for(let j=0;j<10;j++){
    let a=j*pi/5,p=group(headAcc,.329*sin(a),.397,-.329*cos(a))
    p.rotation.y=-a
    box(p,gold,0,0,0,.156,.156,.048).rotation.z=pi/4
    oval(p,red,0,-.032,-.031,.071,.092,.048)
   }
  }else if(id==='posu'){
   cyl(bodyAcc,0xb91c1c,0,.73,0,.62,.16,.62)
   cyl(bodyAcc,cream,0,.74,0,.635,.04,.635)
   soft(bodyAcc,0xb91c1c,.14,.55,-.25,.24,.34,.09).rotation.z=-.24
   soft(bodyAcc,cream,.14,.51,-.27,.22,.06,.05).rotation.z=-.24
   cyl(headAcc,0xb91c1c,0,.24,.02,.68,.13,.66)
   cyl(headAcc,ink,0,.27,.02,.69,.045,.67)
  }else if(id==='helmet'){
   oval(headAcc,gold,0,.12,.02,.76,.74,.74)
   oval(headAcc,ink,0,.04,-.23,.62,.28,.36)
   oval(headAcc,0xe23c14,0,.127,.025,.118,.75,.752)
   for(let s of [-1,1])oval(headAcc,0x343843,s*.355,.012,0,.075,.161,.161)
  }else if(id==='fez'){
   cyl(headAcc,0x272a36,0,.31,.01,.68,.16,.66)
   oval(headAcc,0x1c1f29,0,.24,-.24,.56,.06,.42)
   cyl(bodyAcc,gold,0,.58,-.21,.34,.04,.12).rotation.x=.45
   oval(bodyAcc,gold,0,.43,-.25,.10,.12,.04)
  }
 }
 return {root,pose,setAcc,setBag}
}
// VEHICLE_MODELS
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
  roadVehicle(p,k);batch(p)
  contactShadow(p,1.88,4.85)
  if(k==='ramp')contactShadow(p,1.49,3.82,4.05)
  return p
 }
 if(['barrier','awning','rope','sack'].includes(k))return batch(p)
 if(k==='bike'){
  p.add(motorbike('turbo'))
  contactShadow(p,.85,2.23)
  const rider=person(false,CHARS.find(c=>c.id==='kurye'))
  rider.setAcc('helmet');rider.pose(0,0,0,0,0,0,1)
  put(p,batch(rider.root));p.rotation.y=pi
 }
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
 if($('products')){
  stage.add(root);renderer.render(stage,camera)
  let div=document.createElement('div'),img=new Image()
  img.src=renderer.domElement.toDataURL();img.alt=label;div.id='prize-'+name;div.append(img,label);$('products').append(div)
  stage.remove(root)
 }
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
let runner=person(false,CHARS.find(c=>c.id===style.char)||CHARS[0]),cop=person(true),motor=motorbike()
const rideModels={scooter:motor}
runner.setAcc(style.acc);runner.setBag(style.bag)
scene.add(runner.root,cop.root,motor)
function applyStyle(){
 const pal=CHARS.find(c=>c.id===style.char)||CHARS[0]
 const rideObj=RIDES.find(r=>r.id===style.ride)||RIDES[0]
 scene.remove(runner.root)
 runner=person(false,pal);runner.setAcc(style.acc);runner.setBag(style.bag);scene.add(runner.root)
 if(rideModels[style.ride]&&rideModels[style.ride]!==motor){
  motor.visible=false
  motor=rideModels[style.ride]
 }
 if($('garageOpen'))$('garageOpen').textContent='STİL & ARAÇ  •  '+pal.name+' · '+rideObj.name
}
let studio
function drawPreview(){
 const {renderer,cam,scene,figure,person,tab,running,angle}=studio
 const canvas=renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(studio.w!==w||studio.h!==h){
  studio.w=w;studio.h=h;renderer.setSize(w,h,false)
  cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 const mounted=tab===3,run=running&&!mounted?1:0
 cam.position.set(0,mounted?2.4:1.68,mounted?max(5.9,6.25/cam.aspect):max(5.25,2.95/cam.aspect))
 cam.lookAt(0,1.24,0)
 if(studio.zoom&&!mounted){
  const hat=style.char==='usta'&&style.acc==='none'
  cam.position.set(0,2.035,max(hat?1.66:1.37,1.05/cam.aspect))
  cam.lookAt(0,hat?2:1.934,0)
 }
 if(mounted&&studio.traffic){
  const length=studio.traffic==='ramp'?8.6:studio.traffic==='bike'?2.52:4.76
  cam.position.set(0,1.5+length*.55,max(6.3,length*1.45,length*1.95/cam.aspect))
  cam.lookAt(0,1.11,0)
 }else if(mounted){
  cam.position.set(0,1.79,max(5.28,4.84/cam.aspect))
  if(studio.running)driveVehicle(studio.vehicle,time*3.5)
 }
 figure.rotation.y=angle
 person.pose(run?time*14:time,run,0,0,0,0,mounted?1:0)
 renderer.render(scene,cam)
}
function refreshStudio(){
 const {figure,tab}=studio
 const diameter=tab!==3?1.94:studio.traffic==='ramp'?8.85:studio.traffic&&studio.traffic!=='bike'?5.34:2.66
 studio.stage.scale.set(diameter/1.94,1,diameter/1.94)
 const pal=CHARS.find(c=>c.id===style.char)
 figure.clear()
 const actor=studio.person=person(false,pal)
 actor.setAcc(style.acc);actor.setBag(style.bag)
 figure.add(actor.root)
 if(tab===3&&studio.traffic){
  figure.clear()
  const vehicle=templates[studio.traffic].clone()
  vehicle.position.z=studio.traffic==='ramp'?-1.78:0
  figure.add(vehicle)
 }else if(tab===3){
  const vehicle=studio.vehicle=rideModels[style.ride].clone()
  vehicle.position.set(0,0,0);vehicle.rotation.set(0,0,0);vehicle.visible=true
  figure.add(vehicle)
 }
 for(const b of $('trafficGrid').children)b.setAttribute('aria-pressed',b.dataset.vehicle===studio.traffic)
 $('gName').textContent=tab!==3?pal.name:studio.traffic?$('trafficGrid').querySelector('[aria-pressed=true] b').textContent:RIDES.find(r=>r.id===style.ride).name
 $('gZoom').disabled=tab===3
 $('gZoom').setAttribute('aria-pressed',studio.zoom&&tab!==3)
 $('gRun').textContent=tab===3?'Sür':'Koş'
 $('gRun').disabled=!!studio.traffic
 $('gRun').setAttribute('aria-pressed',studio.running&&!studio.traffic)
 $('gGlasses').disabled=style.acc==='helmet'
 $('gGlasses').checked=style.glasses&&!$('gGlasses').disabled
 $('startRide').checked=style.startRide
 for(let b of $('garage').querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',style[b.dataset.key]===b.choice)
}
function initGarage(){
 const canvas=$('gCanvas'),dialog=$('garage')
 function update(){
  saveStyle();applyStyle();refreshStudio()
 }
 function choice(grid,key,id){
  const b=document.createElement('button')
  b.dataset.key=key;b.choice=id
  b.onclick=()=>{if(key==='ride'){studio.traffic=null;studio.angle=pi-.94}style[key]=id;update()}
  $(grid).append(b)
  return b
 }
 for(let [key,list] of Object.entries({char:CHARS,acc:ACCS,bag:BAGS,ride:RIDES})){
  for(let it of list){
   let b=choice(key+'Grid',key,it.id)
   b.innerHTML='<span class="gicon">'+it.icon+'</span><span><b>'+it.name+'</b><small>'+it.desc+'</small></span>'
  }
 }
 for(let [id,icon,label,hint] of [['van','🚐','Dolmuş','Şerit değiştir'],['truck','🛻','Kamyonet','Şerit değiştir'],['ramp','↗️','Rampalı kasa','Üstüne koş'],['bike','🏍️','Karşıdan gelen','Yol ver']]){
  const b=document.createElement('button')
  b.dataset.vehicle=id
  b.innerHTML='<span class="gicon">'+icon+'</span><span><b>'+label+'</b><small>'+hint+'</small></span>'
  b.onclick=()=>{studio.traffic=id;studio.angle=-.64;studio.running=false;refreshStudio()}
  $('trafficGrid').append(b)
 }
 shoes.forEach((color,i)=>{
  const b=choice('shoeGrid','shoe',color)
  b.title=['Orijinal','Beyaz','Siyah','Kırmızı','Turkuaz','Sarı','Pembe'][i]
  b.setAttribute('aria-label',b.title)
  if(color)b.style.background='#'+color.toString(16).padStart(6,'0')
  else b.textContent=b.title
 })
 function selectTab(i){
  if(i>=2)studio.zoom=false
  studio.traffic=null;studio.tab=i;studio.angle=[pi-.32,pi-.32,.28,pi-.94][i]
  Array.from($('gTabs').children).forEach((b,j)=>{
   b.setAttribute('aria-pressed',i===j)
   $('gScroll').children[j].hidden=i!==j
  })
  $('gScroll').scrollTop=0
  refreshStudio()
 }
 Array.from($('gTabs').children).forEach((b,i)=>b.onclick=()=>selectTab(i))
 $('garageOpen').onclick=()=>{
  if(!studio){
   const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   renderer.setPixelRatio(min(window.devicePixelRatio,2))
   scene.add(new T.HemisphereLight(0xfffaff,0xffd4ce,1.64))
   put(scene,new T.DirectionalLight(0xfff4dd,2.15),3,5,4)
   put(scene,new T.DirectionalLight(0x69fff1,2.5),-2,3,-4)
   const stage=group(scene,0,.024,0)
   cyl(stage,0x1fb7a7,0,-.112,0,1.92,.09,1.92)
   cyl(stage,0x25354b,0,-.062,0,1.94,.07,1.94)
   studio={scene,stage,renderer,cam:new T.PerspectiveCamera(35,1,.05,30),figure:group(scene,0,0,0)}
  }
  studio.running=false;studio.zoom=false
  dialog.showModal();selectTab(0);drawPreview()
 }
 $('garageClose').onclick=$('garageDone').onclick=()=>{dialog.close();$('play').focus({preventScroll:true})}
 dialog.onclose=()=>$('garageOpen').blur()
 $('startRide').onchange=e=>{style.startRide=e.target.checked;saveStyle()}
 $('gGlasses').onchange=e=>{style.glasses=e.target.checked;update()}
 $('gZoom').onclick=()=>{
  studio.zoom=!studio.zoom
  if(studio.zoom){studio.running=false;studio.angle=pi-.18}
  refreshStudio()
 }
 $('gFront').onclick=()=>studio.angle=studio.traffic==='van'||studio.traffic==='bike'?0:pi
 $('gBack').onclick=()=>studio.angle=studio.traffic==='van'||studio.traffic==='bike'?pi:0
 $('gRun').onclick=()=>{studio.running=!studio.running;studio.zoom=false;refreshStudio()}
 $('gRandom').onclick=()=>{
  Object.assign(style,{char:pick(CHARS).id,acc:pick(ACCS).id,bag:pick(BAGS).id,shoe:pick(shoes),glasses:rand()<.5})
  update()
 }
 let last
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX}
 canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)){studio.angle+=(e.clientX-last)*.017;last=e.clientX}
 }
}
function shadow(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=96
 let ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(48,48,3,48,48,48)
 grad.addColorStop(0,'rgba(32,12,16,.73)');grad.addColorStop(1,'rgba(37,12,9,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 let mesh=put(scene,new T.Mesh(new T.PlaneGeometry(1.8,1.32),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})))
 mesh.rotation.x=-pi/2;return mesh
}
const playerShadow=shadow(),policeShadow=shadow()
function contactShadow(parent,width,length,z=0){
 const contact=playerShadow.clone()
 contact.material=playerShadow.material.clone()
 contact.material.opacity=.95
 contact.position.set(0,.024,z)
 contact.scale.set(width,length,1)
 parent.add(contact)
}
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
let nextGate,previousRoute
function row(z){
 const meters=dist-z,pressure=clamp(meters/650,0,1)
 let l=step===0?0:pick([-1,0,1]),kind=['crate','rope','ramp','van','bike','awning'][step]||pick(['crate','sack','barrier','rope','awning','truck','van','ramp','bike'])
 let zone=zoneAt(dist-z),pedestrian=![1,6,10].includes(zone)
 if(step&&zone>=4)kind=pick([['crate','sack','awning'],['barrier','crate','rope'],['truck','ramp','bike'],['sack','barrier','rope'],['crate','barrier','awning'],['rope','crate','sack'],['bike','truck','barrier'],['awning','rope','sack']][zone-4])
 if(pedestrian&&['bike','van','truck','ramp'].includes(kind))kind=pick(['barrier','sack','awning','rope'])
 if(zone>=4&&(!step||step%2===0))kind=regionalHazards[zone-4]
 const mustAct=step>=7&&step%(meters<500?6:4)===3
 const others=[-1,0,1].filter(v=>v!==l)
 let route
 if(mustAct){
  const low=kind!=='rope'&&kind!=='awning'&&kind!=='carpet'&&kind!=='cloth'
  if(['truck','van','bike','ramp'].includes(kind))kind='barrier'
  for(let lane of others)spawn(low?pick(['sack','crate','barrier']):'rope',lane,z)
  route=l
 }else{
  if(others[0]===previousRoute||(!others.includes(previousRoute)&&rand()<.5))others.reverse()
  route=kind==='ramp'?l:others[0]
  if(step>0&&rand()<.74+.24*pressure)spawn(pick(['crate',pedestrian?'sack':'van','barrier','sack','rope']),others[1],z)
 }
 spawn(kind,l,z)
 previousRoute=route
 nextGate=meters+22-2.5*pressure

 for(let i=0;i<5;i++){
 let product=i===2?(step===0?'vacuum':['audio','dryer','scent','bottle','vacuum'][(step-1)%5]):'tea'
 spawn(product,step===0?0:route,z+8+i*2.12,product==='tea'?.92:1.84)
 }
 if(!step)spawn('bottle',0,-4.6,1.84)
 if(kind==='ramp'){for(let j=0;j<3;j++)spawn('tea',l,z+3-j*1.36,2.15+j*.48)}
 else for(let j=-1;j<=1;j++)spawn('tea',route,z+j*2,.88)
 if(step%3===1)spawn(['mag','boost','super','bonus'][Math.floor(step/3)%4],route,z-5,1.04)
 step++
}
function reset(){
 basket.clear()
 while(objects.length)remove(objects.length-1)
 dist=x=lane=y=vy=roll=slide=phase=trip=danger=mag=boost=high=points=tea=bonus=notice=step=ground=death=policeX=0
 buffer=shake=zoom=foot=0
 for(let a of particles)a.life=0
 pace=speed=10.6;combo=1;gap=2.15
 activeArea=selected;progress=0
 chunks.forEach((c,i)=>c.position.z=12-(24*i-routeOffset+lapLength)%lapLength)
 previousRoute=0;nextGate=24;while(nextGate<120)row(-nextGate)
 for(let b of bits)b.mesh.visible=false
}
function screen(mode){
 state=mode
 $('routeOpen').hidden=!['menu','lost'].includes(mode)
 $('routeOpen').textContent='BÖLÜM SEÇ  •  '+number(selected)+' / 12   •   '+areas[selected]
 if($('garageOpen')){
  const pal=CHARS.find(c=>c.id===style.char)||CHARS[0],r=RIDES.find(v=>v.id===style.ride)||RIDES[0]
  $('garageOpen').hidden=!['menu','lost'].includes(mode)
  $('garageOpen').textContent='STİL & ARAÇ  •  '+pal.name+' · '+r.name
 }
 $('advertise').hidden=mode==='run'||mode==='caught'
 for(let o of objects)if(o.k in prizes)o.mesh.visible=mode!=='menu'
 if($('productTitle'))$('productTitle').textContent=mode==='menu'?'ÇARŞI KOLEKSİYONU • HER ÜRÜN +250':'KOLEKSİYON • '+basket.size+' / 5'
 for(let k in prizes)if($('prize-'+k))$('prize-'+k).classList.toggle('found',basket.has(k))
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
 if(state!=='paused'){reset();restartScore();if(style.startRide){boost=5;y=vy=roll=0}sample('duduk');siren()}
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
 if($('routes').open||e.target===$('routeOpen')&&['Space','Enter'].includes(e.code)||$('garage').open||e.target===$('garageOpen')&&['Space','Enter'].includes(e.code)||$('offers').open||e.target===$('advertise')&&['Space','Enter'].includes(e.code))return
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
 pace=min(22.5,10.6+dist*.009);speed=boost?pace*1.85:pace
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

 for(let i=objects.length-1;i>=0;i--){
 let o=objects[i],{k,l,mesh,item}=o
 o.z+=dz+(k==='bike'&&o.z>-23?dt*6:0);mesh.position.z=o.z
 if(k==='bike'&&o.z>-23)for(let wheel of o.wheels)wheel.rotation.x-=dt*6/wheel.userData.radius
 if(o.z>11){remove(i);continue}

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
 while(nextGate-dist<96)row(dist-nextGate)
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
 time+=dt;if($('garage').open){drawPreview(dt);return}skyLight(dt)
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
 runner.root.position.set(x,y,0);runner.root.rotation.y=menu?2.82:0
 runner.pose(run?phase:time,run*(1-slide)*(1-air)*(1-ride),air,slide,clamp(lane*L-x,-1,1),lost?.7:trip*1.65,ride,roll?T.MathUtils.smoothstep(1-roll/rollTime,.025,.95):0)
 if(ride&&run)driveVehicle(motor,dist)
 const showMenuRide=menu&&style.ride!=='scooter'
 motor.visible=!!ride||showMenuRide
 if(showMenuRide){
  motor.position.set(portrait?-.78:-1.18,0,portrait?-1.45:-1.18)
  motor.rotation.set(0,.58,0)
 }else{
  const isDonkey=style.ride==='donkey'&&ride
  motor.position.set(x,y+(isDonkey?abs(sin(phase*1.55))*.12:0),0)
  motor.rotation.set(isDonkey?sin(phase*1.55)*.065:0,0,ride?-.074*clamp(lane*L-x,-1,1):0)
 }
 cop.root.position.set(menu?(portrait?1.26:1.49):policeX,menu?0:y*.45,menu?-1.26:gap);cop.root.rotation.y=menu?2.41:0
 cop.pose(run?phase-.54:time+.5,run,0,0,0,lost?.35:0,0)
 playerShadow.position.set(x,ground+.018,0)
 playerShadow.material.opacity=ride?0:1-air*.54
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
 let [a,b,sky,donkeyM]=await Promise.all([
  loader.parseAsync(assets['wooden_crate_01.gltf'],''),
  loader.parseAsync(assets['painted_wooden_bench.gltf'],''),
  new RGBELoader().loadAsync(assets['sky.hdr']),
  loader.parseAsync(assets['donkey.gltf'],''),
  document.fonts.load('36px B'),
  loadFronts()
 ])
 crate=a.scene;bench=b.scene;sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky
 for(let [k,m] of [['donkey',dressDonkey(donkeyM.scene)],['turbo',motorbike('turbo')],['triportor',motorbike('triportor')],['classic',motorbike('classic')]]){
  m.visible=false;scene.add(m);rideModels[k]=m
 }
 for(const model of Object.values(rideModels))contactShadow(model,.87,2.21)
 applyStyle();initGarage()
 for(let i=0;i<sectionCount;i++){let c=street(i);scene.add(c);chunks.push(c)}
 for(let k of regionalHazards)templates[k]=localObstacle(k)
 for(let k of ['crate','sack','barrier','van','truck','ramp','rope','bike','awning'])templates[k]=obstacle(k)
 for(let k of ['tea','bonus','boost','mag','super'])templates[k]=pickup(k)
 addBanners();buildProducts();initTea();prepareMusic();reset();screen('menu');$('loading').hidden=true
 requestAnimationFrame(frame)
 if(location.hash==='#test')window.debugGame={tick,play,screen,clips,musicInfo,reset,chunks,selectStage,preview(d){routeOffset=selected=0;reset();dist=d;nextGate+=d;activeArea=zoneAt(d);for(let c of chunks){c.position.z+=d;while(c.position.z>=48)c.position.z-=lapLength}screen("run")},move,spawn,objects,clear(){while(objects.length)remove(objects.length-1)},get data(){return {state,dist,pace,nextGate,activeArea,progress,x,y,tea,danger,boost,mag,high,points,vy,roll,shake,zoom,products:[...basket],calls:renderer.info.render.calls}}}
}
init().catch(e=>{$('loading').textContent=e.message;console.error(e)})















