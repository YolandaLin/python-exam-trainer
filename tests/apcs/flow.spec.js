const {test,expect}=require('@playwright/test');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
let server,base;
const staticRoot=path.resolve(__dirname,'../../app/static');
test.beforeAll(async()=>{server=http.createServer((req,res)=>{const route=decodeURIComponent(req.url.split('?')[0]);const name=route==='/'?'index.html':route.replace(/^\/static\//,'');const file=path.resolve(staticRoot,name);if(!file.startsWith(staticRoot+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,body)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(body);});});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`;});
test.afterAll(async()=>{await new Promise(resolve=>server.close(resolve));});
async function unlock(page){await page.goto(base+'/static/apcs.html');await page.evaluate(()=>{const units=Object.fromEntries(APCS_LEARNING.units.map(u=>[u.id,{best:5,latest:5}]));localStorage.setItem('apcs-learning-v1:'+encodeURIComponent('個人練習'),JSON.stringify({units,mixed:10}));});await page.reload();}
test('learning gate, lessons, diagnosis, mixed threshold and profile isolation',async({page})=>{
 await page.goto(base+'/static/apcs.html');await expect(page.locator('[data-start="reading"]')).toBeDisabled();
 await page.getByRole('button',{name:'學習／單元檢查'}).first().click();await expect(page.locator('#learning-workspace pre')).toBeVisible();
 await page.getByRole('button',{name:'開始單元檢查（5 題）'}).click();
 const first=await page.evaluate(()=>APCS_LEARNING.units[0].questions.map(q=>q.answer));
 await expect(page.locator('.learning-question').nth(3).locator('.option span').first()).toHaveCSS('white-space','pre-wrap');
 for(const [i,answer] of first.entries())await page.locator(`input[name="learn-${i}"][value="${i<3?answer:(answer+1)%4}"]`).check();
 await page.locator('#learning-submit').click();await expect(page.locator('#learning-result')).toContainText('3 / 5');await expect(page.locator('#mixed-check')).toBeDisabled();
 await page.getByRole('button',{name:'熟手診斷（25 題）'}).click();
 const answers=await page.evaluate(()=>APCS_LEARNING.units.flatMap(u=>u.questions.map(q=>q.answer)));
 for(const [i,answer] of answers.entries())await page.locator(`input[name="learn-${i}"][value="${i<20?answer:(answer+1)%4}"]`).check();
 await page.locator('#learning-submit').click();await expect(page.locator('#learning-result')).toContainText('20 / 25');await expect(page.locator('#mixed-check')).toBeDisabled();
 await page.getByRole('button',{name:'熟手診斷（25 題）'}).click();
 for(const [i,answer] of answers.entries())await page.locator(`input[name="learn-${i}"][value="${answer}"]`).check();
 await page.locator('#learning-submit').click();await expect(page.locator('#mixed-check')).toBeEnabled();await expect(page.locator('[data-start="reading"]')).toBeDisabled();
 await page.locator('#mixed-check').click();const mixed=await page.evaluate(()=>APCS_LEARNING.review.map(q=>q.answer));
 for(const [i,answer] of mixed.entries())await page.locator(`input[name="learn-${i}"][value="${i<7?answer:(answer+1)%4}"]`).check();
 await page.locator('#learning-submit').click();await expect(page.locator('#learning-result')).toContainText('7 / 10');await expect(page.locator('[data-start="reading"]')).toBeDisabled();
 await page.getByRole('button',{name:'重新檢查',exact:true}).click();for(const [i,answer] of mixed.entries())await page.locator(`input[name="learn-${i}"][value="${i<8?answer:(answer+1)%4}"]`).check();await page.locator('#learning-submit').click();await expect(page.locator('[data-start="reading"]')).toBeEnabled();
 await page.reload();await expect(page.locator('#gate-status')).toContainText('已解鎖');
 await page.locator('#profile').fill('另一位學生');await page.locator('#load-profile').click();await expect(page.locator('[data-start="reading"]')).toBeDisabled();
});
test('reading saves across navigation and reload, confirms finish and reveals locked answers',async({page})=>{
 await unlock(page);await page.screenshot({path:'test-results/apcs-workbench.png',fullPage:true});
 await page.locator('[data-start="reading"]').click();await expect(page.locator('#timer')).toContainText('90:');await expect(page.locator('#explanation')).toBeHidden();
 await page.locator('input[name="answer"][value="0"]').check();await page.locator('#flag').check();await page.locator('#next').click();await page.locator('input[name="answer"][value="2"]').check();await page.locator('#prev').click();await expect(page.locator('input[name="answer"][value="0"]')).toBeChecked();
 await page.reload();await page.locator('[data-resume="reading"]').click();await expect(page.locator('#flag')).toBeChecked();await expect(page.locator('input[name="answer"][value="0"]')).toBeChecked();
 await page.screenshot({path:'test-results/apcs-reading.png',fullPage:true});await page.locator('#finish').click();await expect(page.locator('#confirm-dialog')).toBeVisible();await page.locator('#cancel-finish').click();await expect(page.locator('#result')).toBeHidden();await page.locator('#finish').click();await page.locator('#confirm-finish').click();await expect(page.locator('#result')).toContainText('2 / 30');await expect(page.locator('#explanation')).toBeVisible();await expect(page.locator('input[name="answer"]').first()).toBeDisabled();
});
test('elapsed wall clock automatically submits even after page was closed',async({page})=>{
 await unlock(page);await page.locator('[data-start="reading"]').click();await page.evaluate(()=>{const key='apcs-v1:'+encodeURIComponent('個人練習')+':reading';const s=JSON.parse(localStorage.getItem(key));s.deadline=Date.now()-1000;localStorage.setItem(key,JSON.stringify(s));});await page.reload();await page.locator('[data-resume="reading"]').click();await expect(page.locator('#timer')).toHaveText('已交卷');await expect(page.locator('#explanation')).toBeVisible();await expect(page.locator('#finish')).toBeDisabled();
});
test('actual Pyodide supports stdin, reference solutions, errors, timeout and recovery',async({page})=>{
 await page.goto(base+'/static/apcs.html');
 const results=await page.evaluate(async()=>{
  const r=new ApcsRunner();const out=[];
  out.push(await r.run('import sys\na, b = map(int, sys.stdin.read().split())\nprint(a + b)','12 30'));
  for(const q of APCS_BANK.coding)out.push(await r.run(q.solution,q.tests[0][0]));
  out.push(await r.run('print(1 / 0)',''));
  out.push(await r.run('while True:\n    pass',''));
  out.push(await r.run('print(input())','recovered'));
  out.push(await r.run('import sys\nprint(\"done\")\nsys.exit(0)',''));
  out.push(await r.run('import sys\nsys.exit(3)',''));
  return out;
 });
 expect(results[0].error).toBe('');expect(results[0].output.trim()).toBe('42');expect(results[1].output.trim()).toBe('4 1');expect(results[2].output.trim()).toBe('3');expect(results[3].output.trim()).toBe('4\n9\n2');expect(results[4].error).toContain('ZeroDivisionError');expect(results[5].error).toContain('TLE');expect(results[6].output.trim()).toBe('recovered');expect(results[7].output.trim()).toBe('done');expect(results[7].error).toBe('');expect(results[8].error).toContain('SystemExit');
});
test('coding imports files, preserves input and code, scores actual submissions using latest score',async({page})=>{
 await unlock(page);await page.locator('[data-start="coding"]').click();await page.locator('#import-code').setInputFiles({name:'answer.py',mimeType:'text/x-python',buffer:Buffer.from('n, k = map(int, input().split())\nif n == 0:\n    print(0, 0)\nelse:\n    print((n+k-1)//k, (n-1)%k+1)')});
 await expect(page.locator('#code')).toHaveValue(/n, k/);await page.locator('#stdin').fill('12 5');await page.locator('#next').click();await page.locator('#prev').click();await expect(page.locator('#stdin')).toHaveValue('12 5');await expect(page.locator('#code')).toHaveValue(/n, k/);
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'下載 .py'}).click();expect((await download).suggestedFilename()).toBe('apcs-q1.py');
 await page.locator('#run').click();await expect(page.locator('#output')).toHaveText('3 2\n',{timeout:90000});await expect(page.locator('#stdin')).toHaveValue('12 5');
 await page.locator('#submit-code').click();await expect(page.locator('#code-dialog')).toBeVisible();await page.locator('#confirm-code').click();await expect(page.locator('#output')).toContainText('100 / 100',{timeout:120000});
 await page.locator('#code').fill('print("wrong")');await page.locator('#submit-code').click();await page.locator('#confirm-code').click();await expect(page.locator('#output')).toContainText('0 / 100',{timeout:120000});
 await page.screenshot({path:'test-results/apcs-coding.png',fullPage:true});await page.locator('#finish').click();await page.locator('#confirm-finish').click();await expect(page.locator('#result')).toContainText('0 / 300');await expect(page.locator('#code')).toBeDisabled();
});
test('infrastructure failure preserves the last score and storage denial keeps page usable',async({page})=>{
 await unlock(page);await page.locator('[data-start="coding"]').click();await page.locator('#code').fill('print(42)');
 await page.evaluate(()=>{ApcsRunner.prototype.run=async()=>({output:'',error:'Python 載入失敗',infrastructure:true});const k='apcs-v1:'+encodeURIComponent('個人練習')+':coding';const s=JSON.parse(localStorage.getItem(k));s.submissions[0]=[{score:80,passed:4,at:Date.now()}];localStorage.setItem(k,JSON.stringify(s));});
 await page.reload();await page.locator('[data-resume="coding"]').click();await page.evaluate(()=>{ApcsRunner.prototype.run=async()=>({output:'',error:'Python 載入失敗',infrastructure:true});});await page.locator('#submit-code').click();await page.locator('#confirm-code').click();await expect(page.locator('#output')).toContainText('保留先前成績');await page.locator('#finish').click();await page.locator('#confirm-finish').click();await expect(page.locator('#result')).toContainText('80 / 300');
 const broken=await page.context().newPage();await broken.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('denied');}});});await broken.goto(base+'/static/apcs.html');await expect(broken.locator('#diagnostic')).toBeVisible();await expect(broken.locator('#error')).toContainText('儲存不可用');
});
