// Only the active cue plays. Store the playhead per cue across short scooter rides.
// Uses Blob-backed HTMLAudioElement so mobile browsers (iOS Safari / Android Chrome)
// play music reliably without decoding 4 full MP3s into PCM RAM or being muted by the iOS silent switch.
const musicKeys=['carsi','ova','gece','motorSong']
const tracks={},positions={},unlocked={}
let musicReady=false,playingCue=null,requested='',fadeRaf=0
function dataUriToUrl(uri){
 try{
  const i=uri.indexOf(','),meta=uri.slice(5,i),type=meta.split(';')[0]||'audio/mpeg'
  const bin=atob(uri.slice(i+1)),bytes=new Uint8Array(bin.length)
  for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j)
  return URL.createObjectURL(new Blob([bytes],{type}))
 }catch{return uri}
}
function prepareMusic(){
 if(musicReady)return
 musicReady=true
 for(const key of musicKeys){
  const el=new Audio(dataUriToUrl(assets[key]))
  el.loop=true;el.preload='auto';el.playsInline=true;el.setAttribute('playsinline','')
  el.muted=muted;el.volume=0
  tracks[key]=el
 }
}
function setMusicMuted(isMuted){
 for(const key of musicKeys)if(tracks[key])tracks[key].muted=isMuted
}
function unlockMusic(activeKey){
 prepareMusic()
 for(const key of musicKeys){
  if(key===activeKey||unlocked[key])continue
  const el=tracks[key]
  if(!el)continue
  unlocked[key]=true
  el.muted=true
  const p=el.play()
  if(p&&p.then)p.then(()=>{
   if(!playingCue||playingCue.key!==key){el.pause();try{el.currentTime=positions[key]||0}catch{}}
   el.muted=muted
  }).catch(()=>{unlocked[key]=false;el.muted=muted})
 }
 if(playingCue&&playingCue.el.paused&&state==='run'){
  playingCue.el.muted=muted
  playingCue.el.play().catch(()=>{})
 }
}
function stopFade(){
 if(fadeRaf){cancelAnimationFrame(fadeRaf);fadeRaf=0}
}
function fadeCue(){
 stopFade()
 if(!playingCue)return
 const {el,key}=playingCue
 const dur=el.duration
 if(Number.isFinite(dur)&&dur>0)positions[key]=el.currentTime%dur
 else if(el.currentTime>0)positions[key]=el.currentTime
 el.pause();el.volume=0
 playingCue=null
}
function restartScore(){
 requested='';fadeCue()
 for(let key of musicKeys)positions[key]=0
}
function stepFade(){
 if(!playingCue){fadeRaf=0;return}
 const p=playingCue,elapsed=(performance.now()-p.startedAt)/1000
 const k=p.duration>0?Math.min(1,elapsed/p.duration):1
 p.gain=p.target*k
 try{p.el.volume=Math.max(0,Math.min(1,p.gain))}catch{}
 if(k<1)fadeRaf=requestAnimationFrame(stepFade)
 else fadeRaf=0
}
function syncMusic(){
 if(!musicReady)return
 let key=state!=='run'?'':boost>0?'motorSong':activeArea<5?'carsi':activeArea<10?'ova':'gece'
 if(key===requested){
  if(playingCue&&playingCue.el.paused&&state==='run')playingCue.el.play().catch(()=>{})
  return
 }
 requested=key
 if(!key){fadeCue();return}
 const el=tracks[key]
 if(!el)return
 const motor=key==='motorSong',duration=motor||playingCue?.key==='motorSong'?.045:.33
 const target=motor?.96:.32
 fadeCue()
 const offset=positions[key]||0
 try{
  if(el.readyState>=1&&Math.abs(el.currentTime-offset)>.05)el.currentTime=offset
  else if(offset>0)el.addEventListener('loadedmetadata',()=>{try{el.currentTime=offset}catch{}},{once:true})
 }catch{}
 el.muted=muted
 try{el.volume=0}catch{}
 playingCue={key,el,gain:0,target,duration,offset,startedAt:performance.now()}
 unlocked[key]=true
 const p=el.play()
 if(p&&p.catch)p.catch(()=>{unlocked[key]=false})
 fadeRaf=requestAnimationFrame(stepFade)
}
function musicInfo(){
 if(!playingCue)return null
 const {key,el,gain,offset}=playingCue
 return {key,gain,offset,at:el.currentTime,duration:el.duration||0,muted:el.muted}
}
