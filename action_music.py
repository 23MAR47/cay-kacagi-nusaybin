"""Render three loopable original chase cues with numpy + ffmpeg."""
import numpy as np
from pathlib import Path
import subprocess
sr=32000
rng=np.random.default_rng(47)
tau=2*np.pi
out=Path('ses-efektleri/aksiyon')
out.mkdir(exist_ok=True)
def times(d): return np.arange(round(d*sr))/sr
def env(t,a,k): return np.minimum(t/a,1)*np.exp(-t*k)*np.minimum(1,(t[-1]-t)*65)
def hz(n): return 440*2**((n-69)/12)
def noise(t): return rng.normal(0,1,len(t))
def drum(voice):
 t=times(.44)
 if voice=='kick':
  return (np.sin(tau*(51*t+3.3*(1-np.exp(-53*t))))+.25*noise(t)*np.exp(-t*380))*env(t,.001,10)
 if voice=='snare':
  return (.46*np.sin(tau*(182*t+.76*(1-np.exp(-t*54))))+.33*noise(t))*env(t,.001,17)
 if voice=='hand':
  return (.53*np.sin(tau*384*t)+.39*np.sin(tau*623*t)+.25*noise(t))*env(t,.002,32)
 if voice=='low':
  return np.sin(tau*(101*t+1.76*(1-np.exp(-43*t))))*env(t,.002,13)
 return np.diff(noise(t),prepend=0)*env(t,.001,23 if voice=='open' else 75)
def note(n,d,kind):
 t=times(d); p=tau*t*hz(n)
 if kind=='bass':
  return np.tanh(1.25*np.sin(p)+.5*np.sin(2*p)+.16*np.sin(3*p))*env(t,.008,2.8)
 if kind=='pad':
  return (.52*np.sin(p)+.29*np.sin(p*1.004)+.16*np.sin(2*p))*env(t,.18,.58)
 if kind=='saz':
  return (np.sin(p+1.56*np.sin(2.002*p)*np.exp(-t*22))+.42*np.sin(p*2.008)+.28*np.sin(p*3.01)+.12*np.sin(p*5))*env(t,.002,9)
 if kind=='brass':
  return np.tanh(1.6*np.sin(p+.24*np.sin(p)+.149*np.sin(t*38))+.6*np.sin(2*p)+.32*np.sin(3*p))*env(t,.023,4.4)
 return (np.sin(p)+.44*np.sin(2*p)+.2*np.sin(p*3.006))*env(t,.006,6.7)
for mode,(name,bpm,key,roots,phrase) in enumerate([
 ('carsi',146,38,[0,0,-2,1],[0,1,4,5,7,5,4,1,0,7,8,7,5,4,1,-2]),
 ('ova',154,40,[0,3,-2,-5],[0,7,12,10,7,5,3,5,0,3,5,7,10,7,5,3]),
 ('gece',162,37,[0,-4,3,-2],[0,3,7,10,12,10,7,3,5,8,7,5,3,0,-2,3])]):
 beat=60/bpm;N=round(64*beat*sr);mix=np.zeros((N,2))
 def add(at,sound,vol,pan=0):
  start=round(at*beat*sr)%N
  data=sound[:,None]*vol*np.sqrt([1-pan,1+pan])
  k=min(N-start,len(data));mix[start:start+k]+=data[:k]
  if k<len(data):mix[:len(data)-k]+=data[k:]
 for bar in range(16):
  base=bar*4;root=key+roots[bar%4]
  for pos in ([0,1.5,2,3.25],[0,1,2,2.75,3.5],[0,.75,2.5])[mode]:
   add(base+pos,drum('kick'),.81)
  for pos in [1,3]:
   add(base+pos,drum('snare'),.56)
   add(base+pos+.024,drum('snare'),.17,.41)
  for i in range(8):
   add(base+i/2,drum('open' if i%4==3 else 'hat'),.065 if i%2 else .042,(-1)**i*.42)
   if i in (1,4,7):add(base+i/2+.25,drum('hand' if i!=4 else 'low'),.228,(-1)**bar*.29)
   if i%2 or mode!=0:add(base+i/2,note(root+(12 if i==7 else 0),beat*.45,'bass'),.34)
  if bar%4==3:
   for k in range(6):add(base+3.25+k*.125,drum('snare' if k%2 else 'low'),.128+k*.04)
  for j,interval in enumerate([0,7,12]):
   add(base,note(root+12+interval,beat*4,'pad'),.096,(j-1)*.6)
  for i in range(8):
   if i in ([3,6],[1,5],[2,5])[mode] and bar%4!=3: continue
   n=key+24+phrase[(i+8*(bar%2)+(4 if bar//4==2 else 0))%16]
   voice=['saz','brass','keys'][mode]
   lead=note(n,beat*.72,voice)
   add(base+i*.5,lead,.199)
   add(base+i*.5+.75,lead,.055,.63)
   if bar>=4 and i%2==0:add(base+i*.5+.25,note(n+12,beat*.4,'saz'),.074,-.55)
  if bar%4==0:
   t=times(1.2);add(base,np.diff(noise(t),prepend=0)*env(t,.003,4),.093)
 mix=np.tanh(mix*1.19)
 data=np.asarray(mix*30700,dtype='<i2')
 subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(sr),'-ac','2','-i','pipe:0','-b:a','128k',str(out/(name+'.mp3'))],input=data.tobytes(),check=True)
 print(name,bpm,round(N/sr,2),round(20*np.log10(np.std(mix)),1),'dB')

