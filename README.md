# C++ Systems Interview Lab

繁體中文 C++ 系統面試學習工作台：把**語言規則、物件設計、並行推理與即時系統**串成可以閱讀、實作、驗證與口述的學習路線。

專案包含 **12 課互動實作**、**Effective C++ 系列 23 章／132 個 item 筆記**，以及 **5 個固定版本的經典教材 repo**。網頁可離線閱讀，支援跨內容搜尋、item 直達連結、主題對照與課程練習進度。

## 快速入口

| 我想做什麼 | 網頁入口¹ | 原始文件／程式 |
|---|---|---|
| 了解整個專案 | [專案總覽](index.html#home) | 本 README |
| 循序練習系統面試 | [12 課實作路線](index.html#roadmap) | [課程資料](content/lessons.json)、[原創範例](exercises/README.md) |
| 閱讀三套書籍筆記 | [筆記總目錄](index.html#notes) | [Markdown 總目錄](notes/README.md) |
| 查找 RAII、move、shared_ptr 等概念 | [搜尋課程與筆記](index.html#search) | 搜尋 `content/`、`notes/`、`exercises/` |
| 把課程與筆記交叉閱讀 | [主題索引](index.html#topics) | 下方的主題對照 |
| 了解開啟、練習與進度保存 | [使用指南](index.html#guide) | 下方快速開始 |
| 查閱來源、版本與授權 | [教材來源](index.html#sources) | [來源 manifest](content/sources.json)、[.gitmodules](.gitmodules) |
| 修改內容或執行驗證 | 網頁使用指南 | [維護說明](docs/maintenance.md) |

¹ GitHub 的檔案預覽會顯示 HTML 原碼。**互動網頁請下載後用瀏覽器開啟 `index.html`**；GitHub 上可直接閱讀各 Markdown 筆記。本 repo 的公開狀態不代表已啟用 GitHub Pages。

## 快速開始

### 下載專案

```bash
git clone --recurse-submodules https://github.com/romanticamaj/cpp-systems-interview-lab.git
cd cpp-systems-interview-lab
```

已有 checkout、但教材目錄是空的：

```bash
git submodule update --init --recursive
```

網頁內容已隨 repo 提供；只讀課程和筆記不必先重建，也不需要 Node.js、C++ compiler 或套件安裝。Submodules 用於開啟外部教材的本機原始檔，以及完整驗證。

### 開啟網頁

macOS 可直接執行（其他系統以瀏覽器開啟同一檔案）：

```bash
open index.html
```

也可以在專案根目錄啟動本機 server：

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

再開啟 <http://127.0.0.1:8765>。所有課程、筆記、搜尋、腳本與樣式均來自本機，不載入 CDN；GitHub 與外部參考連結需要網路。

## 如何使用這份教材

預備知識是基本 C++ 語法、reference、scope 和物件生命週期。尚不熟悉 RAII、複製或型別推導時，可以先選讀下方書籍筆記，再回到實作。

| 目標 | 建議路線 | 練習產出 |
|---|---|---|
| 建立完整的系統面試主線 | 第 1–12 課，每次一到兩課，主線約 10 小時 | 重寫核心操作、完成 bounded queue、口述合約與限制 |
| 補齊物件與介面設計 | Effective C++：建構／賦值 → 資源管理 → 設計／繼承 | 說明 ownership、複製行為與失敗路徑 |
| 複習現代 C++ | Effective Modern C++：型別 → 智慧指標 → move／forward → Lambda／並行 | 追蹤推導型別、值類別、生命週期與 capture |
| 深入效率與進階技巧 | More Effective C++：例外 → 效率 → 技術 | 說明取捨、量測方式與現代替代方案 |
| 釐清單一概念 | 搜尋關鍵字，或使用主題索引 | 用最小例子與反例解釋規則 |

每課採用 **合約 → invariant → 程式推演 → 實作 → 面試口述**。先猜執行順序，再看解說；從空檔重寫後，開啟「口述練習模式」回答追問。能獨立解釋且完成練習後再勾選，隔天合上答案重新做一次。

進度只記錄 **12 課練習**，不包含筆記閱讀。它存在目前瀏覽器的 localStorage；不同瀏覽器、file:// 與 HTTP 網址的紀錄不會自動同步。禁止儲存時仍可操作，重新開啟可能失去紀錄。主線時間不含延伸閱讀，完成紀錄也不是能力評分。

## 12 課系統面試實作

| 課 | 網頁主題 | 原創範例／練習 |
|---|---|---|
| 01 | [Thread lifetime、reference capture、join](index.html#01-lifetime) | [01_lifetime.cpp](exercises/01_lifetime.cpp) |
| 02 | [Data race、邏輯競態、atomic RMW、CAS](index.html#02-races) | [02_atomic_logic.cpp](exercises/02_atomic_logic.cpp)；另有故意 UB 範例 |
| 03 | [Mutex、RAII、鎖粒度、visibility](index.html#03-mutex) | [03_mutex.cpp](exercises/03_mutex.cpp) |
| 04 | [Deadlock、鎖順序、多鎖 transaction](index.html#04-deadlock) | [04_transfer.cpp](exercises/04_transfer.cpp) |
| 05 | [Condition variable、predicate、wakeups](index.html#05-cv) | [05_mailbox.cpp](exercises/05_mailbox.cpp) |
| 06 | [Concurrent API、linearization、exception contract](index.html#06-concurrent-api) | [06_stack.cpp](exercises/06_stack.cpp) |
| 07 | [Atomic ordering、一次性發布、progress guarantees](index.html#07-atomics) | [07_publication.cpp](exercises/07_publication.cpp) |
| 08 | [Inheritance、virtual destructor、slicing、composition](index.html#08-inheritance) | [08_inheritance.cpp](exercises/08_inheritance.cpp) |
| 09 | [CRTP、static dispatch、EBO 與設計取捨](index.html#09-crtp) | [09_crtp.cpp](exercises/09_crtp.cpp) |
| 10 | [Deadline、WCET、jitter、response-time reasoning](index.html#10-realtime) | [10_periodic.cpp](exercises/10_periodic.cpp) |
| 11 | [ISR、interrupt masking、priority inversion](index.html#11-isr) | 平台推理與原書閱讀 |
| 12 | [Bounded queue、close/drain、shutdown 合約](index.html#12-capstone) | [bounded_queue.hpp](exercises/bounded_queue.hpp)、[demo](exercises/12_queue_demo.cpp)、[測試](tests/queue_test.cpp) |

每課包括目標、模型、invariant、程式／執行順序、陷阱、練習、可展開答案、面試追問和教材來源。第 2 課另有 atomic 與 CAS 的交錯推演器；第 11 課不提供假可攜的 ISR 程式。

## Effective C++ 系列筆記

| 系列 | 範圍 | 網頁閱讀 | Markdown 原文 |
|---|---|---|---|
| Effective C++ 第三版 | 9 章，55 items：物件模型、RAII、介面、繼承與模板 | [本書目錄](index.html#notes/effective-cpp) | [章節與 item 範圍](notes/README.md#effective-cpp) |
| More Effective C++ | 6 章，35 items：例外安全、效率與進階物件技術 | [本書目錄](index.html#notes/more-effective-cpp) | [章節與 item 範圍](notes/README.md#more-effective-cpp) |
| Effective Modern C++ | 8 章，42 items：C++11/14 的型別、ownership、move、Lambda 與並行 | [本書目錄](index.html#notes/effective-modern-cpp) | [章節與 item 範圍](notes/README.md#effective-modern-cpp) |

範例與說明皆為原創，item 編號對齊原書，請搭配原書閱讀。筆記程式片段可能省略 include、型別或其他前置定義，**未經編譯驗證**。早期兩本書的技巧具有年代背景；現代 C++ 有不同工具時，請對照版本與使用條件評估。

網頁可依書／章瀏覽，或搜尋標題、英文關鍵字與程式註解。每個 item 都有可複製的網址，例如 `index.html#notes/effective-modern-cpp/ch04/item-18`。原始內容仍以 `notes/` 的 Markdown 為準。

## 依主題交叉閱讀

| 主題 | 課程 | 筆記起點 |
|---|---|---|
| 生命週期與 ownership | 01、03 | Effective C++ Ch 3；Modern Ch 4 |
| 物件模型與介面設計 | 06、08、09 | Effective C++ Ch 2、4、6；More Ch 5 |
| 型別、模板與值類別 | 09 | Effective C++ Ch 7；Modern Ch 1、2、5 |
| 並行與同步 | 02–07、12 | Modern Ch 7 |
| 例外與效率取捨 | 06、09 | More Ch 3、4；Effective C++ Ch 5 |
| 即時系統與平台限制 | 10、11、12 | 以課程連結的 Real-Time C++ 等原始教材為主 |

完整可點選對照見[網頁主題索引](index.html#topics)。這是選讀建議，不表示書籍筆記涵蓋全部系統議題。

## 專案結構

```text
cpp-systems-interview-lab/
├── index.html                  # 整個專案的互動入口
├── README.md                   # GitHub／編輯器閱讀入口
├── notes/                      # 三套書籍筆記原文與章節總目錄
├── exercises/                  # 原創 C++17 範例與 bounded queue
├── content/
│   ├── lessons.json            # 12 課的原始教學資料
│   ├── library.json            # 書籍介紹與主題交叉索引
│   └── sources.json            # 生成的固定版本來源 manifest
├── assets/                     # UI、樣式、進度儲存、生成的離線內容
├── scripts/                    # 內容建置與驗證（Python 標準函式庫）
├── tests/                      # Queue、storage、瀏覽器測試
├── upstream/                   # 五個 Git submodules，保留上游原樣
├── docs/                       # 維護說明與歷史設計／執行紀錄
└── build/                      # 編譯產物與 screenshots，不提交
```

詳細文件導覽見 [docs/README.md](docs/README.md)。

## 編譯、維護與驗證

完整驗證需要 **Python 3.9+、Git、Node.js、C++17 compiler**，以及已初始化的 submodules。macOS 可用 Xcode Command Line Tools 的 `c++`；Linux 可用 GCC／Clang。

```bash
python3 scripts/verify.py
```

檢查課程、筆記 bundle 與原始檔一致、主題連結、筆記 item 完整性、來源版本與網頁資產；檢查 JavaScript 語法及進度儲存，編譯原創範例並執行安全範例與 queue 測試。測試以 assert 檢查結果，請勿使用 `-DNDEBUG`。

選用的瀏覽器測試需要可用的 Playwright 與 Chrome；網站本身不需要這些工具：

```bash
PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright node tests/browser.cjs
```

內容變更後重建：

```bash
python3 scripts/build_content.py
python3 scripts/verify.py
```

只修改筆記時也可執行 `python3 scripts/build_library.py`。請勿直接編輯生成的 `assets/course.js`、`assets/library.js` 或 `content/sources.json`。完整維護流程、單檔編譯、TSan 實驗與驗證邊界見 [docs/maintenance.md](docs/maintenance.md)。

## 外部教材與來源

| 本機目錄 | 教材 repo | 來源性質 |
|---|---|---|
| `upstream/ccia` | [C++ Concurrency in Action](https://github.com/anthonywilliams/ccia_code_samples) | 作者官方 |
| `upstream/ostep-code` | [Operating Systems: Three Easy Pieces](https://github.com/remzi-arpacidusseau/ostep-code) | 作者官方 |
| `upstream/real-time-cpp` | [Real-Time C++](https://github.com/ckormanyos/real-time-cpp) | 作者官方 |
| `upstream/tlpi-dist` | [The Linux Programming Interface](https://github.com/bradfa/tlpi-dist) | 第三方 distribution repo；[作者來源](https://man7.org/tlpi/code/) |
| `upstream/tmplbook` | [C++ Templates — The Complete Guide](https://github.com/mpoullet/tmplbook) | 第三方書籍範例 repo |

Submodules 固定到具體 commit；課程的 GitHub 檔案連結也固定到該版本。五個教材 repo 與 Effective C++ 系列筆記是不同內容集合。一般學習無需更新上游；更新時請依[維護流程](docs/maintenance.md#更新外部教材)檢查路徑、版本與 gitlinks。

## 授權與使用邊界

自寫課程、筆記、程式與 UI 採 [MIT](LICENSE)。**`upstream/` 各自遵循上游授權，不包含在父專案的 MIT 授權內。** 能下載教材 listings 不代表可直接當成 production library。

原創 queue 是固定容量 `int` 的 mutex／blocking wait 教學版本，**不是 lock-free、wait-free 或 ISR-safe**。`02_race_unsafe.cpp` 故意含 data race，正常驗證只編譯不執行。筆記片段與所有上游 listings 未經完整編譯驗證；Linux 即時排程、MCU targets、WCET、所有 thread interleavings 與 hard real-time deadline 也不在已驗證範圍。本專案協助面試準備，不保證特定面試結果。
