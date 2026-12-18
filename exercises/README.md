# 原創 C++17 實作

[專案總覽](../README.md) · [12 課網頁路線](../index.html#roadmap) · [編譯與驗證細節](../docs/maintenance.md)

這裡是課程自行撰寫的範例，網頁顯示的程式碼由這些原始檔生成。先讀合約與 invariant，再從空檔重寫核心操作；課程包含對應推演、練習與面試追問。

| 檔案 | 用途 |
|---|---|
| [01_lifetime.cpp](01_lifetime.cpp) | Thread lifetime、capture 與 join |
| [02_atomic_logic.cpp](02_atomic_logic.cpp) | Atomic 操作與流程競態 |
| [02_race_unsafe.cpp](02_race_unsafe.cpp) | **故意含 data race／UB，只編譯不執行** |
| [03_mutex.cpp](03_mutex.cpp) | Mutex 保護 invariant、RAII |
| [04_transfer.cpp](04_transfer.cpp) | 多鎖 transaction 與 deadlock 避免 |
| [05_mailbox.cpp](05_mailbox.cpp) | CV、predicate 與等待 |
| [06_stack.cpp](06_stack.cpp) | Concurrent API 與例外合約 |
| [07_publication.cpp](07_publication.cpp) | Atomic ordering 與一次性發布 |
| [08_inheritance.cpp](08_inheritance.cpp) | Virtual destructor、slicing 與 composition |
| [09_crtp.cpp](09_crtp.cpp) | Static dispatch 與 CRTP |
| [10_periodic.cpp](10_periodic.cpp) | Periodic task 與 deadline 觀測 |
| [bounded_queue.hpp](bounded_queue.hpp) | 固定容量 int queue、close／drain 合約 |
| [12_queue_demo.cpp](12_queue_demo.cpp) | Queue 使用示例；完整測試在 [queue_test.cpp](../tests/queue_test.cpp) |

第 11 課是 ISR 與平台推理，不提供假可攜的主機程式。Queue 使用 mutex 與 blocking wait，不是 ISR-safe 或 lock-free。Periodic 範例的測量結果不構成 hard real-time 保證。

## 編譯與執行

在專案根目錄：

```bash
c++ -std=c++17 -Wall -Wextra -pthread exercises/05_mailbox.cpp -o /tmp/mailbox
/tmp/mailbox
```

完整檢查使用 `python3 scripts/verify.py`。修改範例後執行 `python3 scripts/build_content.py`，使網頁程式碼同步。書籍筆記中的片段與這組可編譯的課程範例分開維護；外部教材位於 `upstream/`，不在本目錄的執行驗證範圍。
