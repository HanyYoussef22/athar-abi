import fs from "node:fs";
import assert from "node:assert/strict";
import {buildSync} from "esbuild";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const src=fs.readFileSync("src/Reader.jsx","utf8");
const code=buildSync({stdin:{contents:src+"\nexport {books,periods};",resolveDir:process.cwd()+"/src",loader:"jsx"},bundle:true,platform:"node",format:"cjs",write:false,external:["react"]}).outputFiles[0].text;
const m={exports:{}};
Function("module","require",code)(m,require);
const {books,periods}=m.exports;
assert.equal(books.length,36);
assert.equal(periods.length,books.length);
const ids=new Set();
for(const book of books){
  assert(book.length);
  for(const [title,n,x,id] of book){
    assert(title.trim() && x.trim() && Number.isInteger(n) && n>=1 && Number.isInteger(id));
    ids.add(id);
  }
}
assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:267},(_,i)=>i+1));
assert.deepEqual(books.slice(0,5).map(b=>b.length),[25,22,15,9,4]);
for(const book of books.slice(0,2)) assert.equal(book.find(x=>x[3]===83)[1],7);
console.log("Verified 267 distinct references,",books.flat().length,"cards in",books.length,"sections.");
