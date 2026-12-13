"""Joint spectral dimension bounds for global resolvent measurements."""
import json
import numpy as np
from scipy.optimize import linprog

X = np.r_[0., np.geomspace(1e-6, 12., 600)]
S = np.geomspace(.002, 12., 18)
A, H = X[:-1], np.diff(X)
K = S[:, None] / (S[:, None] + X)
SLACK = np.max(H**2/8*2*S[:,None]/(S[:,None]+A)**3, axis=1)
B, ONES = np.r_[K,-K], np.ones((1,len(X)))


def infer(y, err, t):
    tol = err+SLACK+1e-10
    b = np.r_[y+tol,-y+tol]
    p = np.exp(-t*X)
    q = 2*t*X*p
    ep = np.max(H**2/8*t*t*np.exp(-t*A))
    eq = np.max(H**2/8*2*t*t*(2+t*(A+H))*np.exp(-t*A))

    def lower(c):
        z = linprog(c,A_ub=B,b_ub=b,A_eq=ONES,b_eq=[1],bounds=(0,None),method='highs')
        if not z.success:
            return float(c.min()-1e-8)
        u = np.minimum(z.ineqlin.marginals,0)
        v = z.eqlin.marginals[0]
        return float(b@u+v+min(0.,(c-B.T@u-v).min())-1e-8)

    pl,pu = max(0.,lower(p)-ep),min(1.,-lower(-p)+ep)
    ql,qu = max(0.,lower(q)-eq),-lower(-q)+eq
    separate = [ql/pu if pu>0 else 0., min(24*t,qu/pl) if pl>0 else 24*t]
    # A nonnegative lower bound on Q-rP certifies a lower bound r on Q/P.
    left,right = separate
    for _ in range(10):
        mid = (left+right)/2
        if lower(q-mid*p)-eq-mid*ep >= 0: left=mid
        else: right=mid
    joint_lo = left
    left,right = joint_lo,separate[1]
    for _ in range(10):
        mid = (left+right)/2
        if lower(mid*p-q)-eq-mid*ep >= 0: right=mid
        else: left=mid
    return separate,[joint_lo,right]


def periodic(m,weights):
    l=np.array([0.])
    for w in weights:
        l=(l[:,None]+2*w*(1-np.cos(2*np.pi*np.arange(m)/m))).ravel()
    return l


def run():
    rng=np.random.default_rng(26201)
    worlds={'weighted_ring':periodic(1536,[.71]),'anisotropic':periodic(48,[.81,.09]),'weighted_cube':periodic(18,[.65,.8,.95]),'mixed':np.r_[periodic(1152,[.8]),periodic(24,[.9,.6])]}
    rows=[]
    for name,l in worlds.items():
        clean=np.mean(S[:,None]/(S[:,None]+l),axis=1)
        noise=rng.uniform(-1,1,len(S))
        for e in [1e-6,1e-4]:
            t=16.
            old,new=infer(clean+e*noise,e,t)
            p=np.exp(-t*l)
            truth=float(2*t*np.mean(l*p)/np.mean(p))
            assert old[0]<=new[0]<=truth<=new[1]<=old[1],(name,e,truth,old,new)
            rows.append(dict(world=name,noise=e,t=t,truth=truth,separate=old,joint=new))
    return dict(grid=len(X),samples=len(S),records=rows)

if __name__=='__main__': print(json.dumps(run(),indent=2))
