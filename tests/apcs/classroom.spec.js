const {test, expect} = require('@playwright/test');
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
let server, base;
const root = path.resolve(__dirname, '../../app/static');
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const file = path.resolve(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/static\//, ''));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (err, body) => { if (err) { res.writeHead(404).end(); return; } res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html'); res.end(body); });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); base = `http://127.0.0.1:${server.address().port}`;
});
test.afterAll(async () => { await new Promise(resolve => server.close(resolve)); });
test.beforeEach(async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message)); page.testErrors = errors;
  await page.goto(base + '/static/apcs.html');
});
test.afterEach(async ({page}) => { expect(page.testErrors).toEqual([]); });
const step = (page, label) => page.locator('.classroom-step-nav').getByRole('button', {name: label}).click();
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem(ApcsClassroomCore.key('個人練習'))));
async function fakePassingRunner(page) {
  // Isolate UI/state behavior; Python solutions are checked separately and in a real Worker test.
  await page.evaluate(() => { ApcsRunner.prototype.run = async (code, input) => {
    const q = APCS_CLASSROOM.exercises['route-independent'];
    return {output: code === 'wrong' ? 'wrong' : q.tests.find(([value]) => value === input)[1], error: ''};
  }; });
}
test('prerequisite quiz retains drafts, latest versus best, and merges classroom mistakes', async ({page}) => {
  await page.locator('#classroom-lessons').getByRole('button', {name: '閱讀與練習'}).first().click();
  await page.getByRole('button', {name: '開始觀念檢查（5 題）'}).click();
  await page.locator('input[name="classroom-list-1"][value="0"]').check();
  await page.reload(); await page.locator('#continue-learning').click();
  await expect(page.locator('input[name="classroom-list-1"][value="0"]')).toBeChecked();
  const answers = await page.evaluate(() => APCS_CLASSROOM.lessons[0].questions.map(q => [q.id, q.answer]));
  for (const [id, answer] of answers) await page.locator(`input[name="classroom-${id}"][value="${answer}"]`).check();
  await page.locator('#classroom-quiz-submit').click(); await expect(page.locator('#classroom-quiz-result')).toContainText('5 / 5');
  await page.getByRole('button', {name: '重新檢查', exact: true}).click();
  for (const [id, answer] of answers) await page.locator(`input[name="classroom-${id}"][value="${(answer + 1) % 4}"]`).check();
  await page.locator('#classroom-quiz-submit').click();
  await expect(page.locator('#classroom-quiz-result')).toContainText('最近檢查：0 / 5 · 歷史最佳：5 / 5');
  await expect(page.locator('#review-mistakes')).toHaveText('待訂正（5）');
  expect((await saved(page)).quizzes['list-index'].attempts.map(a => a.first)).toEqual([true, false]);
  await page.locator('#review-mistakes').click();
  await page.locator('#learning-workspace').getByRole('button', {name: '解題教室｜串列第一個位置是幾？'}).click();
  await expect(page.locator('#classroom-workspace')).toBeVisible(); await expect(page.locator('#learning-workspace')).toBeHidden();
});
test('hand calculation, reference trace and main continue survive reload on mobile', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844}); await page.locator('#classroom-continue').click();
  await step(page, '2. 手算範例');
  await page.locator('#classroom-hand-path').fill('1'); await page.locator('#classroom-hand-self').fill('1'); await page.locator('#classroom-hand-groups').fill('3');
  await page.getByRole('button', {name: '檢查手算'}).click(); await expect(page.locator('#classroom-hand-result')).toContainText('3 / 3');
  await page.reload(); await page.locator('#continue-learning').click(); await expect(page.locator('#classroom-hand-groups')).toHaveValue('3');
  await step(page, '3. 形成步驟'); for (let i = 0; i < 4; i++) await page.getByRole('button', {name: '追蹤下一步', exact: true}).click();
  await expect(page.locator('#classroom-trace-status')).toContainText('從 0 移動到');
  await page.reload(); await page.locator('#continue-learning').click(); await expect(page.locator('#classroom-trace-status')).toContainText('步驟 5 /');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: 'test-results/apcs-classroom-mobile.png', fullPage: true});
  const count = await page.evaluate(() => ApcsClassroomCore.trace(APCS_CLASSROOM.case.friends).length);
  for (let i = 5; i < count; i++) await page.getByRole('button', {name: '追蹤下一步', exact: true}).click();
  await expect(page.locator('#classroom-trace-status')).toContainText('共 3 個群體');
  await expect(page.getByRole('button', {name: '追蹤下一步', exact: true})).toBeDisabled();
  await page.getByRole('button', {name: '重設追蹤'}).click(); await expect(page.locator('#classroom-trace-status')).toContainText('步驟 1 /');
});
test('independent code keeps hints and answer exposure on repeat and records newest failure', async ({page}) => {
  await page.locator('#classroom-continue').click(); await step(page, '6. 獨立挑戰'); await fakePassingRunner(page);
  await page.locator('#classroom-code').fill('pass'); await page.locator('#classroom-submit').click();
  await expect(page.locator('#classroom-code-result')).toContainText('本題獨立通過');
  await page.getByRole('button', {name: '提示 2：資料表示'}).click();
  await expect(page.locator('#classroom-status')).toContainText('配送路線：提示後完成');
  await expect(page.locator('#classroom-exercise-status')).toContainText('提示後完成');
  await page.getByRole('button', {name: '查看完整解答'}).click();
  await page.reload(); await page.locator('#continue-learning').click(); await fakePassingRunner(page);
  await expect(page.locator('#classroom-code')).toHaveValue('pass'); await expect(page.locator('#classroom-workspace')).toContainText('完整解答');
  await page.locator('#classroom-submit').click(); await expect(page.locator('#classroom-code-result')).toContainText('提示後完成');
  await page.locator('#classroom-code').fill('wrong'); await page.locator('#classroom-submit').click(); await expect(page.locator('#classroom-code-result')).toContainText('實際：\nwrong');
  await expect(page.locator('#classroom-status')).toContainText('配送路線：待訂正');
  const d = (await saved(page)).exercises['route-independent'];
  expect(Object.keys(d.hints)).toEqual(['0', '1']); expect(d.solutionAt).toBeTruthy();
  expect(d.attempts.map(a => a.first)).toEqual([true, false, false]); expect(d.attempts.map(a => a.exposed)).toEqual([false, true, true]);
  await page.locator('#profile').fill('另一位同學'); await page.locator('#load-profile').click(); await page.locator('#classroom-continue').click(); await step(page, '6. 獨立挑戰');
  await expect(page.locator('#classroom-code')).toHaveValue(''); await expect(page.locator('#classroom-status')).toContainText('配送路線：尚未驗證');
});
test('infrastructure failures, profile changes and opening legacy lessons cancel without recording', async ({page}) => {
  await page.locator('#classroom-continue').click(); await step(page, '4. 寫出程式'); await page.locator('#classroom-code').fill('print(3)');
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({infrastructure: true, error: 'offline'}); });
  await page.locator('#classroom-submit').click(); await expect(page.locator('#classroom-code-result')).toContainText('未計入作答');
  expect((await saved(page)).exercises['groups-guided'].attempts).toEqual([]);
  await page.evaluate(() => { ApcsRunner.prototype.run = () => new Promise(resolve => { window.finishClassroom = resolve; }); });
  await page.locator('#classroom-submit').click();
  await page.locator('#profile').fill('B'); await page.locator('#load-profile').click();
  await page.evaluate(() => window.finishClassroom({output: '3', error: ''}));
  await expect(page.locator('#classroom-workspace')).toBeHidden(); expect((await saved(page)).exercises['groups-guided'].attempts).toEqual([]);
  await page.locator('#profile').fill('個人練習'); await page.locator('#load-profile').click(); await page.locator('#continue-learning').click();
  await page.locator('#classroom-submit').click(); await page.getByRole('button', {name: '學習／單元檢查'}).first().click();
  await page.evaluate(() => window.finishClassroom({output: '3', error: ''}));
  await expect(page.locator('#classroom-workspace')).toBeHidden(); await expect(page.locator('#learning-workspace')).toBeVisible();
  expect((await saved(page)).exercises['groups-guided'].attempts).toEqual([]);
});
test('debug exercises keep wrong answers and remove corrected items from the shared review list', async ({page}) => {
  await page.locator('#classroom-continue').click(); await step(page, '5. 測試與訂正');
  const section = page.locator('#classroom-workspace .learning-question').first();
  await section.getByRole('button', {name: '少了 print', exact: true}).click(); await expect(page.locator('#review-mistakes')).toHaveText('待訂正（1）');
  await page.reload(); await page.locator('#continue-learning').click(); await expect(section).toContainText('需訂正');
  await section.getByRole('button', {name: '重做除錯題'}).click(); await section.getByRole('button', {name: '漏了走訪標記'}).click();
  await expect(page.locator('#review-mistakes')).toHaveText('待訂正（0）'); await expect(section).toContainText('✓ 正確');
  await expect(section.getByRole('button', {name: '漏了走訪標記'})).toBeDisabled();
  expect((await saved(page)).debug['bug-mark'].attempts.map(a => a.correct)).toEqual([false, true]);
});
test('storage denial keeps classroom usable and editor keyboard indentation has an escape', async ({page}) => {
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota'); }; });
  await page.locator('#classroom-continue').click(); await step(page, '4. 寫出程式');
  await page.locator('#classroom-code').fill('if True:'); await page.locator('#classroom-code').press('End'); await page.locator('#classroom-code').press('Tab');
  await expect(page.locator('#classroom-code')).toHaveValue('if True:    '); await expect(page.locator('#classroom-save')).toContainText('儲存失敗');
  await page.locator('#classroom-code').press('Escape'); await page.locator('#classroom-code').press('Tab'); await expect(page.locator('#classroom-stdin')).toBeFocused();
  await page.getByRole('button', {name: '返回解題教室', exact: true}).click(); await page.locator('#classroom-continue').click(); await expect(page.locator('#classroom-code')).toHaveValue('if True:    ');
});
test('custom input is not a submission and IndexError points to the index lesson', async ({page}) => {
  await page.locator('#classroom-continue').click(); await step(page, '4. 寫出程式');
  await page.locator('#classroom-code').fill('print(1)'); await page.locator('#classroom-stdin').fill('1\n0');
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({output: '1\n', error: ''}); });
  await page.locator('#classroom-run').click(); await expect(page.locator('#classroom-code-result')).toHaveText('1\n');
  expect((await saved(page)).exercises['groups-guided'].attempts).toEqual([]);
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({output: '', error: 'IndexError: list index out of range'}); });
  await page.locator('#classroom-submit').click(); await expect(page.locator('#classroom-code-result')).toContainText('Python 執行錯誤');
  expect((await saved(page)).exercises['groups-guided'].attempts.length).toBe(1);
  await page.getByRole('button', {name: '回看串列與索引', exact: true}).click(); await expect(page.locator('#classroom-workspace h2')).toContainText('先備 A：串列與索引');
});
test('actual Python Worker runs the historical-case reference and distinct independent program', async ({page}) => {
  const results = await page.evaluate(async () => {
    const r = new ApcsRunner(), out = [];
    for (const id of ['groups-guided', 'route-independent']) {
      const q = APCS_CLASSROOM.exercises[id];
      for (const index of [3, 8]) out.push({id, index, result: await r.run(q.solution, q.tests[index][0]), expected: q.tests[index][1]});
    }
    return out;
  });
  for (const item of results) { expect(item.result.error).toBe(''); expect(item.result.output.trim()).toBe(item.expected); }
});
test('another tab cannot overwrite drafts or answer exposure and reloads current data when taking over', async ({page}) => {
  const other = await page.context().newPage(); await other.goto(base + '/static/apcs.html');
  await page.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'route-independent'}));
  await page.locator('#classroom-code').fill('saved by A'); await page.getByRole('button', {name: '查看完整解答', exact: true}).click();
  const original = (await saved(page)).exercises['route-independent'];
  await other.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'route-independent'}));
  await expect(other.locator('#classroom-workspace')).toBeHidden(); await expect(other.locator('#classroom-save')).toContainText('另一個分頁');
  expect((await saved(page)).exercises['route-independent'].solutionAt).toBe(original.solutionAt);
  await page.getByRole('button', {name: '返回解題教室', exact: true}).click();
  await page.evaluate(() => localStorage.setItem('apcs-learning-v1:' + encodeURIComponent('個人練習'), JSON.stringify({units: {io: {best: 5, latest: 5}}, history: [{id: 'legacy-saved'}]})));
  await other.locator('#classroom-continue').click(); await expect(other.locator('#classroom-code')).toHaveValue('saved by A');
  await fakePassingRunner(other); await other.locator('#classroom-submit').click();
  await expect(other.locator('#classroom-exercise-status')).toContainText('提示後完成');
  const after = (await saved(other)).exercises['route-independent']; expect(after.solutionAt).toBe(original.solutionAt); expect(after.attempts[0].exposed).toBe(true);
  const legacy = await other.evaluate(() => JSON.parse(localStorage.getItem('apcs-learning-v1:' + encodeURIComponent('個人練習'))));
  expect(legacy.units.io.best).toBe(5); expect(legacy.history[0].id).toBe('legacy-saved');
  await other.close();
});
test('simultaneous opens allow exactly one writer and closing it releases the profile lock', async ({page}) => {
  const other = await page.context().newPage(); await other.goto(base + '/static/apcs.html');
  await Promise.all([page.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'list-independent'})), other.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'list-independent'}))]);
  const visible = [await page.locator('#classroom-workspace').isVisible(), await other.locator('#classroom-workspace').isVisible()];
  expect(visible.filter(Boolean)).toHaveLength(1);
  const winner = visible[0] ? page : other, loser = visible[0] ? other : page;
  await winner.close(); await loser.locator('#classroom-continue').click(); await expect(loser.locator('#classroom-code')).toBeVisible();
  if (loser === other) await other.close();
});
test('25 failed submissions keep all scores without storing huge test inputs or outputs', async ({page}) => {
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({output: 'x'.repeat(100000), error: ''}); return ApcsClassroom.open({view: 'exercise', id: 'groups-guided'}); });
  await page.locator('#classroom-code').fill('print("wrong")');
  for (let n = 1; n <= 25; n++) { await page.locator('#classroom-submit').click(); await page.waitForFunction(count => document.querySelectorAll('#classroom-code-history p').length === count, n); }
  await expect(page.locator('#classroom-save')).not.toContainText('儲存失敗');
  const data = await saved(page), d = data.exercises['groups-guided'];
  expect(d.attempts).toHaveLength(25); expect(d.attemptCount).toBe(25); expect(JSON.stringify(data).length).toBeLessThan(150000);
  expect(d.attempts.every(a => a.failureCount === 9 && a.failures.length === 1 && !('input' in a.failures[0]) && a.failures[0].actual.length < 2050)).toBe(true);
  await page.reload(); await page.locator('#continue-learning').click(); await expect(page.locator('#classroom-code-history p')).toHaveCount(25);
  await expect(page.locator('#classroom-code-result')).toContainText('輸入：\n1\n0');
});
test('legacy large failures shrink on save while keeping draft and answer exposure', async ({page}) => {
  await page.evaluate(() => {
    const state = ApcsClassroomCore.create(), q = APCS_CLASSROOM.exercises['route-independent'];
    state.exercises[q.id] = {code: 'legacy draft', input: q.samples[0][0], hints: {0: 123}, solutionAt: 456,
      attempts: Array.from({length: 3}, (_, i) => ({at: i, version: 1, first: i === 0, passed: 0, total: 9, exposed: true, failures: [{index: 9, type: '輸出不符', input: q.tests[8][0], expected: '50000', actual: 'x'.repeat(100000)}]}))};
    localStorage.setItem(ApcsClassroomCore.key('個人練習'), JSON.stringify(state));
  });
  await page.reload(); await page.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'route-independent'}));
  await expect(page.locator('#classroom-code')).toHaveValue('legacy draft');
  const d = (await saved(page)).exercises['route-independent'];
  expect(d.solutionAt).toBe(456); expect(d.hints[0]).toBe(123); expect(d.attempts).toHaveLength(3); expect(d.attemptCount).toBe(3);
  expect(JSON.stringify(await saved(page)).length).toBeLessThan(15000);
});
test('NameError mentioning TITLE stays an execution error and a real timeout flag links to while', async ({page}) => {
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({output: '', error: "NameError: name 'TITLE' is not defined"}); return ApcsClassroom.open({view: 'exercise', id: 'list-independent'}); });
  await page.locator('#classroom-code').fill('print(TITLE)'); await page.locator('#classroom-submit').click();
  await expect(page.locator('#classroom-code-result')).toContainText('Python 執行錯誤'); await expect(page.locator('#classroom-code-result')).not.toContainText('執行逾時');
  await page.evaluate(() => { ApcsRunner.prototype.run = async () => ({output: '', error: 'TLE：timeout', timedOut: true}); });
  await page.locator('#classroom-submit').click(); await expect(page.locator('#classroom-code-result')).toContainText('執行逾時');
  await expect(page.getByRole('button', {name: '回看 while 與走訪標記', exact: true})).toBeVisible();
});
test('an unexpected external write pauses execution and lets the learner download the local draft', async ({page}) => {
  await page.evaluate(() => ApcsClassroom.open({view: 'exercise', id: 'groups-guided'}));
  await page.locator('#classroom-code').fill('my local draft');
  await page.evaluate(() => { ApcsRunner.prototype.run = () => new Promise(resolve => { window.pendingForeignRun = resolve; }); });
  await page.locator('#classroom-submit').click();
  const other = await page.context().newPage(); await other.goto(base + '/static/apcs.html');
  await other.evaluate(() => { const key = ApcsClassroomCore.key('個人練習'), state = JSON.parse(localStorage.getItem(key)); state.lessons.foreign = {readAt: 123}; localStorage.setItem(key, JSON.stringify(state)); });
  await expect(page.locator('#classroom-conflict')).toBeVisible(); await expect(page.locator('#classroom-workspace')).toBeHidden();
  await page.evaluate(() => window.pendingForeignRun({output: '3', error: ''}));
  expect((await saved(page)).exercises['groups-guided'].attempts).toHaveLength(0);
  const downloadEvent = page.waitForEvent('download'); await page.locator('#classroom-export-local').click();
  const download = await downloadEvent, local = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
  expect(local.exercises['groups-guided'].code).toBe('my local draft');
  await page.locator('#classroom-reload-latest').click(); await expect(page.locator('#classroom-conflict')).toBeHidden();
  expect((await saved(page)).lessons.foreign.readAt).toBe(123); await other.close();
});
