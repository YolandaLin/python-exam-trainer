/* Browser-local practice; not an official or tamper-proof examination service. */
(() => {
  const $ = id => document.getElementById(id);
  const C = ApcsCore, B = {...APCS_BANK, readingC:APCS_C_BANK.exam, coding2:APCS_C_BANK.coding, ...APCS_OFFICIAL}, runner = new ApcsRunner();
  let profile = '個人練習', state = null, busy = false;
  try { profile = localStorage.getItem('apcs-profile') || profile; } catch { $('error').textContent='瀏覽器儲存不可用，紀錄無法保留。'; }
  $('profile').value = profile;
  const key = mode => `apcs-v1:${encodeURIComponent(profile)}:${mode}`;
  const bank = () => B[state.mode];
  const reading = () => state.mode.startsWith('reading');
  const TITLES = {reading:'程式識讀模擬｜Python',readingC:'程式識讀模擬｜C 語言',coding:'程式實作模擬｜初級',coding2:'程式實作模擬｜初級 第 2 份',readingOfficial:'官方範例｜程式識讀 C 題本',codingOfficial:'官方範例｜程式實作初級'};
  const images = q => (q.images||[]).map((src,i)=>{const img=document.createElement('img');img.src=src;img.alt=`${q.title}，題目圖片 ${i+1}`;img.className='question-page';return img;});
  const text = (tag, value, cls) => { const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;return node; };
  function read(mode) { try { const s=JSON.parse(localStorage.getItem(key(mode)));return s && s.version===1 && s.mode===mode && Number.isFinite(s.deadline) && s.answers && s.flags && s.submissions ? s : null; } catch { return null; } }
  function save() { try { localStorage.setItem(key(state.mode),JSON.stringify(state));$('save-status').textContent=`已儲存 · ${profile} · ${new Date().toLocaleTimeString()}`; } catch { $('save-status').textContent='儲存失敗：請立即匯出紀錄，重新整理可能遺失作答。'; } }
  function resumes() { document.querySelectorAll('[data-resume]').forEach(b=>{b.hidden=!read(b.dataset.resume);}); }
  function enter(s) { state=s; state.current=Math.max(0,Math.min(bank().length-1,Number(state.current)||0));$('lobby').hidden=true;$('exam').hidden=false;tick();render(); }
  function finish() { if(!state || !C.finish(state)) return;runner.cancel();$('confirm-dialog').close();$('code-dialog').close();save();render(); }
  function tick() {
    if(!state) return;
    if(state.submittedAt===null && C.remaining(state)===0) finish();
    const seconds=C.remaining(state);
    $('timer').textContent=state.submittedAt!==null?'已交卷':`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
    $('timer').parentElement.classList.toggle('urgent',seconds<=300 && state.submittedAt===null);
  }
  function nav() {
    const nodes=bank().map((q,i)=>{const b=text('button',`${i+1}${state.answers[i]!==undefined && state.answers[i]!==''?' ●':''}${state.flags[i]?' ★':''}`);b.className=(i===state.current?'current ':'')+(state.answers[i]!==undefined && state.answers[i]!==''?'answered':'');b.setAttribute('aria-label',`第 ${i+1} 題${state.flags[i]?'，待檢查':''}`);if(i===state.current)b.setAttribute('aria-current','step');b.onclick=()=>{state.current=i;save();render();$('question-title').focus();};return b;});
    $('question-nav').replaceChildren(...nodes);
    const answered=Object.values(state.answers).filter(v=>v!==undefined && v!=='').length;
    $('answered-count').textContent=`已作答 ${answered} / ${bank().length} 題`;
  }
  function render() {
    const locked=state.submittedAt!==null,q=bank()[state.current];
    $('exam-title').textContent=TITLES[state.mode];$('exam-source').textContent=state.mode.endsWith('Official')?'官方題本範例 · 解析為本站自寫':'原創練習卷 · 非官方題本';
    $('exam-description').textContent=reading()?'30 題 · 90 分鐘 · 每題單選 · 本站答對題數計分，不換算正式級分':'3 題 · 120 分鐘 · 每題 100 分 · 每題以最後一次完成提交計分';
    $('finish').disabled=locked; $('flag').disabled=locked;$('flag').checked=!!state.flags[state.current];
    $('question-title').textContent=`${reading()?`第 ${state.current+1} 題：`:''}${q.title}`;
    $('question-content').replaceChildren();$('explanation').hidden=!locked;
    $('result').hidden=!locked;
    if(locked) {
      $('result').textContent=reading()?`已交卷：答對 ${C.readingScore(state,bank())} / ${bank().length} 題（${Math.round(C.readingScore(state,bank())/bank().length*100)}%）。請逐題查看解析與自己的答案。`:`已交卷：${C.codingScore(state,3)} / 300 分（本站練習分數，非正式成績）。未提交的程式不計分；每題採最後一次完成提交。`;
      $('explanation').replaceChildren(text('h3','作答解析'),text('p',q.explanation));
      if(reading()) $('explanation').prepend(text('p',`正確答案：${String.fromCharCode(65+q.answer)}．${q.options[q.answer]}；你的答案：${state.answers[state.current]===undefined?'未作答':String.fromCharCode(65+state.answers[state.current])}`));
      else $('explanation').append(text('pre',q.solution));
    }
    if(reading()) renderReading(q,locked); else renderCoding(q,locked);
    $('prev').disabled=state.current===0;$('next').disabled=state.current===bank().length-1;nav();tick();
  }
  function renderReading(q,locked) {
    const content=$('question-content');content.append(text('p',q.prompt||`依下列 ${state.mode==='readingC'?'C ':'Python 3 '}程式與題意，選出唯一正確答案。`,'prompt'),...(q.code?[text('pre',q.code)]:[]),...images(q));
    const options=text('div','','options');
    q.options.forEach((answer,i)=>{const label=text('label','','option'),radio=document.createElement('input');radio.type='radio';radio.name='answer';radio.value=i;radio.checked=state.answers[state.current]===i;radio.disabled=locked;radio.onchange=()=>{if(C.answer(state,state.current,i)){save();nav();}else tick();};label.append(radio,text('span',`${String.fromCharCode(65+i)}．${answer}`));options.append(label);});content.append(options);
  }
  function history(qid) { const list=text('ul','');(state.submissions[qid]||[]).slice().reverse().forEach(s=>list.append(text('li',`${new Date(s.at).toLocaleTimeString()} · ${s.score} / 100 分 · ${s.passed}/5 組通過${s.errors?' · '+s.errors:''}`))); if(!list.children.length)list.append(text('li','尚未提交；只執行範例不計分。'));return list; }
  function renderCoding(q,locked) {
    const content=$('question-content');
    content.append(text('p',q.description,'prompt'),...images(q),text('h3','輸入格式'),text('p',q.input),text('h3','輸出格式'),text('p',q.output));
    q.samples.forEach(([input,output],i)=>{content.append(text('h3',`範例 ${i+1}`));const row=text('div','','sample');for(const [label,value] of [['輸入',input],['輸出',output]]){const col=text('div','');col.append(text('p',label),text('pre',value));row.append(col);}content.append(row);});
    content.append(text('p','練習評測：每題 5 組測資，各 20 分；忽略行尾空白及檔尾空白，保留行數與行內空白。每組限 5 秒、輸出上限 100000 字元，均為本站設定，非官方限制。','notice'),text('h3','Python 程式'),text('p','正式系統使用桌面 IDE 編寫 .py，再上傳檔案並確認程式碼。本頁編輯與執行供備考輔助；可匯入 .py 或下載到 IDE。'));
    const editor=document.createElement('textarea');editor.id='code';editor.className='editor';editor.spellcheck=false;editor.setAttribute('aria-label','Python 程式碼');editor.value=state.answers[state.current]||'';editor.disabled=locked;editor.maxLength=100000;editor.placeholder='# 請依輸入格式讀取資料，僅輸出題目要求的答案';editor.oninput=()=>{if(C.answer(state,state.current,editor.value)){save();nav();}else{tick();}};
    const files=text('div','','actions'),file=document.createElement('input');file.type='file';file.accept='.py';file.id='import-code';file.disabled=locked;file.setAttribute('aria-label','匯入 Python 檔案');file.onchange=async()=>{const f=file.files[0],current=state.current,session=state;if(!f)return;if(!f.name.toLowerCase().endsWith('.py')||f.size>100000){$('error').textContent='請選擇不超過 100 KB 的 .py 檔案。';return;}const source=await f.text();if(state===session && C.answer(state,current,source)){save();if(state.current===current)render();}};
    const download=text('button','下載 .py','secondary');download.onclick=()=>downloadFile(`apcs-q${state.current+1}.py`,state.answers[state.current]||'','text/x-python');files.append(file,download);content.append(files,editor);
    const label=text('label','測試輸入（可自行修改）');label.htmlFor='stdin';const stdin=document.createElement('textarea');stdin.id='stdin';stdin.className='stdin';stdin.value=state.inputs?.[state.current] ?? q.samples[0][0];stdin.disabled=locked;stdin.oninput=()=>{if(C.locked(state))return tick();(state.inputs ||= {})[state.current]=stdin.value;save();};content.append(label,stdin);
    const actions=text('div','','actions'),run=text('button','執行測試輸入','secondary'),submit=text('button','提交程式');run.id='run';submit.id='submit-code';run.disabled=submit.disabled=locked||busy;run.onclick=()=>execute(false);submit.onclick=()=>{if(C.locked(state))return tick();if(!editor.value.trim()){$('error').textContent='請先輸入或匯入程式碼。';return;}$('code-preview').textContent=editor.value;$('code-dialog').showModal();};actions.append(run,submit);content.append(actions,text('pre','尚未執行','output'));
    content.lastChild.id='output';content.append(text('h3','提交紀錄（最新在上）'),history(state.current));
  }
  async function execute(grading) {
    if(busy || C.locked(state))return tick();
    const session=state,qid=state.current,q=bank()[qid],code=state.answers[qid]||'',input=$('stdin').value;
    busy=true;render();$('error').textContent='';let passed=0,errors=[],output='',infrastructure=false;
    try {
      const cases=grading?q.tests:[[input,'']];
      for(let i=0;i<cases.length;i++) {
        if(state!==session || C.locked(session))break;
        if(state.current===qid)$('output').textContent=`${grading?`評測 ${i+1}/${cases.length}`:'執行中'} · 首次 Python 載入需要網路…`;
        const result=await runner.run(code,cases[i][0]);
        if(state!==session || C.locked(session))break;
        output=result.error||result.output||'（沒有輸出）';
        if(result.infrastructure){infrastructure=true;output='本次提交未計分，保留先前成績。'+output;break;}
        if(!result.error && C.sameOutput(result.output,cases[i][1]))passed++;
        if(result.error)errors.push(result.error.includes('TLE')?'TLE':'執行或載入錯誤');
      }
      if(state===session && !C.locked(session) && grading && !infrastructure) { (state.submissions[qid] ||= []).push({at:Date.now(),score:passed*20,passed,errors:[...new Set(errors)].join('、'),code});save();output=`提交完成：${passed*20} / 100 分（${passed}/5 組通過）${errors.length?'；'+[...new Set(errors)].join('、'):''}。以本次提交取代先前分數。`; }
    } finally {busy=false;if(state===session){render();if(state.current===qid && !reading())$('output').textContent=C.locked(state)?'本次執行已停止；交卷後不能新增提交。':output;}}
  }
  function downloadFile(name,source,type) {const url=URL.createObjectURL(new Blob([source],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{if(!ApcsLearning.ready(profile))return;const old=read(b.dataset.start);if(old && !window.confirm('開始新試卷會取代此代號的同科紀錄，舊紀錄需要保留時請先匯出。確定開始？'))return;enter(C.create(b.dataset.start));save();});
  document.querySelectorAll('[data-resume]').forEach(b=>b.onclick=()=>{if(!ApcsLearning.ready(profile))return;const s=read(b.dataset.resume);if(s)enter(s);});
  $('load-profile').onclick=()=>{profile=$('profile').value.trim()||'個人練習';$('profile').value=profile;try{localStorage.setItem('apcs-profile',profile);}catch{$('error').textContent='無法記住代號；請確認瀏覽器允許儲存。';}resumes();window.dispatchEvent(new CustomEvent('apcs-profile-changed',{detail:profile}));};
  $('flag').onchange=()=>{if(C.locked(state))return tick();state.flags[state.current]=$('flag').checked;save();nav();};
  $('prev').onclick=()=>{state.current--;save();render();};$('next').onclick=()=>{state.current++;save();render();};
  $('finish').onclick=()=>{tick();if(state.submittedAt!==null)return;const n=bank().length-Object.values(state.answers).filter(x=>x!==undefined && x!=='').length;const unsubmitted=!reading()?bank().filter((_,i)=>!(state.submissions[i]||[]).length).length:0;$('confirm-text').textContent=`尚有 ${n} 題未作答，${Object.values(state.flags).filter(Boolean).length} 題標記待檢查。${!reading()?`另有 ${unsubmitted} 題尚未提交（不計分）。`:''}${busy?'正在執行的工作會取消。':''}`;$('confirm-dialog').showModal();};
  $('confirm-finish').onclick=finish;$('cancel-finish').onclick=()=>$('confirm-dialog').close();
  $('cancel-code').onclick=()=>$('code-dialog').close();$('confirm-code').onclick=()=>{$('code-dialog').close();execute(true);};
  $('back').onclick=()=>{runner.cancel();save();state=null;$('exam').hidden=true;$('lobby').hidden=false;resumes();};
  $('export').onclick=()=>downloadFile(`apcs-${state.mode}-${Date.now()}.json`,JSON.stringify({profile,...state},null,2),'application/json');
  document.addEventListener('visibilitychange',tick);window.addEventListener('focus',tick);setInterval(tick,500);resumes();
})();
