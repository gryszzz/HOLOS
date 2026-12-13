// REALITY 010: fixed-sample Gaussian discrimination cost for hidden geometry.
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
const rows=es.map(e=>{let a=responses(e),best=a.reduce((u,v)=>Math.abs(u.diff)>=Math.abs(v.diff)?u:v),rms=Math.sqrt(a.reduce((s,x)=>s+x.diff*x.diff,0)/a.length),nBest=Math.ceil((2*z95*sigma/Math.abs(best.diff))**2),nCycle=Math.ceil((2*z95*sigma/rms)**2/a.length)*a.length;return {e,best:{s:best.s,i:best.i,j:best.j,delta:best.diff},rms,nBest,nCycle,ratio:nCycle/nBest,accuracy100:cdf(Math.sqrt(100)*Math.abs(best.diff)/(2*sigma))}});
const pair=responses(.3),best=pair.reduce((u,v)=>Math.abs(u.diff)>=Math.abs(v.diff)?u:v);
let seed=91827;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296}function norm(){return Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())}
let checks=[];for(let N of [1,16,100,rows.find(r=>r.e===.3).nBest]){let correct=0,trial=50000;for(let k=0;k<trial;k++){let h=k%2,y=best.values[h]+sigma/Math.sqrt(N)*norm(),pred=Math.abs(y-best.values[0])<=Math.abs(y-best.values[1])?0:1;correct+=+(pred===h)}checks.push({N,trials:trial,accuracy:correct/trial,expected:cdf(Math.sqrt(N)*Math.abs(best.diff)/(2*sigma))})}
if(residual>1e-12)throw Error("identity discrepancy");
return {sigma,channels:channels.length,rows,checks,residual,weakScaling:Math.log(rows[0].nBest/rows[1].nBest)/Math.log(rows[1].e/rows[0].e)};
}
console.log(JSON.stringify(run(),null,2));
