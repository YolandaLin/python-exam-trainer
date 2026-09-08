const APCS_LEARNING = {
  "version": 1,
  "units": [
    {
      "id": "io",
      "title": "1. 輸入與輸出",
      "summary": "看懂題目給的資料，讓程式只輸出題目要求的結果。",
      "lesson": [
        "程式題的輸入是評測系統送進來的文字。input() 一次讀一行，得到的是字串。例如讀到 12 時，變數內容仍是文字；要做加法，先用 int() 轉成整數。input() 裡不要放「請輸入」等提示，因為提示文字也會被當成答案輸出。",
        "一行有多個整數時，可以寫 a, b = map(int, input().split())。split() 依空白分開文字，map(int, ...) 把每一項轉成整數。左邊有兩個變數時，輸入必須正好有兩個數字；題目若說資料分成兩行，就要分別讀取。",
        "print(a, b) 預設在兩個值之間放一個空白，最後換行。sep 可以改值之間的分隔文字，end 可以改結尾。評測常要求大小寫、數字順序與每行內容正確，所以不要輸出多餘標籤。多行答案在本練習選項中會保留實際換行。",
        "閱讀一題時，先在紙上寫下「輸入幾行、每行幾個數字、輸出幾行」。接著用範例手算，再把讀取、計算、輸出三步串起來。這樣能分清楚是算錯，還是讀錯資料。"
      ],
      "example": "# 輸入為一行：8 5\na, b = map(int, input().split())\nprint(a + b)",
      "explanation": "讀入兩個整數 8 與 5，相加後輸出 13。不要額外印出「答案是」。",
      "questions": [
        {
          "id": "io-1",
          "title": "讀入後轉成整數：執行後輸出為何？",
          "code": "# 輸入為一行：12\nx = int(input())\nprint(x + 3)",
          "options": [
            "123",
            "15",
            "12",
            "3"
          ],
          "answer": 1,
          "explanation": "int 將文字 12 轉為整數，12 + 3 = 15。"
        },
        {
          "id": "io-2",
          "title": "兩個整數的順序：執行後輸出為何？",
          "code": "# 輸入為一行：9 4\na, b = map(int, input().split())\nprint(b, a)",
          "options": [
            "9 4",
            "49",
            "4 9",
            "4,9"
          ],
          "answer": 2,
          "explanation": "a 是 9、b 是 4；print(b, a) 先印 4，再以空白接上 9。"
        },
        {
          "id": "io-3",
          "title": "改變分隔符號：執行後輸出為何？",
          "code": "a = 3\nb = 7\nprint(a, b, sep=\"-\")",
          "options": [
            "3 7",
            "3-7",
            "37",
            "10"
          ],
          "answer": 1,
          "explanation": "sep 只決定兩個值之間的文字，因此輸出 3-7。"
        },
        {
          "id": "io-4",
          "title": "連續兩次輸出：執行後輸出為何？",
          "code": "print(\"A\", end=\"\")\nprint(\"B\")",
          "options": [
            "A\nB",
            "A B",
            "AB",
            "BA"
          ],
          "answer": 2,
          "explanation": "第一次 print 的 end 是空字串，不換行；第二次接著印 B。"
        },
        {
          "id": "io-5",
          "title": "文字與數字不同：執行後輸出為何？",
          "code": "# 輸入為一行：6\nx = input()\nprint(x + x)",
          "options": [
            "12",
            "6 6",
            "6",
            "66"
          ],
          "answer": 3,
          "explanation": "沒有 int 轉換，x 是字串；字串加法把兩個 6 接在一起。"
        }
      ]
    },
    {
      "id": "arithmetic",
      "title": "2. 算術運算",
      "summary": "分清楚除法、整除與餘數，再用算式處理數量問題。",
      "lesson": [
        "Python 用 +、-、* 做加減乘，用 ** 做次方。先算括號，再算次方，再算乘除，最後算加減。看不確定的算式時，可以加括號把意思寫清楚，例如 (a + b) * 2。",
        "/ 是一般除法，8 / 2 的結果是 4.0；// 是向下取整的除法，8 // 3 是 2；% 是餘數，8 % 3 是 2。初學時先用非負整數練習「可分成幾組、剩幾個」。負數的 // 也向下取整，所以 -7 // 3 是 -3，而不是 -2。",
        "當 a、b 是整數且 b 不為 0，a == (a // b) * b + a % b。這個關係可以幫你檢查結果。數量 n 每組最多 k 個且 n 非負、k 為正時，要全部裝完的組數可以寫 (n + k - 1) // k。",
        "指派會先算右邊，再把結果存回左邊。x = x + 3 表示把原本的 x 加 3；x += 3 是相同意思。Python 的 ^ 不是次方，它是位元互斥或；求平方要寫 x ** 2 或 x * x。"
      ],
      "example": "items = 17\nsize = 5\nprint(items // size, items % size)\nprint((items + size - 1) // size)",
      "explanation": "第一行輸出 3 2，表示可裝滿 3 組、剩下 2 個；第二行輸出 4，表示全部裝完要 4 組。",
      "questions": [
        {
          "id": "arithmetic-1",
          "title": "先乘再加：執行後輸出為何？",
          "code": "print(4 + 3 * 2)",
          "options": [
            "14",
            "10",
            "11",
            "18"
          ],
          "answer": 1,
          "explanation": "先算 3 * 2 = 6，再加 4 得到 10。"
        },
        {
          "id": "arithmetic-2",
          "title": "整除與餘數：執行後輸出為何？",
          "code": "print(23 // 5, 23 % 5)",
          "options": [
            "4 3",
            "4.6 3",
            "5 3",
            "3 4"
          ],
          "answer": 0,
          "explanation": "23 = 4 * 5 + 3，所以商為 4、餘數為 3。"
        },
        {
          "id": "arithmetic-3",
          "title": "除法結果：執行後輸出為何？",
          "code": "print(9 / 3)",
          "options": [
            "3",
            "0",
            "3.0",
            "9.3"
          ],
          "answer": 2,
          "explanation": "/ 是一般除法，得到浮點數 3.0。"
        },
        {
          "id": "arithmetic-4",
          "title": "全部裝完要幾盒：執行後輸出為何？",
          "code": "n = 22\nk = 6\nprint((n + k - 1) // k)",
          "options": [
            "3",
            "4",
            "5",
            "6"
          ],
          "answer": 1,
          "explanation": "(22 + 6 - 1) // 6 = 27 // 6 = 4，剩餘物品也需要一盒。"
        },
        {
          "id": "arithmetic-5",
          "title": "更新變數與平方：執行後輸出為何？",
          "code": "x = 4\nx += 2\nprint(x ** 2)",
          "options": [
            "16",
            "8",
            "36",
            "12"
          ],
          "answer": 2,
          "explanation": "先把 x 更新成 6，再算 6 的平方，得到 36。"
        }
      ]
    },
    {
      "id": "conditions",
      "title": "3. 邏輯與條件判斷",
      "summary": "把文字規則翻成 True／False，選出正確分支。",
      "lesson": [
        "比較運算 ==、!=、<、<=、>、>= 會得到 True 或 False。= 是存入資料，== 才是比較是否相等。若規則說「至少 10」，要寫 x >= 10；若說「超過 10」，要寫 x > 10。邊界值 10 必須分清楚。",
        "and 代表兩個條件都成立，or 代表至少一個成立，not 代表反轉真假。例如 age >= 12 and age <= 18 表示年齡介於 12 到 18，包含兩端。混合 and、or 時用括號表達分組，讓規則一眼可讀。",
        "if、elif、else 是同一組互斥分支：由上往下檢查，只執行第一個成立的分支。兩個獨立的 if 則各自判斷，可能都執行。縮排決定哪些程式屬於分支；不要只靠直覺看排版。",
        "驗證條件時至少試三種情況：剛好等於門檻、比門檻少一點、比門檻多一點。有多條規則時，也要試「只符合第一條」「只符合第二條」「兩條都符合」「都不符合」。"
      ],
      "example": "score = 72\nif score >= 80:\n    print(\"A\")\nelif score >= 60:\n    print(\"B\")\nelse:\n    print(\"C\")",
      "explanation": "72 不滿足第一個門檻 80，但滿足第二個門檻 60，所以只輸出 B。",
      "questions": [
        {
          "id": "conditions-1",
          "title": "剛好等於門檻：執行後輸出為何？",
          "code": "x = 10\nif x > 10:\n    print(\"A\")\nelse:\n    print(\"B\")",
          "options": [
            "A",
            "B",
            "AB",
            "沒有輸出"
          ],
          "answer": 1,
          "explanation": "10 > 10 為 False，必須走 else。"
        },
        {
          "id": "conditions-2",
          "title": "兩個條件都成立：執行後輸出為何？",
          "code": "x = 8\nprint(x >= 5 and x < 8)",
          "options": [
            "True",
            "False",
            "8",
            "5"
          ],
          "answer": 1,
          "explanation": "第一個比較成立，但 8 < 8 不成立；and 要兩個都成立。"
        },
        {
          "id": "conditions-3",
          "title": "至少一個成立：執行後輸出為何？",
          "code": "a = 3\nb = 8\nif a == 3 or b == 3:\n    print(\"yes\")\nelse:\n    print(\"no\")",
          "options": [
            "yes",
            "no",
            "True",
            "False"
          ],
          "answer": 0,
          "explanation": "a == 3 已成立，or 條件就成立，輸出 yes。"
        },
        {
          "id": "conditions-4",
          "title": "同一組分支只選一次：執行後輸出為何？",
          "code": "score = 85\nif score >= 60:\n    print(\"pass\")\nelif score >= 80:\n    print(\"great\")",
          "options": [
            "great",
            "pass\ngreat",
            "pass",
            "沒有輸出"
          ],
          "answer": 2,
          "explanation": "第一個 if 已成立，後面的 elif 不再檢查，因此只印 pass。"
        },
        {
          "id": "conditions-5",
          "title": "兩個獨立的 if：執行後輸出為何？",
          "code": "x = 6\nif x > 3:\n    print(\"A\")\nif x % 2 == 0:\n    print(\"B\")",
          "options": [
            "A",
            "B",
            "AB",
            "A\nB"
          ],
          "answer": 3,
          "explanation": "兩個 if 都獨立執行且條件成立，各自的 print 都會換行。"
        }
      ]
    },
    {
      "id": "loops",
      "title": "4. 迴圈與累積",
      "summary": "追蹤每一次重複的變數值，處理計數、加總與停止條件。",
      "lesson": [
        "for i in range(n) 會讓 i 依序取 0 到 n - 1，共 n 次。range(start, stop, step) 不包含 stop；例如 range(2, 8, 2) 是 2、4、6。反向迴圈可用負的 step，例如 range(5, 0, -2) 是 5、3、1。",
        "加總先把 total 設為 0，再在每次迴圈中更新 total；計數也先設 0，但只在符合條件時加 1。初始化通常放在迴圈外；如果放在裡面，每次都會清掉先前的累積。",
        "while 在每次開始前檢查條件，成立才執行。因此一開始條件不成立時，可能一次都不做。迴圈內要更新與條件有關的變數，否則可能一直停不下來。",
        "break 立即離開目前這層迴圈，continue 則跳過這次剩下的程式，前往下一次迴圈。讀題時可畫出 i、total、count 三欄，逐次填值，特別留意更新是在判斷前還是判斷後。"
      ],
      "example": "total = 0\nfor i in range(1, 6):\n    if i % 2 == 1:\n        total += i\nprint(total)",
      "explanation": "迴圈看過 1、2、3、4、5，只加奇數 1、3、5，因此輸出 9。",
      "questions": [
        {
          "id": "loops-1",
          "title": "range 的終點不包含：執行後輸出為何？",
          "code": "total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)",
          "options": [
            "15",
            "10",
            "6",
            "5"
          ],
          "answer": 1,
          "explanation": "i 依序為 1、2、3、4，加總為 10，不包含 5。"
        },
        {
          "id": "loops-2",
          "title": "固定步長：執行後輸出為何？",
          "code": "count = 0\nfor i in range(2, 9, 3):\n    count += 1\nprint(count)",
          "options": [
            "2",
            "3",
            "4",
            "7"
          ],
          "answer": 1,
          "explanation": "i 取 2、5、8，共三次；下一個 11 已超過終點。"
        },
        {
          "id": "loops-3",
          "title": "while 的停止時機：執行後輸出為何？",
          "code": "x = 1\nwhile x < 10:\n    x *= 2\nprint(x)",
          "options": [
            "8",
            "10",
            "16",
            "32"
          ],
          "answer": 2,
          "explanation": "x 更新為 2、4、8、16；16 < 10 不成立時停止。"
        },
        {
          "id": "loops-4",
          "title": "跳過特定數字：執行後輸出為何？",
          "code": "total = 0\nfor i in range(1, 5):\n    if i == 3:\n        continue\n    total += i\nprint(total)",
          "options": [
            "10",
            "7",
            "6",
            "4"
          ],
          "answer": 1,
          "explanation": "i 為 3 時跳過加總，最後加的是 1 + 2 + 4 = 7。"
        },
        {
          "id": "loops-5",
          "title": "先判斷是否離開：執行後輸出為何？",
          "code": "total = 0\nfor i in range(1, 6):\n    if i == 4:\n        break\n    total += i\nprint(total)",
          "options": [
            "10",
            "15",
            "6",
            "4"
          ],
          "answer": 2,
          "explanation": "i 等於 4 時先 break，4 不會加入；總和是 1 + 2 + 3 = 6。"
        }
      ]
    },
    {
      "id": "bits",
      "title": "5. 位元運算",
      "summary": "用小型非負整數的二進位，理解遮罩與位移。",
      "lesson": [
        "二進位每一位只能是 0 或 1。從右往左的位值是 1、2、4、8、16。十進位 13 等於 8 + 4 + 1，所以二進位是 1101；程式可用 0b1101 表示同一個整數。print 預設仍會印十進位。",
        "& 是逐位且：兩邊該位都是 1 才得到 1。| 是逐位或：至少一邊是 1 就得到 1。^ 是逐位互斥或：兩邊不同才得到 1。把兩個數的二進位靠右對齊，就能一位一位算。",
        "對非負整數，x << k 等於 x 乘上 2 的 k 次方；x >> k 等於 x 除以 2 的 k 次方後取整數部分。例如 3 << 2 是 12，13 >> 2 是 3。這裡先只使用非負數與非負位移量。",
        "遮罩用來檢查或改變特定位元。x & 1 可檢查最右一位，因此非負整數的結果為 1 表示奇數。x | 4 會把值為 4 的那一位設成 1；x ^ 4 會把那一位反轉。邏輯 and/or 與位元 &/| 不同，不能隨意互換。"
      ],
      "example": "x = 0b1010\ny = 0b0110\nprint(x & y)\nprint(x | y)\nprint(x ^ y)",
      "explanation": "逐位運算得到 0010、1110、1100；print 以十進位輸出三行 2、14、12。",
      "questions": [
        {
          "id": "bits-1",
          "title": "二進位轉成十進位：執行後輸出為何？",
          "code": "print(0b1101)",
          "options": [
            "11",
            "13",
            "1101",
            "14"
          ],
          "answer": 1,
          "explanation": "1101 的位值為 8 + 4 + 0 + 1 = 13。"
        },
        {
          "id": "bits-2",
          "title": "逐位且：執行後輸出為何？",
          "code": "print(10 & 6)",
          "options": [
            "14",
            "12",
            "2",
            "0"
          ],
          "answer": 2,
          "explanation": "1010 & 0110 = 0010，也就是 2。"
        },
        {
          "id": "bits-3",
          "title": "逐位或：執行後輸出為何？",
          "code": "print(9 | 6)",
          "options": [
            "15",
            "0",
            "3",
            "14"
          ],
          "answer": 0,
          "explanation": "1001 | 0110 = 1111，也就是 15。"
        },
        {
          "id": "bits-4",
          "title": "逐位互斥或：執行後輸出為何？",
          "code": "print(7 ^ 3)",
          "options": [
            "21",
            "4",
            "10",
            "1"
          ],
          "answer": 1,
          "explanation": "0111 ^ 0011 = 0100，也就是 4；^ 不是次方。"
        },
        {
          "id": "bits-5",
          "title": "左右位移：執行後輸出為何？",
          "code": "print(3 << 2, 13 >> 2)",
          "options": [
            "6 6",
            "12 3",
            "12 4",
            "9 3"
          ],
          "answer": 1,
          "explanation": "左移兩位是乘 4，右移兩位是整除 4，因此得到 12 與 3。"
        }
      ]
    }
  ],
  "review": [
    {
      "id": "review-io-1",
      "title": "分成兩行讀取：執行後輸出為何？",
      "code": "# 輸入為兩行，第一行是 7，第二行是 2\na = int(input())\nb = int(input())\nprint(a - b)",
      "options": [
        "9",
        "72",
        "5",
        "2 7"
      ],
      "answer": 2,
      "explanation": "分別讀到整數 7 與 2，相減得到 5。",
      "unit": "io"
    },
    {
      "id": "review-io-2",
      "title": "分隔符與結尾一起使用：執行後輸出為何？",
      "code": "print(2, 5, sep=\":\", end=\"!\")\nprint(8)",
      "options": [
        "2:5!8",
        "2 5!8",
        "2:5!\n8",
        "2:58!"
      ],
      "answer": 0,
      "explanation": "第一個 print 在值之間放冒號、最後放驚嘆號而不換行，所以 8 接在後面。",
      "unit": "io"
    },
    {
      "id": "review-arithmetic-3",
      "title": "有括號的算式：執行後輸出為何？",
      "code": "print((18 - 5) // 4 + 2)",
      "options": [
        "3",
        "5",
        "6",
        "5.25"
      ],
      "answer": 1,
      "explanation": "先算 18 - 5 = 13，13 // 4 = 3，再加 2 得到 5。",
      "unit": "arithmetic"
    },
    {
      "id": "review-arithmetic-4",
      "title": "取出十位數：執行後輸出為何？",
      "code": "n = 347\nprint((n // 10) % 10)",
      "options": [
        "7",
        "3",
        "4",
        "34"
      ],
      "answer": 2,
      "explanation": "先整除 10 得到 34，再取除以 10 的餘數得到十位數 4。",
      "unit": "arithmetic"
    },
    {
      "id": "review-conditions-5",
      "title": "反轉整組條件：執行後輸出為何？",
      "code": "x = 7\nprint(not (x < 5 or x == 7))",
      "options": [
        "True",
        "False",
        "7",
        "沒有輸出"
      ],
      "answer": 1,
      "explanation": "括號內 False or True 得到 True，再用 not 反轉成 False。",
      "unit": "conditions"
    },
    {
      "id": "review-conditions-6",
      "title": "兩端都包含的範圍：執行後輸出為何？",
      "code": "n = 12\nif 8 <= n and n <= 12:\n    print(\"in\")\nelse:\n    print(\"out\")",
      "options": [
        "out",
        "True",
        "12",
        "in"
      ],
      "answer": 3,
      "explanation": "12 同時滿足至少 8 和至多 12，邊界有包含在範圍內。",
      "unit": "conditions"
    },
    {
      "id": "review-loops-7",
      "title": "反向累積：執行後輸出為何？",
      "code": "total = 0\nfor i in range(7, 0, -2):\n    total += i\nprint(total)",
      "options": [
        "15",
        "16",
        "12",
        "21"
      ],
      "answer": 1,
      "explanation": "i 為 7、5、3、1，總和 16；下一個 -1 不符合範圍。",
      "unit": "loops"
    },
    {
      "id": "review-loops-8",
      "title": "尚未開始就不符合條件：執行後輸出為何？",
      "code": "x = 5\ncount = 0\nwhile x < 5:\n    count += 1\n    x += 1\nprint(count)",
      "options": [
        "1",
        "5",
        "0",
        "無窮迴圈"
      ],
      "answer": 2,
      "explanation": "第一次檢查 5 < 5 就不成立，迴圈執行零次。",
      "unit": "loops"
    },
    {
      "id": "review-bits-9",
      "title": "遮罩留下最低兩位：執行後輸出為何？",
      "code": "print(14 & 3)",
      "options": [
        "3",
        "2",
        "14",
        "12"
      ],
      "answer": 1,
      "explanation": "1110 & 0011 = 0010，結果是 2。",
      "unit": "bits"
    },
    {
      "id": "review-bits-10",
      "title": "同一位反轉兩次：執行後輸出為何？",
      "code": "x = 10\nx = x ^ 4\nx = x ^ 4\nprint(x)",
      "options": [
        "14",
        "6",
        "10",
        "4"
      ],
      "answer": 2,
      "explanation": "1010 第一次反轉值為 4 的位元成 1110，第二次反轉回 1010，也就是 10。",
      "unit": "bits"
    }
  ]
};
if(typeof module!=='undefined')module.exports=APCS_LEARNING;
