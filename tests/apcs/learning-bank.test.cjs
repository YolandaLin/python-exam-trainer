const {test}=require('node:test');const assert=require('node:assert/strict');const {spawnSync}=require('node:child_process');
const B=require('../../app/static/apcs-coding-learning-bank');const C=require('../../app/static/apcs-core');
function run(code,input){const r=spawnSync('python',['-c',code],{input,encoding:'utf8',timeout:3000});return {ok:r.status===0,out:r.stdout};}
test('learning reference programs satisfy every sample and boundary; sample-only solutions fail',()=>{
 const ids=new Set();let cases=0;
 for(const unit of Object.values(B))for(const stage of ['guided','independent']){const q=unit[stage];assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(q.tests.length>=6);if(stage==='independent')assert.equal(q.starter,'');
 for(const[input,expected]of [...q.samples,...q.tests]){const r=run(q.solution,input);assert.ok(r.ok,q.id);assert.ok(C.sameOutput(r.out,expected),`${q.id}: ${input}`);cases++;}
 assert.ok(q.tests.some(([,out])=>!C.sameOutput(q.samples[0][1],out)),q.id+' must reject constant sample output');}
 assert.equal(ids.size,10);assert.ok(cases>=90);
});
test('boundary suites reject plausible comparison, initialization and bitwise mistakes',()=>{
 const mutations=[
  [B.conditions.guided,B.conditions.guided.solution.replace('age >= 12','age > 12')],
  [B.conditions.independent,B.conditions.independent.solution.replace('amount >= 500','amount > 500')],
  [B.loops.independent,B.loops.independent.solution.replace('best = int(input())','int(input())\nbest = 0')],
  [B.bits.guided,B.bits.guided.solution.replace('& 1','and 1')]
 ];
 for(const[q,code]of mutations){assert.notEqual(code,q.solution);let rejected=false;for(const[input,expected]of q.tests){const r=run(code,input);if(!r.ok||!C.sameOutput(r.out,expected)){rejected=true;break;}}assert.ok(rejected,'Mutation survived: '+q.id);}
});
