// 原創單元實作題：引導練習與獨立驗收使用不同情境。
const APCS_CODING_LEARNING = {
  io: {
    guided: {
      id: 'io-guided', title: '交換兩張號碼牌',
      description: '依序讀入兩張號碼牌的整數，將第二張號碼印在第一行，第一張號碼印在第二行。只需讀取與輸出，不要加上說明文字。',
      input: '共兩行，每行一個整數。兩個整數皆介於 -1000000 與 1000000 之間。',
      output: '共兩行：第二個整數、第一個整數。',
      samples: [['12\n7', '7\n12'], ['0\n-4', '-4\n0']],
      tests: [['12\n7', '7\n12'], ['0\n0', '0\n0'], ['0\n-4', '-4\n0'], ['-9\n3', '3\n-9'], ['8\n8', '8\n8'], ['-1000000\n1000000', '1000000\n-1000000'], ['1000000\n-1000000', '-1000000\n1000000']],
      hint: '每次 input() 讀一行。把兩個值存到不同變數，再先 print 第二個、後 print 第一個。',
      starter: 'first = int(input())\n# TODO：讀取第二張號碼牌\n# TODO：分兩行輸出第二張、第一張號碼牌\n',
      solution: 'first = int(input())\nsecond = int(input())\nprint(second)\nprint(first)',
      explanation: '兩次 input() 依序讀取兩行；使用兩個變數保存資料，因此後讀到的值不會覆蓋前一個。兩次 print() 各自產生一行，不必修改變數就能交換輸出順序。'
    },
    independent: {
      id: 'io-independent', title: '整理比賽名次',
      description: '主辦單位依照銅牌、金牌、銀牌的順序提供三位選手的號碼。請改成金牌、銀牌、銅牌的順序，輸出在同一行。三個號碼互不相同。',
      input: '一行三個整數 bronze、gold、silver，以空白分隔；1 ≤ 每個號碼 ≤ 999。',
      output: '一行三個整數：金牌號碼、銀牌號碼、銅牌號碼，以一個空白分隔。',
      samples: [['23 8 41', '8 41 23']],
      tests: [['23 8 41', '8 41 23'], ['1 2 3', '2 3 1'], ['999 1 2', '1 2 999'], ['2 999 1', '999 1 2'], ['1 2 999', '2 999 1'], ['81 40 7', '40 7 81'], ['900 500 100', '500 100 900']],
      hint: '先確認輸入順序，再決定 print() 的參數順序。print(a, b, c) 預設會用空白分隔三個值。',
      starter: '',
      solution: 'bronze, gold, silver = map(int, input().split())\nprint(gold, silver, bronze)',
      explanation: 'split() 將同一行依空白拆開，map(int, ...) 將各欄轉成整數。接收變數依輸入順序命名，輸出時依題目要求改成 gold、silver、bronze。'
    }
  },
  arithmetic: {
    guided: {
      id: 'arithmetic-guided', title: '倒數計時顯示',
      description: '計時器收到剩餘秒數 s，請換算成完整的分鐘數，以及扣除完整分鐘後的剩餘秒數。分鐘可以超過 59，不需要換算小時。',
      input: '一行一個整數 s，0 ≤ s ≤ 1000000。',
      output: '一行兩個整數：完整分鐘數、剩餘秒數，以一個空白分隔。',
      samples: [['125', '2 5'], ['60', '1 0']],
      tests: [['0', '0 0'], ['1', '0 1'], ['59', '0 59'], ['60', '1 0'], ['61', '1 1'], ['125', '2 5'], ['3600', '60 0'], ['1000000', '16666 40']],
      hint: '60 秒是一分鐘。// 取得有幾個完整的 60 秒，% 取得不足一分鐘的剩餘秒數。',
      starter: 'seconds = int(input())\n# TODO：用 // 計算完整分鐘\n# TODO：用 % 計算剩餘秒數\n# TODO：在同一行輸出兩個答案\n',
      solution: 'seconds = int(input())\nprint(seconds // 60, seconds % 60)',
      explanation: '秒數 = 60 × 完整分鐘 + 剩餘秒數。整數除法 // 的結果仍是整數；恰好整分鐘時，餘數是 0。這題分鐘沒有 59 的上限。'
    },
    independent: {
      id: 'arithmetic-independent', title: '行程結束時刻',
      description: '行程從 h 時 m 分出發，經過 d 分鐘結束。請用 24 小時制輸出結束時的時與分；超過午夜就回到 0 時起算，不需要輸出經過幾天。',
      input: '一行三個整數 h、m、d，以空白分隔。0 ≤ h ≤ 23，0 ≤ m ≤ 59，0 ≤ d ≤ 1440。',
      output: '一行兩個整數：結束時的時、分，以一個空白分隔；不補前導零。',
      samples: [['9 45 40', '10 25'], ['23 50 20', '0 10']],
      tests: [['0 0 0', '0 0'], ['23 59 0', '23 59'], ['0 0 59', '0 59'], ['0 59 1', '1 0'], ['9 45 40', '10 25'], ['23 59 1', '0 0'], ['23 50 20', '0 10'], ['0 0 1440', '0 0'], ['23 59 1440', '23 59'], ['12 30 1439', '12 29']],
      hint: '先把出發時刻換成從午夜起算的分鐘，再加上 d。一天有 1440 分鐘，用餘數移除完整的一天；最後換回時與分。',
      starter: '',
      solution: 'h, m, d = map(int, input().split())\nminutes = (h * 60 + m + d) % 1440\nprint(minutes // 60, minutes % 60)',
      explanation: 'h * 60 + m 將時與分換成同一單位。加上經過分鐘後，對 1440 取餘數即可處理跨午夜，並保持在 0 至 1439 分鐘。再對 60 做商餘運算取得時、分；經過 0 分鐘或完整 1440 分鐘都會回到原來時刻。'
    }
  },
  conditions: {
    guided: {
      id: 'conditions-guided', title: '遊樂設施入場檢查',
      description: '一項設施只接受年齡至少 12 歲，且身高至少 140 公分的遊客。兩個條件都符合時輸出 YES，否則輸出 NO。',
      input: '一行兩個整數 age、height。0 ≤ age ≤ 120，50 ≤ height ≤ 250。',
      output: '輸出一行 YES 或 NO，全部使用大寫英文字母。',
      samples: [['12 140', 'YES'], ['11 160', 'NO']],
      tests: [['12 140', 'YES'], ['11 140', 'NO'], ['12 139', 'NO'], ['11 139', 'NO'], ['0 50', 'NO'], ['120 250', 'YES'], ['120 50', 'NO'], ['0 250', 'NO']],
      hint: '「至少」要包含相等，使用 >=。兩個條件必須同時成立，使用 and 連接。',
      starter: 'age, height = map(int, input().split())\n# TODO：判斷兩個條件是否同時成立\n# TODO：成立印 YES，否則印 NO\n',
      solution: 'age, height = map(int, input().split())\nif age >= 12 and height >= 140:\n    print("YES")\nelse:\n    print("NO")',
      explanation: '年齡與身高都要達標，所以用 and。等於 12 歲、140 公分也可入場；只符合其中一個條件仍是 NO。'
    },
    independent: {
      id: 'conditions-independent', title: '購物運費規則',
      description: '訂單金額至少 1000 元，或具有免運會員資格時，運費為 0 元。其他訂單若金額至少 500 元，運費為 30 元；未滿 500 元則為 60 元。請計算運費。',
      input: '一行兩個整數 amount、member。0 ≤ amount ≤ 1000000；member 為 0 或 1，1 代表具有免運會員資格。',
      output: '輸出一個整數，表示運費（0、30 或 60）。',
      samples: [['500 0', '30'], ['100 1', '0']],
      tests: [['0 0', '60'], ['499 0', '60'], ['500 0', '30'], ['999 0', '30'], ['1000 0', '0'], ['0 1', '0'], ['500 1', '0'], ['1000000 0', '0'], ['1000000 1', '0']],
      hint: '先處理兩種免運情況，用 or 連接；只有不免運時，才判斷是否達到 500 元。使用 if / elif / else 避免輸出多次。',
      starter: '',
      solution: 'amount, member = map(int, input().split())\nif amount >= 1000 or member == 1:\n    print(0)\nelif amount >= 500:\n    print(30)\nelse:\n    print(60)',
      explanation: '免運規則優先，兩種資格符合任一種即可，因此使用 or。進入 elif 時已知沒有免運資格，只需要檢查 500 元門檻。會員的 0 元訂單也免運，不能先按金額決定運費。'
    }
  },
  loops: {
    guided: {
      id: 'loops-guided', title: '回收站收件統計',
      description: '回收站逐筆記錄送來的物品重量。重量至少 10 公斤的一筆紀錄算大型收件。請統計大型收件有幾筆，以及這些大型收件的總重量。未達 10 公斤的紀錄不計入總重量。',
      input: '第一行一個整數 n（1 ≤ n ≤ 1000）。接著 n 行，每行一個整數 w（0 ≤ w ≤ 10000），表示一筆重量。',
      output: '一行兩個整數：大型收件筆數、大型收件總重量，以一個空白分隔。沒有大型收件時輸出 0 0。',
      samples: [['4\n9\n10\n15\n0', '2 25']],
      tests: [['1\n0', '0 0'], ['1\n9', '0 0'], ['1\n10', '1 10'], ['1\n10000', '1 10000'], ['4\n9\n10\n15\n0', '2 25'], ['3\n10\n10\n10', '3 30'], ['3\n0\n8\n9', '0 0'], ['3\n5\n7\n12', '1 12'], [['1000', ...Array(1000).fill('10000')].join('\n'), '1000 10000000']],
      hint: '先把筆數與總重量設為 0。迴圈讀取 n 筆，只有 w >= 10 時才同時更新兩個累計值；全部讀完後再輸出。',
      starter: 'n = int(input())\ncount = 0\ntotal = 0\nfor _ in range(n):\n    w = int(input())\n    # TODO：大型收件才更新 count 和 total\n# TODO：迴圈結束後輸出兩個統計值\n',
      solution: 'n = int(input())\ncount = 0\ntotal = 0\nfor _ in range(n):\n    w = int(input())\n    if w >= 10:\n        count += 1\n        total += w\nprint(count, total)',
      explanation: 'count 每遇到一筆大型收件加 1，total 加的是該筆重量。初始化要在迴圈外，才不會每次讀取時歸零；print 也放在迴圈外，避免印出中途結果。'
    },
    independent: {
      id: 'loops-independent', title: '最高氣溫出現次數',
      description: '氣象站依序提供 n 次整數氣溫，氣溫可能都是負數。請找出最高氣溫，以及最高氣溫出現了幾次。',
      input: '第一行一個整數 n（1 ≤ n ≤ 1000）。接著 n 行，每行一個整數 t（-50 ≤ t ≤ 50）。',
      output: '一行兩個整數：最高氣溫、出現次數，以一個空白分隔。',
      samples: [['5\n-8\n-2\n-5\n-2\n-9', '-2 2']],
      tests: [['1\n-50', '-50 1'], ['1\n50', '50 1'], ['3\n0\n0\n0', '0 3'], ['5\n-8\n-2\n-5\n-2\n-9', '-2 2'], ['4\n1\n1\n2\n2', '2 2'], ['4\n50\n2\n-1\n-50', '50 1'], ['4\n-50\n-10\n0\n50', '50 1'], ['3\n-50\n-50\n-50', '-50 3'], [['1000', ...Array(999).fill('-50'), '50'].join('\n'), '50 1']],
      hint: '用第一筆氣溫初始化最高值，次數先設 1。讀剩餘 n-1 筆：遇到更高值時把次數重設成 1；遇到相等值時才累加次數。',
      starter: '',
      solution: 'n = int(input())\nbest = int(input())\ncount = 1\nfor _ in range(n - 1):\n    t = int(input())\n    if t > best:\n        best = t\n        count = 1\n    elif t == best:\n        count += 1\nprint(best, count)',
      explanation: '第一筆一定存在，可以直接作為初始最高值，避免全部負數時錯把 0 當最高溫。遇到更高溫，舊最高值的次數就不適用，必須重設；只有與目前最高值相等才加 1。'
    }
  },
  bits: {
    guided: {
      id: 'bits-guided', title: '檢查指定指示燈',
      description: '控制器用非負整數 x 的二進位表示指示燈狀態，1 表示亮、0 表示暗。從最右邊開始，第 0 位、第 1 位依序編號。請輸出第 k 位的狀態（0 或 1）。',
      input: '一行兩個整數 x、k。0 ≤ x ≤ 255，0 ≤ k ≤ 7。',
      output: '輸出一個整數 0 或 1，表示第 k 位的狀態。',
      samples: [['10 1', '1'], ['10 0', '0']],
      tests: [['0 0', '0'], ['0 7', '0'], ['1 0', '1'], ['1 7', '0'], ['10 1', '1'], ['10 0', '0'], ['128 7', '1'], ['127 7', '0'], ['255 7', '1']],
      hint: '先用 x >> k 把第 k 位移到最右邊，再用 & 1 只保留最後一位。這裡要用位元 &，不是邏輯 and。',
      starter: 'x, k = map(int, input().split())\n# TODO：右移 k 位\n# TODO：用遮罩 1 取得最右邊的位元並輸出\n',
      solution: 'x, k = map(int, input().split())\nprint((x >> k) & 1)',
      explanation: '右移 k 位後，原本第 k 位變成最低位。遮罩 1 的二進位只有最低位是 1，AND 後得到 0 或 1。即使高位還有其他亮燈，也不會影響答案。'
    },
    independent: {
      id: 'bits-independent', title: '拆開兩個四位元欄位',
      description: '感測器把兩個 0 到 15 的數字存在一個 0 到 255 的非負整數 x 裡。二進位的高四位存通道編號，低四位存讀值。請將兩個欄位拆開，以十進位輸出。',
      input: '一行一個整數 x，0 ≤ x ≤ 255。',
      output: '一行兩個整數：高四位的通道編號、低四位的讀值，以一個空白分隔。',
      samples: [['173', '10 13'], ['16', '1 0']],
      tests: [['0', '0 0'], ['1', '0 1'], ['15', '0 15'], ['16', '1 0'], ['31', '1 15'], ['173', '10 13'], ['240', '15 0'], ['255', '15 15']],
      hint: '右移 4 位可取得高四位。15 的二進位是 1111，與 15 做 AND 可以保留低四位。輸出仍使用一般十進位整數。',
      starter: '',
      solution: 'x = int(input())\nprint(x >> 4, x & 15)',
      explanation: 'x 只有八個有效位元，右移四位就留下高四位。低四位用遮罩 15 取得，這與非負整數的 x % 16 相同；高四位也等於 x // 16。這題不需要負數位元或進階資料結構。'
    }
  }
};
if (typeof module !== 'undefined') module.exports = APCS_CODING_LEARNING;
