import sys, subprocess, numpy as np
from PIL import Image
vid, frames = sys.argv[1], sys.argv[2]
W,H=1200,1000
p=subprocess.Popen(['ffmpeg','-v','error','-i',vid,'-vf','scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
ps=[];bias=np.zeros(3);n=0;worst=(99,0)
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    a=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)
    s=np.asarray(Image.open(f'{frames}/element-{n:03d}.png').convert('RGB')).astype(np.float32)
    d=a-s; mse=(d*d).mean(); ps_=10*np.log10(255**2/max(mse,1e-9)); ps.append(ps_)
    bias+=d.mean((0,1)); worst=min(worst,(ps_,n)); n+=1
ps=np.array(ps)
print(f'{vid.split("/")[-1]}: frames {n}  PSNR mean {ps.mean():.2f} min {worst[0]:.2f} (frame {worst[1]})  bias RGB {np.round(bias/n,2)}')
