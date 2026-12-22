const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const C=require('../../app/static/apcs-core');
const B=require('../../app/static/apcs-bank');
const Runner=require('../../app/static/apcs-runner');
test('absolute deadlines survive serializing, expire exactly, reject late answers',()=>{
 const s=C.create('reading',1000);assert.equal(C.remaining(s,1000),5400);assert.equal(C.remaining(JSON.parse(JSON.stringify(s)),2000),5399);
 assert.equal(C.answer(s,0,2,1001),true);assert.equal(C.answer(s,1,3,s.deadline),false);assert.equal(C.remaining(s,s.deadline+100),0);
 assert.equal(C.finish(s,3000),true);assert.equal(C.finish(s,4000),false);assert.equal(C.answer(s,0,1,4000),false);assert.equal(s.answers[0],2);
 assert.equal(C.remaining(C.create('coding',0),0),7200);
});
test('scores correct answers and LAST completed programming submission',()=>{
 const s=C.create('reading');s.answers={0:0,1:0,2:1};assert.equal(C.readingScore(s,B.reading),2);
 s.submissions={0:[{score:100},{score:20}],1:[{score:60}]};assert.equal(C.codingScore(s,3),80);
 assert.equal(C.sameOutput('a\r\nb  \n','a\nb'),true);assert.equal(C.sameOutput('a b','a\nb'),false);assert.equal(C.sameOutput('1  2','1 2'),false);assert.equal(C.sameOutput('2','3'),false);
});
test('all 15 coding testcases verified by executing reference Python; hardcoded sample fails',()=>{
 assert.equal(B.coding.length,3);
 for(const q of B.coding){for(const [input,expected] of q.tests){const result=spawnSync('python',['-c',q.solution],{input,encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.equal(C.sameOutput(result.stdout,expected),true,`${q.title}: ${input}`);}
 const hardcode=spawnSync('python',['-c',`print(${JSON.stringify(q.samples[0][1])})`],{input:q.tests[1][0],encoding:'utf8'});assert.equal(C.sameOutput(hardcode.stdout,q.tests[1][1]),false);}
});
test('all executable reading answers verified independently with Python',()=>{
 assert.equal(B.reading.length,30);
 for(const [i,q] of B.reading.entries()){assert.equal(q.options.length,4);assert.ok(q.answer>=0&&q.answer<4);if(q.kind||i===28)continue;const r=spawnSync('python',['-c',q.code],{encoding:'utf8',timeout:3000});assert.equal(r.status,0,r.stderr);assert.equal(r.stdout.trim(),q.options[q.answer],`Q${i+1}`);}
});
test('runner terminates a hung worker and next execution remains usable',async()=>{
 let terminated=0;
 class FakeWorker {constructor(){setTimeout(()=>this.onmessage({data:{type:'ready'}}),0);}postMessage(m){if(m.code!=='hang')setTimeout(()=>this.onmessage({data:{type:'result',output:'42',error:''}}),0);}terminate(){terminated++;}}
 const runner=new Runner(FakeWorker,100,10);assert.match((await runner.run('hang','')).error,/TLE/);assert.equal((await runner.run('ok','')).output,'42');assert.equal(terminated,2);
});
test('runner load timeout and cancellation always settle pending promises',async()=>{
 class SilentWorker{terminate(){}}
 const runner=new Runner(SilentWorker,10,10);assert.match((await runner.run('','')).error,/載入逾時/);
 const pending=runner.run('','');runner.cancel();assert.match((await pending).error,/取消/);assert.equal(runner.pending.size,0);
});
test('runner flags only its own timer, not Python errors mentioning TLE',async()=>{
 class FakeWorker{constructor(){setTimeout(()=>this.onmessage({data:{type:'ready'}}),0);}postMessage(m){if(m.code!=='hang')setTimeout(()=>this.onmessage({data:{type:'result',output:'',error:"NameError: name 'TITLE' is not defined"}}),0);}terminate(){}}
 const runner=new Runner(FakeWorker,100,10);
 const timeout=await runner.run('hang','');assert.equal(timeout.timedOut,true);
 const error=await runner.run('bad','');assert.equal(error.timedOut,undefined);assert.match(error.error,/NameError/);
});
