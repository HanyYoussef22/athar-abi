import {readFileSync} from "node:fs"
import vm from "node:vm"
import assert from "node:assert/strict"
const scope="https://hanyyoussef22.github.io/athar-abi/"
const files=new Map(),events={}
const read=n=>readFileSync("dist/"+(n==="./"?"index.html":n))
const manifest=JSON.parse(read("manifest.webmanifest"))
assert.equal(manifest.display,"standalone")
for(const icon of manifest.icons){const data=read(icon.src);assert.equal(icon.sizes,data.readUInt32BE(16)+"x"+data.readUInt32BE(20))}
const cache={addAll:async paths=>{for(const file of paths)files.set(new URL(file,scope).href,read(file))},match:async r=>files.get(r.url)}
vm.runInNewContext(read("sw.js").toString(),{self:{registration:{scope},clients:{claim(){}},addEventListener:(ev,cb)=>events[ev]=cb},caches:{open:async()=>cache,keys:async()=>[]},fetch:()=>{throw Error("offline")}})
for(const name of ["install","activate"])await events[name]({waitUntil:p=>p})
for(const url of files.keys()){let result;events.fetch({request:new Request(url),respondWith:p=>result=p});assert((await result).length>0)}
assert([...files.keys()].some(x=>x.includes("Quran-")))
assert([...files.keys()].some(x=>x.includes("Sections-")))
console.log(files.size+" files available in simulated offline cache, both icons validated")
