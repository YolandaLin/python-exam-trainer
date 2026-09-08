(() => {
 const $=id=>document.getElementById(id),B=window.APCS_LEARNING || (typeof APCS_LEARNING!=='undefined'?APCS_LEARNING:null);
 let profile='個人練習',progress={units:{},mixed:0},active=null;
 const memory=new Map();
 const key=p=>`apcs-learning-v1:${encodeURIComponent(p)}`;
 const read=p=>{try{return JSON.parse(localStorage.getItem(key(p)))||memory.get(p)||{units:{},mixed:0};}catch{return memory.get(p)||{units:{},mixed:0};}};
 const coreReady=p=>B && B.units.every(u=>(p.units?.[u.id]?.best||0)>=4);
 const ready=p=>{const data=read(p);return !!(coreReady(data)&&data.mixed>=8);};
 window.ApcsLearning={ready};
 function save(){memory.set(profile,progress);try{localStorage.setItem(key(profile),JSON.stringify(progress));}catch{$('gate-status').textContent='儲存失敗：本次頁面可繼續學習，重新整理將無法保留達標紀錄。';}}
 const el=(tag,value,cls)=>{const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;return n;};
 function refresh(){
  if(!B){$('gate-status').textContent='學習題庫尚未載入，請重新整理。';document.querySelectorAll('[data-start],[data-resume]').forEach(b=>b.disabled=true);return;}
  const unlocked=ready(profile),passed=B.units.filter(u=>(progress.units[u.id]?.best||0)>=4).length;
  $('gate-status').textContent=`${profile} · 核心達標 ${passed} / 5 · 混合驗收 ${progress.mixed||0} / 10 · ${unlocked?'已解鎖綜合題庫與限時模擬':'先完成下方學習與檢查'}`;
  $('unit-list').replaceChildren(...B.units.map(u=>{const card=el('article','','unit-card');card.append(el('h3',u.title),el('p',u.summary),el('p',`熟練度（最佳檢查）：${(progress.units[u.id]?.best||0)*20}%${progress.units[u.id]?.latest!==undefined?` · 最近 ${progress.units[u.id].latest}/5`:''}`));const b=el('button','學習／單元檢查','secondary');b.onclick=()=>lesson(u);card.append(b);return card;}));
  $('mixed-check').disabled=!coreReady(progress);$('practice-bank').disabled=!unlocked;document.querySelectorAll('[data-start],[data-resume]').forEach(b=>{b.disabled=!unlocked;b.title=unlocked?'':'先通過五核心單元與混合驗收';});
 }
 function panel(){const box=$('learning-workspace');box.hidden=false;box.replaceChildren();const back=el('button','收起學習區','secondary');back.onclick=()=>{box.hidden=true;active=null;};box.append(back);return box;}
 function lesson(unit){active=null;const box=panel();box.append(el('h2',unit.title));unit.lesson.forEach(p=>box.append(el('p',p)));box.append(el('pre',unit.example),el('p',unit.explanation));const start=el('button','開始單元檢查（5 題）');start.onclick=()=>quiz('unit',unit.questions,unit);box.append(start);box.scrollIntoView({behavior:'smooth',block:'start'});}
 function quiz(mode,questions,unit=null){
  active={mode,questions,unit,answers:{},done:false};const box=panel();box.append(el('h2',mode==='diagnostic'?'25 題快速診斷':mode==='mixed'?'10 題混合驗收':unit.title+'｜單元檢查'));
  box.append(el('p','請先獨立作答，完成後再看解析。答錯可以回到單元教材，重新檢查。'));
  questions.forEach((q,i)=>{const block=el('section','','learning-question');block.append(el('h3',`${i+1}. ${q.title}`));if(q.code)block.append(el('pre',q.code));q.options.forEach((option,j)=>{const label=el('label','','option'),radio=document.createElement('input');radio.type='radio';radio.name=`learn-${i}`;radio.value=j;radio.onchange=()=>active.answers[i]=j;label.append(radio,el('span',`${String.fromCharCode(65+j)}．${option}`));block.append(label);});box.append(block);});
  const submit=el('button','完成檢查並看解析');submit.id='learning-submit';submit.onclick=()=>{
   if(active.done)return;active.done=true;submit.disabled=true;
   const correct=questions.reduce((n,q,i)=>n+(active.answers[i]===q.answer?1:0),0);
   function record(u,score){const old=progress.units[u.id]||{best:0};progress.units[u.id]={best:Math.max(old.best,score),latest:score};}
   if(mode==='unit')record(unit,correct);
   if(mode==='mixed')progress.mixed=Math.max(progress.mixed||0,correct);
   if(mode==='diagnostic')B.units.forEach(u=>record(u,questions.reduce((n,q,i)=>n+(q.unit===u.id && active.answers[i]===q.answer?1:0),0)));
   save();refresh();box.querySelectorAll('input').forEach(n=>n.disabled=true);
   const summary=el('p',`本次答對 ${correct} / ${questions.length} 題。${mode==='diagnostic'?'請查看上方各單元熟練度；五單元達標後再做混合驗收。':correct>=(mode==='mixed'?8:4)?'已達標。':'尚未達標，請訂正後再試。'}`,'notice');summary.id='learning-result';submit.after(summary);
   box.querySelectorAll('.learning-question').forEach((block,i)=>{const q=questions[i];const topic=B.units.find(u=>u.id===(q.unit||unit?.id));if(topic)block.append(el('p','主題：'+topic.title));block.append(el('p',`${active.answers[i]===q.answer?'✓ 正確':'✗ 需訂正'} · 正確答案 ${String.fromCharCode(65+q.answer)}：${q.explanation}`,'explanation'));});
   const retry=el('button','重新檢查','secondary');retry.onclick=()=>quiz(mode,questions,unit);summary.after(retry);if(unit){const reread=el('button','回看本單元教材','secondary');reread.onclick=()=>lesson(unit);retry.after(reread);}summary.scrollIntoView({block:'center'});
  };box.append(submit);box.scrollIntoView({block:'start'});
 }
 function practice(){if(!ready(profile))return;let i=0;function show(){const box=panel(),q=APCS_BANK.reading[i];box.append(el('h2',`綜合題庫 ${i+1} / 30｜${q.title}`),el('p','不限時練習，選擇答案後顯示解析。此區與限時識讀模擬共用原創題庫；看過題目後的模考分數可能偏高。'),el('pre',q.code));const options=el('div','','options');q.options.forEach((answer,j)=>{const b=el('button',`${String.fromCharCode(65+j)}．${answer}`,'secondary');b.onclick=()=>{options.querySelectorAll('button').forEach(n=>n.disabled=true);box.append(el('p',`${j===q.answer?'答對了':'需要訂正'}。正確答案 ${String.fromCharCode(65+q.answer)}。${q.explanation}`,'explanation'));};options.append(b);});box.append(options);const row=el('div','','actions'),prev=el('button','上一題','secondary'),next=el('button','下一題','secondary');prev.disabled=i===0;next.disabled=i===29;prev.onclick=()=>{i--;show();};next.onclick=()=>{i++;show();};row.append(prev,next);box.append(row);}show();}
 $('diagnostic').onclick=()=>quiz('diagnostic',B.units.flatMap(u=>u.questions.map(q=>({...q,unit:u.id}))));
 $('mixed-check').onclick=()=>{if(coreReady(progress))quiz('mixed',B.review);};$('practice-bank').onclick=practice;
 function load(p){profile=p;progress=read(p);progress.units ||= {};active=null;$('learning-workspace').hidden=true;refresh();}
 window.addEventListener('apcs-profile-changed',e=>load(e.detail));try{profile=localStorage.getItem('apcs-profile')||profile;}catch{}load(profile);
})();
