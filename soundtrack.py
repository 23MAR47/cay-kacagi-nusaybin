import numpy as np, wave
from pathlib import Path
out=Path('ses-efektleri')/'yedek'
out.mkdir(parents=True,exist_ok=True)
sr=24000
rng=np.random.default_rng(47)
pi=np.pi
def timeline(d):return np.arange(round(sr*d))/sr
def save(name,s):
 with wave.open(str(out/(name+'.wav')),'wb') as f:
  f.setparams((1,2,sr,0,'NONE','NONE'))
  f.writeframes((s/max(abs(s))*29000).astype('<i2').tobytes())
def env(t,a,d):return np.minimum(t/a,1)*np.exp(-t*d)*np.clip((t[-1]-t)*55,0,1)
def sweep(f):return np.sin(2*pi*np.cumsum(f)/sr)
t=timeline(.58)
save('duduk',sweep(1980+85*np.sin(t*35)+490*np.minimum(1,t*18))*(.8+.2*np.sin(2*pi*t*48))*env(t,.019,2.1))
t=timeline(1.56)
save('siren',sweep(786-253*np.cos(2*pi*t*2.1))*env(t,.12,1.38))
t=timeline(.15)
save('adim',(.25*rng.normal(size=len(t))+.75*sweep(63+124*np.exp(-t*40)))*env(t,.003,36))
t=timeline(.26)
save('toplama',np.sin(2*pi*t*988)*env(t,.004,31)+np.roll(np.sin(2*pi*t*1480)*env(t,.002,21),1152))
beat=60/144
song=timeline(beat*32)*0
def add(pos,s):
 i=int(pos*beat*sr);n=min(len(s),len(song)-i);song[i:i+n]+=s[:n]
for j in range(32):
 t=timeline(.26)
 add(j,sweep(51+125*np.exp(-t*44))*env(t,.003,17)*.74)
 add(j+.5,rng.normal(size=len(t))*env(t,.003,48)*.123)
 if j%2:add(j,rng.normal(size=len(t))*env(t,.003,23)*.175)
 t=timeline(.38)
 add(j,np.sin(2*pi*t*[73.42,77.78,65.41,73.42][(j//4)%4])*env(t,.009,5)*.37)
for i,n in enumerate([0,7,8,7,5,3,1,0,1,5,8,10,8,7,5,3,3,5,7,3,1,0,-2,-2,0,3,5,7,5,3,1,0]*2):
 t=timeline(.38);a=2*pi*293.66*2**(n/12)*t
 if i%8==7:continue
 add(i/2,(np.sin(a)+.48*np.sin(2*a)+.26*np.sin(3*a))*env(t,.003,14)*(.23 if i%2 else .31))
save('muzik',song)
