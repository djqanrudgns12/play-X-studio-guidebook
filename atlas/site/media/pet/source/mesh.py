# uv run --with numpy --with scikit-image python mesh.py <이 폴더> <body.npz>
import sys,numpy as np
sys.path.insert(0,sys.argv[1]);import shape
from skimage.measure import marching_cubes
h=.0062;lo=np.array([-.45,-.27,-.012]);n=(np.array([.90,.54,1.02])/h).astype(int)
ax=[lo[i]+np.arange(n[i])*h for i in range(3)]
g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
v=np.concatenate([shape.body(c) for c in np.array_split(g,16)])
V,F,_,_=marching_cubes(v,0,spacing=(h,)*3);V+=lo
e=1e-3
for _ in range(2):
    G=np.stack([(shape.body(V+d)-shape.body(V-d))/(2*e) for d in np.eye(3)*e],1);L=(G**2).sum(1,keepdims=True)
    V=V-np.clip(shape.body(V)[:,None]*G/np.maximum(L,.2),-.003,.003)
np.savez(sys.argv[2],V=V,F=F);print(len(V),len(F),V.min(0).round(3),V.max(0).round(3))
nm,w=shape.weights(V);print('가중치 합',w.sum(1).min(),w.sum(1).max(),'NaN',np.isnan(w).sum())
print({k:round(float(w[:,i].sum())) for i,k in enumerate(nm)})
for k,a in dict(eye=(*shape.EYE,),nose=shape.NOSE,mouth=shape.MOUTH,pad=shape.PAD,keys=shape.KEYS).items():q,g=shape.front(*a);print(k,q.round(3),g.round(2))
