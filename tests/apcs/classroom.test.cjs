const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const B = require('../../app/static/apcs-classroom-bank');
const C = require('../../app/static/apcs-classroom-core');
const Output = require('../../app/static/apcs-core');
function run(code, input, timeout = 3000) {
  const r = spawnSync('python', ['-c', code], {input, encoding: 'utf8', timeout});
  return {ok: r.status === 0, out: r.stdout, error: r.error || r.stderr};
}
// Treat edges as undirected components instead of following cycles as the solution does.
function oracle(p) {
  const parent = p.map((_, i) => i);
  const find = x => { while (parent[x] !== x) x = parent[x]; return x; };
  p.forEach((to, from) => { parent[find(from)] = find(to); });
  const counts = new Map(); p.forEach((_, i) => { const root = find(i); counts.set(root, (counts.get(root) || 0) + 1); });
  return [counts.size, Math.max(...counts.values())];
}
test('classroom content has unique ids, valid answers, separate exercises and explicit origins', () => {
  const ids = new Set();
  const sets = [...B.lessons.map(l => l.questions), B.case.questions, B.debugging];
  for (const q of sets.flat()) {
    assert.ok(!ids.has(q.id)); ids.add(q.id);
    assert.equal(q.options.length, 4); assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    assert.ok(q.explanation.length > 10);
  }
  assert.equal(ids.size, 18); assert.equal(B.lessons.length, 2); assert.equal(B.case.steps.length, 6);
  for (const l of B.lessons) {
    assert.equal(l.questions.length, 5); assert.ok(l.body.length >= 4);
    assert.notEqual(l.exercises[0], l.exercises[1]); l.exercises.forEach(id => assert.ok(B.exercises[id]));
  }
  assert.equal(B.sources.classroom.author, '楊喻文'); assert.ok(B.sources.problem.url.endsWith('c291'));
  assert.notEqual(B.case.guided, B.case.independent);
});
test('six Python reference programs satisfy every sample and boundary including n=50000', () => {
  for (const q of Object.values(B.exercises)) {
    assert.equal(q.hints.length, 4); assert.ok(q.tests.length >= 6);
    if (q.role === 'independent') assert.equal(q.starter, '');
    for (const [input, expected] of [...q.samples, ...q.tests]) {
      const actual = run(q.solution, input);
      assert.ok(actual.ok, `${q.id}: ${actual.error}`);
      assert.ok(Output.sameOutput(actual.out, expected), `${q.id}: expected ${expected}, got ${actual.out}`);
    }
    assert.ok(q.tests.some(([, expected]) => !Output.sameOutput(expected, q.samples[0][1])), q.id + ' rejects constant sample output');
  }
});
test('cycle counts and maximum length agree with an independent component oracle', () => {
  const qs = [B.exercises['groups-guided'], B.exercises['route-independent']];
  for (const [column, q] of qs.entries()) for (const [input, expected] of q.tests) {
    const p = input.split('\n')[1].split(' ').map(Number);
    assert.equal(String(oracle(p)[column]), expected);
  }
  let seed = 713;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed; };
  for (let round = 0; round < 12; round++) {
    const p = Array.from({length: 2 + round}, (_, i) => i);
    for (let i = p.length - 1; i > 0; i--) { const j = random() % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    const expected = oracle(p), input = `${p.length}\n${p.join(' ')}`;
    qs.forEach((q, i) => { const result = run(q.solution, input); assert.ok(result.ok); assert.equal(result.out.trim(), String(expected[i])); });
  }
});
test('boundary data detects wrong index, lost signs, wrong aggregation and omitted starting index', () => {
  const pairs = [
    ['list-guided', code => code.replace('values[k]', 'k')],
    ['list-independent', code => code.replace('values[a] - values[b]', 'abs(values[a] - values[b])')],
    ['visited-independent', code => code.replace('total += rewards[current]', 'total += 1')],
    ['groups-guided', code => code.replace('range(n)', 'range(1, n)')],
    ['groups-guided', code => code.replace('groups += 1', 'groups += 0').replace('visited[current] = True', 'visited[current] = True\n        groups += 1')],
    ['groups-guided', code => code.replace('current = friends[current]', 'current = current')],
    ['route-independent', code => code.replace('longest = max(longest, length)', 'longest = length')]
  ];
  for (const [id, mutate] of pairs) {
    const q = B.exercises[id], code = mutate(q.solution); assert.notEqual(code, q.solution);
    assert.ok(q.tests.some(([input, expected]) => { const actual = run(code, input); return !actual.ok || !Output.sameOutput(actual.out, expected); }), id + ' mutation survived');
  }
  const q = B.exercises['groups-guided'];
  const loop = q.solution.replace('visited[current] = True', 'pass');
  const actual = run(loop, '1\n0', 400); assert.ok(!actual.ok); assert.ok(actual.error);
});
test('trace preserves snapshots, marks each person once, and counts all permutations through n=5', () => {
  function permutations(items) {
    if (!items.length) return [[]];
    return items.flatMap((item, i) => permutations(items.filter((_, j) => i !== j)).map(rest => [item, ...rest]));
  }
  for (let n = 1; n <= 5; n++) for (const p of permutations(Array.from({length: n}, (_, i) => i))) {
    const frames = C.trace(p);
    assert.deepEqual(frames[0].visited, Array(n).fill(false));
    assert.deepEqual(frames.at(-1).visited, Array(n).fill(true));
    assert.equal(frames.at(-1).groups, oracle(p)[0]);
    assert.equal(frames.filter(f => f.phase === 'mark').length, n);
    assert.equal(frames.filter(f => f.phase === 'group').length, oracle(p)[0]);
    assert.equal(new Set(frames.map(f => f.visited)).size, frames.length);
  }
  for (const invalid of [[], [0, 0], [1], [-1], [0.5], Array.from({length: 13}, (_, i) => i)]) assert.throws(() => C.trace(invalid));
});
test('local state is versioned, hints remain exposed and newest results determine status', () => {
  assert.notEqual(C.key('A'), C.key('B')); assert.equal(C.read('bad').version, 1);
  assert.deepEqual(C.read(JSON.stringify({version: 99})), C.create());
  assert.deepEqual(C.read(JSON.stringify({version: 1, exercises: [], hand: null})).exercises, {});
  const state = C.create(), q = B.exercises['route-independent'], d = C.exercise(state, q);
  assert.equal(d.code, ''); assert.equal(C.status(q, d), '尚未驗證');
  d.attempts.push({passed: 9, total: 9, exposed: false}); assert.equal(C.status(q, d), '本題獨立通過');
  d.hints[0] = 123; assert.equal(C.status(q, d), '提示後完成');
  const restored = C.read(JSON.stringify(state)); assert.equal(C.status(q, C.exercise(restored, q)), '提示後完成');
  d.attempts.push({passed: 0, total: 9}); assert.equal(C.status(q, d), '待訂正');
  assert.equal(C.status(B.exercises['groups-guided'], {attempts: [{passed: 9, total: 9}], hints: {}}), '引導完成');
  assert.equal(C.classify({infrastructure: true}), '載入問題'); assert.equal(C.classify({error: 'TLE', timedOut: true}), '執行逾時'); assert.equal(C.classify({error: 'IndexError'}), 'Python 執行錯誤');
});
test('only an explicit runner timeout flag classifies as timeout, even when Python mentions TITLE', () => {
  const actual = run('print(TITLE)', ''); assert.ok(!actual.ok); assert.match(actual.error, /NameError/);
  assert.equal(C.classify({error: actual.error}), 'Python 執行錯誤');
  assert.equal(C.classify({error: 'RuntimeError: TLE'}), 'Python 執行錯誤');
  assert.equal(C.classify({error: 'TLE', timedOut: true}), '執行逾時');
  assert.equal(C.classify({error: 'TLE', timedOut: true, infrastructure: true}), '載入問題');
});
test('legacy failures migrate to bounded summaries without losing drafts, hints or submission totals', () => {
  const q = B.exercises['groups-guided'], state = C.create(), d = C.exercise(state, q);
  d.code = 'my current draft'; d.hints[0] = 123; d.solutionAt = 456;
  d.attempts = Array.from({length: 20}, (_, i) => ({at: i, first: i === 0, code: 'x'.repeat(20000), passed: 0, total: 9, exposed: true, failures: [{index: 9, type: '輸出不符', input: q.tests[8][0], expected: '1', actual: 'x'.repeat(100000)}]}));
  const before = JSON.stringify(state); assert.ok(before.length > 5000000);
  const restored = C.read(before), result = restored.exercises[q.id];
  assert.equal(result.code, 'my current draft'); assert.equal(result.solutionAt, 456); assert.equal(result.hints[0], 123);
  assert.equal(result.attemptCount, 20); assert.equal(result.attempts.length, 20); assert.equal(result.attempts[0].first, true);
  assert.equal(result.attempts[0].code, undefined); assert.equal(result.attempts.at(-1).code.length, 20000);
  assert.ok(result.attempts.every(a => a.failures[0].actual.length < 2050 && !Object.hasOwn(a.failures[0], 'input') && !Object.hasOwn(a.failures[0], 'expected')));
  assert.ok(JSON.stringify(restored).length < 200000);
  assert.equal(JSON.stringify(C.compact(restored)), JSON.stringify(restored));
});
test('history limits keep the first and newest submissions, cumulative count and historical quiz best', () => {
  const state = C.create(), q = B.exercises['route-independent'], d = C.exercise(state, q);
  d.attempts = Array.from({length: 120}, (_, i) => ({at: i, first: i === 0, passed: i === 119 ? 0 : 9, total: 9, exposed: true, failures: []}));
  state.quizzes['list-index'] = {attempts: Array.from({length: 120}, (_, i) => ({at: i, score: i === 1 ? 5 : 0}))};
  C.compact(state);
  assert.equal(d.attemptCount, 120); assert.equal(d.attempts.length, 50); assert.equal(d.attempts[0].at, 0); assert.equal(d.attempts.at(-1).at, 119);
  assert.equal(C.status(q, d), '待訂正'); assert.equal(state.quizzes['list-index'].bestScore, 5);
  assert.equal(state.quizzes['list-index'].attempts.length, 50);
});
