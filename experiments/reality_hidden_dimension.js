// REALITY 013: hidden spectral dimensions and affine-invariant intervention readout.
function run(){
 const sizes=[256,1024,4096,16384],times=[1,2,4,8,16,32,64,128],ss=[.0003,.001,.003,.01,.03,.1, .3],strengths=[.01,.03,.1,.3,1,3];
 function spectrum(n,k){let m=Math.sqrt(n);return Array.from({length:n},(_,i)=>k===0?4-2*Math.cos(2*Math.PI*i/n)-2*Math.cos(4*Math.PI*i/n):4-2*Math.cos(2*Math.PI*Math.floor(i/m)/m)-2*Math.cos(2*Math.PI*(i%m)/m))}
 function dimension(l,t){let p=0,q=0;for(let x of l){let y=Math.exp(-t*x);p+=y;q+=x*y}return 2*t*q/p}
 let dimensional=sizes.map(n=>({n,rows:times.map(t=>({t,ring:dimension(spectrum(n,0),t),torus:dimension(spectrum(n,1),t)}))}));
 // One boundary node, identical coupling g=1/n to each hidden vertex.
 function model(n,l,s){let g=1/n,den=s*(s+1+g),b=(s+g)/den,v=g/den,a=(s+1)/(n*den)+l.slice(1).reduce((q,x)=>q+1/(s+g+x),0)/n;return {b,v,a}}
 function response(m,e){return m.b-e*m.v*m.v/(1+e*m.a)}
 function drops(m,e){return e*m.v*m.v/(1+e*m.a)}
 const n=4096,ls=[spectrum(n,0),spectrum(n,1)];
 let candidates=[];
 for(let s of ss){let ms=ls.map(l=>model(n,l,s));for(let e of strengths)for(let f of strengths)if(e<f){let d=ms.map(m=>[0,-drops(m,e),-drops(m,f)]),center=x=>{let a=x.reduce((p,q)=>p+q,0)/3;return x.map(v=>v-a)},c=d.map(center),norm=x=>Math.hypot(...x),u=c.map(x=>x.map(v=>v/norm(x))),cos=u[0].reduce((p,x,i)=>p+x*u[1][i],0),margin=Math.min(...c.map(norm))*Math.sqrt(Math.max(0,1-cos*cos));candidates.push({s,e,f,margin,ms,d,u})}}
 candidates.sort((a,b)=>b.margin-a.margin);let best=candidates[0],{s,e,f,ms,d,u}=best;
 let exact=ms.map(m=>{let r=(drops(m,e)/e)/(drops(m,f)/f);return {a:m.a,recovered:(r-1)/(f-r*e),baseline:m.b,perturbed:[response(m,e),response(m,f)]}});
 // Validate the spectral formula against direct solves in a small 16-node hidden graph.
 let check=0;for(let k=0;k<2;k++){let N=16,M=17,g=1/N;let A=Array.from({length:M},()=>Array(M).fill(0));function edge(i,j,w){A[i][i]+=w;A[j][j]+=w;A[i][j]-=w;A[j][i]-=w}for(let i=0;i<N;i++)edge(0,i+1,g);
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){let a=Math.floor(i/4),b=i%4,c=Math.floor(j/4),d=j%4;let near=k===0?[1,2,14,15].includes(j-i):((a===c&&[1,3].includes((d-b+4)%4))||(b===d&&[1,3].includes((c-a+4)%4)));if(near)edge(i+1,j+1,1)}
 for(let s of [.01,.1,1])for(let e of [0,.3,3]){let B=A.map((row,i)=>[...row.map((x,j)=>x+(i===j?s+(i===1?e:0):0)),+(i===0)]);for(let i=0;i<M;i++){let z=B[i][i];for(let j=i;j<=M;j++)B[i][j]/=z;for(let p=0;p<M;p++)if(p!==i){let f=B[p][i];for(let j=i;j<=M;j++)B[p][j]-=f*B[i][j]}}check=Math.max(check,Math.abs(B[0][M]-response(model(N,spectrum(N,k),s),e)))}}
 if(check>1e-10)throw Error("direct solve discrepancy");
 const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+.5)/4294967296};
 let tests=[];for(let sd of [1e-5,1e-4,1e-3,.01])for(let differential of [0,sd])for(let offsetSD of [.01,.1,.5]){let r=rng(7401),correct=0,raw=0,abstain=0,wrongAccepted=0,N=20000;function normal(){return Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r())}
 for(let i=0;i<N;i++){let k=i%2,gain=.98+.04*r(),offset=offsetSD*normal(),y=d[k].map(x=>gain*(ms[k].b+x)+offset+sd*normal()+differential*normal());let mean=y.reduce((a,b)=>a+b,0)/3,c=y.map(x=>x-mean),res=u.map(v=>{let a=Math.max(0,c.reduce((q,x,j)=>q+x*v[j],0));return c.reduce((q,x,j)=>q+(x-a*v[j])**2,0)}),pred=+(res[1]<res[0]);correct+=+(pred===k);
 // naive calibrated-template classifier, same three observations but ignores unknown gain/offset.
 let loss=d.map((row,j)=>row.reduce((q,x,h)=>q+(y[h]-ms[j].b-x)**2,0));raw+=+((loss[1]<loss[0]?1:0)===k);
 // conservative abstention if both or neither model's affine-fit residual passes a 6-sigma band.
 let fits=res.map(x=>Math.sqrt(x)<=6*Math.hypot(sd,differential));if(fits[0]===fits[1])abstain++;else wrongAccepted+=+((fits[1]?1:0)!==k)
 }tests.push({sd,differential,offsetSD,N,accuracy:correct/N,rawAccuracy:raw/N,accepted:N-abstain,wrongAccepted})}
 return {dimensional,design:{n,s,e,f,margin:best.margin,candidateCount:candidates.length,exact},tests,directSolveMaxError:check};
}
console.log(JSON.stringify(run(),null,2));
