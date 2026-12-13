// Exact integer enclosures for finite-time spectral contrast.
function contrast(requestedTimes, walkOrder=384){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 assert(Number.isSafeInteger(walkOrder)&&walkOrder>=0,"invalid walk order");
 const n=9,K=walkOrder,D=10n**30n,outScale=10n**15n;
 const ceil=(a,b)=>(a+b-1n)/b;
 const walks=[0,1].map(type=>{
  let v=Array(n).fill(0n);v[0]=1n;let w=[];
  for(let k=0;k<=K+1;k++){w.push(v[0]);v=v.map((_,i)=>type?v[Math.floor(i/3)*3+(i+1)%3]+v[Math.floor(i/3)*3+(i+2)%3]+v[(i+3)%9]+v[(i+6)%9]:v[(i+1)%9]+v[(i+8)%9]+v[(i+2)%9]+v[(i+7)%9]);}
  return w;
 });
 function sums(w,p,q){
  let num=1n,den=1n,lo=0n,hi=0n,alo=0n,ahi=0n;
  for(let k=0;k<=K;k++){
   let x=D*num*w[k],a=D*num*w[k+1];
   lo+=x/den;hi+=ceil(x,den);alo+=a/den;ahi+=ceil(a,den);
   num*=p;den*=q*BigInt(k+1);
  }
  const ratioDen=q*BigInt(K+2),ratioNum=4n*p;
  assert(ratioNum<ratioDen,"tail not contracting");
  const tail=ceil(D*4n**BigInt(K+1)*num*ratioDen,den*(ratioDen-ratioNum));
  return {lo,hi:hi+tail,alo,ahi:ahi+4n*tail};
 }
 const spectra=[0,1].map(type=>Array.from({length:n},(_,k)=>type?4-2*Math.cos(2*Math.PI*(k%3)/3)-2*Math.cos(2*Math.PI*Math.floor(k/3)/3):4-2*Math.cos(2*Math.PI*k/n)-2*Math.cos(4*Math.PI*k/n)));
 function evaluate(p0,q0){
  const p=BigInt(p0),q=BigInt(q0),t=p0/q0;
  const ss=walks.map(w=>sums(w,p,q));
  let values=[];
  for(let k=0;k<=2;k++){
   const sum=key=>BigInt(2-k)*ss[0][key]+BigInt(k)*ss[1][key];
   const l=sum("lo"),h=sum("hi"),a=sum("alo"),b=sum("ahi");
   const lowNum=2n*p*(4n*l-b),highNum=2n*p*(4n*h-a);
   const low=lowNum<=0n?0n:lowNum*outScale/(q*l),high=ceil(highNum*outScale,q*h);
   assert(low<=high,"inverted enclosure");
   let P=0,Q=0;
   for(let j=0;j<2;j++)for(let x of spectra[j]){let z=(j?k:2-k)*Math.exp(-t*x);P+=z;Q+=2*t*x*z;}
   let point=Q/P;
   assert(point>=Number(low)/1e15-2e-14&&point<=Number(high)/1e15+2e-14,"numeric disagreement");
   values.push({count:k,point,scaledLower:String(low),scaledUpper:String(high),interval:[Number(low)/1e15,Number(high)/1e15]});
  }
  const minGap=Math.min(...values.flatMap((a,i)=>values.slice(i+1).map(b=>Math.max(Number(BigInt(a.scaledLower)-BigInt(b.scaledUpper)),Number(BigInt(b.scaledLower)-BigInt(a.scaledUpper)),0))))/1e15;
  return {t,tRational:[p0,q0],values,contrast:Math.max(...values.map(v=>v.point))-Math.min(...values.map(v=>v.point)),certifiedMinimumPairGap:minGap};
 }
 if(requestedTimes)return requestedTimes.map(([p,q])=>evaluate(p,q));
 const times=[[1,100],[3,100],[1,10],[1,5],[3,10],[1,2],[3,4],[9,10],[99,100],[1,1],[101,100],[11,10],[5,4],[3,2],[2,1],[3,1],[4,1],[8,1],[16,1]];
 const rows=times.map(([p,q])=>evaluate(p,q));
 // Locate sign change of homogeneous dimension difference on a declared fine rational grid.
 const crossing=[];
 for(let p=970;p<=1030;p++){const v=evaluate(p,1000);crossing.push({t:v.t,contrast:v.contrast,certifiedMinimumPairGap:v.certifiedMinimumPairGap,ringMinusTorus:v.values[0].point-v.values[2].point,certifiedSign:BigInt(v.values[0].scaledLower)>BigInt(v.values[2].scaledUpper)?1:BigInt(v.values[0].scaledUpper)<BigInt(v.values[2].scaledLower)?-1:0});}
 return {schema:"holos.membership.spectral-contrast.v1",scope:"Same two equal nine-site blocks, intrinsic uncoupled graph, finite-time spectral dimension. Exact integer series enclosures, not instrument-noise coverage.",walkOrder:K,internalScale:String(D),outputScale:String(outScale),rows,crossing};
}
module.exports=contrast;
if(require.main===module)console.log(JSON.stringify(contrast(),null,2));
