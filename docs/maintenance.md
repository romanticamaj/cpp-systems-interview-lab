# 內容維護與驗證

[專案總覽](../README.md) · [文件導覽](README.md) · [筆記目錄](../notes/README.md)

## 原始資料與生成檔

| 想修改的內容 | 編輯來源 | 重建輸出 |
|---|---|---|
| 12 課解說、練習、追問與參考來源 | `content/lessons.json` | `assets/course.js` |
| 原創 C++17 範例 | `exercises/` | `assets/course.js` 內顯示的程式碼 |
| 筆記 item、英文關鍵字與程式片段 | `notes/<book>/ch*.md` | `assets/library.js` |
| 書籍介紹、版本脈絡、主題交叉索引 | `content/library.json` | `assets/library.js` |
| 外部教材版本 | `upstream/` gitlinks | `content/sources.json`、`assets/course.js` |
| 導覽、閱讀器、搜尋、版面 | `index.html`、`assets/app.js`、`assets/style.css` | 無，直接讀取 |
| 課程進度 | `assets/state.js` | 無，存在使用者瀏覽器 |

`assets/course.js`、`assets/library.js`、`content/sources.json` 是生成檔，應與來源一起提交，讓 clone 後可以直接開啟網頁。它們會被重建覆蓋。

## 建置與檢查

需要 Python 3.9+、Git、Node.js 與 C++17 compiler；完整課程重建／驗證前，先初始化教材：

```bash
git submodule update --init --recursive
python3 scripts/build_content.py
python3 scripts/verify.py
git diff --check
```

只修改書籍筆記或筆記索引時，可獨立重建，不需要下載 submodules：

```bash
python3 scripts/build_library.py
```

課程仍維持 12 課。新增筆記章節時需遵守 H1 書名／章節／item 範圍、H2 `Item N — 標題`、`> Keywords:` 與 fenced `cpp` 區塊的格式。建置器會拒絕未支援的段落格式、不連續或重複的 item，以及未列入書籍設定的 Markdown，避免漏掉內容。若需要其他 Markdown 格式，先擴充 parser 與對應驗證。

主題對照使用既有 lesson ID 與 chapter ID；重建時會檢查是否存在。筆記程式原文不經 HTML 解讀，網頁會 escape 後顯示並上色。課程與筆記 bundle 預先載入，file:// 下不需要 fetch。

## 驗證範圍

`python3 scripts/verify.py` 檢查：

- 課程原始資料、實際顯示的 C++ 程式碼與原始檔完全一致。
- 五個 submodules 的 HEAD、staged gitlink 與來源 manifest 相符，來源檔案存在。
- 筆記 bundle 可從 Markdown／目錄設定完整重建；23 章、132 個 item 的連續性、關鍵字與主題連結完整。
- 網頁資產存在，腳本／樣式不從 CDN 載入，JavaScript 語法正確。
- 進度持久儲存、資料損壞、禁止 storage、未知 ID 等情境。
- 原創 C++ 範例以 `-std=c++17 -Wall -Wextra -Wpedantic -Werror -pthread` 編譯並執行安全範例。
- Queue 的容量 0/1、FIFO、full/empty、重複 close、單／多等待者喚醒、close 後 drain，以及 4 producers × 1000 筆對 3 consumers 的唯一性與完整性。

`02_race_unsafe.cpp` 是故意 UB，只編譯不執行。測試使用 assert，請勿加上 `-DNDEBUG`。筆記片段未經編譯驗證，bundle 一致性不代表語義正確性證明。

## 瀏覽器互動驗證

另需 Playwright 與 Chrome，不是網站的執行依賴。使用既有環境：

```bash
PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright node tests/browser.cjs
```

測試直接開啟 file://，檢查首頁、筆記章節／item、搜尋、主題索引、指南、12 課 desktop/mobile、進度、禁止 storage、skip link、剪貼簿 fallback、口述模式與 atomic 模型。檢查頁面錯誤與非預期遠端請求，screenshots 存在忽略追蹤的 `build/`。請配合視覺檢查確認閱讀體驗。

## 單檔編譯與 TSan 實驗

```bash
c++ -std=c++17 -Wall -Wextra -pthread exercises/05_mailbox.cpp -o /tmp/mailbox
/tmp/mailbox
```

若 toolchain 支援，可對故意 UB 範例做 ThreadSanitizer 診斷：

```bash
c++ -std=c++17 -g -O1 -fsanitize=thread -pthread exercises/02_race_unsafe.cpp -o /tmp/race-tsan
/tmp/race-tsan
```

這是偵錯實驗，TSan 可能報錯並以非零狀態結束；沒有報錯不等於正確性證明。

## 更新外部教材

一般學習只需使用固定版本。若主動更新 submodule，先檢查書籍版本、來源路徑與課程敘述是否仍適用，再重建、stage 新 gitlinks、驗證：

```bash
python3 scripts/build_content.py
git add upstream content/sources.json assets/course.js
python3 scripts/verify.py
```

檢查 diff 後，連同其他對應來源變更一起提交。請保留上游原碼與各自授權；父 repo 的 MIT 不涵蓋 `upstream/`。

## 尚未由測試證明的事情

未執行所有上游 listings、Linux real-time policies、MCU 交叉編譯或全部 thread interleavings；未證明 WCET 或 hard real-time deadline。Queue 是固定容量 `int`、mutex 與 blocking wait 的教學版本，不是 lock-free、wait-free 或 ISR-safe。效能與安全性仍需根據實際合約、平台與環境評估。
