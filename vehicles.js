// Vehicle coordinates are in lane metres. The rider faces -Z.
const rubber=0x16191f,alloy=0xc2cbd1,autoSteel=0x47525e
const brakeLight=new T.MeshBasicMaterial({color:0xff2731}),amberLight=new T.MeshBasicMaterial({color:0xffae21})
const autoPaints=new Map()
function enamel(c){
 if(!autoPaints.has(c))autoPaints.set(c,new T.MeshPhongMaterial({color:c,specular:0x626469,shininess:54}))
 return autoPaints.get(c)
}
function laminatedGlass(){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,30,256)
 for(let [t,color] of [[0,'#192936'],[.34,'#426677'],[.60,'#6993a2'],[.62,'#304553'],[1,'#101b25']])g.addColorStop(t,color)
 ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
 for(let i of [85,118,383]){
  ctx.fillStyle='#c2e9fb20';ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+18,0);ctx.lineTo(i-123,256);ctx.lineTo(i-140,256);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}
const autoGlass=laminatedGlass()
function pane(p,x,y,z,w,h,angle=0,tilt=0){
 let m=group(p,x,y,z);m.rotation.order='YXZ';m.rotation.set(tilt,angle,0)
 soft(m,rubber,0,0,0,w,h,.039)
 soft(m,autoGlass,0,0,.021,w-.055,h-.059,.023)
 return m
}
// Loft rounded coachwork through cross sections [height,width,length,centre Z,corner radius].
function shell(p,c,sections){
 const a=[],idx=[],n=24
 sections.forEach(([y,w,d,z,r],j)=>{
  for(let corner=0;corner<4;corner++)for(let i=0;i<6;i++){
   const angle=pi*.5*(corner+i/5)
   a.push((corner===0||corner===3?1:-1)*(w/2-r)+r*cos(angle),y,z+(corner<2?1:-1)*(d/2-r)+r*sin(angle))
  }
  if(!j)return
  for(let i=0;i<n;i++){
   let k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
   idx.push(k,k+n,l,l,k+n,l+n)
  }
 })
 let top=(sections.length-1)*n
 for(let i=1;i<n-1;i++)idx.push(0,i,i+1,top,top+i+1,top+i)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx);geo.computeVertexNormals()
 return box(p,c,0,0,0,1,1,1,geo)
}
const tire=new T.TorusGeometry(.274,.087,12,32)
const rimRing=new T.TorusGeometry(.206,.017,8,32)
function wheel(p,x,z,r,accent=alloy,spokes=6,parked=false){
 const a=group(p,x,r,z);a.name='wheel';a.scale.setScalar(r/.36);a.userData.radius=r
 const b=group(a,0,0,0)
 box(b,rubber,0,0,0,1,1,1,tire).rotation.y=pi/2
 cyl(b,autoSteel,0,0,0,.335,.045,.335).rotation.z=pi/2
 for(const s of [-1,1]){
  box(b,accent,s*.059,0,0,1,1,1,rimRing).rotation.y=pi/2
  cyl(b,alloy,s*.045,0,0,.235,.015,.235).rotation.z=pi/2
  for(let i=0;i<spokes;i++){
   const t=i*2*pi/spokes
   box(b,autoSteel,s*.055,cos(t)*.09,sin(t)*.09,.01,.022,.022)
   box(b,accent,s*.067,cos(t)*.116,sin(t)*.116,.019,.18,spokes>7?.012:.037).rotation.x=t+.18
  }
 }
 cyl(b,rubber,0,0,0,.135,.17,.135).rotation.z=pi/2
 cyl(b,alloy,0,0,0,.087,.193,.087).rotation.z=pi/2
 for(let i=0;i<24;i++){
  const t=i*pi/12
  box(b,0x25292e,0,.357*cos(t),.357*sin(t),.092,.008,.024).rotation.x=t
 }
 // Bake spokes together, preserving the axle as a moving parent.
 if(!parked){a.remove(b);batch(b);a.add(b)}
 return a
}
function mudguard(p,x,z,r,w,color){
 const arc=new T.TorusGeometry(r,.035,8,26,pi)
 const m=box(p,color,x,r-.04,z,1,1,w/.07,arc);m.rotation.y=pi/2
}
function motorbike(kind='scooter'){
 const p=new T.Group(),b=new T.Group(),classic=kind==='classic',sport=kind==='turbo',cargo=kind==='triportor'
 const paint=enamel(classic?0x87202a:sport?0x1254bc:cargo?0x00796e:0xf3a90e)
 const trim=classic?0xe6c999:sport?0x00dfed:cream
 const leather=classic?0x512e21:0x25242b
 const r=cargo?.306:.35,z=classic?.811:.74
 wheel(p,0,-z,r,classic?alloy:trim,classic?16:6)
 if(cargo)for(let s of [-1,1])wheel(p,s*.54,.69,r)
 else wheel(p,0,z,r,sport?trim:alloy,classic?16:6)
 mudguard(b,0,-z,r+.056,.197,paint)
 for(let s of [-1,1]){
  line(b,autoSteel,[s*.132,r,-z],[s*.132,.754,-.657],.075)
  line(b,alloy,[s*.132,.71,-.675],[s*.132,1.296,-.501],.046)
  line(b,rubber,[s*.126,r,z],[s*.126,.602,-.261],.076)
  line(b,alloy,[s*.128,.362,z],[s*.13,.866,.409],.061)
  line(b,autoSteel,[s*.135,.54,-.6],[s*.132,.886,.39],.067)
  line(b,autoSteel,[s*.13,1.23,-.52],[s*.33,1.316,-.456],.038)
  line(b,rubber,[s*.288,1.316,-.456],[s*.456,1.316,-.456],.055)
  line(b,autoSteel,[s*.364,1.31,-.48],[s*.506,1.54,-.543],.022)
  oval(b,rubber,s*.503,1.545,-.547,.172,.111,.07)
  oval(b,alloy,s*.505,1.545,-.519,.148,.088,.025)
  oval(b,amberLight,s*.246,1.115,-.727,.086,.065,.081)
  if(!cargo){
   line(b,alloy,[s*.12,.484,-.256],[s*.21,.362,.409],.059)
   line(b,sport?autoSteel:alloy,[s*.21,.362,.405],[s*.246,.554,.965],.135)
   oval(b,rubber,s*.246,.557,.974,.107,.108,.041)
  }
 }
 soft(b,rubber,0,.479,0,.401,.19,1.056)
 if(classic||sport){
  for(let j=0;j<7;j++)soft(b,j%2?autoSteel:alloy,0,.488+.048*j,-.143,.453,.046,.451)
  for(let s of [-1,1])cyl(b,rubber,s*.222,.538,.094,.26,.052,.26).rotation.z=pi/2
  shell(b,paint,[[.74,.31,.57,-.214,.11],[.876,.53,.69,-.242,.21],[1.021,.485,.571,-.271,.21],[1.072,.28,.37,-.296,.132]])
  cyl(b,alloy,0,1.084,-.31,.109,.022,.109)
  for(let s of [-1,1]){
   oval(b,trim,s*.25,.909,-.231,.038,.078,.29)
   if(sport)soft(b,paint,s*.228,.762,-.386,.137,.429,.662).rotation.x=.49
  }
  mudguard(b,0,z,.407,.213,rubber)
 }else{
  shell(b,paint,[[.49,.45,.27,-.487,.102],[.648,.542,.32,-.558,.14],[1.012,.571,.29,-.635,.134],[1.213,.433,.225,-.628,.108]])
  soft(b,trim,0,.94,-.783,.091,.461,.026).rotation.x=-.059
  for(let j=0;j<3;j++)soft(b,autoSteel,0,.858+j*.064,-.805,.173,.028,.032)
  if(!cargo)oval(b,paint,0,.74,.479,.626,.54,1.067)
 }
 if(sport){
  shell(b,paint,[[.782,.242,.27,-.738,.112],[1.093,.586,.376,-.742,.12],[1.268,.513,.339,-.66,.111]])
  soft(b,autoGlass,0,1.338,-.645,.412,.336,.08).rotation.x=.49
  for(let s of [-1,1])soft(b,lamp,s*.14,1.128,-.923,.244,.062,.046).rotation.z=s*.266
 }else{
  const y=classic?1.138:1.299
  for(const [depth,size,c] of [[-.69,.344,rubber],[-.779,.303,alloy],[-.811,.257,lamp]])cyl(b,c,0,y,depth,size,.094,size).rotation.x=pi/2
  if(classic)for(let j=-1;j<=1;j++)box(b,autoSteel,0,y+j*.062,-.862,.211,.012,.014)
 }
 soft(b,leather,0,.942,cargo?0:.28,.449,.145,cargo?.446:.912)
 for(let i=0;i<(cargo?4:10);i++)soft(b,leather,0,1.004,-.128+i*.087,.416,.037,.072)
 if(cargo){
  soft(b,paint,0,.601,.807,1.098,.209,1.042)
  for(let j=0;j<3;j++){
   for(let s of [-1,1])soft(b,wood,s*.527,.738+j*.121,.807,.052,.105,1.023)
   soft(b,wood,0,.738+j*.121,1.311,1.106,.102,.051)
  }
  for(let s of [-1,1]){
   mudguard(b,s*.545,.69,.37,.236,paint)
   box(b,autoSteel,s*.46,.869,1.348,.061,.444,.037)
   oval(b,0xb99762,s*.226,.94,.773,.492,.621,.575)
   oval(b,cream,s*.226,1.237,.773,.194,.107,.196)
   soft(b,brakeLight,s*.421,.603,1.332,.182,.078,.041)
  }
  sign(b,'ÇAY SERVİSİ','#144542',0,.88,1.353,.79,.205)
 }else{
  soft(b,paint,0,.866,.727,.44,.158,.432).rotation.x=sport?-.325:0
  soft(b,brakeLight,0,.869,.954,.318,.069,.056)
  for(let s of [-1,1])oval(b,amberLight,s*.204,.797,.941,.081,.056,.066)
 }
 sign(b,classic?'47 MR 047':cargo?'47 ÇY 021':sport?'47 NS 007':'47 HK 047','#faf8ec',0,cargo?.579:.695,cargo?1.34:1.019,.374,.107,'#162139')
 p.add(batch(b))
 return p
}
function roadVehicle(p,k){
 const van=k==='van',ramp=k==='ramp',color=enamel(van?0xffefd2:ramp?0xea8724:0x207b9b)
 const belt=enamel(van?0x007865:ramp?0x343e49:0x164964)
 const cab=van?0:-1.215
 // The minibus faces oncoming traffic. The pickup bed opens toward the runner.
 shell(p,color,[[.43,1.811,4.232,0,.18],[.634,1.977,4.489,0,.207],[1.131,1.983,4.471,0,.19],[1.321,1.962,4.398,0,.166]])
 shell(p,color,[[1.31,1.965,van?4.396:1.923,cab,.157],[1.87,1.905,van?4.28:1.814,cab,.15],[2.218,1.832,van?4.083:1.696,cab,.182],[2.324,1.715,van?3.944:1.59,cab,.211],[2.367,1.441,van?3.731:1.353,cab,.266]])
 soft(p,rubber,0,.445,0,1.824,.271,4.124)
 for(let s of [-1,1]){
  for(let z of [-1.398,1.398]){
   wheel(p,s*.959,z,.386,alloy,6,true)
   mudguard(p,s*.988,z,.444,.102,rubber)
   soft(p,rubber,s*.935,.297,z+.391,.189,.39,.052)
  }
  soft(p,autoSteel,s*.992,.502,0,.082,.113,1.91)
  const side=group(p,s*.971,1.719,0)
  side.rotation.z=s*.068
  for(let j=0;j<(van?4:1);j++){
   const z=van?-1.516+j*1.01:-1.232
   pane(side,s*.006,0,z,van?.978:1.506,.725,s*pi/2)
   box(side,rubber,s*.043,.093,z,.021,.026,van?.923:1.46)
  }
  for(let j=0;j<(van?2:1);j++){
   const seam=van?1.025-2.043*j:-.331
   box(p,autoSteel,s*.992,.978,seam,.018,.774,.018)
   soft(p,rubber,s*.997,1.235,seam-.159,.04,.061,.212)
   box(p,alloy,s*1.022,1.239,seam-.159,.012,.021,.158)
  }
  soft(p,belt,s*.988,1.069,0,.033,.208,4.189)
  box(p,van?gold:cream,s*1.006,.915,0,.018,.039,4.11)
  const mz=van?1.782:-1.796
  line(p,rubber,[s*.91,1.498,mz],[s*1.113,1.57,mz],.046)
  soft(p,rubber,s*1.119,1.706,mz,.165,.294,.139)
  soft(p,autoSteel,s*1.119,1.706,mz+(van?-.067:.067),.129,.244,.018)
 }
 const front=van?1:-1
 const shield=pane(p,0,1.743,front*2.136,1.72,.746,van?0:pi,-.171)
 for(let s of [-1,1]){
  line(shield,rubber,[s*.389,-.346,.057],[s*.389+.129,-.163,.056],.022)
  line(shield,rubber,[s*.389-.153,-.222,.057],[s*.389+.348,-.102,.059],.025)
 }
 const nose=group(p,0,0,0);nose.rotation.y=van?0:pi
 soft(nose,belt,0,1.103,2.231,1.823,.232,.068)
 soft(nose,autoSteel,0,.846,2.251,1.849,.367,.064)
 soft(nose,rubber,0,.858,2.292,1.123,.301,.04)
 for(let i=0;i<4;i++)box(nose,alloy,0,.748+i*.067,2.321,1.042,.016,.023)
 for(let s of [-1,1]){
  soft(nose,alloy,s*.743,.851,2.298,.343,.255,.056)
  soft(nose,lamp,s*.712,.871,2.333,.218,.157,.032)
  soft(nose,amberLight,s*.865,.859,2.333,.069,.163,.029)
  soft(nose,rubber,s*.827,.539,2.214,.311,.213,.221)
 }
 soft(nose,rubber,0,.536,2.264,1.989,.201,.128)
 box(nose,alloy,0,.627,2.331,1.844,.026,.038)
 sign(nose,van?'47 M 047':'47 K 123','#f6f5ed',0,.532,2.347,.607,.137,'#101824')
 if(van){
  sign(p,'NUSAYBİN','#103936',0,1.963,2.163,1.485,.254,'#ffde77')
  sign(p,'ÇARŞI  •  OTOGAR','#004939',0,1.117,2.276,1.245,.187)
  for(let i=-2;i<=2;i++)oval(p,amberLight,i*.303,2.265,2.02,.081,.061,.093)
  pane(p,0,1.736,-2.131,1.635,.726,pi,-.169)
  for(let s of [-1,1]){
   soft(p,rubber,s*.703,2.376,0,.071,.081,3.536)
   soft(p,brakeLight,s*.831,.956,-2.227,.122,.391,.081)
   sign(p,'NUSAYBİN','#005e52',s*1.012,1.068,0,1.016,.185).rotation.y=s*pi/2
  }
  for(let j=-1;j<=1;j++)soft(p,alloy,0,2.426,j*1.536,1.535,.046,.081)
  sign(p,'47 M 047','#ffffff',0,.764,-2.261,.617,.139,'#182237').rotation.y=pi
  return
 }
 pane(p,0,1.757,-.315,1.493,.646,0,-.121)
 for(let j=-3;j<=3;j++)box(p,autoSteel,.224*j,1.792,-.242,.025,.842,.037)
 for(let j=-5;j<=5;j++)box(p,j%2?0x875534:0xa97749,j*.17,1.407,.981,.162,.124,2.457)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)soft(p,color,s*.931,1.412+j*.148,.98,.099,.133,2.477)
  for(let j=0;j<4;j++)box(p,alloy,s*.991,1.571,-.182+j*.767,.034,.524,.051)
  soft(p,autoSteel,s*.944,1.829,.978,.106,.045,2.506)
  soft(p,rubber,s*.699,.641,2.236,.443,.189,.094)
  soft(p,brakeLight,s*.645,.648,2.291,.222,.119,.037)
  soft(p,amberLight,s*.824,.648,2.292,.103,.119,.034)
 }
 soft(p,alloy,0,.442,2.242,1.909,.112,.137)
 sign(p,ramp?'47 R 023':'47 K 123','#f6f5ed',0,.623,2.281,.62,.155,'#162230')
 if(!ramp){
  for(let j=0;j<4;j++)soft(p,color,0,1.235+j*.149,2.201,1.889,.139,.106)
  sign(p,'MARDİN  •  47','#14405b',0,1.437,2.268,1.182,.271)
  for(let s of [-1,1]){
   box(p,alloy,s*.759,1.459,2.27,.079,.569,.041)
   soft(p,alloy,s*.759,1.637,2.3,.146,.078,.037)
  }
 }else{
  const slope=group(p,0,.73,4.093)
  slope.rotation.x=.368
  soft(slope,autoSteel,0,0,0,1.872,.117,4.104)
  for(let j=-8;j<=8;j++)box(slope,rubber,0,.06,j*.224,1.626,.019,.041)
  for(let s of [-1,1]){
   box(slope,gold,s*.862,.061,0,.124,.061,4.105)
   for(let j=-1;j<=1;j++)box(slope,0xffe464,s*.286,.089,j*1.061,.729,.029,.174).rotation.y=-s*.581
  }
 }
}
function dressDonkey(m){
 const belt=group(m,0,0,0)
 for(let s of [-1,1]){
  for(let j=-2;j<=2;j++)box(belt,j%2?0xd94025:gold,s*.356,.736+j*.046,.451,.211,.032,.031)
  line(belt,0x653718,[s*.157,1.078,-.971],[s*.251,1.299,-.412],.024)
  oval(belt,gold,s*.216,1.023,-.501,.079,.093,.079)
 }
 sign(belt,'47','#8b2c23',0,.783,.754,.152,.102)
 for(let i=0;i<4;i++){
  const leg=group(m,i%2?.19:-.19,.591,i<2?-.36:.44)
  leg.name='gait'+i
  for(let part of ['LegUp','LegLow','Hoof']){
   const child=m.getObjectByName(part+'_'+i)
   if(child)leg.attach(child)
  }
 }
 return m
}
function driveVehicle(model,distance){
 for(let w of model.children){
  if(w.name==='wheel')w.rotation.x=-distance/w.userData.radius
  if(w.name.startsWith('gait'))w.rotation.x=.49*sin(distance*1.18)*([0,3].includes(+w.name[4])?1:-1)
 }
}
