/* 自編 C 識讀題與第二份初級實作卷。答案由 tests/apcs/c-bank.test.cjs 編譯執行驗證；改題後要重跑。 */
const APCS_C_BANK = {
  practice: [
    {
      topic: '算式', title: '負數的整除與餘數',
      code: String.raw`printf("%d %d\n", -7 / 2, -7 % 2);`,
      options: ['-4 1', '-3 -1', '-3.5 -1', '-4 -1'], answer: 1,
      explanation: 'C 的整數除法直接捨去小數，-3.5 變成 -3；餘數是 -7 - (-3 × 2) = -1。Python 的 -7 // 2 是 -4、-7 % 2 是 1，兩種語言在負數時不同。'
    },
    {
      topic: '算式', title: '先整除，才存進小數變數',
      code: String.raw`double x = 7 / 2;
printf("%.1f\n", x);`,
      options: ['3.5', '4.0', '3', '3.0'], answer: 3,
      explanation: '7 和 2 都是整數，7 / 2 先算出 3，存進 double 後是 3.0。%.1f 表示印到小數點後一位。C 的整數相除用 /，Python 才需要寫 //。'
    },
    {
      topic: '輸出', title: 'printf 的格式字串',
      code: String.raw`int a = 5, b = 12;
printf("%d+%d=%d\n", a, b, a + b);`,
      options: ['5+12=17', '%d+%d=%d', 'a+b=17', '5+12=a+b'], answer: 0,
      explanation: '每個 %d 依序換成後面的一個整數，+ 和 = 原樣印出。\\n 是換行；printf 不會像 Python 的 print 自動換行。'
    },
    {
      topic: '條件', title: '一個等號與兩個等號',
      code: String.raw`int x = 3;
if (x = 5)
    printf("%d\n", x);
else
    printf("%d\n", x + 1);`,
      options: ['3', '4', '5', '6'], answer: 2,
      explanation: 'x = 5 是把 5 存進 x，整個式子的值是 5；C 把非 0 當成真，所以走 if，印出 5。要比較是否相等必須寫 x == 5。'
    },
    {
      topic: '條件', title: '沒有大括號的 if',
      code: String.raw`int x = 1;
if (x > 2)
    printf("A");
    printf("B");`,
      options: ['AB', 'A', 'B', '沒有輸出'], answer: 2,
      explanation: 'C 不看縮排。沒有 { } 時，if 只管緊接的一個敘述，第二個 printf 一定會執行，所以只印 B。'
    },
    {
      topic: '迴圈', title: '用整數當條件',
      code: String.raw`int n = 4, c = 0;
while (n) {
    c = c + n;
    n = n - 1;
}
printf("%d\n", c);`,
      options: ['4', '6', '不會停止', '10'], answer: 3,
      explanation: 'while (n) 等於 while (n != 0)。n 為 4、3、2、1 時各加一次，總和 10；n 變成 0 就停止。'
    },
    {
      topic: '迴圈', title: 'for 結束後的變數值',
      code: String.raw`int i, s = 0;
for (i = 0; i < 5; i = i + 2)
    s = s + i;
printf("%d %d\n", s, i);`,
      options: ['6 4', '6 6', '6 5', '10 5'], answer: 1,
      explanation: 'i 為 0、2、4 時執行，s = 6。之後 i 再加 2 變成 6，條件 6 < 5 不成立才離開，所以 i 是 6。這和 Python 的 for 停在最後一個值不同。'
    },
    {
      topic: '迴圈', title: '遞增與複合指定',
      code: String.raw`int i = 3;
i++;
i += 4;
i--;
printf("%d\n", i);`,
      options: ['7', '8', '3', '6'], answer: 0,
      explanation: 'i++ 等於 i = i + 1，得 4；i += 4 得 8；i-- 等於 i = i - 1，得 7。'
    },
    {
      topic: '迴圈', title: '巢狀迴圈與條件',
      code: String.raw`int s = 0;
for (int i = 1; i <= 3; i = i + 1)
    for (int j = 1; j <= 3; j = j + 1)
        if (i < j)
            s = s + i * j;
printf("%d\n", s);`,
      options: ['36', '14', '11', '6'], answer: 2,
      explanation: '符合 i < j 的只有 (1,2)、(1,3)、(2,3)，乘積為 2、3、6，合計 11。'
    },
    {
      topic: '迴圈', title: 'break 與 continue',
      code: String.raw`int s = 0;
for (int i = 1; i <= 10; i = i + 1) {
    if (i % 4 == 0)
        break;
    if (i % 2 == 0)
        continue;
    s = s + i;
}
printf("%d\n", s);`,
      options: ['25', '4', '6', '16'], answer: 1,
      explanation: 'i = 1 加入；i = 2 時 continue 跳過；i = 3 加入；i = 4 時 break 離開整個迴圈。s = 1 + 3 = 4。'
    },
    {
      topic: '陣列', title: '沒有給滿的初始值',
      code: String.raw`int a[5] = {2, 4};
printf("%d %d\n", a[1], a[4]);`,
      options: ['2 4', '4 2', '執行時發生索引錯誤', '4 0'], answer: 3,
      explanation: 'a[5] 有 a[0] 到 a[4] 共五格。初始值不足時，其餘補 0，所以 a[1] = 4、a[4] = 0。'
    },
    {
      topic: '陣列', title: '反轉陣列只換一半',
      prompt: '要讓陣列變成 6 5 4 3 2 1，空格應填入什麼？',
      code: String.raw`int a[6] = {1, 2, 3, 4, 5, 6}, t;
for (int i = 0; i < ____; i = i + 1) {
    t = a[i];
    a[i] = a[5 - i];
    a[5 - i] = t;
}`,
      options: ['3', '6', '5', '2'], answer: 0,
      explanation: '六個元素只要交換三對。填 6 時後半段又換回來，結果和原本相同；填 2 則中間的 3、4 沒有交換。'
    },
    {
      topic: '陣列', title: '二維陣列的走訪順序',
      code: String.raw`int m[2][3] = {{1, 2, 3}, {4, 5, 6}};
for (int j = 0; j < 3; j = j + 1)
    for (int i = 0; i < 2; i = i + 1)
        printf("%d ", m[i][j]);`,
      options: ['1 2 3 4 5 6', '1 4 2 5 3 6', '4 5 6 1 2 3', '1 3 5 2 4 6'], answer: 1,
      explanation: 'm[i][j] 是第 i 列第 j 行。外圈固定 j，內圈換 i，所以一行一行往下讀：1 4、2 5、3 6。'
    },
    {
      topic: '函式', title: '整數參數不會改到外面',
      code: String.raw`void add(int x) {
    x = x + 10;
}
int main() {
    int a = 5;
    add(a);
    printf("%d\n", a);
    return 0;
}`,
      options: ['15', '10', '5', '0'], answer: 2,
      explanation: 'x 收到的是 a 的複本，修改 x 不影響 a。void 表示這個函式沒有回傳值。'
    },
    {
      topic: '函式', title: '陣列參數會改到外面',
      code: String.raw`void change(int a[]) {
    a[0] = 9;
}
int main() {
    int b[2] = {1, 2};
    change(b);
    printf("%d %d\n", b[0], b[1]);
    return 0;
}`,
      options: ['1 2', '9 9', '9 0', '9 2'], answer: 3,
      explanation: '傳陣列時，函式裡的 a 和外面的 b 是同一塊資料，a[0] = 9 會改到 b[0]。這和 Python 傳串列的效果相同。'
    },
    {
      topic: '遞迴', title: '每次少 2 的遞迴',
      code: String.raw`int f(int n) {
    if (n <= 0)
        return 0;
    return n + f(n - 2);
}
int main() {
    printf("%d\n", f(7));
    return 0;
}`,
      options: ['16', '28', '12', '7'], answer: 0,
      explanation: 'f(7) = 7 + 5 + 3 + 1 + f(-1)，而 f(-1) = 0，所以是 16。'
    },
    {
      topic: '遞迴', title: '先遞迴再輸出',
      code: String.raw`void b(int n) {
    if (n > 1)
        b(n / 2);
    printf("%d", n % 2);
}
int main() {
    b(13);
    return 0;
}`,
      options: ['1011', '1101', '1110', '13'], answer: 1,
      explanation: '呼叫順序是 13、6、3、1，但要等內層結束才輸出，所以依 1、3、6、13 的餘數印出 1、1、0、1，正好是 13 的二進位。'
    },
    {
      topic: '演算法', title: '找最大值',
      prompt: '要讓 m 成為陣列中的最大值，空格應填入什麼？',
      code: String.raw`int a[4] = {3, 8, 5, 7};
int m = a[0];
for (int i = 1; i < 4; i = i + 1)
    if (____)
        m = a[i];`,
      options: ['a[i] < m', 'a[i] > a[0]', 'a[i] > m', 'm > a[0]'], answer: 2,
      explanation: '每個元素要和「目前最大值 m」比。若寫成 a[i] > a[0]，最後的 7 也大於 3，會把 8 蓋掉。'
    },
    {
      topic: '演算法', title: '線性搜尋提早回傳',
      code: String.raw`int find(int a[], int n, int x) {
    for (int i = 0; i < n; i = i + 1)
        if (a[i] == x)
            return i;
    return -1;
}
int main() {
    int a[4] = {4, 7, 7, 2};
    printf("%d %d\n", find(a, 4, 7), find(a, 4, 9));
    return 0;
}`,
      options: ['2 -1', '1 0', '2 4', '1 -1'], answer: 3,
      explanation: 'return 會立刻離開函式，所以 7 回傳第一次出現的索引 1；9 不存在，迴圈跑完後回傳 -1。'
    },
    {
      topic: '輸入', title: 'scanf 依序讀入',
      prompt: '若輸入為 4 1 2 3 4，輸出為何？',
      code: String.raw`int n, x, s = 0;
scanf("%d", &n);
for (int i = 0; i < n; i = i + 1) {
    scanf("%d", &x);
    s = s * 2 + x;
}
printf("%d\n", s);`,
      options: ['26', '10', '11', '49'], answer: 0,
      explanation: '第一個 4 存進 n，接著讀四個數。s 依序為 1、4、11、26。scanf 讀整數變數時要加 &，相當於告訴它要存到哪裡。'
    }
  ],
  exam: [
    {
      title: '巢狀 if 與 else 的配對',
      code: String.raw`int a = 7, b = 4;
if (a > 5)
    if (b > 5)
        printf("A");
    else
        printf("B");
else
    printf("C");
printf("D");`,
      options: ['BD', 'CD', 'AD', 'D'], answer: 0,
      explanation: 'a > 5 成立，進入內層；b > 5 不成立，走內層 else 印 B。最後的 D 不屬於任何 if，一定會印。'
    },
    {
      title: '一連串條件的更新',
      code: String.raw`int x = 15;
if (x % 3 == 0)
    x = x + 4;
if (x % 5 == 0)
    x = x + 10;
else if (x > 18)
    x = x - 7;
else
    x = 0;
if (x)
    x = x * 2;
printf("%d\n", x);`,
      options: ['58', '12', '24', '0'], answer: 2,
      explanation: '第一個 if 後 x = 19，判斷第二個 if 時要用 19 而不是 15。19 不是 5 的倍數但大於 18，變成 12；12 非 0，再乘 2 得 24。'
    },
    {
      title: '運費判斷有幾個重量算錯',
      prompt: '正確運費：1～10 公斤 60 元、11～20 公斤 80 元、21～30 公斤 100 元、31～50 公斤 120 元。w 為 1～50 的整數，下列程式會算錯幾種重量？',
      code: String.raw`if (w <= 10)
    fee = 60;
else if (w < 30)
    fee = 100;
else if (w <= 20)
    fee = 80;
else
    fee = 120;`,
      options: ['10', '11', '12', '20'], answer: 1,
      explanation: '11～20 會先符合 w < 30，算成 100 元，錯 10 種；30 不符合 w < 30，落到 else 算成 120 元，再錯 1 種。共 11 種。'
    },
    {
      title: '內圈起點會變動',
      code: String.raw`int c = 0;
for (int i = 1; i <= 6; i = i + 1)
    for (int j = i; j <= 6; j = j + 2)
        c = c + 1;
printf("%d\n", c);`,
      options: ['21', '9', '18', '12'], answer: 3,
      explanation: 'i 為 1 到 6 時，內圈分別執行 3、3、2、2、1、1 次，合計 12。'
    },
    {
      title: '補上內圈條件',
      prompt: '若輸出為 1 2 4 3 6 9 4 8 12 16，空格應填入什麼？',
      code: String.raw`for (int i = 1; i <= 4; i = i + 1)
    for (int j = 1; ____; j = j + 1)
        printf("%d ", i * j);`,
      options: ['j < i', 'j <= i', 'j <= 4', 'i * j <= 4'], answer: 1,
      explanation: '輸出分組為 1／2 4／3 6 9／4 8 12 16，第 i 組有 i 個數，所以 j 要從 1 跑到 i。'
    },
    {
      title: '靠右對齊的三角形',
      prompt: '要印出註解中的圖形，空格應填入什麼？',
      code: String.raw`/* 目標圖形：
   #
  ##
 ###
####
*/
for (int i = 1; i <= 4; i = i + 1) {
    for (int j = ____; j > 0; j = j - 1)
        printf(" ");
    for (int k = 1; k <= i; k = k + 1)
        printf("#");
    printf("\n");
}`,
      options: ['i', '5 - i', '4 - i', 'i - 1'], answer: 2,
      explanation: '第 1 到 4 列的空白數是 3、2、1、0，也就是 4 - i。填 5 - i 時每列會多一個空白。'
    },
    {
      title: '拆位數並重組',
      code: String.raw`int n = 5273, s = 0;
while (n > 0) {
    int d = n % 10;
    if (d % 2 == 1)
        s = s * 10 + d;
    n = n / 10;
}
printf("%d\n", s);`,
      options: ['375', '573', '15', '3725'], answer: 0,
      explanation: '從個位開始依序取得 3、7、2、5，只保留奇數。s 依序為 3、37、375。'
    },
    {
      title: '哪個改法仍然不對',
      prompt: '下列程式原本要印出剛好 12 個 *，但次數有誤。只替換 for 那一行，哪一個改法仍無法印出剛好 12 個？',
      code: String.raw`for (int i = 0; i <= 36; i = i + 3)
    printf("*");`,
      options: [
        'for (int i = 1; i <= 36; i = i + 3)',
        'for (int i = 0; i < 36; i = i + 3)',
        'for (int i = 3; i <= 36; i = i + 3)',
        'for (int i = 3; i < 36; i = i + 3)'
      ], answer: 3,
      explanation: '原程式 i 為 0、3、…、36，共 13 次。前三種改法都是 12 次；最後一種為 3、6、…、33，只有 11 次。'
    },
    {
      title: '整數算式的順序',
      code: String.raw`int a = 17, b = 5;
int c = a / b * b + a % b - b / 2;
printf("%d\n", c);`,
      options: ['17', '16.5', '14', '15'], answer: 3,
      explanation: '/、*、% 同級，由左到右。a / b * b = 3 × 5 = 15，a % b = 2，b / 2 = 2，所以 15 + 2 - 2 = 15。'
    },
    {
      title: '相反條件',
      prompt: '下列哪個條件和程式中的條件，在 x、y 為任何整數時結果都相同？',
      code: String.raw`!(x > 3 && y <= 5)`,
      options: ['x <= 3 && y > 5', 'x <= 3 || y > 5', 'x < 3 || y >= 5', 'x > 3 || y <= 5'], answer: 1,
      explanation: '「兩者都成立」的相反是「至少一個不成立」：&& 變 ||，x > 3 變 x <= 3，y <= 5 變 y > 5。'
    },
    {
      title: '同名的全域變數與參數',
      code: String.raw`int x = 5;
void f(int x) {
    x = x + 3;
    printf("%d ", x);
}
void g() {
    x = x * 2;
}
int main() {
    f(x);
    g();
    f(x);
    printf("%d\n", x);
    return 0;
}`,
      options: ['8 13 10', '8 19 19', '8 13 13', '8 8 5'], answer: 0,
      explanation: 'f 裡的 x 是參數，只改複本，印 8 後全域 x 仍是 5。g 沒有自己的 x，會把全域 x 改成 10。再呼叫 f 印 13，最後全域 x 是 10。'
    },
    {
      title: '奇偶分流的遞迴',
      code: String.raw`int f(int n) {
    if (n <= 1)
        return 1;
    if (n % 2 == 0)
        return f(n / 2) + n;
    return f(n - 1) + 1;
}
int main() {
    printf("%d\n", f(11));
    return 0;
}`,
      options: ['18', '28', '19', '11'], answer: 2,
      explanation: '依序呼叫 11、10、5、4、2、1。由內往外：f(1)=1、f(2)=3、f(4)=7、f(5)=8、f(10)=18、f(11)=19。'
    },
    {
      title: '各位數字和',
      prompt: '要讓 f(n) 回傳正整數 n 的各位數字總和，例如 f(5038) = 16，空格應填入什麼？',
      code: String.raw`int f(int n) {
    if (n < 10)
        return n;
    return ____;
}`,
      options: ['n / 10 + f(n % 10)', 'f(n / 10)', 'n % 10 * f(n / 10)', 'n % 10 + f(n / 10)'], answer: 3,
      explanation: 'n % 10 取個位，n / 10 去掉個位後交給下一層。若兩者對調，f(5038) 會變成 503 + 8。'
    },
    {
      title: '遞迴前後都有輸出',
      code: String.raw`void p(int n) {
    if (n > 0) {
        printf("%d", n);
        p(n - 2);
        printf("%d", n - 1);
    }
}
int main() {
    p(5);
    return 0;
}`,
      options: ['531420', '531024', '543210', '024135'], answer: 1,
      explanation: '往內呼叫時印 5、3、1。p(-1) 不輸出，接著由內往外印 n - 1：0、2、4。'
    },
    {
      title: '遞迴總共呼叫幾次',
      prompt: '執行 f(6) 時，函式 f 總共被呼叫幾次？（包含 f(6) 本身）',
      code: String.raw`int f(int n) {
    if (n < 3)
        return 1;
    return f(n - 1) + f(n - 3);
}`,
      options: ['11', '6', '9', '13'], answer: 0,
      explanation: '設 c(n) 為呼叫次數，n < 3 時 c = 1，其餘 c(n) = 1 + c(n-1) + c(n-3)。c(3)=3、c(4)=5、c(5)=7、c(6)=1+7+3=11。6 是回傳值，不是次數。'
    },
    {
      title: '遞迴的停止條件',
      prompt: '已知 F(10) 的回傳值是 22，空格應填入什麼？',
      code: String.raw`int F(int n) {
    if (____)
        return 0;
    return n + F(n - 3);
}`,
      options: ['n == 0', 'n <= 1', 'n <= 0', 'n < 5'], answer: 2,
      explanation: '22 = 10 + 7 + 4 + 1，代表 n = 1 時還要加，到 n = -2 才停。n == 0 永遠碰不到，遞迴不會正常結束。'
    },
    {
      title: '兩個函式互相呼叫',
      code: String.raw`int b(int n);
int a(int n) {
    if (n <= 0)
        return 0;
    return 1 + b(n - 1);
}
int b(int n) {
    if (n <= 0)
        return 0;
    return 2 + a(n - 2);
}
int main() {
    printf("%d\n", a(8));
    return 0;
}`,
      options: ['8', '12', '10', '9'], answer: 3,
      explanation: '第一行先宣告 b，讓 a 可以呼叫它。順序為 a(8)、b(7)、a(5)、b(4)、a(2)、b(1)、a(-1)，加總 1+2+1+2+1+2+0 = 9。'
    },
    {
      title: '修正次方函式',
      prompt: 'pw(a, n) 應回傳 a 的 n 次方（n ≥ 0），但目前結果不正確。下列哪個修改可以修正？',
      code: String.raw`int pw(int a, int n) {
    int r = 0;
    if (n > 0)
        r = a * pw(a, n - 1);
    return r;
}`,
      options: ['將 r = 0 改為 r = 1', '將 n > 0 改為 n >= 0', '將 a * pw 改為 a + pw', '將 r = 0 改為 r = a'], answer: 0,
      explanation: 'n = 0 時應回傳 1，現在回傳 0，之後每層都乘到 0。r = a 會多乘一次；改成加法則變成 a × n。'
    },
    {
      title: '輾轉相減求最大公因數',
      prompt: 'a、b 為任意正整數，迴圈結束時 a 應為兩者的最大公因數。空格應填入什麼？',
      code: String.raw`while (a != b) {
    if (a > b)
        ____;
    else
        b = b - a;
}
printf("%d\n", a);`,
      options: ['a = b - a', 'a = a - b', 'b = a - b', 'a = a % b'], answer: 1,
      explanation: '每次用大的減小的，直到相等。a = a % b 在整除時會讓 a 變成 0，例如 36 和 12，之後 b 減 0 永遠不變，迴圈不會停。'
    },
    {
      title: '陣列往後搬移',
      code: String.raw`int a[6] = {4, 8, 1, 9, 3, 7};
int t = a[5];
for (int i = 1; i < 6; i = i + 1)
    a[i] = a[i - 1];
a[0] = t;
for (int i = 0; i < 6; i = i + 1)
    printf("%d ", a[i]);`,
      options: ['7 4 8 1 9 3', '4 4 4 4 4 4', '7 4 4 4 4 4', '8 1 9 3 7 4'], answer: 2,
      explanation: '由前往後搬時，a[1] 先被改成 4，a[2] 再複製到新的 a[1]，於是全部變成 4。要正確右移必須從最後一格往前搬。'
    },
    {
      title: '用陣列計次',
      code: String.raw`int a[10] = {3, 1, 4, 1, 5, 9, 2, 6, 5, 3};
int c[10] = {0};
for (int i = 0; i < 10; i = i + 1)
    c[a[i]] = c[a[i]] + 1;
for (int i = 0; i < 10; i = i + 1)
    if (c[i] > 1)
        printf("%d ", i);`,
      options: ['1 3 5', '3 1 5', '2 4 6 9', '2 2 2'], answer: 0,
      explanation: 'c[v] 記錄數值 v 出現幾次。出現兩次以上的是 1、3、5；第二個迴圈依索引由小到大輸出，不是依原本出現順序。'
    },
    {
      title: '兩條對角線',
      code: String.raw`int m[3][4] = {{1, 2, 3, 4},
               {5, 6, 7, 8},
               {9, 10, 11, 12}};
int s = 0;
for (int i = 0; i < 3; i = i + 1)
    s = s + m[i][3 - i] - m[i][i];
printf("%d\n", s);`,
      options: ['0', '21', '18', '3'], answer: 3,
      explanation: '加上 m[0][3]、m[1][2]、m[2][1]，即 4 + 7 + 10 = 21；減去 m[0][0]、m[1][1]、m[2][2]，即 1 + 6 + 11 = 18。答案是 3。'
    },
    {
      title: '用前綴和求區間',
      prompt: 's[i] 是 a[1] 到 a[i] 的總和，s[0] = 0。要計算 a[L] 到 a[R]（包含兩端，1 ≤ L ≤ R）的總和，空格應填入什麼？',
      code: String.raw`s[0] = 0;
for (int i = 1; i <= n; i = i + 1)
    s[i] = s[i - 1] + a[i];
printf("%d\n", ____);`,
      options: ['s[R] - s[L]', 's[R] - s[L - 1]', 's[R - 1] - s[L - 1]', 's[R] - s[L + 1]'], answer: 1,
      explanation: '從前 R 個的總和扣掉前 L - 1 個，留下的正好是 a[L] 到 a[R]。減 s[L] 會把 a[L] 也扣掉。'
    },
    {
      title: '找出能測到錯誤的資料',
      prompt: '程式想找出最大值 p 與第二大值 q，但寫法有誤。下列哪一組陣列資料可以測出錯誤？',
      code: String.raw`int p = -1, q = -1;
for (int i = 0; i < 3; i = i + 1) {
    if (a[i] > p)
        p = a[i];
    else if (a[i] > q)
        q = a[i];
}
printf("%d %d\n", p, q);`,
      options: ['{9, 5, 7}', '{5, 9, 7}', '{5, 7, 9}', '{9, 7, 5}'], answer: 2,
      explanation: '更新最大值時，沒有把舊的最大值交給 q。資料由小到大時每次都走第一個 if，q 停在 -1；其餘三組碰巧得到 9 7。'
    },
    {
      title: '堆疊的取出順序',
      code: String.raw`int st[10], top = 0;
for (int i = 1; i <= 6; i = i + 1) {
    st[top] = i;
    top = top + 1;
    if (i % 3 == 0) {
        top = top - 1;
        printf("%d ", st[top]);
        top = top - 1;
        printf("%d ", st[top]);
    }
}`,
      options: ['3 2 6 5', '1 2 3 4', '3 2 5 4', '2 3 5 6'], answer: 0,
      explanation: '堆疊後進先出。放入 1、2、3 後取出 3、2，剩 1；再放入 4、5、6，取出 6、5。'
    },
    {
      title: '佇列的處理過程',
      code: String.raw`int q[20] = {5, 6, 7};
int head = 0, tail = 3;
for (int i = 0; i < 4; i = i + 1) {
    int x = q[head];
    head = head + 1;
    if (x % 2 == 0)
        q[tail] = x / 2;
    else
        q[tail] = x + 1;
    tail = tail + 1;
}
for (int i = head; i < tail; i = i + 1)
    printf("%d ", q[i]);`,
      options: ['6 3 8', '3 8 3', '8 3 3', '3 3 8'], answer: 1,
      explanation: '佇列先進先出，內容依序為 5 6 7 → 6 7 6 → 7 6 3 → 6 3 8 → 3 8 3。'
    },
    {
      title: '二分搜尋執行幾輪',
      code: String.raw`int a[16], count = 0;
for (int i = 0; i < 16; i = i + 1)
    a[i] = 2 * i;
int low = 0, high = 15, x = 30;
while (low <= high) {
    int mid = (low + high) / 2;
    count = count + 1;
    if (a[mid] == x)
        break;
    else if (a[mid] < x)
        low = mid + 1;
    else
        high = mid - 1;
}
printf("%d\n", count);`,
      options: ['4', '16', '1', '5'], answer: 3,
      explanation: '30 在 a[15]。mid 依序為 7、11、13、14、15，第 5 輪才找到。'
    },
    {
      title: '排序做到一半',
      prompt: '外圈只執行兩輪，輸出為何？',
      code: String.raw`int a[5] = {6, 3, 8, 1, 5}, t;
for (int i = 0; i < 2; i = i + 1)
    for (int j = i + 1; j < 5; j = j + 1)
        if (a[j] < a[i]) {
            t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
for (int i = 0; i < 5; i = i + 1)
    printf("%d ", a[i]);`,
      options: ['1 3 5 6 8', '3 6 1 5 8', '1 3 8 6 5', '1 6 8 3 5'], answer: 2,
      explanation: '第一輪：3 6 8 1 5 → 1 6 8 3 5，最小值到第 0 格。第二輪：3 和 6 交換得 1 3 8 6 5。後三格還沒排好。'
    },
    {
      title: '三層迴圈的次數',
      prompt: '當 n = 64 時，輸出為何？',
      code: String.raw`int c = 0;
for (int i = 1; i <= n; i = i + 1)
    for (int j = 1; j <= n; j = j * 2)
        for (int k = 1; k <= 3; k = k + 1)
            c = c + 1;
printf("%d\n", c);`,
      options: ['1344', '1152', '448', '12288'], answer: 0,
      explanation: 'j 為 1、2、4、8、16、32、64，共 7 次，不是 6 次。總次數 64 × 7 × 3 = 1344。'
    },
    {
      title: '找出多餘的一行',
      prompt: '程式把總秒數 t（t ≥ 0）換成 h 時 m 分 s 秒。刪除哪一行後，h、m、s 的結果仍永遠正確？',
      code: String.raw`int h = 0, m = 0, s = 0;
h = t / 3600;    // 第 1 行
t = t % 3600;    // 第 2 行
m = t / 60;      // 第 3 行
t = t % 60;      // 第 4 行
s = t % 60;      // 第 5 行`,
      options: ['第 2 行', '第 4 行', '第 3 行', '第 5 行'], answer: 1,
      explanation: '第 5 行已經取 60 的餘數，先做一次第 4 行不會改變結果。刪除第 2 行則 m 會把小時也算進去。'
    }
  ],
  coding: [
    {
      title: '第 1 題：停車費',
      description: '停車場前 30 分鐘免費。超過 30 分鐘後，超出的時間每 30 分鐘收 20 元，不足 30 分鐘以 30 分鐘計算。每次停車最多收 200 元。請計算停車費。',
      input: '一個整數 m，代表停車分鐘數。0 ≤ m ≤ 1440。',
      output: '輸出一個整數，代表停車費。',
      samples: [['75', '40'], ['30', '0']],
      tests: [['75', '40'], ['30', '0'], ['31', '20'], ['60', '20'], ['1440', '200']],
      solution: 'm = int(input())\nif m <= 30:\n    print(0)\nelse:\n    print(min(200, (m - 30 + 29) // 30 * 20))',
      explanation: '超出的時間是 m - 30。加 29 再整除 30 就是向上取整。最後用 min 限制上限，並確認 30、31、60 這些邊界。'
    },
    {
      title: '第 2 題：密碼規則檢查',
      description: '一組密碼有 6 個數字，必須符合三項規則：\nA. 第一個數字和最後一個數字不同。\nB. 六個數字的總和是偶數。\nC. 任何相鄰的兩個數字都不相同。\n請檢查每組密碼違反哪些規則。',
      input: '第一行有一個整數 n，代表密碼組數。接著 n 行，每行 6 個 0～9 的整數，以空白分隔。1 ≤ n ≤ 100。',
      output: '每組輸出一行：依字母順序印出違反的規則代號，中間沒有空白；每個代號最多一次。全部符合則輸出 OK。',
      samples: [['3\n1 2 3 4 5 6\n1 1 2 3 4 1\n2 0 2 0 2 4', 'B\nAC\nOK']],
      tests: [
        ['3\n1 2 3 4 5 6\n1 1 2 3 4 1\n2 0 2 0 2 4', 'B\nAC\nOK'],
        ['1\n5 5 5 5 5 5', 'AC'],
        ['2\n0 0 1 2 4 0\n3 1 4 1 5 3', 'ABC\nAB'],
        ['2\n1 2 2 4 5 6\n7 1 2 3 4 7', 'C\nA'],
        ['2\n0 0 1 2 4 6\n1 3 5 7 9 9', 'BC\nC']
      ],
      solution: "n = int(input())\nfor _ in range(n):\n    a = list(map(int, input().split()))\n    bad = ''\n    if a[0] == a[5]:\n        bad += 'A'\n    if sum(a) % 2 != 0:\n        bad += 'B'\n    if any(a[i] == a[i + 1] for i in range(5)):\n        bad += 'C'\n    print(bad or 'OK')",
      explanation: '三項規則各自獨立，要用三個 if，不能用 elif。相鄰比較只到第 5 個數字，避免索引超出範圍；同一規則違反多次也只加一次代號。'
    },
    {
      title: '第 3 題：最佳兩回合',
      description: '比賽有 n 位選手，編號 1 到 n，每人進行三回合。每位選手的總分是三回合中較高兩回合的分數和。請找出總分最高的選手；若有多人同分，選編號最小的。',
      input: '第一行有一個整數 n。接著 n 行，依編號順序給出每位選手的三個分數。1 ≤ n ≤ 100，分數為 0～100 的整數。',
      output: '輸出一行兩個整數：選手編號與總分，中間以一個空白分隔。',
      samples: [['3\n80 90 70\n95 60 80\n85 85 85', '2 175']],
      tests: [
        ['3\n80 90 70\n95 60 80\n85 85 85', '2 175'],
        ['1\n0 0 0', '1 0'],
        ['3\n50 60 70\n70 60 10\n60 70 0', '1 130'],
        ['2\n1 2 3\n100 100 100', '2 200'],
        ['4\n10 20 30\n30 40 1\n5 69 1\n70 0 3', '3 74']
      ],
      solution: 'n = int(input())\nbest = -1\nwho = 0\nfor i in range(1, n + 1):\n    a = list(map(int, input().split()))\n    total = sum(a) - min(a)\n    if total > best:\n        best = total\n        who = i\nprint(who, best)',
      explanation: '三個分數的總和減去最小值，就是較高兩回合的和。best 從 -1 開始，全部 0 分時才會更新；用 > 而不是 >=，同分時保留較小的編號。'
    }
  ]
};
if (typeof module !== 'undefined') module.exports = APCS_C_BANK;
