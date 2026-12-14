"use strict";
// Exact population counts and certificate-noise variance; no hidden cases or simulation.
function audit(points){
 const M=[...Array.from({length:16},(_,i)=>[i-8,0]),...points],assert=(v,m)=>{if(!v)throw Error(m)},abs=x=>x<0n?-x:x,cmp=(a,b)=>a<b?-1:a>b?1:0,choose=(n,k)=>{let c=1n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c;};
 assert(M.length===32&&new Set(M.map(String)).size===32,"design");
 const v=[];for(let i=0;i<=12;i++)for(let j=0;j<=12-i;j++)if(i+j>0){let p=0n;for(const [x,y] of M){const z=abs(BigInt(x)**BigInt(i)*BigInt(y)**BigInt(j));if(z>p)p=z;}v.push(10n*p);}
 assert(v.length===90,"dictionary");
 function tail(t,peaks=v,k=6){const e=Array(k+1).fill(0n);e[0]=1n;for(const a of peaks){const w=2n*BigInt(a>t)+2n*BigInt(2n*a>t);for(let j=k;j>0;j--)e[j]+=w*e[j-1];}return e[k];}
 // Exhaustively cross-check a small dictionary, including ties.
 const toy=[1n,2n,2n,5n];for(let t=-1n;t<=11n;t++){let brute=0n;for(let i=0;i<toy.length;i++)for(let j=i+1;j<toy.length;j++)for(const a of [1n,1n,2n,2n])for(const b of [1n,1n,2n,2n])if(a*toy[i]>t&&b*toy[j]>t)brute++;assert(brute===tail(t,toy,2),"toy mismatch");}
 const total=tail(-1n);assert(total===choose(90,6)*4n**6n,"total mismatch");
 const support=[...new Set(v.flatMap(x=>[x,2n*x]))].sort(cmp);
 const quartiles=[1n,2n,3n].map(k=>support.find(t=>4n*(total-tail(t))>=k*total));
 function bins(cuts){let last=total;const result=[];for(const t of cuts){const next=tail(t);result.push({upperInclusive:String(t),count:String(last-next)});last=next;}result.push({upperInclusive:null,count:String(last)});assert(result.reduce((s,b)=>s+BigInt(b.count),0n)===total,"bin partition");return result;}
 const weights=Array.from({length:16},(_,j)=>BigInt((-1)**(15-j))*choose(15,j)*(1n+BigInt(j-8)**2n));
 const sumAbs=weights.reduce((a,w)=>a+abs(w),0n),sumSq=weights.reduce((a,w)=>a+w*w,0n);assert(sumAbs===163840n,"weight sum");
 const m=100000n,scale=1000000n;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const num=sumSq*m*(m+1n),den=3n*scale**2n,g=gcd(num,den);
 return {schema:"holos.m32.difficulty-noise.v1",monomialCount:v.length,total:String(total),minimumW:String(support[0]),maximumW:String(support.filter(t=>tail(t-1n)>0n).at(-1)),quantileCuts:quartiles.map(String),quantileBins:bins(quartiles),decadeBins:bins([100n,1000n,10000n,100000n]),toyEnumerationPassed:true,noise:{weights:weights.map(String),sumAbsoluteWeights:String(sumAbs),sumSquaredWeights:String(sumSq),varianceNumerator:String(num/g),varianceDenominator:String(den/g),certificateThreshold:String(sumAbs/10n),guaranteedDetectionThreshold:String(sumAbs/5n),primaryMinimumTruthStatistic:{numerator:String(sumAbs*1001n),denominator:"5000"},primaryExactCertificateMissProbability:"0"}};
}
function run(){return audit(require("./m32-exact-kernel-witness.json").points);}
if(require.main===module)console.log(JSON.stringify(run(),null,2));
module.exports={run,audit};
