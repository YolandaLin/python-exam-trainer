const {test,expect}=require('@playwright/test');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
let server,base;
const staticRoot=path.resolve(__dirname,'../../app/static');
test.beforeAll(async()=>{server=http.createServer((req,res)=>{const file=path.resolve(staticRoot,decodeURIComponent(req.url.split('?')[0]).replace(/^\/static\//,''));if(!file.startsWith(staticRoot+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,body)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(body);});});await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}`;});
test.afterAll(async()=>{await new Promise(r=>server.close(r));});
test('C practice keeps its own answers, resumes, and mistakes reopen the C question',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/static/apcs.html');await page.locator('#practice-c').click();
 const box=page.locator('#learning-workspace');await expect(box.locator('h2')).toContainText('C 識讀練習・算式 1 / 20');await expect(box.locator('pre')).toContainText('printf');
 await box.getByRole('button',{name:'下一題',exact:true}).click();
 const wrong=await page.evaluate(()=>(APCS_C_BANK.practice[1].answer+1)%4);
 await box.locator('.options button').nth(wrong).click();await expect(box.locator('.explanation')).toContainText('需要訂正');
 await page.locator('#practice-bank').click();await expect(box.locator('h2')).toContainText('綜合題庫 1 / 30');await expect(box.locator('.options button').first()).toBeEnabled();
 await page.reload();await page.locator('#review-mistakes').click();await box.getByRole('button',{name:'先整除，才存進小數變數'}).click();
 await expect(box.locator('h2')).toContainText('C 識讀練習・算式 2 / 20');
 await box.getByRole('button',{name:'重做本題'}).click();await box.locator('.options button').nth(await page.evaluate(()=>APCS_C_BANK.practice[1].answer)).click();
 await expect(page.locator('#review-mistakes')).toContainText('0');
 await page.reload();await page.locator('#continue-learning').click();await expect(box.locator('h2')).toContainText('C 識讀練習・算式 2 / 20');expect(errors).toEqual([]);
});
test('C exam is a separate 90 minute paper scored against the C key',async({page})=>{
 await page.goto(base+'/static/apcs.html');await page.locator('[data-start="readingC"]').click();
 await expect(page.locator('#exam-title')).toContainText('C 語言');await expect(page.locator('#timer')).toContainText(/90:00|89:5/);
 const key=await page.evaluate(()=>APCS_C_BANK.exam.map(q=>q.answer));
 for(let i=0;i<key.length;i++){await page.locator('#question-nav button').nth(i).click();await page.locator(`input[name="answer"][value="${i===0?(key[0]+1)%4:key[i]}"]`).check();if(i===5)await page.screenshot({path:'test-results/apcs-c-exam.png',fullPage:true});}
 await expect(page.locator('#question-content')).not.toContainText('Python');
 await page.locator('#finish').click();await expect(page.locator('#confirm-text')).toContainText('尚有 0 題未作答');await expect(page.locator('#confirm-text')).not.toContainText('尚未提交');
 await page.locator('#confirm-finish').click();await expect(page.locator('#result')).toContainText('29 / 30');
 await page.locator('#back').click();await expect(page.locator('[data-resume="readingC"]')).toBeVisible();await expect(page.locator('[data-resume="reading"]')).toBeHidden();
});
test('second coding paper runs for 120 minutes and grades with Python',async({page})=>{
 await page.goto(base+'/static/apcs.html');await page.locator('[data-start="coding2"]').click();
 await expect(page.locator('#exam-title')).toContainText('第 2 份');await expect(page.locator('#timer')).toContainText(/120:00|119:5/);await expect(page.locator('#question-title')).toContainText('停車費');
 await page.locator('#code').fill(await page.evaluate(()=>APCS_C_BANK.coding[0].solution));await page.locator('#submit-code').click();await page.locator('#confirm-code').click();
 await expect(page.locator('#output')).toContainText('100 / 100',{timeout:120000});
 await page.locator('#finish').click();await expect(page.locator('#confirm-text')).toContainText('另有 2 題尚未提交');await page.locator('#confirm-finish').click();await expect(page.locator('#result')).toContainText('100 / 300');
});
test('C section fits a phone screen',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/static/apcs.html');for(const s of await page.locator('#c-reading summary').all())await s.click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(page.locator('#c-reading table')).toContainText('scanf("%d", &n);');
 await page.locator('#c-reading').screenshot({path:'test-results/apcs-c-mobile.png'});
 await page.setViewportSize({width:1280,height:900});await page.locator('#c-reading').screenshot({path:'test-results/apcs-c-desktop.png'});
});
