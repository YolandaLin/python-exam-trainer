(function(root) {
  const Core = {
    create(mode, now = Date.now()) {
      return {version:1, mode, startedAt:now, deadline:now + (mode.startsWith('coding') ? 120 : 90)*60000, current:0, answers:{}, flags:{}, submissions:{}, submittedAt:null};
    },
    remaining(s, now = Date.now()) { return Math.max(0, Math.ceil((s.deadline-now)/1000)); },
    locked(s, now = Date.now()) { return s.submittedAt !== null || now >= s.deadline; },
    answer(s, id, value, now = Date.now()) { if (this.locked(s,now)) return false; s.answers[id]=value; return true; },
    finish(s, now = Date.now()) { if (s.submittedAt !== null) return false; s.submittedAt = now; return true; },
    readingScore(s, bank) { return bank.reduce((score,q,i)=>score+(s.answers[i]===q.answer?1:0),0); },
    codingScore(s, count) { return Array.from({length:count},(_,i)=>((s.submissions[i]||[]).at(-1)?.score || 0)).reduce((a,b)=>a+b,0); },
    sameOutput(actual, expected) { const normalize = value => String(value).replace(/\r\n?/g, '\n').split('\n').map(line => line.replace(/[ \t]+$/g, '')).join('\n').trimEnd(); return normalize(actual) === normalize(expected); }
  };
  root.ApcsCore=Core;
  if (typeof module !== 'undefined') module.exports=Core;
})(typeof window !== 'undefined' ? window : globalThis);
