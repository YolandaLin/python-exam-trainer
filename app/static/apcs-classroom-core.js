/* Pure classroom state and reference trace; no changes to legacy learning records. */
(function (root) {
  const Core = {
    key(profile) { return `apcs-classroom-v1:${encodeURIComponent(profile)}`; },
    create() { return {version: 1, lessons: {}, exercises: {}, quizzes: {}, debug: {}, trace: 0, hand: {}, resume: null}; },
    read(raw) {
      try {
        const value = JSON.parse(raw);
        if (!value || value.version !== 1) return this.create();
        const state = {...this.create(), ...value};
        for (const field of ['lessons', 'exercises', 'quizzes', 'debug', 'hand']) {
          if (!state[field] || typeof state[field] !== 'object' || Array.isArray(state[field])) state[field] = {};
        }
        return this.compact(state);
      } catch { return this.create(); }
    },
    exercise(state, q) {
      let d = state.exercises[q.id];
      if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
      if (!Array.isArray(d.attempts)) d.attempts = [];
      if (!d.hints || typeof d.hints !== 'object' || Array.isArray(d.hints)) d.hints = {};
      if (typeof d.code !== 'string') d.code = q.starter || '';
      if (typeof d.input !== 'string') d.input = q.samples[0][0];
      state.exercises[q.id] = d;
      return d;
    },
    exposed(d) { return !!d.solutionAt || Object.keys(d.hints).length > 0; },
    status(q, d) {
      const last = d?.attempts?.at(-1);
      if (!last) return '尚未驗證';
      if (last.passed !== last.total) return '待訂正';
      if (q.role === 'guided') return '引導完成';
      // Exposure remains relevant even when an answer is opened after a submission.
      return this.exposed(d) || last.exposed ? '提示後完成' : '本題獨立通過';
    },
    classify(result) {
      if (result.infrastructure) return '載入問題';
      if (result.timedOut === true) return '執行逾時';
      return result.error ? 'Python 執行錯誤' : '輸出不符';
    },
    preview(value, limit = 2000) {
      const text = String(value);
      if (text.length <= limit) return text;
      return text.slice(0, Math.floor(limit / 2)) + '\n（內容節錄）\n' + text.slice(-Math.floor(limit / 2));
    },
    compact(state) {
      for (const field of ['exercises', 'quizzes', 'debug']) {
        for (const d of Object.values(state[field] || {})) {
          if (!d || typeof d !== 'object' || !Array.isArray(d.attempts)) continue;
          d.attemptCount = Math.max(Number(d.attemptCount) || 0, d.attempts.length);
          if (field === 'quizzes') d.bestScore = Math.max(Number(d.bestScore) || 0, ...d.attempts.map(a => Number(a.score) || 0));
          if (d.attempts.length > 50) d.attempts = [d.attempts[0], ...d.attempts.slice(-49)];
          if (field !== 'exercises') continue;
          delete d.feedback;
          d.attempts.forEach((a, i) => {
            if (i < d.attempts.length - 5) { delete a.code; a.detailsArchived = true; }
            const failures = Array.isArray(a.failures) ? a.failures : [];
            a.failureCount = Math.max(Number(a.failureCount) || 0, failures.length);
            // Fixed inputs and expectations belong to the versioned question bank.
            a.failures = failures.slice(0, 1).map(f => ({index: f.index, type: f.type, actual: this.preview(f.actual || '（沒有輸出）')}));
          });
        }
      }
      // Leave room for other learning data even when older submissions contain large programs.
      if (JSON.stringify(state).length > 3000000) for (const d of Object.values(state.exercises)) {
        if (!Array.isArray(d?.attempts)) continue;
        d.attempts.slice(0, -1).forEach(a => {
          delete a.code; a.detailsArchived = true;
          a.failures?.forEach(f => { f.actual = this.preview(f.actual, 200); });
        });
      }
      return state;
    },
    trace(friends) {
      const n = friends.length;
      if (!n || n > 12 || new Set(friends).size !== n || friends.some(x => !Number.isInteger(x) || x < 0 || x >= n)) {
        throw new Error('追蹤範例必須是 1 到 12 人的合法排列');
      }
      const frames = [], visited = Array(n).fill(false);
      let groups = 0;
      const add = (phase, current, message) => frames.push({phase, current, groups, visited: [...visited], message});
      add('initial', null, '先把所有 visited 設成 False，群體數設成 0。');
      for (let i = 0; i < n; i++) {
        add('scan', i, `檢查編號 ${i}：${visited[i] ? '已走訪，跳過。' : '尚未走訪，可以開始新群體。'}`);
        if (visited[i]) continue;
        groups++;
        let current = i;
        add('group', current, `從 ${i} 開始第 ${groups} 個群體，群體數只在這裡加 1。`);
        while (!visited[current]) {
          visited[current] = true;
          add('mark', current, `標記 ${current} 已走訪：visited[${current}] = True。`);
          const previous = current;
          current = friends[current];
          add('move', current, `沿好友關係從 ${previous} 移動到 friends[${previous}] = ${current}。`);
        }
        add('close', current, `編號 ${current} 已走訪，停止這個群體的追蹤，回到外層檢查。`);
      }
      add('done', null, `所有人都已走訪，共 ${groups} 個群體。`);
      return frames;
    }
  };
  root.ApcsClassroomCore = Core;
  if (typeof module !== 'undefined') module.exports = Core;
})(typeof window !== 'undefined' ? window : globalThis);
