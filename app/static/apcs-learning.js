(() => {
 const $=id=>document.getElementById(id), B=APCS_LEARNING, memory=new Map(), runner=new ApcsRunner();
 let profile='個人練習', progress, generation=0;
 const key=p=>`apcs-learning-v1:${encodeURIComponent(p)}`;
 const el=(tag,value='',cls)=>{const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;return n;};
 const button=(label,fn,cls='secondary')=>{const n=el('button',label,cls);n.onclick=fn;return n;};
 function read(p){let data;try{data=JSON.parse(localStorage.getItem(key(p)));}catch{}data=memory.get(p)||data||{};return {...data,units:data.units||{},mixed:data.mixed||0,history:data.history||[],questions:data.questions||{},drafts:data.drafts||{},coding:data.coding||{},practice:data.practice||{index:0,answers:{}}};}
 function save(){memory.set(profile,progress);try{localStorage.setItem(key(profile),JSON.stringify(progress));$('learning-save').textContent='學習紀錄已儲存在這個瀏覽器';}catch{$('learning-save').textContent='無法儲存到瀏覽器；本頁可繼續，關閉或重新整理會失去本次變更。';}}
 // Access is independent of assessment. Existing v1 achievements remain intact.
 window.ApcsLearning={ready:()=>!!B, refresh, remember:route=>{try{const latest=JSON.parse(localStorage.getItem(key(profile)));if(latest&&typeof latest==='object'&&!Array.isArray(latest))progress={...progress,...latest};}catch{}progress.resume=route;save();refresh();}};
 function unitStatus(u){const v=progress.units[u.id];if(v?.latest!==undefined&&v.latest<4)return '待複習';if(v?.best>=4)return '曾通過基礎檢查';return '尚未驗證';}
 function refresh(){
  const wrong=Object.values(progress.questions).filter(q=>!q.correct).length+(window.ApcsClassroom?.pending().length||0);
  $('today-summary').textContent=progress.resume?'接續上次的學習，或回補需要訂正的題目。':'從輸入與輸出開始，一次學一個觀念、寫一小段程式。';
  $('continue-learning').textContent=progress.resume?'繼續上次學習':'開始第一課';
  $('review-mistakes').textContent=`待訂正（${wrong}）`;
  $('gate-status').textContent=`${profile} · 學習與模考皆可自由進入。建議先完成單元檢查與獨立實作；這不是正式應試能力認證。`;
  $('unit-list').replaceChildren(...B.units.map(u=>{const c=el('article','','unit-card'),v=progress.units[u.id],ind=progress.coding[APCS_CODING_LEARNING[u.id].independent.id],last=ind?.attempts?.at(-1);c.append(el('h3',u.title),el('p',u.summary),el('p',unitStatus(u),'unit-status'),el('p',`最近檢查：${v?.latest===undefined?'尚未作答':v.latest+' / 5'} · 歷史最佳：${v?.best===undefined?'無':v.best+' / 5'}`),el('p',last?(last.passed===last.total?(last.hinted?'實作：提示後完成':'實作：本題獨立完成；延後複測尚未驗證'):'實作：需要訂正'):'實作：尚未驗證'));c.append(button('學習／單元檢查',()=>lesson(u)),button('小型實作',()=>coding(u,'guided')));return c;}));
  $('mixed-check').disabled=false;$('practice-bank').disabled=false;document.querySelectorAll('[data-start],[data-resume]').forEach(b=>{b.disabled=false;b.title='可自由練習；模考分數不代表正式成績';});
 }
 function panel(resume){generation++;runner.cancel();window.dispatchEvent(new CustomEvent('apcs-workspace-open',{detail:'learning'}));if(resume){progress.resume=resume;save();}const box=$('learning-workspace');box.hidden=false;box.replaceChildren(button('收起學習區',()=>{generation++;runner.cancel();box.hidden=true;}));return box;}
 function focusBox(box){box.scrollIntoView({block:'start'});}
 function lesson(u){const box=panel({type:'lesson',unit:u.id});box.append(el('h2',u.title));u.lesson.forEach(p=>box.append(el('p',p)));box.append(el('pre',u.example),el('p',u.explanation));const row=el('div','','actions');row.append(button('開始單元檢查（5 題）',()=>quiz('unit',u)),button('動手寫：引導實作',()=>coding(u,'guided')));box.append(row);focusBox(box);}
 function recordQuestion(id,q,answer,correct,route){const old=progress.questions[id];const entry={id,title:q.title,answer,correct,at:Date.now(),first:!old,route};progress.history.push(entry);progress.questions[id]=entry;}
 function quiz(mode,u=null,restart=false){
  const id=mode==='unit'?u.id:mode,questions=mode==='unit'?u.questions:mode==='mixed'?B.review:B.units.flatMap(unit=>unit.questions.map(q=>({...q,unit:unit.id})));
  if(restart)delete progress.drafts[id];
  const draft=progress.drafts[id] ||= {answers:{},done:false};
  const route={type:'quiz',mode,unit:u?.id};const box=panel(route);box.append(el('h2',mode==='unit'?u.title+'｜單元檢查':mode==='mixed'?'10 題混合驗收':'25 題快速診斷'),el('p','作答會自動保存。解析看過後的重答會留下紀錄，不視為新題驗收。'));
  const count=el('p','','notice');count.id='learning-answer-count';const updateCount=()=>count.textContent=`已答 ${Object.keys(draft.answers).length} / ${questions.length} 題`;updateCount();box.append(count);
  questions.forEach((q,i)=>{const block=el('section','','learning-question');block.append(el('h3',`${i+1}. ${q.title}`));if(q.code)block.append(el('pre',q.code));q.options.forEach((option,j)=>{const label=el('label','','option'),radio=document.createElement('input');radio.type='radio';radio.name=`learn-${i}`;radio.value=j;radio.checked=draft.answers[i]===j;radio.disabled=draft.done;radio.onchange=()=>{draft.answers[i]=j;save();updateCount();};label.append(radio,el('span',`${String.fromCharCode(65+j)}．${option}`));block.append(label);});if(draft.done)block.append(el('p',`${draft.answers[i]===q.answer?'✓ 正確':'✗ 需訂正'} · 正確答案 ${String.fromCharCode(65+q.answer)}：${q.explanation}`,'explanation'));box.append(block);});
  if(draft.done){const correct=questions.filter((q,i)=>draft.answers[i]===q.answer).length;const summary=el('p',`本次答對 ${correct} / ${questions.length} 題。請依錯題回看觀念，再動手寫程式。`,'notice');summary.id='learning-result';box.append(summary,button('重新檢查',()=>quiz(mode,u,true)));if(u)box.append(button('回看本單元教材',()=>lesson(u)),button('動手寫：引導實作',()=>coding(u,'guided')));}
  else{const submit=button('完成檢查並看解析',()=>{
   const missing=questions.length-Object.keys(draft.answers).length;if(missing&&!confirm(`還有 ${missing} 題未答，會記為待訂正。確定交出？`))return;
   draft.done=true;const score=qs=>qs.reduce((n,q)=>n+(draft.answers[questions.indexOf(q)]===q.answer?1:0),0);
   const record=(unit,points)=>{const old=progress.units[unit.id]||{};progress.units[unit.id]={...old,best:Math.max(old.best||0,points),latest:points,at:Date.now()};};
   if(mode==='unit')record(u,score(questions));if(mode==='diagnostic')B.units.forEach(unit=>record(unit,score(questions.filter(q=>q.unit===unit.id))));if(mode==='mixed'){progress.mixed=Math.max(progress.mixed,score(questions));progress.mixedLatest=score(questions);}
   questions.forEach((q,i)=>recordQuestion(q.id,q,draft.answers[i]??null,draft.answers[i]===q.answer,route));save();refresh();quiz(mode,u);$('learning-result').scrollIntoView({block:'center'});
  },'');submit.id='learning-submit';box.append(submit);}focusBox(box);
 }
 function practice(index,lang){
  const c=lang==='c',list=c?APCS_C_BANK.practice:APCS_BANK.reading,store=c?(progress.practiceC ||= {}):progress.practice;
  index=Math.max(0,Math.min(list.length-1,index??store.index??0));store.index=index;store.answers ||= {};
  const q=list[index],route={type:'practice',index,...(c&&{lang})},box=panel(route),a=store.answers[index];
  box.append(el('h2',`${c?`C 識讀練習・${q.topic}`:'綜合題庫'} ${index+1} / ${list.length}｜${q.title}`),el('p',c?'不限時，作答與位置自動保存。這 20 題不會出現在 C 識讀模考。':'不限時，作答與位置自動保存。本區仍與識讀模考共用題目；重做分數不代表新題能力。'),el('p',q.prompt||(c?'這段 C 程式的輸出為何？':''),'prompt'),el('pre',q.code));
  const options=el('div','','options');q.options.forEach((option,j)=>{const b=button(`${String.fromCharCode(65+j)}．${option}`,()=>{store.answers[index]=j;recordQuestion((c?'c-practice-':'reading-')+index,q,j,j===q.answer,route);save();refresh();practice(index,lang);});b.disabled=a!==undefined;options.append(b);});box.append(options);
  if(a!==undefined)box.append(el('p',`你的答案 ${String.fromCharCode(65+a)} · ${a===q.answer?'答對了':'需要訂正'}。正確答案 ${String.fromCharCode(65+q.answer)}。${q.explanation}`,'explanation'),button('重做本題',()=>{delete store.answers[index];practice(index,lang);}));
  const row=el('div','','actions'),prev=button('上一題',()=>practice(index-1,lang)),next=button('下一題',()=>practice(index+1,lang));prev.disabled=index===0;next.disabled=index===list.length-1;row.append(prev,next);box.append(row);focusBox(box);
 }
 function coding(u,stage){
  const q=APCS_CODING_LEARNING[u.id][stage],d=progress.coding[q.id] ||= {code:q.starter||'',hinted:stage==='guided',attempts:[]};const route={type:'coding',unit:u.id,stage},box=panel(route),token=generation;
  box.append(el('h2',`${u.title}｜${stage==='guided'?'引導實作':'獨立驗收'}：${q.title}`),el('p',stage==='guided'?'不限時，先依提示完成程式，再挑戰不同題目的獨立驗收。':'請從空白程式開始。需要時可以看提示，但會記為提示後作答；本題通過也不代表完整考試能力。'),el('p',q.description),el('h3','輸入格式'),el('p',q.input),el('h3','輸出格式'),el('p',q.output));
  q.samples.forEach(([input,output])=>box.append(el('h3','範例'),el('pre',`輸入\n${input}\n\n輸出\n${output}`)));
  const hint=el('p',q.hint,'notice');hint.hidden=!d.hinted;const hintButton=button('需要提示',()=>{d.hinted=true;hint.hidden=false;save();});box.append(hintButton,hint);
  const label=el('label','Python 程式（自動保存；Tab 可縮排，Esc 後 Tab 可離開編輯器）');label.htmlFor='learning-code';const editor=document.createElement('textarea');editor.id='learning-code';editor.className='editor';editor.spellcheck=false;editor.maxLength=20000;editor.value=d.code;editor.oninput=()=>{d.code=editor.value;save();};let escape=false;editor.onkeydown=e=>{if(e.key==='Escape'){escape=true;return;}if(e.key==='Tab'&&!escape){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');editor.dispatchEvent(new Event('input'));}escape=false;};box.append(label,editor);
  const result=el('pre',d.feedback||'完成後按「檢查程式」，系統會測試範例與邊界。','output');result.id='learning-code-result';result.setAttribute('role','status');
  const submit=button('檢查程式',async()=>{
   if(!editor.value.trim()){result.textContent='請先寫程式，或使用提示開始。';return;}
   const code=editor.value,hinted=d.hinted;submit.disabled=true;editor.disabled=true;hintButton.disabled=true;let passed=0,failures=[];
   try{for(const [i,[input,expected]] of q.tests.entries()){
    result.textContent=`檢查 ${i+1} / ${q.tests.length} 組測資，Python 載入可能需要一點時間…`;
    const r=await runner.run(code,input);if(token!==generation)return;
    if(r.infrastructure){result.textContent='本次未計入作答紀錄：'+r.error;return;}
    if(!r.error&&ApcsCore.sameOutput(r.output,expected))passed++;else failures.push(`測資 ${i+1}\n輸入：${input}\n預期：${expected}\n實際：${r.error||r.output||'（沒有輸出）'}`);
   }
   const attempt={at:Date.now(),passed,total:q.tests.length,hinted,first:d.attempts.length===0,code};d.attempts.push(attempt);
   d.feedback=`通過 ${passed} / ${q.tests.length} 組 · ${hinted?'引導／提示後作答':'獨立作答'} · ${attempt.first?'首次提交':'重做提交'}\n`+(failures.length?failures[0]+'\n請檢查輸入格式、等號邊界與變數更新；可回看本單元教材。':'本題已完成。請以另一題及隔日複測確認能否獨立運用。');
   recordQuestion(q.id,q,null,passed===q.tests.length,route);save();refresh();result.textContent=d.feedback;
   }catch(error){if(token===generation)result.textContent='檢查未完成，請重試：'+error.message;}finally{if(token===generation){submit.disabled=false;editor.disabled=false;hintButton.disabled=false;}}
  },'');submit.id='learning-code-submit';box.append(submit,result,button('回看本單元教材',()=>lesson(u)));
  if(stage==='guided')box.append(button('挑戰獨立驗收',()=>coding(u,'independent')));else box.append(button('返回引導實作',()=>coding(u,'guided')));
  if(d.attempts.length){box.append(el('h3','本題作答紀錄'));d.attempts.slice().reverse().forEach(a=>box.append(el('p',`${new Date(a.at).toLocaleString()} · ${a.passed}/${a.total} 組 · ${a.hinted?'有提示':'無提示'} · ${a.first?'首次':'重做'}`)));}focusBox(box);
 }
 function open(route){if(route?.type==='classroom')return window.ApcsClassroom.open(route.route);const u=B.units.find(x=>x.id===route?.unit)||B.units[0];if(route?.type==='practice')practice(route.index,route.lang);else if(route?.type==='quiz')quiz(route.mode,u);else if(route?.type==='coding')coding(u,route.stage);else lesson(u);}
 function mistakes(){const items=Object.values(progress.questions).filter(q=>!q.correct);const classroom=window.ApcsClassroom?.pending()||[];const box=panel();box.append(el('h2','待訂正題目'),el('p','這裡保留最近一次未答對的題目。訂正答對後會移出清單，歷次作答仍保留。'));if(!items.length&&!classroom.length)box.append(el('p','目前沒有待訂正紀錄；尚未作答不代表已熟練。'));items.forEach(q=>box.append(button(q.title,()=>open(q.route))));classroom.forEach(q=>box.append(button('解題教室｜'+q.title,()=>window.ApcsClassroom.open(q.route))));focusBox(box);}
 $('continue-learning').onclick=()=>open(progress.resume);$('review-mistakes').onclick=mistakes;
 $('diagnostic').onclick=()=>quiz('diagnostic');$('mixed-check').onclick=()=>quiz('mixed');$('practice-bank').onclick=()=>practice();$('practice-c').onclick=()=>practice(undefined,'c');
 function load(p){generation++;runner.cancel();profile=p;progress=read(p);$('learning-workspace').hidden=true;refresh();}
 window.addEventListener('apcs-profile-changed',e=>load(e.detail));
 window.addEventListener('apcs-workspace-open',e=>{if(e.detail==='classroom'){generation++;runner.cancel();$('learning-workspace').hidden=true;}});
 document.querySelectorAll('[data-start],[data-resume]').forEach(b=>b.addEventListener('click',()=>{generation++;runner.cancel();$('learning-workspace').hidden=true;}));
 try{profile=localStorage.getItem('apcs-profile')||profile;}catch{}load(profile);
})();
