(() => {
  const B = APCS_CLASSROOM, C = ApcsClassroomCore, $ = id => document.getElementById(id);
  const runner = new ApcsRunner(), memory = new Map(), snapshots = new Map(), dirty = new Set();
  let profile = '個人練習', state, generation = 0, lease = null, leaseRequest = null, leaseEpoch = 0, navigation = 0, baseRaw = null, conflicted = false;
  const node = (tag, value = '', cls) => {
    const n = document.createElement(tag); n.textContent = value; if (cls) n.className = cls; return n;
  };
  const button = (label, fn, cls = 'secondary') => {
    const b = node('button', label, cls); b.type = 'button'; b.onclick = fn; return b;
  };
  const link = source => {
    const a = node('a', source.title); a.href = source.url; a.target = '_blank'; a.rel = 'noopener'; return a;
  };
  function save() {
    if (!lease || conflicted) return false;
    C.compact(state);
    memory.set(profile, state);
    try {
      if (localStorage.getItem(C.key(profile)) !== baseRaw) { conflict(); return false; }
      const raw = JSON.stringify(state);
      localStorage.setItem(C.key(profile), raw); baseRaw = raw; snapshots.set(profile, raw); dirty.delete(profile);
      $('classroom-save').textContent = '解題教室進度已儲存在這個瀏覽器；不會跨裝置同步。';
    } catch {
      dirty.add(profile);
      $('classroom-save').textContent = '儲存失敗：本頁仍可練習，關閉或重新整理會失去本次變更。請先複製程式草稿。';
    }
    refresh();
    window.ApcsLearning?.refresh();
    return true;
  }
  function suspend() {
    generation++; navigation++; leaseEpoch++; runner.cancel(); $('classroom-workspace').hidden = true;
    lease?.release(); lease = null; leaseRequest = null;
  }
  function conflict() {
    dirty.add(profile); conflicted = true; suspend();
    $('classroom-conflict').hidden = false;
    $('classroom-save').textContent = '其他分頁已更新進度；本頁已暫停寫入，未儲存的資料仍保留在本頁。';
  }
  function restore(force = false) {
    let raw = null;
    try { raw = localStorage.getItem(C.key(profile)); } catch {}
    if (!force && dirty.has(profile) && memory.has(profile) && snapshots.get(profile) !== raw) { state = memory.get(profile); conflict(); return false; }
    state = !force && snapshots.get(profile) === raw && memory.has(profile) ? memory.get(profile) : C.read(raw);
    baseRaw = raw; snapshots.set(profile, raw); memory.set(profile, state);
    if (force) dirty.delete(profile);
    conflicted = false; $('classroom-conflict').hidden = true; return true;
  }
  function acquire() {
    if (lease) return Promise.resolve(true);
    if (leaseRequest) return leaseRequest;
    const currentProfile = profile, epoch = leaseEpoch;
    const request = new Promise(resolve => {
      if (!navigator.locks) { $('classroom-save').textContent = '無法啟用分頁編輯保護；請使用支援此功能的瀏覽器開啟教室。'; resolve(false); return; }
      navigator.locks.request(`apcs-classroom-edit:${encodeURIComponent(profile)}`, {ifAvailable: true}, lock => {
        if (epoch !== leaseEpoch || currentProfile !== profile) { resolve(false); return; }
        if (!lock) { $('classroom-save').textContent = '這個代號正在另一個分頁編輯。請先在該頁返回解題教室或關閉該頁，再按本頁的繼續按鈕。'; resolve(false); return; }
        return new Promise(release => { lease = {release}; resolve(true); });
      }).catch(() => { if (epoch === leaseEpoch) $('classroom-save').textContent = '分頁編輯保護無法啟動，請稍後重試。'; resolve(false); });
    });
    leaseRequest = request;
    request.then(() => { if (leaseRequest === request) leaseRequest = null; });
    return request;
  }
  function pending() {
    const items = [];
    for (const q of Object.values(B.exercises)) {
      if (C.status(q, state?.exercises[q.id]) === '待訂正') items.push({title: q.title, route: {view: 'exercise', id: q.id}});
    }
    const sets = [...B.lessons.map(l => ({id: l.id, questions: l.questions})), {id: B.case.id, questions: B.case.questions}];
    for (const set of sets) {
      const latest = state?.quizzes[set.id]?.attempts?.at(-1);
      if (latest) for (const q of set.questions) if (latest.answers[q.id] !== q.answer) {
        items.push({title: q.title, route: {view: 'quiz', quiz: set.id}});
      }
    }
    for (const q of B.debugging) {
      const latest = state?.debug[q.id]?.attempts?.at(-1);
      if (latest && !latest.correct) items.push({title: q.title, route: {view: 'case', step: 4}});
    }
    return items;
  }
  function refresh() {
    if (!state) return;
    $('classroom-continue').textContent = state.resume ? '繼續解題教室' : '開始小群體解題課';
    $('classroom-review').textContent = `教室待訂正（${pending().length}）`;
    const latest = state.quizzes[B.case.id]?.attempts?.at(-1);
    $('classroom-status').textContent = `觀念檢查：${latest ? latest.score + ' / 5' : '尚未驗證'} · 小群體：${C.status(B.exercises[B.case.guided], state.exercises[B.case.guided])} · 配送路線：${C.status(B.exercises[B.case.independent], state.exercises[B.case.independent])}`;
    $('classroom-lessons').replaceChildren(...B.lessons.map(l => {
      const card = node('article', '', 'classroom-prerequisite');
      const attempts = state.quizzes[l.id]?.attempts || [], last = attempts.at(-1);
      card.append(node('h3', l.title), node('p', l.concepts.join('、')),
        node('p', last ? `最近檢查：${last.score} / 5${last.score < 4 ? ' · 待複習' : ' · 曾通過基礎檢查'}` : '觀念尚未驗證'),
        button('閱讀與練習', () => open({view: 'lesson', lesson: l.id})));
      return card;
    }));
  }
  function panel(route) {
    generation++; runner.cancel();
    window.dispatchEvent(new CustomEvent('apcs-workspace-open', {detail: 'classroom'}));
    state.resume = route;
    const box = $('classroom-workspace'); box.hidden = false;
    box.replaceChildren(button('返回解題教室', () => { suspend(); $('classroom-hub').scrollIntoView({block: 'start'}); }));
    save();
    if (!conflicted) window.ApcsLearning?.remember({type: 'classroom', route});
    return box;
  }
  function focus(box) {
    const heading = box.querySelector('h2'); if (heading) { heading.tabIndex = -1; heading.focus({preventScroll: true}); }
    box.scrollIntoView({block: 'start'});
  }
  function lesson(id) {
    const l = B.lessons.find(x => x.id === id); if (!l) return open({view: 'case', step: 0});
    const box = panel({view: 'lesson', lesson: id});
    state.lessons[id] ||= {readAt: Date.now()}; save();
    box.append(node('h2', l.title), node('p', '已開啟教材會留下閱讀紀錄；是否理解，要再用觀念檢查與實作確認。'));
    l.body.forEach(p => box.append(node('p', p))); box.append(node('pre', l.example), node('p', l.explanation));
    const actions = node('div', '', 'actions');
    actions.append(button('開始觀念檢查（5 題）', () => quiz(id)),
      button('引導實作', () => open({view: 'exercise', id: l.exercises[0]})),
      button('獨立驗收', () => open({view: 'exercise', id: l.exercises[1]})),
      button('前往小群體解題課', () => open({view: 'case', step: 0})));
    box.append(actions); focus(box);
  }
  function quiz(id, restart = false) {
    const set = id === B.case.id ? B.case : B.lessons.find(l => l.id === id);
    if (!set) return;
    const box = panel({view: 'quiz', quiz: id});
    let d = state.quizzes[id];
    if (!d || !Array.isArray(d.attempts)) d = state.quizzes[id] = {answers: {}, attempts: [], done: false};
    if (restart) { d.answers = {}; d.done = false; }
    d.answers ||= {}; save();
    box.append(node('h2', `${set.title}｜觀念檢查`), node('p', '答案會自動保存。看過解析後的重答會留在歷史，不能當成新題驗收。'));
    const count = node('p', '', 'notice'); count.id = 'classroom-quiz-count';
    const update = () => { count.textContent = `已答 ${Object.keys(d.answers).length} / ${set.questions.length} 題`; };
    update(); box.append(count);
    set.questions.forEach((q, i) => {
      const block = node('section', '', 'learning-question'); block.append(node('h3', `${i + 1}. ${q.title}`));
      if (q.code) block.append(node('pre', q.code));
      q.options.forEach((option, value) => {
        const label = node('label', '', 'option'), radio = document.createElement('input');
        radio.type = 'radio'; radio.name = `classroom-${q.id}`; radio.value = value;
        radio.checked = d.answers[q.id] === value; radio.disabled = d.done;
        radio.onchange = () => { d.answers[q.id] = value; save(); update(); };
        label.append(radio, node('span', `${String.fromCharCode(65 + value)}．${option}`)); block.append(label);
      });
      if (d.done) block.append(node('p', `${d.answers[q.id] === q.answer ? '✓ 正確' : '✗ 需訂正'} · ${q.explanation}`, 'explanation'));
      box.append(block);
    });
    if (d.done) {
      const last = d.attempts.at(-1), best = Math.max(d.bestScore || 0, ...d.attempts.map(a => a.score));
      const result = node('p', `最近檢查：${last.score} / 5 · 歷史最佳：${best} / 5 · ${last.score >= 4 ? '曾通過基礎檢查' : '待複習'}`, 'notice');
      result.id = 'classroom-quiz-result'; box.append(result, button('重新檢查', () => quiz(id, true)));
    } else {
      const submit = button('完成檢查並看解析', () => {
        const missing = set.questions.length - Object.keys(d.answers).length;
        if (missing && !confirm(`還有 ${missing} 題未答，會記為待訂正。確定交出？`)) return;
        const score = set.questions.filter(q => d.answers[q.id] === q.answer).length;
        const first = !d.attemptCount && d.attempts.length === 0;
        d.attemptCount = Math.max(d.attemptCount || 0, d.attempts.length) + 1;
        d.attempts.push({at: Date.now(), answers: {...d.answers}, score, first, version: B.version});
        d.done = true; save(); quiz(id); $('classroom-quiz-result').scrollIntoView({block: 'center'});
      }, ''); submit.id = 'classroom-quiz-submit'; box.append(submit);
    }
    if (id === B.case.id) box.append(button('回到讀題步驟', () => open({view: 'case', step: 0})), button('繼續手算範例', () => open({view: 'case', step: 1})));
    else box.append(button('回看先備教材', () => lesson(id)), button('開始引導實作', () => open({view: 'exercise', id: set.exercises[0]})));
    if (d.attempts.length) box.append(node('p', `累計 ${d.attemptCount || d.attempts.length} 次檢查；保留首次及最近紀錄，最多 50 次。閱讀解析後請動手寫程式。`));
    focus(box);
  }
  function hand(box) {
    box.append(node('p', '這是本站自建的五人範例。先沿箭頭走，還不用寫程式。'), node('pre', '自己編號：0 1 2 3 4\n好友編號：1 0 2 4 3'));
    const relations = node('div', '', 'classroom-relations');
    B.case.friends.forEach((friend, i) => relations.append(node('span', `${i} → ${friend}`, 'classroom-relation'))); box.append(relations);
    const fields = [['path', '從 0 出發，下一位好友的編號是？', '1'], ['self', '編號 2 的好友是自己，這算幾個群體？', '1'], ['groups', '全部五人共有幾個群體？', '3']];
    fields.forEach(([id, label]) => {
      const wrap = node('div', '', 'classroom-hand-field'), lab = node('label', label), input = document.createElement('input');
      input.id = `classroom-hand-${id}`; input.type = 'text'; input.inputMode = 'numeric'; input.maxLength = 4; lab.htmlFor = input.id;
      input.value = state.hand[id] || ''; input.oninput = () => { state.hand[id] = input.value; state.hand.checked = false; save(); result.textContent = ''; };
      wrap.append(lab, input); box.append(wrap);
    });
    const result = node('p', '', 'notice'); result.id = 'classroom-hand-result'; result.setAttribute('role', 'status');
    const show = () => {
      const score = fields.filter(([id, , answer]) => (state.hand[id] || '').trim() === answer).length;
      result.textContent = `答對 ${score} / 3：0 → 1 → 0 形成 {0,1}；2 → 2 形成 {2}；3 → 4 → 3 形成 {3,4}。共 3 個群體。`;
    };
    if (state.hand.checked) show();
    box.append(button('檢查手算', () => { state.hand.checked = true; save(); show(); }), result);
  }
  function trace(box) {
    const frames = C.trace(B.case.friends), layout = node('div', '', 'classroom-trace-layout');
    const diagram = node('div', '', 'classroom-diagram'), detail = node('div'); layout.append(diagram, detail);
    box.append(node('p', '以下追蹤的是本站範例與參考演算法。你自己的程式會在下一步用測資檢查。', 'notice'), layout);
    const flow = node('ol', '', 'classroom-flow');
    const phases = [['initial', '建立 visited，群體數設 0'], ['scan', '依序檢查每個編號，已走訪就跳過'], ['group', '開始新群體，群體數加 1'], ['mark', '標記目前位置已走訪'], ['move', '移動到好友位置'], ['close', '遇到已走訪的位置就停止，返回外層']];
    phases.forEach(([, text]) => flow.append(node('li', text)));
    detail.append(node('h3', '解題流程'), flow);
    const status = node('p', '', 'notice'); status.id = 'classroom-trace-status'; status.setAttribute('role', 'status');
    const table = node('table', '', 'classroom-trace-table'); table.append(node('caption', '各編號的好友與走訪狀態'));
    const head = node('thead'), header = node('tr'); ['編號', '好友', '狀態'].forEach(text => { const th = node('th', text); th.scope = 'col'; header.append(th); });
    head.append(header); table.append(head); const body = node('tbody'); table.append(body); detail.append(status, table);
    const actions = node('div', '', 'actions');
    const prev = button('追蹤上一步', () => change(-1)), next = button('追蹤下一步', () => change(1)), reset = button('重設追蹤', () => { state.trace = 0; save(); render(); });
    actions.append(prev, next, reset); box.append(actions);
    function change(delta) { state.trace = Math.max(0, Math.min(frames.length - 1, state.trace + delta)); save(); render(); }
    function render() {
      state.trace = Math.max(0, Math.min(frames.length - 1, Number(state.trace) || 0));
      const frame = frames[state.trace];
      status.textContent = `步驟 ${state.trace + 1} / ${frames.length} · 群體數 ${frame.groups} · 目前位置 ${frame.current ?? '無'}\n${frame.message}`;
      prev.disabled = state.trace === 0; next.disabled = state.trace === frames.length - 1;
      [...flow.children].forEach((li, i) => { li.classList.toggle('active', phases[i][0] === frame.phase); if (phases[i][0] === frame.phase) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
      body.replaceChildren(...B.case.friends.map((friend, i) => {
        const row = node('tr'); row.append(node('td', String(i)), node('td', String(friend)), node('td', `${i === frame.current ? '目前位置 · ' : ''}${frame.visited[i] ? '已走訪 True' : '尚未走訪 False'}`)); return row;
      }));
      diagram.replaceChildren(drawGraph(frame));
    }
    render();
  }
  function drawGraph(frame) {
    const ns = 'http://www.w3.org/2000/svg', make = (tag, attrs) => {
      const n = document.createElementNS(ns, tag); for (const [key, value] of Object.entries(attrs || {})) n.setAttribute(key, value); return n;
    };
    const svg = make('svg', {viewBox: '0 0 320 290', role: 'img', 'aria-label': '好友關係圖：0 與 1 互指，2 指向自己，3 與 4 互指。走訪狀態另見表格。'});
    const points = [[60, 65], [245, 65], [155, 155], [60, 235], [245, 235]];
    const defs = make('defs'), marker = make('marker', {id: 'classroom-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse'});
    marker.append(make('path', {d: 'M 0 0 L 10 5 L 0 10 z', fill: '#45658a'})); defs.append(marker); svg.append(defs);
    B.case.friends.forEach((friend, i) => {
      const [x, y] = points[i], [tx, ty] = points[friend];
      const d = friend === i ? `M ${x - 18} ${y - 16} C ${x - 60} ${y - 75}, ${x + 60} ${y - 75}, ${x + 18} ${y - 17}`
        : `M ${x + Math.sign(tx - x) * 27} ${y - 9} Q ${(x + tx) / 2} ${y - 38}, ${tx - Math.sign(tx - x) * 30} ${ty - 9}`;
      svg.append(make('path', {d, stroke: '#45658a', 'stroke-width': 2, fill: 'none', 'marker-end': 'url(#classroom-arrow)'}));
    });
    points.forEach(([x, y], i) => {
      svg.append(make('circle', {cx: x, cy: y, r: 25, fill: frame.visited[i] ? '#d8efde' : '#edf2f8', stroke: i === frame.current ? '#b66a00' : '#45658a', 'stroke-width': i === frame.current ? 5 : 2}));
      const label = make('text', {x, y: y + 6, 'text-anchor': 'middle', fill: '#17283d', 'font-size': 20}); label.textContent = i; svg.append(label);
    });
    return svg;
  }
  function codePanel(box, q) {
    const d = C.exercise(state, q), token = generation, owner = state;
    box.append(node('h3', q.title), node('p', q.role === 'guided' ? '這是引導練習；通過後會標示引導完成。' : '從空白程式開始，完成不同情境的驗收。看提示或解答會留存；本題通過不代表正式應試能力。'),
      node('p', q.description), node('h3', '輸入格式'), node('p', q.input), node('h3', '輸出格式'), node('p', q.output));
    q.samples.forEach(([input, output], i) => box.append(node('h3', `範例 ${i + 1}`), node('pre', `輸入\n${input}\n\n輸出\n${output}`)));
    const currentStatus = node('p', '', 'notice'); currentStatus.id = 'classroom-exercise-status'; box.append(currentStatus);
    const updateStatus = () => { currentStatus.textContent = `目前狀態：${C.status(q, d)}。下方提交紀錄保留當次作答時是否使用提示。`; };
    const hints = node('div', '', 'classroom-hints'), hintActions = [], revealed = node('div');
    const drawHints = () => {
      updateStatus();
      revealed.replaceChildren(...q.hints.flatMap((text, i) => d.hints[i] ? [node('h4', `提示 ${i + 1}`), node('pre', text)] : []));
      if (d.solutionAt) revealed.append(node('h4', '完整解答'), node('pre', q.solution), node('p', q.explanation));
    };
    q.hints.forEach((text, i) => {
      const b = button(`提示 ${i + 1}：${['思考方向', '資料表示', '解題步驟', '程式骨架'][i]}`, () => {
        // Opening a later level exposes the earlier levels too.
        for (let level = 0; level <= i; level++) d.hints[level] ||= Date.now();
        save(); drawHints();
      }); hintActions.push(b); hints.append(b);
    });
    const solution = button('查看完整解答', () => { d.solutionAt ||= Date.now(); save(); drawHints(); }); hintActions.push(solution); hints.append(solution);
    box.append(hints, revealed); drawHints();
    const label = node('label', 'Python 程式（自動保存；Tab 縮排，Esc 後 Tab 可離開）'); label.htmlFor = 'classroom-code';
    const editor = document.createElement('textarea'); editor.id = 'classroom-code'; editor.className = 'editor'; editor.spellcheck = false; editor.maxLength = 20000; editor.value = d.code;
    editor.oninput = () => { d.code = editor.value; save(); };
    let escape = false;
    editor.onkeydown = e => { if (e.key === 'Escape') { escape = true; return; } if (e.key === 'Tab' && !escape) { e.preventDefault(); editor.setRangeText('    ', editor.selectionStart, editor.selectionEnd, 'end'); editor.dispatchEvent(new Event('input')); } escape = false; };
    const inputLabel = node('label', '自訂測試輸入（只執行，不計作提交）'); inputLabel.htmlFor = 'classroom-stdin';
    const input = document.createElement('textarea'); input.id = 'classroom-stdin'; input.className = 'stdin'; input.maxLength = 400000; input.value = d.input; input.oninput = () => { d.input = input.value; save(); };
    box.append(label, editor, inputLabel, input);
    const feedback = () => {
      const last = d.attempts.at(-1); if (!last) return '寫好程式後，可以先試跑自訂輸入，再檢查全部測資。';
      let text = `通過 ${last.passed} / ${last.total} 組 · ${C.status(q, d)}\n`;
      const first = last.failures?.[0];
      if (!first) return text + '本題已完成。請再用不同題目確認能否獨立運用；延後複測排程尚未提供。';
      const test = last.version === B.version ? q.tests[first.index - 1] : null;
      text += `${first.type} · 測資 ${first.index}\n輸入：\n${test ? C.preview(test[0], 3000) : '題目版本不同，未還原舊版輸入'}\n預期：\n${test ? test[1] : '未還原'}\n實際：\n${first.actual}\n`;
      return text + (/IndexError/.test(first.actual) ? '請對照串列長度與索引範圍，回看串列與索引教材。' : '可先檢查輸入格式、標記時機、目前位置更新與計數位置，再回看先備教材。');
    };
    const result = node('pre', feedback(), 'output'); result.id = 'classroom-code-result'; result.setAttribute('role', 'status');
    const feedbackLinks = node('div', '', 'actions');
    const drawFeedbackLinks = () => {
      feedbackLinks.replaceChildren();
      const failure = d.attempts.at(-1)?.failures?.[0];
      if (/IndexError/.test(failure?.actual || '')) feedbackLinks.append(button('回看串列與索引', () => lesson('list-index')));
      else if (failure?.type === '執行逾時') feedbackLinks.append(button('回看 while 與走訪標記', () => lesson('while-visited')));
    };
    const history = node('div'); history.id = 'classroom-code-history';
    const drawHistory = () => {
      history.replaceChildren(node('h3', '作答紀錄'));
      if (!d.attempts.length) history.append(node('p', '尚未提交。只執行自訂輸入不計入作答。'));
      else history.append(node('small', `累計 ${d.attemptCount || d.attempts.length} 次提交，保留首次及最近紀錄，最多 50 次；較舊程式碼與長輸出會整理為摘要。`));
      d.attempts.slice().reverse().forEach(a => history.append(node('p', `${new Date(a.at).toLocaleString('zh-TW')} · ${a.first ? '首次' : '重做'}提交 · ${a.passed}/${a.total} 組 · ${a.role === 'guided' ? '引導作答' : a.exposed ? '提示／解答後作答' : '無提示作答'}`)));
    };
    const run = button('執行自訂輸入', () => execute(false)), submit = button('檢查程式', () => execute(true), ''), stop = button('取消執行', () => runner.cancel());
    run.id = 'classroom-run'; submit.id = 'classroom-submit'; stop.hidden = true;
    const actions = node('div', '', 'actions'); actions.append(run, submit, stop);
    box.append(actions, result, feedbackLinks, button('回看先備教材', () => lesson(q.lesson)), history); drawHistory(); drawFeedbackLinks();
    async function execute(grading) {
      if (!editor.value.trim()) { result.textContent = '請先寫程式，或從提示開始。'; return; }
      const code = editor.value, exposed = C.exposed(d), cases = grading ? q.tests : [[input.value, '']];
      let passed = 0, failures = [];
      const active = () => token === generation && owner === state;
      const lock = busy => { run.disabled = submit.disabled = editor.disabled = input.disabled = busy; hintActions.forEach(b => { b.disabled = busy; }); stop.hidden = !busy; };
      lock(true);
      try {
        for (const [i, [stdin, expected]] of cases.entries()) {
          result.textContent = `${grading ? `檢查 ${i + 1} / ${cases.length} 組測資` : '執行自訂輸入'}，Python 首次載入可能需要一點時間…`;
          const r = await runner.run(code, stdin); if (!active()) return;
          if (r.infrastructure) { result.textContent = `本次未計入作答紀錄：${r.error}`; return; }
          if (!grading) { result.textContent = r.error ? `${C.classify(r)}\n${r.error}\n輸出：\n${r.output || '（沒有輸出）'}` : r.output || '（沒有輸出）'; return; }
          if (!r.error && ApcsCore.sameOutput(r.output, expected)) passed++;
          else failures.push({index: i + 1, type: C.classify(r), actual: C.preview(r.error || r.output || '（沒有輸出）')});
        }
        if (!active()) return;
        const attempt = {at: Date.now(), version: B.version, role: q.role, code, passed, total: cases.length, exposed, hintLevels: Object.keys(d.hints), solutionAt: d.solutionAt || null, first: !d.attemptCount && d.attempts.length === 0, failureCount: failures.length, failures: failures.slice(0, 1)};
        d.attemptCount = Math.max(d.attemptCount || 0, d.attempts.length) + 1;
        d.attempts.push(attempt);
        save(); result.textContent = feedback(); updateStatus(); drawHistory(); drawFeedbackLinks();
      } catch (error) {
        if (active()) result.textContent = `檢查未完成，本次未計入作答：${error.message}`;
      } finally { if (active()) lock(false); }
    }
  }
  function debugging(box) {
    box.append(node('h3', '找出三種常見錯誤'), node('p', '以下是刻意寫錯的範例。先判斷原因，再看解析；不用真的執行無限迴圈。'));
    B.debugging.forEach(q => {
      let d = state.debug[q.id]; if (!d || !Array.isArray(d.attempts)) d = state.debug[q.id] = {attempts: []};
      const section = node('section', '', 'learning-question'), last = d.attempts.at(-1);
      section.append(node('h4', q.title), node('pre', q.code));
      q.options.forEach((option, answer) => {
        const b = button(option, () => { d.retry = false; const first = !d.attemptCount && !d.attempts.length; d.attemptCount = Math.max(d.attemptCount || 0, d.attempts.length) + 1; d.attempts.push({at: Date.now(), answer, correct: answer === q.answer, first, version: B.version}); save(); open({view: 'case', step: 4}); });
        b.disabled = !!last && !d.retry; section.append(b);
      });
      if (last && !d.retry) section.append(node('p', `${last.correct ? '✓ 正確' : '✗ 需訂正'} · ${q.explanation}`, 'explanation'), button('重做除錯題', () => { d.retry = true; save(); open({view: 'case', step: 4}); }));
      box.append(section);
    });
  }
  function caseView(step) {
    step = Math.max(0, Math.min(5, Number(step) || 0)); const box = panel({view: 'case', step});
    box.append(node('h2', `${B.case.title}｜${step + 1}. ${B.case.steps[step]}`));
    const nav = node('nav', '', 'classroom-step-nav'); nav.setAttribute('aria-label', '解題課步驟');
    B.case.steps.forEach((name, i) => { const b = button(`${i + 1}. ${name}`, () => open({view: 'case', step: i})); if (i === step) b.setAttribute('aria-current', 'step'); nav.append(b); }); box.append(nav);
    if (step === 0) {
      B.case.intro.forEach(p => box.append(node('p', p)));
      const sources = node('p', '', 'classroom-sources'); sources.append(link(B.sources.problem), document.createTextNode(' · '), link(B.sources.classroom)); box.append(sources);
      box.append(node('p', `外部教學：${B.sources.classroom.author}。六段影片與學習單請從原課程頁查看，本站文字與練習可獨立使用。`),
        button('串列不熟，先看先備 A', () => lesson('list-index')), button('while 不熟，先看先備 B', () => lesson('while-visited')), button('讀題與追蹤檢查（5 題）', () => quiz(B.case.id)));
    } else if (step === 1) hand(box);
    else if (step === 2) trace(box);
    else if (step === 3) codePanel(box, B.exercises[B.case.guided]);
    else if (step === 4) {
      box.append(node('p', '檢查最近的程式，先看第一組失敗資料。輸出不符時，系統提供檢查方向；這些提示不代表已確定你的程式犯了哪個錯誤。'));
      codePanel(box, B.exercises[B.case.guided]); debugging(box);
    } else codePanel(box, B.exercises[B.case.independent]);
    const actions = node('div', '', 'actions classroom-bottom-nav');
    const prev = button('上一個學習步驟', () => open({view: 'case', step: step - 1})), next = button('下一個學習步驟', () => open({view: 'case', step: step + 1}));
    prev.disabled = step === 0; next.disabled = step === 5; actions.append(prev, next); box.append(actions); save(); focus(box);
  }
  function exercise(id) {
    const q = B.exercises[id]; if (!q) return;
    const box = panel({view: 'exercise', id}); box.append(node('h2', `${q.role === 'guided' ? '引導實作' : '獨立驗收'}｜${q.title}`)); codePanel(box, q);
    const l = B.lessons.find(l => l.exercises.includes(id));
    if (l) box.append(button(q.role === 'guided' ? '挑戰不同題目的獨立驗收' : '返回引導實作', () => open({view: 'exercise', id: l.exercises[q.role === 'guided' ? 1 : 0]})));
    else box.append(button('返回小群體解題課', () => open({view: 'case', step: q.role === 'guided' ? 3 : 5})));
    save(); focus(box);
  }
  function mistakes() {
    const items = pending(), box = panel({view: 'mistakes'}); box.append(node('h2', '解題教室待訂正'));
    if (!items.length) box.append(node('p', '目前沒有待訂正紀錄；尚未作答不代表熟練。'));
    items.forEach(item => box.append(button(item.title, () => open(item.route)))); focus(box);
  }
  async function open(route) {
    if (conflicted) return;
    const ticket = ++navigation, hadLease = !!lease;
    if (!await acquire() || ticket !== navigation || conflicted) return;
    if (!hadLease && !restore()) return;
    route ||= state.resume || {view: 'case', step: 0};
    if (route.view === 'lesson') lesson(route.lesson);
    else if (route.view === 'quiz') quiz(route.quiz);
    else if (route.view === 'exercise') exercise(route.id);
    else if (route.view === 'mistakes') mistakes();
    else caseView(route.step);
  }
  function load(p) {
    suspend(); profile = p; restore(); refresh(); window.ApcsLearning?.refresh();
  }
  window.ApcsClassroom = {open, pending, suspend};
  $('classroom-continue').onclick = () => open(); $('classroom-review').onclick = () => open({view: 'mistakes'});
  $('classroom-export-local').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({profile, ...state}, null, 2)], {type: 'application/json'}));
    const a = document.createElement('a'); a.href = url; a.download = 'apcs-classroom-unsaved.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('classroom-reload-latest').onclick = () => { suspend(); restore(true); refresh(); window.ApcsLearning?.refresh(); open(); };
  window.addEventListener('apcs-workspace-open', e => { if (e.detail !== 'classroom') suspend(); });
  window.addEventListener('apcs-profile-changed', e => load(e.detail));
  document.querySelectorAll('[data-start],[data-resume]').forEach(b => b.addEventListener('click', suspend));
  window.addEventListener('pagehide', suspend);
  window.addEventListener('storage', e => {
    if (e.key !== C.key(profile) && e.key !== null) return;
    let raw; try { raw = localStorage.getItem(C.key(profile)); } catch { return; }
    if (raw === baseRaw) return;
    if (lease || dirty.has(profile)) conflict();
    else { restore(); refresh(); window.ApcsLearning?.refresh(); }
  });
  try { profile = localStorage.getItem('apcs-profile') || profile; } catch {}
  load(profile);
})();
