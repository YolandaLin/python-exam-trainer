const {test}=require('node:test');const assert=require('node:assert/strict');const {spawnSync}=require('node:child_process');
const C=require('../../app/static/apcs-core'),B=require('../../app/static/apcs-official');
test('official key covers 30 questions with a page and explanation each',()=>{
 assert.equal(B.readingOfficial.length,30);
 for(const q of B.readingOfficial){assert.ok(q.answer>=0&&q.answer<4);assert.ok(q.explanation);assert.match(q.images[0],/^\/api\/official\/c\/([1-9]|1\d|2[0-2])$/);}
});
test('official coding references pass the self-made cases and samples do not solve them',()=>{
 assert.equal(B.codingOfficial.length,3);
 for(const q of B.codingOfficial){assert.equal(q.tests.length,5);assert.ok(q.tests.some(t=>!C.sameOutput(t[1],q.samples[0][1])));
  for(const [input,expected] of [...q.samples,...q.tests]){const r=spawnSync('python',['-c',q.solution],{input,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(C.sameOutput(r.stdout,expected),true,`${q.title}: ${input} -> ${r.stdout}`);}}
});
