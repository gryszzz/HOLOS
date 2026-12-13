// REALITY 011: common-offset uncertainty and calibrated experimental design.
function run(){
const n=20,m=8,ss=[.1,.3,1,3,10],es=[.001,.003,.01,.03,.1,.3,1,3],sigma=1e-5;
function lap(k){let A=Array.from({length:n},()=>Array(n).fill(0));function edge(i,j){if(!A[i][j]){A[i][j]=A[j][i]=1}}for(let i=0;i<m;i++)edge(i,(i+1)%m);for(let i=m;i<n;i++){edge(0,i);edge(4,i)}for(let i=0;i<12;i++)edge(m+i,m+Math.floor(i/k)*k+(i%k+1)%k);return A.map((r,i)=>r.map((x,j)=>i===j?r.reduce((a,b)=>a+b,0):-x))}
function solve(A,b){let M=A.map((r,i)=>[...r,b[i]]);for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;[M[p],M[k]]=[M[k],M[p]];for(let i=k+1;i<n;i++){let f=M[i][k]/M[k][k];for(let j=k;j<=n;j++)M[i][j]-=f*M[k][j]}}let x=Array(n).fill(0);for(let i=n-1;i>=0;i--)x[i]=(M[i][n]-x.reduce((z,v,j)=>j>i?z+M[i][j]*v:z,0))/M[i][i];return x}
const L=[lap(12),lap(6),lap(3)];
const unit=i=>Array.from({length:n},(_,j)=>+(i===j));
const G=L.map(A=>ss.map(s=>{let K=A.map((r,i)=>r.map((v,j)=>v+(i===j?s:0)));return {K,h:solve(K,unit(8)),b:Array.from({length:m},(_,i)=>solve(K,unit(i)))}}));
const channels=ss.flatMap((s,f)=>Array.from({length:m},(_,i)=>Array.from({length:m-i},(_,k)=>({f,s,i,j:i+k}))).flat());
let residual=0;
function responses(e){return channels.map(c=>{let values=G.map(g=>{let a=g[c.f];return a.b[c.j][c.i]-e*a.h[c.i]*a.h[c.j]/(1+e*a.h[8])});let stable=G[0][c.f],diff=e*e*stable.h[c.i]*stable.h[c.j]*(stable.h[8]-G[1][c.f].h[8])/((1+e*stable.h[8])*(1+e*G[1][c.f].h[8]));residual=Math.max(residual,Math.abs(diff-(values[0]-values[1])));return {...c,values,diff}})}
// Equal priors, known means and independent Gaussian noise. Exact minimum fixed-sample Bayes error is Phi(-sqrt(N)*abs(delta)/(2*sigma)).
const z95=1.6448536269514722;
function cdf(x){let t=1/(1+.2316419*Math.abs(x)),p=1-Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>=0?p:1-p}

const tau=1e-4, budgets=[1,2,16,100,512,1024,4096,16384], strengths=[.03,.1,.3,1,3];
function information(n,d1,d2,N){let k=N-n;return (n*k*(d1-d2)**2/N)/sigma**2+((n*d1+k*d2)/N)**2/(tau*tau+sigma*sigma/N)}
function design(N,d1,d2){let best={n:0,I:information(0,d1,d2,N)};for(let n=1;n<=N;n++){let I=information(n,d1,d2,N);if(I>best.I)best={n,I}}return best}
const acc=I=>cdf(Math.sqrt(I)/2);
let records=[];
for(let e of strengths){let candidates=responses(e),best=candidates.reduce((a,b)=>Math.abs(a.diff)>Math.abs(b.diff)?a:b),reference=responses(0).find(c=>c.f===best.f&&c.i===best.i&&c.j===best.j);
 let d=best.diff,ceiling=acc(d*d/(tau*tau));
 let rows=budgets.map(N=>{let single=information(N,d,0,N),paired=design(N,d,0);
 // Positive support on extremes is sufficient in the relaxed design; integer exhaustive scan over all counts.
 if(paired.I+1e-12<single)throw Error("design regression");
 return {N,single:acc(single),paired:acc(paired.I),signalCount:paired.n,referenceCount:N-paired.n,ideal:acc(N*d*d/sigma**2)}});
 records.push({e,channel:{s:best.s,i:best.i,j:best.j,delta:d},ceiling,rows});
}
let seed=97101;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296}function norm(){return Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())}
let checks=[];const e=.3,a=responses(e).reduce((u,v)=>Math.abs(u.diff)>Math.abs(v.diff)?u:v),b=responses(0).find(c=>c.f===a.f&&c.i===a.i&&c.j===a.j);
for(let N of [100,512,1024,4096])for(let mode of ["repeat","reference"]){let k=mode==="repeat"?N:design(N,a.diff,0).n,l=N-k,expected=acc(information(k,a.diff,0,N)),correct=0,trial=50000;
 for(let t=0;t<trial;t++){let h=t%2,offset=tau*norm(),ys=a.values[h]+offset+sigma/Math.sqrt(k)*norm(),yr=l?b.values[h]+offset+sigma/Math.sqrt(l)*norm():0;
 // marginal likelihood for b~N(0,tau²). Reference has identical mean under both hypotheses (roundoff only).
 let alpha=l?tau*tau/(tau*tau+sigma*sigma/l):0,adjusted=ys-alpha*(yr-b.values[0]),mid=(a.values[0]+a.values[1])/2,pred=Math.abs(adjusted-a.values[0])<=Math.abs(adjusted-a.values[1])?0:1;correct+=+(pred===h)}
 checks.push({N,mode,signalCount:k,referenceCount:l,expected,observed:correct/trial,trials:trial})}
if(residual>1e-12)throw Error("identity discrepancy");
return {sigma,tau,records,checks,residual,model:"common additive Gaussian offset shared across signal and reference within a run; independent read noise"};
}

console.log(JSON.stringify(run(),null,2));
