"""Verify conservative continuous-measure spectral-ratio bounds with integer arithmetic.
Binary64 inputs in the JSON are treated as exact rational numbers. No floating-point
solver status is trusted by verify(). Certificates prove bounds, not optimality.
"""
import json, sys
from fractions import Fraction as F
from pathlib import Path

D = 10**40

def down(x):
    return (x.numerator * D) // x.denominator

def up(x):
    return -down(-x)

def exp_interval(x):
    # exp(-x) for 0 <= x <= 192. Alternating series after range reduction.
    assert 0 <= x <= 192
    z=x/256; term=total=F(1)
    for k in range(1,22):
        term *= -z/k; total += term
        if k==20: hi=up(total)
    lo=down(total)
    for _ in range(8):
        lo=lo*lo//D; hi=(hi*hi+D-1)//D
    return lo,hi

def setup(grid, frequencies, t):
    x=list(map(F,grid)); s=list(map(F,frequencies)); t=F(t)
    assert x[0]==0 and x[-1]==12 and all(a<b for a,b in zip(x,x[1:]))
    assert all(z>0 for z in s) and t>0
    h=[b-a for a,b in zip(x,x[1:])]
    p=[exp_interval(t*z) for z in x]
    k=[[(down(z/(z+a)),up(z/(z+a))) for a in x] for z in s]
    slack=[max(up(w*w*z/(4*(z+a)**3)) for a,w in zip(x,h)) for z in s]
    ep=max(up(w*w*t*t*F(p[i][1],D)/8) for i,w in enumerate(h))
    eq=max(up(w*w*2*t*t*(2+t*(x[i]+w))*F(p[i][1],D)/8) for i,w in enumerate(h))
    return x,t,p,k,slack,ep,eq

def witness_bound(setup_data,y,error,r,side,witness):
    x,t,p,k,slack,ep,eq=setup_data
    r=F(r); error=F(error); y=list(map(F,y))
    assert error>=0 and r>=0 and len(y)==len(k) and side in ('lower','upper')
    u=[down(F(a)) for a in witness['u']]; v=down(F(witness['v']))
    m=len(k); assert len(u)==2*m and all(a<=0 for a in u)
    # Upper bounds on b; negative dual multipliers give a lower bound on b^T u.
    bu=[up(sign*z+error)+slack[i] for sign in (1,-1) for i,z in enumerate(y)]
    bdot=sum(a*b for a,b in zip(u,bu))//D
    residual=None
    for j,z in enumerate(x):
        factor=2*t*z-r
        if side=='upper': factor=-factor
        c_lo=down(min(factor*F(p[j][0],D),factor*F(p[j][1],D)))
        # Upper bound on B^T u (B = [K; -K]).
        num=sum(u[i]*k[i][j][0]-u[i+m]*k[i][j][1] for i in range(m))
        upper=(num+D-1)//D
        val=c_lo-upper-v
        residual=val if residual is None else min(residual,val)
    obj_slack=eq+up(r*F(ep,D))
    return bdot+v+min(0,residual)-obj_slack

def verify(bank):
    assert bank['schema']=='holos.joint-certificate.v1'
    d=setup(bank['grid'],bank['frequencies'],bank['t'])
    results=[]
    for case in bank['cases']:
        lo,hi=case['interval']; assert 0<=lo<=hi<=24*bank['t']
        margins={}
        for side,r in [('lower',lo),('upper',hi)]:
            w=case['witnesses'][side]
            if side=='lower' and r==0 and w is None:
                margins[side]='nonnegative spectrum'; continue
            margin=witness_bound(d,case['y'],case['error'],r,side,w)
            assert margin>=0,(case['world'],case['error'],side,margin)
            margins[side]=str(margin)
        results.append({'world':case['world'],'error':case['error'],'interval':case['interval'],'verifiedMarginsScaledBy10^40':margins})
    return results

def generate(archive):
    import numpy as np
    from scipy.optimize import linprog
    import identifiability_joint as base
    rng=np.random.default_rng(26201)
    worlds={'weighted_ring':base.periodic(1536,[.71]),'anisotropic':base.periodic(48,[.81,.09]),'weighted_cube':base.periodic(18,[.65,.8,.95]),'mixed':np.r_[base.periodic(1152,[.8]),base.periodic(24,[.9,.6])]}
    records={(r['world'],r['noise']):r for r in archive['records']}
    bank={'schema':'holos.joint-certificate.v1','grid':base.X.tolist(),'frequencies':base.S.tolist(),'t':16,'cases':[]}
    t=16; p=np.exp(-t*base.X); q=2*t*base.X*p
    exact=setup(bank['grid'],bank['frequencies'],t)
    for name,l in worlds.items():
        clean=np.mean(base.S[:,None]/(base.S[:,None]+l),axis=1)
        noise=rng.uniform(-1,1,len(base.S))
        for e in [1e-6,1e-4]:
            y=clean+e*noise; row=records[name,e]
            # Widen by at most a small documented amount if endpoint solver/verification needs it.
            case={'world':name,'error':e,'y':y.tolist(),'archivedInterval':row['joint'],'interval':[],'witnesses':{}}
            b=np.r_[y+e+base.SLACK+1e-10,-y+e+base.SLACK+1e-10]
            for side,target in zip(('lower','upper'),row['joint']):
                for padding in [0,1e-6,1e-5,1e-4,.001,.01,.1]:
                    r=max(0.,target-padding) if side=='lower' else min(24*t,target+padding)
                    if side=='lower' and r==0: w=None;break
                    c=q-r*p if side=='lower' else r*p-q
                    z=linprog(c,A_ub=base.B,b_ub=b,A_eq=base.ONES,b_eq=[1],bounds=(0,None),method='highs')
                    if not z.success: continue
                    w={'u':np.minimum(z.ineqlin.marginals,0).tolist(),'v':float(z.eqlin.marginals[0])}
                    if witness_bound(exact,case['y'],e,r,side,w)>=0: break
                else: raise ValueError((name,e,side,target))
                case['interval'].append(r);case['witnesses'][side]=w
            bank['cases'].append(case)
    verify(bank)
    return bank

if __name__=='__main__':
    if sys.argv[1]=='--verify': print(json.dumps(verify(json.loads(Path(sys.argv[2]).read_text())),indent=2))
    else: print(json.dumps(generate(json.loads(Path(sys.argv[1]).read_text())),indent=2))
