// Reproducible audit of policy margins and partial identification windows.
function limits(a,tree){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const gcd=(x,y)=>{while(y){[x,y]=[y,x%y]}return x<0n?-x:x};
 const norm=(n,d)=>{let g=gcd(n,d);return [n/g,d/g]};
 const diff=(x,y)=>{const [p,q]=x.split("/").map(BigInt),[r,s]=y.split("/").map(BigInt);let z=p*s-r*q;return norm(z<0n?-z:z,q*s)};
 const min=xs=>xs.reduce((x,y)=>x[0]*y[1]<=y[0]*x[1]?x:y);
 const val=x=>Number(x[0])/Number(x[1]),pack=x=>({rational:x.map(String).join("/"),value:val(x)}),half=x=>norm(x[0],2n*x[1]);
 const R=[...new Set(a.columns[0].slice(1).map(x=>x.rational))],T=[...new Set(a.columns[1].slice(1).map(x=>x.rational))],C=a.common.rational;
 const cls=x=>x===C?"C":R.includes(x)?"R":T.includes(x)?"T":null;
 function margin(values){assert(values.every(x=>cls(x)!==null),"unknown response");return half(min(values.flatMap((x,i)=>values.slice(i+1).filter(y=>cls(y)!==cls(x)).map(y=>diff(x,y)))))}
 const general=margin([C,...R,...T]),diagonal=half(diff(a.columns[0][0].rational,a.columns[1][0].rational));
 const used=new Map();let leaves=0,depth=0,worlds=0;
 function visit(n,d){if(n.count!==undefined){leaves++;depth=Math.max(depth,d);worlds+=n.worlds;return}if(n.query.kind==="cross"){let p=a.singles.find(p=>p.pair.join()===n.query.pair.join());assert(p,"missing pair");used.set(p.pair.join(),margin(p.cells.map(c=>c.rationalResponse)))}else assert(n.query.kind==="diagonal","unknown query");for(const child of Object.values(n.responses))visit(child,d+1)}
 visit(tree.tree,0);assert(leaves===34&&depth===6&&worlds===97240,"tree");
 const adjacent=min([...used.values()]),policy=min([adjacent,diagonal]);
 function tolerance(sizes){
 let N=sizes.reduce((x,y)=>x+y,0),k=sizes.length,subs=[];
 for(let m=0;m<2**k;m++){let q=0,w=0;for(let i=0;i<k;i++)if(m>>i&1){q++;w+=sizes[i]}subs.push([q,w])}
 return {sizes,thresholds:Array.from({length:k+1},(_,h)=>{let d=Infinity;for(const [q,w] of subs)for(const [r,v] of subs)if(Math.abs(q-r)>h)d=Math.min(d,Math.abs(w-v));
 const threshold=d===Infinity?0:d===0?null:N-d+1;
 let direct=null;for(let m=0;m<=N;m++){let ok=true;for(let b=0;b<=m;b++){const qs=subs.filter(x=>b<=x[1]&&x[1]<=b+N-m).map(x=>x[0]);if(qs.length&&Math.max(...qs)-Math.min(...qs)>h){ok=false;break}}if(ok){direct=m;break}}
 assert(threshold===direct,"window theorem mismatch");return {diameter:h,delta:Number.isFinite(d)?d:null,threshold}})};
 }
 return {schema:"holos.limits.v1",scope:"Existing exact 9/9 forward model and archived tree, absolute bounded additive error per scalar, strict half-gap guarantee; type-only capacity examples independent of geometry.",generalCrossMargin:pack(general),diagonalMargin:pack(diagonal),policyCrossMargin:pack(adjacent),policyMargin:pack(policy),ratio:val(policy)/val(general),queryMargins:[...used].map(([pair,x])=>({pair,margin:pack(x)})),leaves,depth,worlds,toleranceExamples:[[9,9],[5,6,7],[4,6,8],[3,6,9]].map(tolerance)};
}
module.exports=()=>limits(require('../research/results/membership-crossport-001.json'),require('../research/results/membership-mixed-001.json'));
if(require.main===module)console.log(JSON.stringify(module.exports(),null,2));
