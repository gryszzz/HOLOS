import json
import numpy as np
from scipy.optimize import linprog

# Inference knows only positive normalized spectral measure on [0,12].
# Grid interpolation encloses off-grid measures, with analytic second derivative slack.
x = np.r_[0., np.geomspace(1e-6, 12., 1800)]
a, h = x[:-1], np.diff(x)
s = np.geomspace(.002, 12., 18)
K = s[:, None] / (s[:, None] + x)
slack = np.max(h**2/8 * 2*s[:,None]/(s[:,None]+a)**3, axis=1)

def infer(y, err, t):
    tol = err + slack + 1e-10
    B = np.r_[K,-K]; b = np.r_[y+tol,-y+tol]
    p = np.exp(-t*x); q = 2*t*x*p
    ep = np.max(h*h/8*t*t*np.exp(-t*a))
    eq = np.max(h*h/8*2*t*t*(2+t*(a+h))*np.exp(-t*a))
    def bound(c):
        # Dual residual correction: valid lower bound for grid LP even with approximate multipliers.
        z = linprog(c,A_ub=B,b_ub=b,A_eq=np.ones((1,len(x))),b_eq=[1],bounds=(0,None),method='highs')
        if not z.success: z=linprog(c,A_ub=B,b_ub=b,A_eq=np.ones((1,len(x))),b_eq=[1],bounds=(0,None),method='highs-ipm')
        if not z.success: return float(c.min()-1e-8)
        u=np.minimum(z.ineqlin.marginals,0); v=z.eqlin.marginals[0]
        r=c-B.T@u-v
        return float(b@u+v+min(0,float(r.min()))-1e-8)
    pl=max(0,bound(p)-ep); pu=min(1,-bound(-p)+ep)
    ql=max(0,bound(q)-eq); qu=-bound(-q)+eq
    return [ql/pu,qu/pl if pl>0 else None], [pl,pu]

def periodic(m, weights):
    l=np.array([0.])
    for w in weights: l=(l[:,None]+2*w*(1-np.cos(2*np.pi*np.arange(m)/m))).ravel()
    return l

def run():
    rng=np.random.default_rng(15014)
    worlds={'cycle':periodic(4096,[1]),'square_torus':periodic(64,[1,1]),'cubic_torus':periodic(16,[1,1,1]),'anisotropic_torus':periodic(64,[1,.03]),'weighted_cycle':periodic(2048,[.37])}
    out=[]
    for name,l in worlds.items():
        clean=np.mean(s[:,None]/(s[:,None]+l),axis=1)
        noise=rng.uniform(-1,1,len(s))
        for err in [1e-6,1e-4]:
            y=clean+err*noise
            for t in [4.,16.,32.]:
                interval,pband=infer(y,err,t)
                p=np.exp(-t*l); truth=float(2*t*np.mean(l*p)/np.mean(p))
                assert interval[0]<=truth and (interval[1] is None or truth<=interval[1]),(name,err,t,interval,truth)
                out.append(dict(world=name,noise_bound=err,t=t,truth=truth,dimension_interval=interval,heat_interval=pband))
    return dict(s=s.tolist(),grid=len(x),max_grid_slack=float(slack.max()),records=out)
if __name__=='__main__': print(json.dumps(run(),indent=2))
