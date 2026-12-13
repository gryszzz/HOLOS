import json
import numpy as np
from scipy.optimize import linprog
from scipy.linalg import eigvalsh

X=np.r_[0.,np.geomspace(1e-6,12,500)]
S=np.geomspace(.002,12,25)
A,H=X[:-1],np.diff(X)
K=S[:,None]/(S[:,None]+X)
SL=np.max(H**2/8*2*S[:,None]/(S[:,None]+A)**3,axis=1)
T=8.
P=np.exp(-T*X); Q=2*T*X*P
EP=np.max(H**2/8*T*T*np.exp(-T*A))
EQ=np.max(H**2/8*2*T*T*(2+T*(A+H))*np.exp(-T*A))

def bounds(idx,y,err):
    kk=K[idx]; tol=err+SL[idx]+1e-10
    B=np.r_[kk,-kk]; b=np.r_[y+tol,-y+tol]
    def lp(c):
        r=linprog(c,A_ub=B,b_ub=b,A_eq=np.ones((1,len(X))),b_eq=[1],bounds=(0,None),method='highs')
        if not r.success: raise RuntimeError(r.message)
        u=np.minimum(r.ineqlin.marginals,0); v=r.eqlin.marginals[0]
        lower=b@u+v+min(0.,float((c-B.T@u-v).min()))-1e-9
        return float(lower),r.x
    pl,wl=lp(P); negpu,wu=lp(-P); ql,vl=lp(Q); negqu,vu=lp(-Q)
    low=max(0.,ql-EQ)/min(1.,-negpu+EP)
    high=(-negqu+EQ)/(pl-EP) if pl>EP else None
    return [low,high],np.array([wl,wu,vl,vu])

def periodic(m,weights):
    l=np.array([0.])
    for w in weights: l=(l[:,None]+2*w*(1-np.cos(2*np.pi*np.arange(m)/m))).ravel()
    return l

def random_path(n,r):
    L=np.zeros((n,n))
    for i in range(n-1):
        w=r.uniform(.2,1.3); L[i,i]+=w; L[i+1,i+1]+=w; L[i,i+1]-=w; L[i+1,i]-=w
    return eigvalsh(L)

def run():
    r=np.random.default_rng(15015)
    worlds={'cycle':periodic(1024,[1]),'square':periodic(32,[1,1]),'cube':periodic(12,[1,1,1]),'anisotropic':periodic(32,[1,.05]),'weighted_path':random_path(160,r),'mixed_spectrum':np.r_[periodic(256,[.7]),periodic(16,[.8,.2])]}
    out=[]; initial=[0,8,16,24]; fixed=[4,12,20,2,6,10,14,18]
    for name,l in worlds.items():
        truth=float(2*T*np.mean(l*np.exp(-T*l))/np.mean(np.exp(-T*l)))
        clean=np.mean(S[:,None]/(S[:,None]+l),axis=1)
        noise=r.uniform(-1,1,len(S))
        for err in [1e-5,1e-4]:
            y=clean+err*noise
            for mode in ['active','fixed']:
                idx=initial.copy(); history=[]
                for step in range(9):
                    band,w=bounds(idx,y[idx],err)
                    if not (band[0]<=truth and (band[1] is None or truth<=band[1])): raise RuntimeError((name,band,truth))
                    history.append({'n':len(idx),'band':band,'indices':idx.copy()})
                    if step==8: break
                    if mode=='active':
                        pred=K@w.T; score=np.ptp(pred,axis=1)/(err+SL)
                        score[idx]=-1
                        nxt=int(np.argmax(score))
                    else: nxt=fixed[step]
                    idx.append(nxt)
                out.append(dict(world=name,err=err,mode=mode,truth=truth,history=history))
    return dict(s=S.tolist(),t=T,grid=len(X),records=out)
if __name__=='__main__': print(json.dumps(run(),indent=2))
