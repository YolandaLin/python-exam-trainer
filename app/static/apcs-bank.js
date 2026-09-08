const APCS_BANK = {
  "version": 1,
  "reading": [
    {
      "title": "整數除法與餘數",
      "code": "a, b = 17, 5\nprint(a // b, a % b)",
      "options": [
        "3 2",
        "3.4 2",
        "2 3",
        "4 2"
      ],
      "answer": 0,
      "explanation": "正整數使用 // 取得整數商，17 = 5 × 3 + 2，所以輸出 3 2。Python 的 / 會產生浮點數。"
    },
    {
      "title": "循序賦值",
      "code": "a, b = 3, 8\na = b\nb = a\nprint(a, b)",
      "options": [
        "8 3",
        "3 8",
        "8 8",
        "3 3"
      ],
      "answer": 2,
      "explanation": "a = b 後 a 已是 8；下一行讀到新的 a，所以兩者都是 8。若要交換，可用 a, b = b, a，或另設暫存變數。"
    },
    {
      "title": "條件分支",
      "code": "x = 12\nif x % 2 == 0:\n    print(\"A\")\nelif x % 3 == 0:\n    print(\"B\")\nelse:\n    print(\"C\")",
      "options": [
        "AB",
        "A",
        "B",
        "C"
      ],
      "answer": 1,
      "explanation": "if 條件成立後，同一組 elif 不再執行，故只輸出 A。"
    },
    {
      "title": "迴圈邊界",
      "code": "s = 0\nfor i in range(1, 5):\n    s += i\nprint(s)",
      "options": [
        "15",
        "5",
        "9",
        "10"
      ],
      "answer": 3,
      "explanation": "i 依序為 1、2、3、4；i = 5 時不進入迴圈，總和是 10。"
    },
    {
      "title": "巢狀迴圈",
      "code": "c = 0\nfor i in range(1, 4):\n    for j in range(i):\n        c += 1\nprint(c)",
      "options": [
        "9",
        "6",
        "3",
        "5"
      ],
      "answer": 1,
      "explanation": "每次外圈分別執行內圈 1、2、3 次，合計 6 次。"
    },
    {
      "title": "while 狀態追蹤",
      "code": "n, c = 27, 0\nwhile n > 1:\n    n //= 2\n    c += 1\nprint(c)",
      "options": [
        "3",
        "5",
        "4",
        "13"
      ],
      "answer": 2,
      "explanation": "n 依序變成 13、6、3、1，共執行 4 次。每次均為整數除法。"
    },
    {
      "title": "邏輯運算",
      "code": "x = 7\nif x > 3 and not (x % 2 == 0):\n    print(1)\nelse:\n    print(0)",
      "options": [
        "1",
        "0",
        "7",
        "編譯錯誤"
      ],
      "answer": 0,
      "explanation": "7 > 3 成立且 7 不是偶數，因此 and 兩側都成立。not 表示邏輯否定。"
    },
    {
      "title": "位元 AND",
      "code": "x, y = 6, 3\nprint(x & y)",
      "options": [
        "0",
        "1",
        "3",
        "2"
      ],
      "answer": 3,
      "explanation": "6 的二進位為 110，3 為 011，逐位 AND 得 010，即 2。& 與邏輯 and 不同。"
    },
    {
      "title": "continue 的影響",
      "code": "s = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        continue\n    s += i\nprint(s)",
      "options": [
        "6",
        "15",
        "9",
        "3"
      ],
      "answer": 2,
      "explanation": "偶數輪次跳過 s += i；只加 1、3、5，得到 9。"
    },
    {
      "title": "計算步驟數",
      "code": "i, c = 1, 0\nwhile i <= 16:\n    c += 1\n    i *= 2\nprint(c)",
      "options": [
        "4",
        "5",
        "8",
        "16"
      ],
      "answer": 1,
      "explanation": "i 取 1、2、4、8、16，共 5 次。這類每輪倍增的迴圈，次數隨輸入規模以對數成長。"
    },
    {
      "title": "負數整除",
      "code": "print(-7 // 3, -7 % 3)",
      "options": [
        "-2 -1",
        "-3 2",
        "-2 2",
        "-3 -1"
      ],
      "answer": 1,
      "explanation": "Python // 朝負無限方向取整，商為 -3；-7 = (-3) × 3 + 2，所以餘數為 2。"
    },
    {
      "title": "串列索引",
      "code": "a = [4, 7, 2, 9]\na[1] = a[0] + a[2]\nprint(a[-1], a[1])",
      "options": [
        "9 6",
        "4 6",
        "9 7",
        "2 6"
      ],
      "answer": 0,
      "explanation": "a[1] 改為 4 + 2 = 6；負索引 -1 指向最後一個元素 9。"
    },
    {
      "title": "切片範圍",
      "code": "a = [0, 1, 2, 3, 4, 5]\nprint(a[1:5:2])",
      "options": [
        "[1, 3, 5]",
        "[2, 4]",
        "[1, 3]",
        "[1, 2, 3, 4]"
      ],
      "answer": 2,
      "explanation": "從索引 1 開始、每次加 2，到索引 5 之前停止，因此取索引 1、3。"
    },
    {
      "title": "串列共用參照",
      "code": "a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))",
      "options": [
        "1",
        "2",
        "4",
        "3"
      ],
      "answer": 3,
      "explanation": "b = a 不會複製串列，兩個名稱指向同一串列；append 後 a 的長度也變成 3。"
    },
    {
      "title": "字串累積",
      "code": "s = \"\"\nfor x in \"ABCD\":\n    s = x + s\nprint(s)",
      "options": [
        "ABCD",
        "DCBA",
        "AABBCCDD",
        "D"
      ],
      "answer": 1,
      "explanation": "每個新字元都加在原字串前面，依序為 A、BA、CBA、DCBA。"
    },
    {
      "title": "函式回傳",
      "code": "def f(x):\n    if x < 3:\n        return x + 1\n    return x * 2\nprint(f(2) + f(3))",
      "options": [
        "9",
        "10",
        "7",
        "6"
      ],
      "answer": 0,
      "explanation": "f(2) = 3，f(3) = 6，總和是 9。return 會立即結束該次函式呼叫。"
    },
    {
      "title": "區域變數",
      "code": "x = 10\ndef f(x):\n    x += 5\n    return x\ny = f(2)\nprint(x, y)",
      "options": [
        "7 7",
        "15 7",
        "10 7",
        "10 15"
      ],
      "answer": 2,
      "explanation": "函式參數 x 是區域名稱，不會改變外面的整數 x；y 取得回傳值 7。"
    },
    {
      "title": "遞迴累加",
      "code": "def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\nprint(f(4))",
      "options": [
        "4",
        "6",
        "24",
        "10"
      ],
      "answer": 3,
      "explanation": "展開為 4 + 3 + 2 + 1 + f(0)，基底值為 0，所以答案為 10。"
    },
    {
      "title": "遞迴分支",
      "code": "def f(n):\n    if n <= 1:\n        return 1\n    return f(n - 1) + f(n - 2)\nprint(f(4))",
      "options": [
        "3",
        "5",
        "8",
        "4"
      ],
      "answer": 1,
      "explanation": "f(0)、f(1) 都是 1，接著 f(2)=2、f(3)=3、f(4)=5。"
    },
    {
      "title": "前綴和",
      "code": "a = [2, 5, 1, 4]\np = [0]\nfor x in a:\n    p.append(p[-1] + x)\nprint(p[4] - p[1])",
      "options": [
        "10",
        "12",
        "8",
        "6"
      ],
      "answer": 0,
      "explanation": "p = [0,2,7,8,12]，p[4] - p[1] = 10，對應 a 索引 1 到 3 的總和。"
    },
    {
      "title": "最大值更新",
      "code": "a = [-5, -2, -8]\nbest = a[0]\nfor x in a:\n    if x > best:\n        best = x\nprint(best)",
      "options": [
        "0",
        "-8",
        "-5",
        "-2"
      ],
      "answer": 3,
      "explanation": "用第一個元素初始化，可以正確處理全部負數；最大者為 -2。"
    },
    {
      "title": "堆疊",
      "code": "s = []\ns.append(4)\ns.append(7)\na = s.pop()\ns.append(2)\nprint(a, s.pop())",
      "options": [
        "4 7",
        "7 4",
        "7 2",
        "2 7"
      ],
      "answer": 2,
      "explanation": "堆疊後進先出：第一次取出 7，放入 2 後再取出 2。"
    },
    {
      "title": "佇列填空",
      "kind": "fill",
      "code": "from collections import deque\nq = deque([3, 5])\nq.append(8)\na = q._____\nprint(a)\n# 要依先進先出順序取出 3，空格應填什麼？",
      "options": [
        "popleft()",
        "pop()",
        "append(3)",
        "clear()"
      ],
      "answer": 0,
      "explanation": "佇列先進先出，popleft() 從前端取出 3。pop() 從尾端取出 8；append 是加入、clear 是清空。"
    },
    {
      "title": "線性搜尋比較次數",
      "code": "a = [8, 3, 6, 1, 9]\nc = 0\nfor x in a:\n    c += 1\n    if x == 1:\n        break\nprint(c)",
      "options": [
        "3",
        "4",
        "5",
        "1"
      ],
      "answer": 1,
      "explanation": "依序比較 8、3、6、1，第四次找到後 break，不會比較 9。"
    },
    {
      "title": "二分搜尋除錯",
      "kind": "debug",
      "code": "a = [1, 3, 5, 7, 9]\nlo, hi, target = 0, len(a) - 1, 6\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == target:\n        break\n    if a[mid] < target:\n        lo = mid  # 待修正\n    else:\n        hi = mid - 1\n# 要讓所有目標值的二分搜尋都正確且能停止，應如何修改標示行？",
      "options": [
        "lo = mid - 1",
        "lo = hi",
        "lo = mid + 1",
        "lo = 0"
      ],
      "answer": 2,
      "explanation": "已知 a[mid] 小於 target，可排除 mid，所以下界應移到 mid + 1。lo = mid 可能讓區間不縮小，例如 lo=hi=2 時反覆檢查同一元素。lo = hi 可能跳過有效候選，例如 target = 7 會被跳過。"
    },
    {
      "title": "一次氣泡交換",
      "code": "a = [4, 1, 3, 2]\nfor i in range(len(a) - 1):\n    if a[i] > a[i + 1]:\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(a)",
      "options": [
        "[1, 2, 3, 4]",
        "[1, 4, 2, 3]",
        "[4, 1, 2, 3]",
        "[1, 3, 2, 4]"
      ],
      "answer": 3,
      "explanation": "一次由左往右的掃描依序把 4 與 1、3、2 交換，最後最大值 4 到尾端，其他元素尚未完全排序。"
    },
    {
      "title": "歐幾里得算法",
      "code": "a, b = 18, 12\nwhile b != 0:\n    a, b = b, a % b\nprint(a)",
      "options": [
        "6",
        "3",
        "12",
        "0"
      ],
      "answer": 0,
      "explanation": "(a,b) 依序為 (18,12)、(12,6)、(6,0)，停止時 a=6，即最大公因數。"
    },
    {
      "title": "位移運算",
      "code": "x = 3\nprint((x << 2) | 1)",
      "options": [
        "7",
        "13",
        "12",
        "9"
      ],
      "answer": 1,
      "explanation": "3 的二進位 11 左移兩位變成 1100，即 12；與 1 做位元 OR 得 1101，即 13。"
    },
    {
      "title": "時間複雜度",
      "code": "c = 0\nfor i in range(n):\n    for j in range(n):\n        c += 1\n# n 為正整數。c += 1 的執行次數為何？",
      "options": [
        "n",
        "2n",
        "n × n",
        "n + 1"
      ],
      "answer": 2,
      "explanation": "外圈 n 次，每次內圈 n 次，因此總次數 n²，時間複雜度為 O(n²)。"
    },
    {
      "title": "短路求值",
      "code": "x = 0\nif x != 0 and 10 // x > 2:\n    print(\"A\")\nelse:\n    print(\"B\")",
      "options": [
        "A",
        "0",
        "發生除以零錯誤",
        "B"
      ],
      "answer": 3,
      "explanation": "and 左側 x != 0 為 False，右側不會執行，不會除以零，走 else 輸出 B。"
    }
  ],
  "coding": [
    {
      "title": "第 1 題：接駁車安排",
      "description": "校方安排接駁車運送學生。共有 n 名學生，每輛車最多可坐 k 人。請算出至少需要幾輛車，以及最後一輛車上有幾位學生。如果沒有學生，兩個答案都是 0。",
      "input": "一行兩個整數 n、k，以空白分隔。0 ≤ n ≤ 1000000，1 ≤ k ≤ 1000。",
      "output": "輸出一行兩個整數：最少車輛數、最後一輛的學生數，中間以一個空白分隔。",
      "samples": [
        [
          "25 8",
          "4 1"
        ],
        [
          "24 8",
          "3 8"
        ],
        [
          "0 5",
          "0 0"
        ]
      ],
      "tests": [
        [
          "25 8",
          "4 1"
        ],
        [
          "24 8",
          "3 8"
        ],
        [
          "0 5",
          "0 0"
        ],
        [
          "1 1",
          "1 1"
        ],
        [
          "1000000 999",
          "1002 1"
        ]
      ],
      "solution": "n, k = map(int, input().split())\nif n == 0:\n    print(0, 0)\nelse:\n    print((n + k - 1) // k, (n - 1) % k + 1)",
      "explanation": "先處理 n = 0。車數用向上取整的整數公式；最後一車用 (n - 1) % k + 1，避免整除時誤印 0。"
    },
    {
      "title": "第 2 題：連續達標天數",
      "description": "小晴每天記錄練習分鐘數。某天練習至少 t 分鐘就算達標。請找出這 n 天中，最長連續達標的天數。",
      "input": "第一行為 n、t。接著 n 行，每行一個整數 m，表示當天練習分鐘數。1 ≤ n ≤ 10000，0 ≤ t ≤ 1440，0 ≤ m ≤ 1440。",
      "output": "輸出一個整數，代表最長連續達標天數；若沒有一天達標，輸出 0。",
      "samples": [
        [
          "6 30\n30\n45\n20\n60\n30\n35",
          "3"
        ]
      ],
      "tests": [
        [
          "6 30\n30\n45\n20\n60\n30\n35",
          "3"
        ],
        [
          "1 30\n30",
          "1"
        ],
        [
          "3 10\n0\n1\n9",
          "0"
        ],
        [
          "4 0\n0\n0\n0\n0",
          "4"
        ],
        [
          "7 5\n5\n5\n5\n0\n5\n0\n5",
          "3"
        ]
      ],
      "solution": "n, t = map(int, input().split())\ncurrent = best = 0\nfor _ in range(n):\n    m = int(input())\n    if m >= t:\n        current += 1\n        best = max(best, current)\n    else:\n        current = 0\nprint(best)",
      "explanation": "current 記錄目前連續達標天數，未達標就歸零；best 每次達標後更新，才能涵蓋最後一天結束的最長區間。"
    },
    {
      "title": "第 3 題：號碼檢查碼",
      "description": "活動號碼是一個正整數。從最右側數字開始，依序乘上 1、2、1、2……並將乘積直接相加（兩位數乘積也直接加，不拆位）。總和除以 10 的餘數就是檢查碼。請為每筆號碼計算檢查碼。",
      "input": "第一行為筆數 q。接著 q 行，每行一個整數 x。1 ≤ q ≤ 1000，1 ≤ x ≤ 1000000000。",
      "output": "每筆號碼輸出一行檢查碼。",
      "samples": [
        [
          "3\n1234\n9\n10",
          "4\n9\n2"
        ]
      ],
      "tests": [
        [
          "3\n1234\n9\n10",
          "4\n9\n2"
        ],
        [
          "1\n1",
          "1"
        ],
        [
          "1\n99",
          "7"
        ],
        [
          "2\n1000000000\n10101",
          "2\n3"
        ],
        [
          "3\n2468\n555\n100",
          "8\n0\n1"
        ]
      ],
      "solution": "q = int(input())\nfor _ in range(q):\n    x = int(input())\n    weight, total = 1, 0\n    while x > 0:\n        total += (x % 10) * weight\n        x //= 10\n        weight = 3 - weight\n    print(total % 10)",
      "explanation": "用 % 10 取得個位、// 10 移除個位。每次權重以 3 - weight 切換 1 與 2。題意要求直接加乘積，不可自行套其他檢查碼規則。"
    }
  ]
};
if (typeof module !== "undefined") module.exports = APCS_BANK;
