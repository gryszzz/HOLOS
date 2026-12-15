"use strict";
// A new trusted scorer process receives immutable output after investigator exit.
// Public seed only. No communication channel back to investigator; not third-party custody.
const fs=require("node:fs"),m=require("./m32-public-core.js");
const req=JSON.parse(fs.readFileSync(0,"utf8"));
const [budget,label,index]=req.case_id.split(":");if(!["STANDARD"].includes(budget)||!["G0","SPARSE","BOUNDARY","LARGER","ALIAS"].includes(label)||!["0","1"].includes(index))throw Error("public case identity");
const c=m.publicCase("00".repeat(32),budget,label,Number(index));
const result=m.score(c,req.mode,req.output,req.transcript,req.telemetry);
process.stdout.write(JSON.stringify(result));
