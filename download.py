import json,subprocess,concurrent.futures,hashlib
from pathlib import Path
files={}
for f in Path("meta").glob("*.json"):
 if f.stem in ["unity","models"]:continue
 d=json.loads(f.read_bytes())
 if 'hdri' in d:files['sky.hdr']=d['hdri']['1k']['hdr']
 elif 'usd' in d:
  g=d['gltf']['1k']['gltf']
  files[f.stem+'.gltf']=g
  files.update(g['include'])
 else:files[f.stem+'.jpg']=d['Diffuse']['1k']['jpg']
def fetch(item):
 k,v=item
 p=Path('assets')/k
 p.parent.mkdir(exist_ok=True)
 if not p.exists():subprocess.run(['curl.exe','-A','NusaybinRunner/1.0','-fsSL','--retry','2',v['url'],'-o',str(p)])
 print(k,p.exists() and hashlib.md5(p.read_bytes()).hexdigest()==v['md5'])
list(concurrent.futures.ThreadPoolExecutor(6).map(fetch,files.items()))
