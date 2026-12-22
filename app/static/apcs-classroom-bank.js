/* Original lessons, checkpoints, practice and test data; historical problem linked separately. */
(function (root) {
  const question = (id, title, options, answer, explanation, code = '') => ({id, title, options, answer, explanation, code});
  const cycleSolution = `n = int(input())
friends = list(map(int, input().split()))
visited = [False] * n
groups = 0
for start in range(n):
    if visited[start]:
        continue
    groups += 1
    current = start
    while not visited[current]:
        visited[current] = True
        current = friends[current]
print(groups)`;
  const longestSolution = `n = int(input())
next_stop = list(map(int, input().split()))
visited = [False] * n
longest = 0
for start in range(n):
    if visited[start]:
        continue
    length = 0
    current = start
    while not visited[current]:
        visited[current] = True
        length += 1
        current = next_stop[current]
    longest = max(longest, length)
print(longest)`;
  const permutations = [
    [[0], 1, 1], [[0, 1, 2, 3], 4, 1], [[1, 0, 3, 2, 5, 4], 3, 2],
    [[1, 0, 2, 4, 3], 3, 2], [[1, 2, 3, 4, 0], 1, 5],
    [[0, 2, 3, 1, 5, 4], 3, 3], [[2, 3, 0, 1], 2, 2],
    [Array.from({length: 1000}, (_, i) => i), 1000, 1],
    [Array.from({length: 50000}, (_, i) => (i + 1) % 50000), 1, 50000]
  ];
  const cycleTests = column => permutations.map(([p, ...answers]) => [`${p.length}\n${p.join(' ')}`, String(answers[column])]);
  const B = {
    version: 1,
    sources: {
      classroom: {title: '師大 APCS 線上解題教室', url: 'https://sites.google.com/gapps.ntnu.edu.tw/ntnucsie-highschool/首頁/程式設計/apcs線上解題教室', author: '楊喻文', checked: '2026-10-13', type: '外部教學'},
      problem: {title: 'ZeroJudge c291：2017 年 3 月小群體', url: 'https://zerojudge.tw/ShowProblem?problemid=c291', type: '第三方歷年題目入口'},
      pdf: {title: '官方歷年題本 PDF', url: 'https://apcs.csie.ntnu.edu.tw/wp-content/uploads/2018/12/1060304APCSImplementation.pdf', type: '官方歷年題本連結'}
    },
    lessons: [
      {
        id: 'list-index', title: '先備 A：串列與索引', concepts: ['串列', '索引', '讀取整數'],
        body: [
          '一行有好幾個整數時，list(map(int, input().split())) 可以把它們讀成整數串列。例如輸入 8 3 6，會得到 [8, 3, 6]。先用 split 分開文字，再轉成整數，最後收進 list。',
          '串列的位置從 0 開始。三個值的位置是 0、1、2，所以 values[0] 是 8，values[2] 是 6。位置不是裡面的數字：values[1] 是 3，不能把索引 1 當成答案。',
          'friends[i] 可以用來記錄編號 i 指向誰。例如 friends = [1, 0, 2]，friends[0] 是 1，意思是 0 的好友是 1；再看 friends[1] 是 0，就回到原來的 0。',
          '如果有 n 個值，這一課只使用 0 到 n - 1 的非負索引。Python 也接受部分負索引，但那是從尾端取值；本課的編號不使用負數。values[n] 已經超過最後一格，會出現 IndexError。'
        ],
        example: 'values = [8, 3, 6]\nprint(values[0])\nprint(values[2])',
        explanation: '依序輸出 8 和 6。請先用手指出位置，再看程式結果。',
        questions: [
          question('list-1', '串列第一個位置是幾？', ['0', '1', '由輸入決定', '-1'], 0, '非負索引從 0 開始。'),
          question('list-2', '這段程式輸出什麼？', ['1', '8', '3', '6'], 2, '索引 1 是第二格，存的是 3。', 'values = [8, 3, 6]\nprint(values[1])'),
          question('list-3', '三格串列的非負合法索引有哪些？', ['1、2、3', '0、1、2、3', '只有 0', '0、1、2'], 3, '最後一格的索引是長度減 1。'),
          question('list-4', '執行後輸出什麼？', ['0', '1', '2', 'IndexError'], 0, 'friends[0] 是 1，再取 friends[1] 得到 0。', 'friends = [1, 0, 2]\nprint(friends[friends[0]])'),
          question('list-5', '哪一種讀法會得到整數串列？', ['input()', 'input().split()', 'list(map(int, input().split()))', 'int(input().split())'], 2, 'split 得到文字，map(int, ...) 轉成整數，list 收集結果。')
        ], exercises: ['list-guided', 'list-independent']
      },
      {
        id: 'while-visited', title: '先備 B：while 與走訪標記', concepts: ['while', '布林串列', '狀態更新'],
        body: [
          'for 適合依序查看每一個編號；while 適合「只要某個條件還成立，就繼續」。走訪一條路線時，我們用 current 保存目前在哪裡，用 current = friends[current] 移動到下一站。',
          'visited = [False] * n 建立 n 個尚未走訪的標記。走到某一站，就把 visited[current] 設成 True。這是另外一份紀錄，不會改變 friends 裡的路線。',
          'while not visited[current] 表示目前這站還沒走過就繼續。每一輪先標記，再移動。當移動到已走過的位置，下一次條件判斷就會停止。忘記標記可能一直繞圈；標記後卻忘記移動，則會停在原地，漏掉後續位置。',
          '這裡的路線資料是排列：每個編號恰好出現一次。它會形成一個或多個循環。先從某站走完一個循環，再從另一個尚未走訪的站開始，就不會重複處理同一組站點。'
        ],
        example: 'friends = [1, 0, 2]\nvisited = [False] * 3\ncurrent = 0\nwhile not visited[current]:\n    visited[current] = True\n    current = friends[current]\nprint(visited)',
        explanation: '走過 0、1，再回到已標記的 0，所以輸出 [True, True, False]。2 還沒走過。',
        questions: [
          question('visited-1', 'False 在 visited 中代表什麼？', ['這個人不存在', '尚未走訪', '程式錯誤', '已走訪'], 1, 'False 是尚未處理，True 是已走訪。'),
          question('visited-2', 'current = friends[current] 的作用是什麼？', ['群體數加 1', '刪除好友', '移動到下一個位置', '讓 current 永遠等於 0'], 2, '用目前位置取得下一站，再更新目前位置。'),
          question('visited-3', '從 0 出發，哪些位置被走訪？', ['只有 0', '0、1', '0、1、2', '只有 2'], 1, '0 → 1 → 0，回到已走訪的 0 就停止。', 'friends = [1, 0, 2]'),
          question('visited-4', '哪個條件表示「目前還沒走過就繼續」？', ['while visited[current]:', 'while current == 0:', 'while True:', 'while not visited[current]:'], 3, 'not False 是 True，已走訪變 True 後，not True 是 False。'),
          question('visited-5', '忘記更新 current 可能發生什麼事？', ['一定走完全部路線', '自動移動', '可能提前停止，漏掉其他位置', 'Python 一定補上更新'], 2, '若先標記卻沒移動，下次判斷會停在同一站，漏掉後續位置。')
        ], exercises: ['visited-guided', 'visited-independent']
      }
    ],
    case: {
      id: 'small-groups', title: '小群體：沿著好友關係找循環', friends: [1, 0, 2, 4, 3],
      steps: ['看懂題目', '手算範例', '形成步驟', '寫出程式', '測試與訂正', '獨立挑戰'],
      intro: [
        '先把每個人的好友看成一支箭頭。這個案例要練習：從一個人出發，沿著箭頭走，找出總共有幾個分開的循環。',
        '有 n 個人，編號是 0 到 n - 1。輸入列出每個編號的好友，且所有好友編號恰好各出現一次；自己的好友可以是自己。這個限制讓每個人恰好屬於一個循環。',
        '先手算，再設計程式。這裡是本站自寫導讀與自建練習，歷年原題請看來源連結。不要依舊制第二題的題號判斷現行測驗難度。'
      ],
      questions: [
        question('groups-1', '這個案例要求輸出什麼？', ['每個人的好友', '好友編號總和', '群體數', '人數 n'], 2, '計算分開的循環有幾個。'),
        question('groups-2', '範例中，編號 2 屬於哪一個群體？', ['{0, 1}', '{2}', '{3, 4}', '不算群體'], 1, '自己的好友是自己，也形成一個循環。'),
        question('groups-3', '範例 [1, 0, 2, 4, 3] 有幾個群體？', ['1', '2', '3', '5'], 2, '{0,1}、{2}、{3,4} 共三個群體。'),
        question('groups-4', '群體數應在哪裡加 1？', ['每移動一次', '每標記一人', '每讀一個編號', '開始走訪新的未處理群體時'], 3, '一個群體可能有很多人，開始一次才計數一次。'),
        question('groups-5', '為何外層遇到已走訪的人要跳過？', ['避免重複計算同一個群體', '因為不能有朋友', '讓輸出更長', '避免讀取輸入'], 0, '同一個循環的成員已在第一次走訪全部標記。')
      ], guided: 'groups-guided', independent: 'route-independent'
    },
    exercises: {
      'list-guided': {
        id: 'list-guided', role: 'guided', title: '取出指定位置的號碼', lesson: 'list-index',
        description: '讀入一串整數與一個位置，印出該位置的數字。位置從 0 起算。',
        input: '第一行 n（1 ≤ n ≤ 1000）；第二行 n 個整數（-10000 到 10000）；第三行索引 k（0 ≤ k < n）。', output: '輸出一個整數。',
        samples: [['3\n8 3 6\n1', '3']], tests: [['1\n-5\n0', '-5'], ['3\n8 3 6\n0', '8'], ['3\n8 3 6\n2', '6'], ['4\n0 -9 7 0\n1', '-9'], ['2\n0 4\n0', '0'], ['2\n-10000 10000\n1', '10000']],
        starter: 'n = int(input())\n# TODO：把第二行讀成整數串列\nk = int(input())\n# TODO：輸出索引 k 的值\n',
        hints: ['想想題目要取的是位置，還是位置裡的數字。', '用 list(map(int, input().split())) 讀取串列。', '讀完 k 後，使用 values[k]。', 'values = list(map(int, input().split()))\n# 讀入 k 後：\nprint(values[k])'],
        solution: 'n = int(input())\nvalues = list(map(int, input().split()))\nk = int(input())\nprint(values[k])', explanation: '讀取 n、資料與位置。values[k] 取出位置 k 的數字，不是輸出 k 本身。'
      },
      'list-independent': {
        id: 'list-independent', role: 'independent', title: '兩個座位的分數差', lesson: 'list-index',
        description: '一排座位各有一個整數分數。請輸出指定兩個座位的分數差，先取座位 a 的分數，再減去座位 b 的分數。',
        input: '第一行 n（1 ≤ n ≤ 1000）；第二行 n 個整數分數（-10000 到 10000）；第三行 a、b（0 ≤ a,b < n，可相同）。', output: '輸出一個整數，不取絕對值。',
        samples: [['3\n10 4 8\n1 2', '-4']], tests: [['1\n9\n0 0', '0'], ['3\n10 4 8\n0 2', '2'], ['3\n10 4 8\n2 0', '-2'], ['2\n-7 3\n0 1', '-10'], ['2\n0 0\n1 0', '0'], ['2\n10000 -10000\n0 1', '20000']], starter: '',
        hints: ['題目要的是兩個座位裡的分數，不是座位編號之差。', '讀成 values 後，a、b 是兩個索引。', '計算 values[a] - values[b]，保留正負號。', 'n = int(input())\nvalues = list(map(int, input().split()))\na, b = map(int, input().split())\n# TODO：取出兩個分數相減並輸出'],
        solution: 'n = int(input())\nvalues = list(map(int, input().split()))\na, b = map(int, input().split())\nprint(values[a] - values[b])', explanation: '先讀取索引，再用索引取出分數，最後相減。同一座位相減是 0，順序交換會影響正負號。'
      },
      'visited-guided': {
        id: 'visited-guided', role: 'guided', title: '走完從 0 出發的循環', lesson: 'while-visited',
        description: '路線以排列表示。從站點 0 出發，沿下一站移動，直到再次遇到走過的站點。請計算走訪了幾個不同站點。',
        input: '第一行 n（1 ≤ n ≤ 1000）；第二行 n 個下一站編號，0 到 n - 1 恰好各出現一次。', output: '輸出從 0 出發的循環長度。',
        samples: [['3\n1 0 2', '2']], tests: [['1\n0', '1'], ['4\n0 1 2 3', '1'], ['5\n1 2 3 4 0', '5'], ['5\n1 0 2 4 3', '2'], ['4\n2 3 0 1', '2'], ['6\n1 2 0 4 5 3', '3']],
        starter: 'n = int(input())\nfriends = list(map(int, input().split()))\nvisited = [False] * n\ncurrent = 0\ncount = 0\n# TODO：尚未走訪時標記、計數、移動\n# TODO：輸出 count\n',
        hints: ['只需要走完 0 所在的循環。', 'visited[current] 表示目前是否走過。', '每輪先標記並加 1，再移動到 friends[current]。', 'while not visited[current]:\n    visited[current] = True\n    count += 1\n    current = friends[current]\nprint(count)'],
        solution: 'n = int(input())\nfriends = list(map(int, input().split()))\nvisited = [False] * n\ncurrent = 0\ncount = 0\nwhile not visited[current]:\n    visited[current] = True\n    count += 1\n    current = friends[current]\nprint(count)', explanation: '每個位置只標記一次。回到已標記的位置時 while 停止，不把起點計算兩次。'
      },
      'visited-independent': {
        id: 'visited-independent', role: 'independent', title: '循環上站點的獎勵總和', lesson: 'while-visited',
        description: '從站點 0 出發，每到一個尚未走過的站就取得該站的獎勵，直到回到走過的站。請算獎勵總和，只計算這個循環。',
        input: '第一行 n（1 ≤ n ≤ 1000）；第二行 n 個下一站編號，是 0 到 n - 1 的排列；第三行 n 個獎勵（-1000 到 1000）。', output: '輸出一個整數，可為負數。',
        samples: [['3\n1 0 2\n5 7 99', '12']], tests: [['1\n0\n-3', '-3'], ['4\n0 1 2 3\n5 7 8 9', '5'], ['3\n1 2 0\n-4 0 8', '4'], ['4\n2 3 0 1\n6 99 -7 99', '-1'], ['2\n1 0\n0 0', '0'], ['3\n1 0 2\n-1000 -1000 1000', '-2000']], starter: '',
        hints: ['站點數與獎勵總和不同，累加的是每個位置的獎勵。', '用兩個串列分別保存下一站與獎勵。', '在移動之前，加上 rewards[current]，再把目前位置標記。', 'visited = [False] * n\ncurrent = 0\ntotal = 0\nwhile not visited[current]:\n    # TODO：標記、累加獎勵、移動\n    pass'],
        solution: 'n = int(input())\nnext_stop = list(map(int, input().split()))\nrewards = list(map(int, input().split()))\nvisited = [False] * n\ncurrent = 0\ntotal = 0\nwhile not visited[current]:\n    visited[current] = True\n    total += rewards[current]\n    current = next_stop[current]\nprint(total)', explanation: '只走 0 所在的循環。初始化總和為 0，每次累加的是當前站的獎勵；正、零、負獎勵都使用相同規則。'
      },
      'groups-guided': {
        id: 'groups-guided', role: 'guided', title: '計算小群體', lesson: 'while-visited',
        description: '用串列保存每個人的好友，沿著好友關係走訪，計算分開的循環有幾個。好友是自己也算一個循環。此處為本站自寫導讀與自建測資。',
        input: '第一行 n（1 ≤ n ≤ 50000）；第二行 n 個好友編號，是 0 到 n - 1 的排列。', output: '輸出群體數，不加說明文字。',
        samples: [['5\n1 0 2 4 3', '3']], tests: cycleTests(0),
        starter: 'n = int(input())\nfriends = list(map(int, input().split()))\nvisited = [False] * n\ngroups = 0\nfor start in range(n):\n    # TODO：跳過已走訪的人\n    # TODO：新群體計數，再走訪整個循環\n    pass\nprint(groups)\n',
        hints: ['走完同一個循環後，要能認出它的每個成員都處理過了。', '建立 visited = [False] * n 保存走訪狀態。', '外層找未走訪的人，群體數加 1；內層沿好友關係標記到停止。', 'for start in range(n):\n    if visited[start]:\n        continue\n    groups += 1\n    current = start\n    while not visited[current]:\n        # TODO：先標記，再移動\n        pass'],
        solution: cycleSolution, explanation: '外層每個編號檢查一次，內層每個人最多標記一次，所以總工作量隨 n 線性增加。群體數只在開始新的循環時加 1。'
      },
      'route-independent': {
        id: 'route-independent', role: 'independent', title: '循環配送路線：找出最長路線', lesson: 'while-visited',
        description: '配送站點以排列表示下一站，形成多條循環路線。請輸出最長的一條路線包含幾個不同站點。所有路線都要檢查。',
        input: '第一行 n（1 ≤ n ≤ 50000）；第二行 n 個下一站編號，是 0 到 n - 1 的排列。', output: '輸出最長循環的長度。',
        samples: [['6\n0 2 3 1 5 4', '3']], tests: cycleTests(1), starter: '',
        hints: ['這次求的是最長路線，不是路線的數量。', '仍可用 visited 避免重走同一條路線。', '每開始一條新路線，長度設 0，走完後和目前最大值比較。', 'longest = 0\nfor start in range(n):\n    if visited[start]:\n        continue\n    length = 0\n    current = start\n    # TODO：走訪並累計 length\n    longest = max(longest, length)'],
        solution: longestSolution, explanation: '每條路線的 length 都要重新從 0 開始，longest 則保留到全部路線處理完。不能只計算 0 所在的路線。'
      }
    },
    debugging: [
      question('bug-mark', '這個版本為何會一直繞同一個循環？', ['漏了走訪標記', '少了 print', 'n 太小', '串列不能放整數'], 0, '需要在移動前設 visited[current] = True，不然繞回起點後仍是 False。', 'while not visited[current]:\n    current = friends[current]'),
      question('bug-count', '這段程式把哪個數量誤當成群體數？', ['輸入行數', '好友編號總和', '人數', '最大索引'], 2, '每標記一人就加 1，最後得到人數。groups += 1 應放在開始新群體時。', 'while not visited[current]:\n    visited[current] = True\n    groups += 1\n    current = friends[current]'),
      question('bug-move', '這段從 0 出發卻只標記 0，少了哪一步？', ['多加一個群體', '更新目前位置', '清空串列', '把 n 改成 0'], 1, '標記後要 current = friends[current]。沒有更新位置，下次判斷就停在原地，漏掉好友。', 'friends = [1, 0, 2]\nvisited = [False] * 3\ncurrent = 0\nwhile not visited[current]:\n    visited[current] = True')
    ]
  };
  root.APCS_CLASSROOM = B;
  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
