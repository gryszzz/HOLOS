"use strict";
const fixtures=[
  {
    "name": "rejection",
    "j": 1,
    "id": "n0001",
    "expected": -0.00882043746928064,
    "runner": -0.008820437469280643,
    "a": 0.8286175184184685,
    "b": 0.2680630440590903,
    "log": -0.18799660737252824,
    "rad": 0.6131828558799214,
    "angle": 1.6842897798299103,
    "cos": -0.11324996284313239,
    "normal": -0.0694429356444469,
    "scale": 0.1270170592217177
  },
  {
    "name": "certified_ambiguity",
    "j": 5,
    "id": "n0023",
    "expected": -0.08221268212909211,
    "runner": -0.0822126821290921,
    "a": 0.5459126228233799,
    "b": 0.35009566007647663,
    "log": -0.6052963475026434,
    "rad": 1.1002693738377374,
    "angle": 2.199715907499857,
    "cos": -0.5882714057451822,
    "normal": -0.6472570112458972,
    "scale": 0.1270170592217177
  },
  {
    "name": "unresolved_adequacy",
    "j": 0,
    "id": "n0157",
    "expected": 0.08868253113010562,
    "runner": 0.0886825311301056,
    "a": 0.6300360016757622,
    "b": 0.8793940736213699,
    "log": -0.46197831571221865,
    "rad": 0.961226628545234,
    "angle": 5.5253959225985945,
    "cos": 0.7263571787985347,
    "normal": 0.6981938620961432,
    "scale": 0.1270170592217177
  },
  {
    "name": "unresolved_adequacy",
    "j": 6,
    "id": "n0157",
    "expected": 0.08012709853320961,
    "runner": 0.08012709853320962,
    "a": 0.27329630649182945,
    "b": 0.8140479483408853,
    "log": -1.297198700622314,
    "rad": 1.6107133206268047,
    "angle": 5.114814108355137,
    "cos": 0.3916508857663058,
    "normal": 0.6308372987390758,
    "scale": 0.1270170592217177
  }
];
function compareUnified(actual,archived,heldout,fixtures){
 const raw=JSON.stringify(actual,null,2)+"\n",a=JSON.parse(raw),b=JSON.parse(archived),assert=(x,s)=>{if(!x)throw Error(s);},counts={},rows=heldout(61283917).rows.filter(({truth:t})=>{counts[t.regime]=(counts[t.regime]||0)+1;return counts[t.regime]<=30;});
 let state=18362917;const rng=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+.5)/4294967296;};for(let i=0;i<300*417;i++)rng();
 const inputs=new Map();for(const row of rows)for(let j=0;j<417;j++){const x=rng(),y=rng();for(const t of fixtures)if(t.id===row.packet.id&&j===399+t.j)inputs.set(t.name+"/"+t.j,[x,y]);}
 const differences=[],stageResults=[];
 for(const f of fixtures){
  const id="matched_gaussian/"+f.name,p=a.examples[id],q=b.examples[id],u=inputs.get(f.name+"/"+f.j);
  assert(p.id===f.id&&q.id===f.id&&u&&u[0]===f.a&&u[1]===f.b,"Gaussian fixture inputs changed "+id);
  const log=Math.log(u[0]),rad=Math.sqrt(-2*log),angle=2*Math.PI*u[1],cos=Math.cos(angle),normal=rad*cos,scale=.22/Math.sqrt(3),error=scale*normal,stages={log,rad,angle,cos,normal,scale,error};
  const v=p.observed[f.j].error,expected=q.observed[f.j].error;
  assert(expected===f.expected,"frozen raw archive value changed "+id);
  assert(v===f.expected||v===f.runner,"unknown Gaussian diagnostic value "+id+"/"+f.j);
  assert(error===f.expected||error===f.runner,"direct calculation produced unknown value "+id+"/"+f.j);
  stageResults.push({path:["examples",id,"observed",f.j,"error"],inputs:u,differentStages:Object.keys(stages).filter(k=>stages[k]!== (k==="error"?f.expected:f[k])),direct:stages,raw:v,directMatchesRaw:error===v});
  if(v!==expected)differences.push({path:["examples",id,"observed",f.j,"error"],actual:v,expected,absoluteDifference:Math.abs(v-expected)});
  p.observed[f.j].error=expected;
 }
 const normalized=JSON.stringify(a,null,2)+"\n";
 // No general tolerance. Only the four exact alternative values observed in the diagnostic CI are allowed.
 assert(normalized===archived,"unexpected archive discrepancy after explicit four-value normalization");
 return {rawByteIdentical:raw===archived,normalizedByteIdentical:true,allowedDifferences:differences,stageResults};
}
module.exports={fixtures,compare:(actual,archived,heldout)=>compareUnified(actual,archived,heldout,fixtures)};
