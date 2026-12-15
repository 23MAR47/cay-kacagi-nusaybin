"""Run with Blender --background --factory-startup --python faces.py."""
import bpy, math, json, os
from math import sin,cos,pi,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
atlas=bpy.data.images.load(os.path.abspath('assets/faces.png'))
atlas.pack()
mat=bpy.data.materials.new('Carsi')
mat.use_nodes=True
nodes=mat.node_tree.nodes
image=nodes.new('ShaderNodeTexImage')
image.image=atlas
mat.node_tree.links.new(image.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
rear=mat.copy()
rear.name='Ense'
photo=bpy.data.images.load(os.path.abspath('assets/turnaround.png'))
photo.pack()
next(n for n in rear.node_tree.nodes if n.type=='TEX_IMAGE').image=photo
# y, radius, depth, offset, texture radius relative to temples
rings=[(-.35,.001,.001,-.146,.01),(-.329,.095,.096,-.153,.42),(-.289,.145,.163,-.104,.67),(-.24,.182,.205,-.067,.82),(-.17,.208,.235,-.033,.91),(-.105,.222,.26,-.012,.95),(-.04,.232,.278,.003,.99),(.018,.228,.282,.013,1),(.09,.228,.29,.015,1),(.18,.235,.298,.019,1),(.25,.225,.279,.022,.98),(.302,.207,.243,.018,.87),(.356,.157,.186,.009,.66),(.388,.089,.12,-.005,.37),(.406,.001,.001,-.034,.01)]
# centre, top, eye line, nose, lips, chin, width, jaw, nose depth
people={
 'cayci':(216,20,198,258,309,385,115,1,.061),
 'dilan':(630,15,204,277,316,385,111,.92,.048),
 'baran':(1049,15,191,251,304,405,117,1.08,.067),
 'usta':(213,443,587,651,695,788,127,1.13,.06),
 'mir':(631,431,610,674,716,799,108,1.04,.063),
 'aga':(1050,433,592,661,718,819,124,1.12,.07),
 'kurye':(214,850,1026,1090,1144,1210,112,.97,.055),
 'altin':(631,849,1023,1086,1138,1225,112,1,.065),
 'kom':(1050,851,1015,1080,1135,1210,118,1.07,.062)}
def mix(t,a,b):return a+(b-a)*t
def interp(t,points):
 for (x,a),(y,b) in zip(points,points[1:]):
  if t<=y:return mix((t-x)/(y-x),a,b)
 return points[-1][1]
def bump(x,y,a,b,w,h):return exp(-((x-a)/w)**2-((y-b)/h)**2)
data={}
N=64
rows=46
faces=[]
for k in range(rows):
 for j in range(N):
  a=k*(N+1)+j
  faces.append((a,a+N+1,a+N+2,a+1))
for number,(name,(cx,top,eye,nose,mouth,bottom,width,jaw,bridge)) in enumerate(people.items()):
 xyz=[];uv=[];back=[]
 for k in range(rows+1):
  y=mix(k/rows,-.35,.406)
  rx,rz,d,r=[interp(y,[(p[0],p[j]) for p in rings]) for j in range(1,5)]
  v=interp(y,[(-.35,bottom),(-.171,mouth),(-.086,nose),(.012,eye),(.406,top)])
  for j in range(N+1):
   a=(j/N*2-1)*pi
   u=sin(a);f=cos(a)
   x=rx*u*mix(max(0,min(1,(.08-y)*4)),1,jaw)
   z=d-rz*f
   if f>0:
    # Brow, recessed orbits, cheeks, lips, nasal bridge, tip and alae.
    q=abs(x)
    z-=f*(.019*bump(q,y,.096,.073,.093,.037)-.018*bump(q,y,.099,.012,.056,.033)+.02*bump(q,y,.122,-.062,.08,.045)+.016*bump(x,y,0,-.166,.104,.036)+bridge*(.55*bump(x,y,0,-.022,.029,.103)+.82*bump(x,y,0,-.071,.034,.031))+.025*bump(q,y,.039,-.081,.021,.019))
   if name=='aga' and y<-.18:yout=y+(y+.18)*.36
   else:yout=y
   if f>=-1e-6:
    tx=cx+width*r*u
    ty=v
   else:
    # Continue the cropped hair around the occiput.
    tx=cx+width*.76*r*u
    ty=mix(min(1,(.406-y)/.49),top,top+(23 if name=='usta' else 45))
    if name=='usta':tx=cx-91+u*13;ty=487-y*53
    if name=='aga':ty=453-y*40
   xyz.append((x,yout,z));uv.append((tx/1254,1-ty/1254))
   by=interp(y,[(-.35,234),(-.20,215),(-.085,193),(.1,157),(.25,132),(.356,118),(.406,109)])
   back.append(((1941+u*41*r)/2240,1-by/1120))
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata([(x,z,y) for x,y,z in xyz],[],[tuple(reversed(p)) for p in faces])
 mesh.update()
 tex=mesh.uv_layers.new()
 obj=bpy.data.objects.new(name,mesh)
 obj.data.materials.append(mat)
 obj.data.materials.append(rear)
 for p in mesh.polygons:
  p.use_smooth=True
  is_back=not 16<=p.index%64<48 and name not in ('aga','usta')
  p.material_index=int(is_back)
  for i in p.loop_indices:tex.data[i].uv=(back if is_back else uv)[mesh.loops[i].vertex_index]
 bpy.context.collection.objects.link(obj)
 obj.location=((number%3-1)*.85,0,1-number//3)
 data[name]=[[round(v,5) for tup in values for v in tup] for values in [xyz,uv]]
data['back']=[round(v,5) for tup in back for v in tup]
for key,is_back in [('frontIndices',False),('rearIndices',True)]:
 data[key]=[v for i,(a,b,c,d) in enumerate(faces) if (not 16<=i%64<48)==is_back for v in (a,b,c,a,c,d)]
with open('assets/heads.json','w') as out:json.dump(data,out,separators=(',',':'))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Nusaybin-Yuzler.blend'))
