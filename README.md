# C++ Systems Interview Lab

一份可離線閱讀的繁體中文 tutorial：用 **合約 → invariant → 程式推演 → 實作 → 面試口述**，連起並行、物件設計與即時系統。

## 開始閱讀

直接開啟 `index.html`，不需 Node、套件安裝或網路：

```bash
open ~/cpp-systems-interview-lab/index.html
```

也可啟動本機 HTTP server，讓網址與瀏覽器進度儲存的行為較一致：

```bash
cd ~/cpp-systems-interview-lab
python3 -m http.server 8765 --bind 127.0.0.1
# 瀏覽 http://127.0.0.1:8765
```

GitHub 原碼與外部參考連結需要網路；「本機原始檔」使用已下載的 submodules。頁面的 JavaScript、字型、樣式與原創範例全在本機，不載入 CDN。

## 怎麼學

每次一到兩課。讀解說前先猜執行順序，練習從空檔重寫；完成後開啟「口述練習模式」，回答追問再展開對照。只有能不看解答說明且做完練習，才勾選完成。隔天重新回答，不把看懂當成會寫。

| 課 | 主題 | 原創範例 |
|---|---|---|
| 01 | Thread lifetime、reference capture、join | `exercises/01_lifetime.cpp` |
| 02 | Data race、邏輯競態、atomic RMW、CAS | `02_atomic_logic.cpp`；另有故意 UB 範例 |
| 03 | Mutex、RAII、鎖粒度、visibility | `03_mutex.cpp` |
| 04 | Deadlock、鎖順序、多鎖 transaction | `04_transfer.cpp` |
| 05 | Condition variable、predicate、wakeups | `05_mailbox.cpp` |
| 06 | Concurrent API、linearization、exception contract | `06_stack.cpp` |
| 07 | Atomic ordering、一次性發布、progress guarantees | `07_publication.cpp` |
| 08 | Inheritance、virtual destructor、slicing、composition | `08_inheritance.cpp` |
| 09 | CRTP、static dispatch、EBO 與設計取捨 | `09_crtp.cpp` |
| 10 | Deadline、WCET、jitter、response-time reasoning | `10_periodic.cpp` |
| 11 | ISR、interrupt masking、priority inversion | 平台推理與原書閱讀，不提供假可攜 ISR 程式 |
| 12 | Bounded queue、close/drain、shutdown 合約 | `bounded_queue.hpp`、`12_queue_demo.cpp` |

整條主線約 10 小時（依個人熟悉程度調整），不含延伸閱讀。這是一份面試準備課程，不保證特定面試結果，也不是 hard real-time 認證。

## 編譯與驗證

需要 Python 3.9+、Git、Node.js 與 C++17 compiler。macOS 可使用 Xcode Command Line Tools 的 `c++`；Linux 可使用 GCC／Clang。

```bash
cd ~/cpp-systems-interview-lab
python3 scripts/verify.py
```

驗證包含：

- 課程資料、實際顯示程式碼與原始檔一致；來源路徑存在；5 個 submodule 的 HEAD／gitlink／來源 manifest 一致。
- JavaScript 語法與進度儲存測試，涵蓋資料損壞、禁止 storage、未知 ID。
- 原創範例以 C++17、`-Wall -Wextra -Wpedantic -Werror -pthread` 編譯；執行安全範例。
- Bounded queue 的容量 0/1、FIFO、full/empty、close 重複呼叫、單／多等待者喚醒、close 後 drain，以及 4 producers × 1000 筆對 3 consumers 的唯一性與完整性檢查。

單獨編譯：

```bash
c++ -std=c++17 -Wall -Wextra -pthread exercises/05_mailbox.cpp -o /tmp/mailbox
/tmp/mailbox
```

`02_race_unsafe.cpp` 故意含 data race，正常驗證只編譯，不執行。若 toolchain 支援，可獨立用 ThreadSanitizer 做偵錯實驗：

```bash
c++ -std=c++17 -g -O1 -fsanitize=thread -pthread exercises/02_race_unsafe.cpp -o /tmp/race-tsan
/tmp/race-tsan
```

TSan 是診斷工具；沒有報錯不等於正確性證明。測試以 assert 檢查結果，請勿以 `-DNDEBUG` 編譯測試。

### 瀏覽器驗證（選用）

`tests/browser.cjs` 使用 Playwright 與 Chrome，另需自行可用的 Playwright 環境。網站本身不需要它。指定既有套件位置可執行：

```bash
PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright node tests/browser.cjs
```

會直接使用 `file://` 檢查 12 課 desktop/mobile、導覽、進度、拒絕 storage、口述模式、atomic 推演、skip link 與剪貼簿失敗 fallback；並儲存 screenshot 到忽略追蹤的 `build/`。

## 教材 submodules

| 本機目錄 | 書／repo | 來源性質 |
|---|---|---|
| `upstream/ccia` | [C++ Concurrency in Action](https://github.com/anthonywilliams/ccia_code_samples) | 作者官方 |
| `upstream/ostep-code` | [Operating Systems: Three Easy Pieces](https://github.com/remzi-arpacidusseau/ostep-code) | 作者官方 |
| `upstream/real-time-cpp` | [Real-Time C++](https://github.com/ckormanyos/real-time-cpp) | 作者官方 |
| `upstream/tlpi-dist` | [The Linux Programming Interface](https://github.com/bradfa/tlpi-dist) | 第三方 distribution repo；[作者來源](https://man7.org/tlpi/code/) |
| `upstream/tmplbook` | [C++ Templates — The Complete Guide](https://github.com/mpoullet/tmplbook) | 第三方書籍範例 repo |

實際固定 commit 見 `content/sources.json`、`.gitmodules` 與 HTML 的來源頁。上游檔案未修改；HTML 的 GitHub 連結固定到 commit，避免之後章節路徑漂移。

其他機器可連同教材 submodules 一起下載：

```bash
git clone --recurse-submodules https://github.com/romanticamaj/cpp-systems-interview-lab.git
```

已有 checkout 可執行：

```bash
git submodule update --init --recursive
```

一般學習不必更新上游。若主動更新，需檢查是否影響書籍版本、檔案路徑與課程敘述，再重建／驗證／記錄新 gitlinks：

```bash
python3 scripts/build_content.py
git add upstream content/sources.json assets/course.js
python3 scripts/verify.py
```

## 內容維護

- `content/lessons.json`：12 課解說、invariant、練習、答案、面試追問與來源路徑。
- `exercises/`：本專案原創、可讀且獨立編譯的 C++ 教學範例。
- `assets/app.js`、`assets/state.js`、`assets/style.css`：導覽、進度與版面。
- `scripts/build_content.py`：將原始內容、實際範例及 submodule commit 嵌入 `assets/course.js`，避免 file:// 下 fetch 的限制。

修改課程或範例後執行 `python3 scripts/build_content.py`，再執行驗證。編輯生成的 `assets/course.js` 會在重建時被覆蓋。

## 授權與驗證邊界

自寫程式、課程與 UI 採 MIT，見 `LICENSE`。**`upstream/` 不包含在父專案的 MIT 授權內**；各自依上游 README／檔案授權。教材 listings 有示意、省略、錯誤與平台專屬程式，不能因能 clone 就當成 production library。

未執行驗證所有上游 listings、Linux 即時排程或各 MCU target；也未證明 WCET、所有 thread interleavings 或 hard real-time deadline。原創 queue 是固定容量的 `int` 教學版本，有 mutex 與 blocking wait，**不是 lock-free、wait-free 或 ISR-safe**。

學習進度只在目前瀏覽器本機儲存；file:// 的 storage 行為依瀏覽器而異。禁止儲存時仍可操作，但重新開啟可能失去紀錄。
