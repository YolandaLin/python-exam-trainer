# APCS 初級備考與 Python 基礎課程

以 APCS 初級備考為主要方向，保留原有 Python 課程與學習紀錄。

這裡是 Python 複習題網站專案，和課程教材、考題整理分開維護。

計畫書見 [PLAN.md](PLAN.md)，計畫進度見 [PROGRESS.md](PROGRESS.md)，部署說明見 [DEPLOYMENT.md](DEPLOYMENT.md)。

## APCS 備考工作台（2026-09-08）

本次將網站定位調整為 APCS 初級備考。新入口是 `/static/apcs.html`，原登入首頁已有明顯連結；原有 32 節 Python 課程、169 題與帳號學習進度保留。本版經 GitHub main 推送，由 Render 自動部署；公開站為 https://python-exam-trainer.onrender.com/，APCS 入口為 /static/apcs.html。

### 學習與解鎖順序

1. 五個核心單元：輸入輸出、算術、條件、迴圈、位元。每單元有教學、範例與 5 題原創檢查題。
2. 每個單元至少答對 4 / 5（80%）才算達標。熟手可以做 25 題診斷，但仍按各單元判斷；不能以總分掩蓋某個單元不足。
3. 五單元都達標後，完成另外 10 題混合驗收，至少 8 / 10 才解鎖綜合題庫與限時模擬。
4. 綜合題庫不限時，選答後可看解析。它與識讀模擬共用題目，已練過的模考分數可能偏高。
5. 識讀原創模擬：30 題、90 分鐘，Python 題本風格。包含追蹤、填空、除錯與基本演算法，未經官方難度等化。
6. 初級實作原創模擬：3 題、120 分鐘，每題 100 分。每題 5 組等權測資，採最後一次完成提交的成績；這是本站練習評分，不能當正式級分。

新增 68 題原創題目：25 題單元／診斷、10 題混合驗收、30 題識讀、3 題實作。與原本語法小題分開，均非官方考古題。

### 考試操作與保存

- 題號導航、倒數、待檢查標記、換題與重新整理保存、到時自動交卷、手動交卷確認、交卷後鎖定及解析。
- 實作可編輯 Python、匯入／下載 .py、使用自訂輸入執行、確認程式碼後提交，並保留歷次提交紀錄。
- 正式系統是桌面 IDE 撰寫再上傳程式檔案。本頁的瀏覽器編輯器是練習輔助，不是官方系統。
- 使用「個人練習代號」區分本機紀錄。APCS 達標與考卷資料存於瀏覽器 localStorage，**尚未串接既有登入帳號或同步到伺服器**。共用電腦上的其他人可查看這些紀錄。
- 同代號同科新開試卷會取代舊卷，開始前會確認。可匯出作答 JSON 備份，目前沒有 JSON 匯入恢復功能。
- 離開頁面仍繼續計時；重開已過期的考卷會直接交卷。頁面載入後可離線作答保存，但不是完整離線安裝版；第一次載入 Python 執行器需要網路。
- Python 每次使用獨立 Worker，每組測資限制 5 秒並限制輸出長度；逾時會停止該次 Worker，之後可再執行。網路／載入失敗不計作新提交，避免覆蓋先前分數。
- 評測忽略 CRLF 差異、各行行尾空白與檔尾空白，保留行內空白和資料行分隔。測資、解答在客戶端可讀，屬自主練習工具，不能作為防作弊或安全隔離評測服務。

### 新增測試

`node --test tests/apcs/core.test.cjs`：計時、鎖定、最後提交評分、輸出比對、Python 題庫參考解答與 Worker 取消。

`npx playwright test --config=playwright.apcs.config.js`：實際點擊學習與診斷達標流程、混合驗收 7／8 題邊界、代號隔離、作答保存、交卷、真實 Pyodide 的 stdin／錯誤／逾時／恢復、實作上傳與評分。測試在自己的 Node HTTP 伺服器執行，不會碰既有服務或資料庫。

測試截圖位於 `test-results/apcs-workbench.png`、`test-results/apcs-reading.png`、`test-results/apcs-coding.png`。

## 目錄

- `app/`：網頁程式碼。
- `content/`：題目、解析與可匯入資料。
- `scripts/`：資料轉換、檢查與產生工具。
- `render.yaml`：Render Blueprint 部署設定。

## 資料來源

初期課程與題目資料可從 `../02-雄女電資班考題整理/` 的筆記整理轉出。

第一版先使用第 1 到第 4 講課程與題庫；目前已擴充到第 10 講，合計 32 節課程、169 題，部署成公開網站供兩位學生在家登入使用。

## 本機啟動

```bash
pip install -r requirements.txt
python scripts/check_questions.py
python scripts/check_lessons.py
python scripts/check_app_flow.py
python -m uvicorn app.main:app --reload
```

開啟：

```text
http://127.0.0.1:8000
```

## 瀏覽器端對端測試

首次安裝：

```bash
npm install
npx playwright install chromium
```

執行總複習 E2E 測試：

```bash
npm run test:e2e
```

測試會自動啟動使用獨立暫存資料庫的 FastAPI 伺服器，不會修改本機開發或正式環境的學生進度。失敗時可用 `npm run test:e2e:report` 查看報告。

## 帳號

系統預設使用下列帳號名稱；初始密碼不寫入 README 或 Git，請在環境變數設定：

| 角色 | 帳號 |
|---|---|
| 管理者 | `admin` |
| 學生 | `student1` |
| 學生 | `student2` |

正式部署前必須設定三組非預設初始密碼，參考 [.env.example](.env.example)。環境變數不會在服務重啟時覆寫既有帳號；需輪替時執行 `python scripts/reset_password.py --username 帳號`。

## 部署

目前以 Render Blueprint 部署，會建立 FastAPI Web Service 與 PostgreSQL。詳見 [DEPLOYMENT.md](DEPLOYMENT.md)。

## 第一版功能

- 登入 / 登出。
- 登入後先看到下一堂課。
- 第 1 到第 10 講共 32 節課程，已改寫成初學者可讀的上課講解。
- 第 1 到第 10 講共 169 題，每節課至少 3 題小檢查/練習題，常見誤解另有明確對應題。
- 課程內可把範例程式放到 Python 執行區試跑。
- 課文、範例、題目與解析提供 Python 語法上色，區分內建函式、預設方法與自訂函式。
- 課後小檢查會記錄答題結果。
- 完成課程後進入對應練習題。
- 實作區提供 5 個由簡入門的小任務：輸出、自我介紹、兩數相加、及格判斷與購物計算器。
- 實作任務可在瀏覽器執行、執行測試並保存進度，管理者可查看學生完成狀態。
- 一次出一題。
- 作答後立即顯示正解、解析與常見錯因。
- 答錯後可連回建議重讀課程。
- 依觀念更新熟練度與弱點。
- 儀表板顯示答題數、正確率、薄弱觀念。
- 全部課程完成後解鎖 20 題一輪的總複習，錯誤率高與薄弱觀念會提高出題頻率。
- 管理者可看兩位學生簡表。
- 網頁 Python 執行區使用 Pyodide，在瀏覽器端執行。
