"""N1 ideal active RC reference; not a component-level hardware design."""
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import root
import json

R=10000.; C=100e-9; V0=1.; TAU=R*C
BETA=2.; BIAS=.6

def rhs(t,v,u,A):
    return A@v-A.sum(axis=1)*v-v-BETA*v**3+BIAS+u

def physical(t,v,u,A):
    currents=(A@v-A.sum(axis=1)*v)/R-v/R-2*v**3/(R*V0**2)+(BIAS*V0+u)/R
    return currents/C

def euler(u,A,dt):
    v=np.zeros(len(u)); out=[]
    for k in range(1,round(4/dt)+1):
        v+=dt*rhs(k*dt,v,u,A)
        if k in [round(t/dt) for t in (.5,1.5,4)]: out.append(v.copy())
    return np.array(out)

def simulate(u,A,method='DOP853'):
    return solve_ivp(physical,(0,4*TAU),np.zeros(len(u)),args=(u,A),method=method,t_eval=np.array([.5,1.5,4])*TAU,rtol=1e-10,atol=1e-12).y.T

def main():
    cases=[]
    for n in (1,2):
        A=np.ones((n,n))-np.eye(n)
        for a in (-1.,0.,1.):
            for b in ((0.,) if n==1 else (-1.,0.,1.)):
                u=np.array([a] if n==1 else [a,b]); ref=simulate(u,A); rad=simulate(u,A,'Radau'); eq=root(lambda x:rhs(0,x,u,A),np.zeros(n)); assert eq.success
                errs=[float(np.max(np.abs(euler(u,A,dt)-ref))) for dt in (.05,.025,.0125)]
                assert errs[2]<errs[1]<errs[0] and np.max(np.abs(ref-rad))<1e-8
                cases.append(dict(n=n,input=u.tolist(),solver_error=float(np.max(np.abs(ref-rad))),euler_errors=errs,steady_state=eq.x.tolist(),at_4ms=ref[-1].tolist()))
    A=np.array([[0.,1.],[1.,0.]])
    f=lambda a,b:simulate(np.array([a,b]),A)
    mix=f(1,1)-f(1,0)-f(0,1)+f(0,0)
    print(json.dumps(dict(cases=len(cases),max_solver_error=max(c['solver_error'] for c in cases),max_euler_errors=[max(c['euler_errors'][i] for c in cases) for i in range(3)],mix_at_times=mix.tolist(),cubic_current_uA_at_1V=2/R*1e6,details=cases),indent=2))
if __name__=='__main__': main()
