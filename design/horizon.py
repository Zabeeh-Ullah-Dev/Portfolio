"""Seeded terrain and limb light for the flight deck."""
import numpy as np
from PIL import Image
from scipy.ndimage import zoom
from pathlib import Path
rng=np.random.default_rng(47)
h,w=768,3072
x,y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
n=sum(zoom(rng.normal(size=(3*2**i,12*2**i)),256/2**i,order=1)*.73**i for i in range(9))
edge=.66-.46*x+.58*(x-.87)**2
d=y-edge
hot=np.exp(-((x-.84)*5)**2)
light=(.15+.85*hot)
glow=light*(np.exp(-abs(d)*8)*.39+np.exp(-abs(d)*49)*.75+np.exp(-abs(d)*278))
halo=np.exp(-abs(d)*540)*light
def paint(v,color):
 return v[:,:,None]*np.array(color)
pix=paint(glow,(255,106,19))+paint(halo,(237,235,230))
terrain=np.maximum(0,n*.17+.28)*np.exp(-np.maximum(d,0)*6)
pix+=paint(np.where(d>0,terrain,.0)*(.72+.1*n),(167,173,181))
pix*=np.clip((1-y)*3,0,1)[:,:,None]
Image.fromarray(pix.clip(0,255).astype('uint8')).save(Path(__file__).resolve().parents[1]/'frontend/public/horizon.webp',quality=94)
