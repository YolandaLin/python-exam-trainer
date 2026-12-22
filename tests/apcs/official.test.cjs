const {test}=require('node:test');const assert=require('node:assert/strict');const {spawnSync}=require('node:child_process');
const C=require('../../app/static/apcs-core'),B=require('../../app/static/apcs-official');
test('official key covers 30 questions with an explanation each, and no official text ships',()=>{
 assert.equal(B.readingOfficial.length,30);
 for(const q of B.readingOfficial){assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.explanation);assert.equal(q.code,undefined);}
});
test('official coding references pass the self-made cases with varied answers',()=>{
 assert.equal(B.codingOfficial.length,3);
 for(const q of B.codingOfficial){assert.equal(q.tests.length,5);assert.ok(new Set(q.tests.map(t=>t[1])).size>1);
  for(const [input,expected] of q.tests){const r=spawnSync('python',['-c',q.solution],{input,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(C.sameOutput(r.stdout,expected),true,`${q.title}: ${input} -> ${r.stdout}`);}}
});
