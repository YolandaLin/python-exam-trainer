/* 官方範例練習：這裡只有題號、答案與自寫解析；題目圖片存在資料庫，登入後才讀得到。 */
const APCS_OFFICIAL = (() => {
  const pages=[1,1,1,2,3,4,5,6,7,8,9,9,10,11,12,12,13,14,15,16,17,17,18,18,19,19,20,20,21,22];
  const key='CABBADCCADBACDCDBBCDBDBCDDCCBD';
  const notes=[
    'i/2 是偶數時乘 i，奇數時乘 -i。10、8、6、4、2 依序得到 -10、8、-6、4、-2，負號有三個，乘積是 -3840。',
    '輸出可分成 1／2／3 5／4 6。i = 1 時只有 j = 0，i = 3 時有 j = 0、2，所以條件是 j < i。',
    '用 n/2 驗算：f(14) = 14 + f(7) = 14 + 7 + f(3) = 14 + 7 + 3 + 1 = 25；另兩個值也吻合。',
    '佇列中每取三個，前兩個丟掉、第三個排回尾端，直到剩一個。逐輪追蹤後留下 18。',
    '空白數 k 已正確。星號要 1、3、5、7、9，每列多 2，只要把第 12 行改成 m = m + 2。',
    '3k + 1 = 100 得 k = 33。線性搜尋從 0 數到 33 共 34 次；二分搜尋的 mid 為 49、24、36、30、33，共 5 次。',
    'temp 先保留舊的 b，再令 b = a + b，最後 a 變成舊的 b。每輪結束時 a 就是第 i 個數，所以印 a。',
    '順序是 f1(1) → f2(3) → f1(2) → f2(4)。f1 和 f2 各被呼叫兩次，說 f2 三次是錯的。',
    '先存餘數 k = i % j，再把 i 換成 j、j 換成 k。順序對調會先蓋掉還要用的值。',
    'count 依序為 10、11、12，12 % 3 是 0 不等於 4，所以變 0。if (count) 為假，走 else 得 16。',
    'n = 0 時應直接回傳 1。原條件 n >= 0 會讓 n = 0 再乘 0，所以要改成 n > 0。',
    'i 為 4、3、2、1 時要印 2、4、6、8，即 10 - 2 × i；到 1 為止、每次減 1，因此是 1、2、1。',
    'f(3) = 1 + f(4) = 2，f(2) = 3 + f(3) = 5，f(1) = 1 + f(2) = 6。g(4) 加總 6 + 5 + 2 = 13。',
    '1、1、2、3、5、8、13、21、34 是費氏數列，第 9 個是 34，所以是前兩項相加。',
    '迴圈跑滿 n 次，前半交換過的在後半又換回來，陣列恢復原狀。再由兩端往中間成對輸出，中間的 9 會印兩次。',
    '逐一代入：a < 3 得 5、a < 2 得 7、a < 1 得 9、a < 0 得 12。',
    '70～79 先符合 s > 60，被判成 D，錯 10 個；60 不符合 s > 60，落到 F，再錯 1 個。共 11 個。',
    '對中間 3×3 的每一格，數上右下左四個鄰居有幾個是 1，全部加總為 20。中心格本身是 0 或 1 都要算。',
    '第 i 列要印 6 - 2i 個星號。k 從 6 - 2i 每次減 1，到 1 為止，條件是 k > 0。',
    '任何整數除以 1 的餘數都是 0，最後那行 Change % 1 之後也沒有再用到 Change，所以 D 區多餘。',
    'G(a, x) 是 a 的 x 次方，3 的 7 次方是 2187。',
    '沒有任何元素大於 16，函式卻仍回傳最後一格 14。其他三個呼叫都得到正確結果。',
    '餘數為 0 時，除數 b 就是最大公因數；否則改求 b 和 r 的最大公因數。',
    '若所有元素都相同，p 和 q 會相等，所以 q < p 不一定成立。',
    '第 i 個輸入放到 X[(i + 2) % 10]：0 放到 X[2]，8 放到 X[0]，9 放到 X[1]。',
    '題本的選項沿用 Python 的 range 寫法，等同改 for 的起點、終點和間隔。range(5, 100, 5) 是 5 到 95，只有 19 次。',
    'while 結束後 a ≥ 10。若 a 是 10 或 11 會再加 2，變成 12 或 13，所以 a <= 11 永遠不成立。',
    '外兩層共 n(n+1)/2 次，最內層 k 每次加倍，執行 ⌊log2 n⌋ + 1 次，兩者相乘。',
    '最小值只在 else if 檢查。資料由小到大時每次都走 if，N 停在 101，所以 80、90、100 能測出錯誤。',
    'a[i] 是 1 到 i 的總和，a[50] - a[30] 就是 31 加到 50，等於 810。'
  ];
  const readingOfficial=pages.map((page,i)=>({title:`官方 C 題本範例第 ${i+1} 題`,images:[`/api/official/c/${page}`],prompt:`請看圖片中的第 ${i+1} 題，再選答案。`,options:['A 選項','B 選項','C 選項','D 選項'],answer:'ABCD'.indexOf(key[i]),explanation:notes[i]}));
  const codingOfficial=[
    {title:'第 1 題：七言對聯',images:[1,2],samples:[['1\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0','None']],tests:[['1\n0 1 0 0 0 1 1\n1 0 1 1 1 0 0','None'],['1\n0 1 0 1 0 1 1\n1 0 1 0 1 0 0','A'],['1\n0 1 0 0 0 1 0\n1 0 1 1 1 0 0','B'],['2\n0 1 0 0 0 1 1\n0 1 0 0 0 1 0\n1 1 1 1 1 1 0\n1 1 1 1 1 1 1','C\nABC'],['2\n1 0 0 1 0 0 1\n1 1 1 0 0 1 1\n0 0 0 0 0 1 1\n0 1 1 0 0 1 0','B\nAC']],
     solution:"n = int(input())\nfor _ in range(n):\n    a = list(map(int, input().split()))\n    b = list(map(int, input().split()))\n    bad = ''\n    if any(x[1] == x[3] or x[1] != x[5] for x in (a, b)):\n        bad += 'A'\n    if a[6] != 1 or b[6] != 0:\n        bad += 'B'\n    if any(a[i] == b[i] for i in (1, 3, 5)):\n        bad += 'C'\n    print(bad or 'None')",
     explanation:'第 2、4、6、7 個字的索引是 1、3、5、6。三條規則各用一個 if，規則 A 要兩句都檢查，同一規則只輸出一次。'},
    {title:'第 2 題：裝飲料',images:[3,4],samples:[['2\n2 4 5 5\n12 40','4']],tests:[['1\n2 4 5 5\n12','3'],['2\n2 4 5 5\n12 40','4'],['3\n1 2 3 4\n3 8 100','3'],['1\n5 10 10 10\n5000','20'],['2\n3 5 4 6\n9 27','3']],
     solution:"n = int(input())\nw1, w2, h1, h2 = map(int, input().split())\nwater = height = best = 0\nfor v in map(int, input().split()):\n    water += v\n    low = w1 * w1 * h1\n    if water <= low:\n        now = water // (w1 * w1)\n    else:\n        now = min(h1 + h2, h1 + (water - low) // (w2 * w2))\n    best = max(best, now - height)\n    height = now\nprint(best)",
     explanation:'累計總水量，算出目前高度，再減前一次的高度。先判斷水有沒有超過下層，並用 min 限制在杯子總高度。'},
    {title:'第 3 題：遊戲選角',images:[5,6],samples:[['3\n9 1\n1 8\n7 7','9 1']],tests:[['3\n9 1\n1 8\n7 7','9 1'],['3\n1 1\n2 2\n3 3','2 2'],['4\n100 100\n1 1\n99 100\n50 50','99 100'],['5\n3 4\n5 1\n2 2\n6 1\n1 1','5 1'],['3\n10 1\n1 2\n3 9','3 9']],
     solution:"n = int(input())\nroles = []\nfor _ in range(n):\n    a, d = map(int, input().split())\n    roles.append((a * a + d * d, a, d))\nroles.sort()\nprint(roles[-2][1], roles[-2][2])",
     explanation:'把平方和放在 tuple 最前面，排序後倒數第二個就是答案。題目保證能力值不同，不必處理同分。'}
  ].map(q=>({...q,images:q.images.map(p=>`/api/official/coding/${p}`),description:'題目、輸入與輸出格式請看圖片。',input:'依圖片說明。',output:'依圖片說明。'}));
  return {readingOfficial,codingOfficial};
})();
if (typeof module !== 'undefined') module.exports = APCS_OFFICIAL;
if (typeof document !== 'undefined') (async () => {
  const $=id=>document.getElementById(id);let token='';try{token=localStorage.getItem('pet_token')||'';}catch{}
  const headers={Authorization:`Bearer ${token}`};
  async function refresh(){
    try{const r=await fetch('/api/official');if(!r.ok)return;const s=await r.json();
      $('official').hidden=!(s.ready||s.admin);$('official-cards').hidden=!s.ready;$('official-admin').hidden=!s.admin;
      $('official-status').textContent=s.ready?'題本已上傳。':`已上傳 ${s.pages} / ${s.total} 頁，傳完後才會顯示練習。`;
    }catch{/* 沒有後端（離線測試）時不顯示本區 */}
  }
  $('official-files').onchange=async e=>{
    let done=0;const files=[...e.target.files];
    for(const f of files){const m=f.name.match(/^(c|coding)-(\d+)\.png$/);if(!m){$('official-status').textContent=`檔名不符：${f.name}`;return;}
      const r=await fetch(`/api/admin/official/${m[1]}/${Number(m[2])}`,{method:'PUT',headers:{...headers,'Content-Type':'image/png'},body:f});
      if(!r.ok){$('official-status').textContent=`${f.name} 上傳失敗：${(await r.json().catch(()=>({}))).detail||r.status}`;return;}
      $('official-status').textContent=`上傳中 ${++done} / ${files.length}`;}
    await refresh();
  };
  $('new-user').onsubmit=async e=>{e.preventDefault();const f=e.target;
    const r=await fetch('/api/admin/users',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({username:f.username.value.trim(),display_name:f.display_name.value.trim(),password:f.password.value})});
    const b=await r.json().catch(()=>({}));$('new-user-status').textContent=r.ok?`已建立帳號 ${b.username}`:(typeof b.detail==='string'?b.detail:'建立失敗：帳號需 3～40 個英數字，密碼至少 8 碼。');if(r.ok)f.reset();};
  refresh();
})();
