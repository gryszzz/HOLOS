"""Independent SciPy check of REALITY 009's two-site inversion and clique counts."""
import numpy as np
import itertools
from scipy.linalg import solve

coords=list(itertools.product(range(4),repeat=2))
for kind in ['rook','shrikhande']:
    A=np.zeros((16,16))
    for i,(a,b) in enumerate(coords):
        for j,(c,d) in enumerate(coords):
            x,y=(a-c)%4,(b-d)%4
            A[i,j]=i!=j and ((a==c or b==d) if kind=='rook' else (x,y) in [(0,1),(0,3),(1,0),(3,0),(1,1),(3,3)])
    M=np.zeros((18,18))
    M[0,1]=M[1,0]=1
    M[:2,2:]=1
    M[2:,:2]=1
    M[2:,2:]=A
    L=np.diag(M.sum(1))-M
    G=solve(np.eye(18)+L,np.eye(18),assume_a='pos')
    v=G[0,2]
    a=G[2,2]
    base=G[0,0]
    errors=[]
    values=[]
    for i,j in itertools.combinations(range(16),2):
        K=np.eye(18)+L
        K[i+2,i+2]+=1
        K[j+2,j+2]+=1
        f=solve(K,np.eye(18)[:,0],assume_a='pos')[0]
        b=2*v*v/(base-f)-1-a
        errors.append(abs(b-G[i+2,j+2]))
        values.append((A[i,j],f))
    print(kind,'single',base-v*v/(1+a),'pair edge',next(f for e,f in values if e),'nonedge',next(f for e,f in values if not e),'max inverted error',max(errors),'K4',sum(all(A[i,j] for i,j in itertools.combinations(T,2)) for T in itertools.combinations(range(16),4)))
