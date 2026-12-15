// Only the active cue plays. Store the playhead per cue across short scooter rides.
const musicKeys=['carsi','ova','gece','motorSong']
const buffers={},positions={}
let bus,playingCue=null,requested='',generation=0
function prepareMusic(){
 if(bus)return
 bus=audio.createGain();bus.gain.value=muted?0:1;bus.connect(audio.destination)
 for(const key of musicKeys){
  const data=assets[key]
  buffers[key]=fetch(data).then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b))
   .catch(error=>{console.error('Müzik yüklenemedi',key,error);return null})
 }
}
function fadeCue(duration){
 if(!playingCue)return
 let {node,gain,start,offset,key}=playingCue,t=audio.currentTime
 positions[key]=(offset+Math.max(0,t-start))%node.buffer.duration
 if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(t)
 else{const v=gain.gain.value;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(v,t)}
 gain.gain.linearRampToValueAtTime(0,t+duration)
 node.stop(t+duration+.005);playingCue=null
}
function restartScore(){
 generation++;requested='';fadeCue(.035)
 for(let key of musicKeys)positions[key]=0
}
async function syncMusic(){
 if(!bus)return
 let key=state!=='run'?'':boost>0?'motorSong':activeArea<5?'carsi':activeArea<10?'ova':'gece'
 if(key===requested)return
 requested=key
 const version=++generation
 if(!key){fadeCue(.04);return}
 const buffer=await buffers[key]
 if(version!==generation||!buffer)return
 const motor=key==='motorSong',duration=motor||playingCue?.key==='motorSong'?.14:.33
 fadeCue(duration)
 const node=audio.createBufferSource(),gain=audio.createGain(),start=audio.currentTime,offset=positions[key]||0
 node.buffer=buffer;node.loop=true
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(motor ? .96 : .32,start+(motor?.045:duration))
 node.connect(gain).connect(bus)
 node.onended=()=>{node.disconnect();gain.disconnect()}
 node.start(start,offset)
 playingCue={key,node,gain,start,offset}
}
function musicInfo(){
 if(!playingCue)return null
 const {key,node,start,offset}=playingCue
 return {key,gain:playingCue.gain.gain.value,offset,at:offset+audio.currentTime-start,duration:node.buffer.duration,muted:bus.gain.value===0}
}

