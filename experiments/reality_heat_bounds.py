import json
import numpy as np
from reality_active import T, periodic, random_path, run as run_resolvent

H=np.array([.25,.5,1.,2.,4.])
TIMES=np.r_[T,T-H,T+H]

def infer(y,err):
    lo=np.maximum(0,y-err-1e-14); hi=np.minimum(1,y+err+1e-14)
    lower,upper=0.,2*T*12
    if lo[0]>0:
        for i,h in enumerate(H):
            if hi[6+i]>0: lower=max(lower,2*T*(np.log(lo[0])-np.log(hi[6+i]))/h)
            if hi[1+i]>0: upper=min(upper,2*T*(np.log(hi[1+i])-np.log(lo[0]))/h)
    return [float(lower),float(upper)]

def run():
    r=np.random.default_rng(15015)
    worlds={'cycle':periodic(1024,[1]),'square':periodic(32,[1,1]),'cube':periodic(12,[1,1,1]),'anisotropic':periodic(32,[1,.05]),'weighted_path':random_path(160,r),'mixed_spectrum':np.r_[periodic(256,[.7]),periodic(16,[.8,.2])]}
    r=np.random.default_rng(16015)
    out=[]
    for name,l in worlds.items():
        truth=float(2*T*np.mean(l*np.exp(-T*l))/np.mean(np.exp(-T*l)))
        clean=np.mean(np.exp(-TIMES[:,None]*l),axis=1)
        noise=r.uniform(-1,1,len(TIMES))
        for err in [1e-5,1e-4]:
            band=infer(clean+err*noise,err)
            assert band[0]<=truth<=band[1],(name,band,truth)
            out.append(dict(world=name,err=err,truth=truth,band=band))
    return dict(t=T,times=TIMES.tolist(),records=out)
if __name__=='__main__': print(json.dumps(run(),indent=2))
