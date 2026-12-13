"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const cases=[["m3-pilot-result.json",require("./m3-pilot.js").run()],["m3-controls-result.json",require("./m3-controls.js").diagnostics(require("./m3-pilot.js"))],["m3-scorer-result.json",require("./m3-scorer.js").score(require("./m3-pilot-result.json"))]];
for(const [name,result] of cases){assert.equal(JSON.stringify(result,null,2)+"\n",fs.readFileSync(path.join(__dirname,name),"utf8"),name);console.log("byte-identical: "+name)}
