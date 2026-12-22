/* C 題答案驗證：設定 APCS_CC（JSON 陣列，例如 ["gcc"] 或 ["python","-m","ziglang","cc"]）後會編譯執行每一題。
   填空／改錯題會代入全部四個選項，確認只有標示的答案成立。 */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const C=require('../../app/static/apcs-core');
const B=require('../../app/static/apcs-c-bank');

const P=i=>B.practice[i], E=i=>B.exam[i];
const at=(bank,title)=>{const i=bank.findIndex(q=>q.title===title);assert.notEqual(i,-1,title);return i;};
const fill=(q,o)=>q.code.replace('____',o);
const STDIN='4 1 2 3 4'; // 只有「scanf 依序讀入」會讀
const show=(a,n)=>`for(int z=0;z<${n};z=z+1)printf("%d ",${a}[z]);`;
// 每個 build 回傳 {top, body}；ok 是「此選項成立」時的輸出。
const special=new Map([
 [P(at(B.practice,'反轉陣列只換一半')),{ok:'6 5 4 3 2 1',build:(q,o)=>({body:fill(q,o)+show('a',6)})}],
 [P(at(B.practice,'找最大值')),{ok:'8',build:(q,o)=>({body:fill(q,o)+'printf("%d",m);'})}],
 [E(at(B.exam,'運費判斷有幾個重量算錯')),{body:q=>`int bad=0;for(int w=1;w<=50;w=w+1){int fee,right=w<=10?60:w<=20?80:w<=30?100:120;${q.code}\nif(fee!=right)bad=bad+1;}printf("%d",bad);`}],
 [E(at(B.exam,'補上內圈條件')),{ok:'1 2 4 3 6 9 4 8 12 16',build:(q,o)=>({body:fill(q,o)})}],
 [E(at(B.exam,'靠右對齊的三角形')),{ok:'   #\n  ##\n ###\n####',build:(q,o)=>({body:fill(q,o)})}],
 [E(at(B.exam,'哪個改法仍然不對')),{invert:true,ok:'*'.repeat(12),build:(q,o)=>({body:o+'\n'+q.code.split('\n')[1]})}],
 [E(at(B.exam,'相反條件')),{ok:'same',build:(q,o)=>({body:`int d=0;for(int x=-2;x<9;x=x+1)for(int y=-2;y<11;y=y+1)if((${q.code})!=(${o}))d=1;printf(d?"diff":"same");`})}],
 [E(at(B.exam,'各位數字和')),{ok:'16 7 10',build:(q,o)=>({top:fill(q,o),body:'printf("%d %d %d",f(5038),f(7),f(1234));'})}],
 [E(at(B.exam,'遞迴總共呼叫幾次')),{top:q=>'static int calls;\n'+q.code.replace('{','{ calls=calls+1;'),body:()=>'f(6);printf("%d",calls);'}],
 [E(at(B.exam,'遞迴的停止條件')),{ok:'22',build:(q,o)=>({top:fill(q,o),body:'printf("%d",F(10));'})}],
 [E(at(B.exam,'修正次方函式')),{ok:'32 81 1',build:(q,o)=>{const [,from,to]=o.match(/^將 (.+) 改為 (.+)$/);assert.ok(q.code.includes(from));return {top:q.code.replace(from,to),body:'printf("%d %d %d",pw(2,5),pw(3,4),pw(7,0));'};}}],
 [E(at(B.exam,'輾轉相減求最大公因數')),{ok:'12\n12\n1\n6',build:(q,o)=>({top:`void run(int a,int b){${fill(q,o)}}`,body:'run(84,36);run(36,12);run(9,7);run(18,24);'})}],
 [E(at(B.exam,'用前綴和求區間')),{ok:'11\n31\n5',build:(q,o)=>({top:`void run(int L,int R){int n=8,a[10]={0,3,1,4,1,5,9,2,6,0},s[10]={0};${fill(q,o)}}`,body:'run(2,5);run(1,8);run(5,5);'})}],
 [E(at(B.exam,'找出能測到錯誤的資料')),{invert:true,ok:'9 7',build:(q,o)=>({body:`int a[3]=${o};${q.code}`})}],
 [E(at(B.exam,'三層迴圈的次數')),{body:q=>'int n=64;'+q.code}],
 [E(at(B.exam,'找出多餘的一行')),{ok:'same',build:(q,o)=>({body:`int d=0;for(int v=0;v<100000;v=v+37){int t=v;${q.code.split('\n').filter(l=>!l.includes(o)).join('\n')}\nif(h!=v/3600||m!=v%3600/60||s!=v%60)d=1;}printf(d?"diff":"same");`})}],
]);

// 檔案層級名稱加上編號，合併成一個程式：只編譯一次、只啟動一次（Windows 啟動 exe 很慢）。
// 每個 { 後插入 tick()：錯誤選項可能無窮迴圈或遞迴，超過一萬步就跳回並記為 ABNORMAL。
function compile(cases,dir){
 const parts=['#include <stdio.h>','#include <setjmp.h>','static jmp_buf escape_buf; static int ticks;','static void tick(void){ticks=ticks+1;if(ticks>10000)longjmp(escape_buf,1);}'];
 const guard=c=>c.replace(/\{\n/g,'{ tick();\n');
 cases.forEach((c,n)=>{
  let top=guard(c.top||''),body=guard(c.body||'');
  if(/int main\(\)/.test(top))body='main();';
  const names=new Set([...top.matchAll(/^(?:static )?(?:int|void) (\w+)/gm)].map(m=>m[1]));
  names.forEach(x=>parts.push(`#define ${x} ${x}_${n}`));
  parts.push(top,`void case_${n}(void){${body}\n}`);names.forEach(x=>parts.push(`#undef ${x}`));
 });
 parts.push('int main(void){',...cases.map((_,n)=>`ticks=0;if(setjmp(escape_buf)==0)case_${n}();else printf("ABNORMAL");printf("\\001");`),'return 0;}');
 const exe=path.join(dir,'all.exe');fs.writeFileSync(path.join(dir,'all.c'),parts.join('\n'));
 const [cmd,...args]=JSON.parse(process.env.APCS_CC);
 const r=spawnSync(cmd,[...args,'all.c','-o','all.exe'],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:60000});
 assert.equal(r.status,0,r.stderr||String(r.error));return exe;
}
function run(exe){
 const r=spawnSync(exe,[],{input:STDIN,encoding:'utf8',timeout:30000});assert.equal(r.status,0,`stopped after case ${r.stdout.split('\x01').length-1}: ${r.stderr||r.error}`);
 return r.stdout.replace(/\r/g,'').split('\x01').slice(0,-1).map(o=>o.split('\n').map(l=>l.trimEnd()).join('\n').trimEnd());
}

test('C bank has the promised shape and no ambiguous options',()=>{
 assert.equal(B.practice.length,20);assert.equal(B.exam.length,30);assert.equal(B.coding.length,3);
 const all=[...B.practice,...B.exam];assert.equal(new Set(all.map(q=>q.title)).size,50);
 for(const q of all){assert.equal(q.options.length,4,q.title);assert.equal(new Set(q.options).size,4,q.title);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert.ok(q.explanation);}
 for(let a=0;a<4;a++)assert.ok(B.exam.filter(q=>q.answer===a).length>=5,`answer ${a} is under-used`);
});
test('second coding paper: reference solutions pass every case, sample hardcoding fails',()=>{
 for(const q of B.coding){assert.equal(q.tests.length,5);
  for(const [input,expected] of [...q.samples,...q.tests]){const r=spawnSync('python',['-c',q.solution],{input,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(C.sameOutput(r.stdout,expected),true,`${q.title}: ${input}`);}
  assert.ok(q.tests.some(t=>!C.sameOutput(t[1],q.samples[0][1])));}
});
test('every C answer is confirmed by compiling and running it',{skip:process.env.APCS_CC?false:'set APCS_CC to a C compiler'},()=>{
 const cases=[];
 for(const q of [...B.practice,...B.exam]){const s=special.get(q)||{};
  if(s.build)q.options.forEach((o,i)=>cases.push({q,i,s,...s.build(q,o)}));
  else{const functions=/^(int|void) \w+\([^)]*\)/m.test(q.code);cases.push({q,s,top:s.top?s.top(q):functions&&!s.body?q.code:'',body:s.body?s.body(q):functions?'':q.code});}}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'apcs-c-'));
 try{const outputs=run(compile(cases,dir));assert.equal(outputs.length,cases.length);
  const wrong=[];
  cases.forEach((c,n)=>{const out=outputs[n];
   if(c.i===undefined){if(out!==c.q.options[c.q.answer])wrong.push(`${c.q.title}: got ${JSON.stringify(out)}, key ${c.q.options[c.q.answer]}`);return;}
   const holds=(out===c.s.ok)!==!!c.s.invert;if(holds!==(c.i===c.q.answer))wrong.push(`${c.q.title} option ${c.i} (${c.q.options[c.i]}): got ${JSON.stringify(out)}`);});
  assert.deepEqual(wrong,[]);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
