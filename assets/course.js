window.COURSE = {
  "lessons": [
    {
      "id": "01-lifetime",
      "title": "先釐清：誰擁有資料，誰還在使用它？",
      "group": "並行基礎",
      "minutes": 35,
      "lead": "Thread 是執行流程；物件生命週期才決定它可以碰哪些資料。先畫出擁有關係，再談同步。",
      "goals": [
        "分辨 thread、物件與記憶體位置",
        "解釋 reference capture 的生命週期限制",
        "說明 join 建立的先後關係"
      ],
      "model": [
        "同一 process 的 threads 可以存取同一 address space。每個 thread 通常有自己的 stack，但把區域變數的位址傳出去，它就能被另一個 thread 存取；「在 stack 上」不代表不會共享。",
        "std::thread 啟動後，建立它的 thread 與新 thread 沒有一般性的執行先後保證。join 等待 thread 結束；成功返回時，該 thread 的完成與 join 返回同步，因此範例可以在 join 之後讀 result。",
        "必須分開處理兩件事：物件還活著嗎（lifetime）？衝突存取有同步嗎（synchronization）？一把 mutex 無法讓已銷毀的物件復活。"
      ],
      "invariant": "所有使用者停止存取前，物件必須保持存活；主執行緒只在 worker.join() 返回後讀取 result。",
      "steps": [
        {
          "title": "建立物件",
          "body": "main 建立 result，再啟動捕捉其 reference 的 worker。reference 本身不延長 result 的生命週期。"
        },
        {
          "title": "完成寫入",
          "body": "worker 寫入 42。main 在 join 前不讀 result，所以沒有未同步的衝突存取。"
        },
        {
          "title": "同步後讀取",
          "body": "join 返回後才執行 assert；result 仍在 main scope 內。"
        }
      ],
      "codeFile": "01_lifetime.cpp",
      "pitfalls": [
        "detach 只是分離管理，不是等待完成，也不會延長被捕捉物件的生命週期。",
        "std::thread 在仍 joinable 時被解構會呼叫 std::terminate。成功 join 後就不再 joinable；未啟動或已 detach 的 thread 也不能 join。",
        "sleep_for 不是同步；等一秒不能證明對方已完成。C++20 可再學 std::jthread 的自動 join 與合作式停止。"
      ],
      "exercise": {
        "task": "把 worker 放到回傳 std::thread 的函式，並讓它捕捉函式區域變數的 reference。不要執行錯誤版本，先在紙上標出生命週期，再提出兩種修法。",
        "criteria": [
          "指出區域變數在函式返回時死亡",
          "一種修法以值捕捉且不需回傳修改結果",
          "另一種讓 caller 擁有資料並在資料死亡前 join"
        ],
        "hint": "問：thread 開始執行時，原本的 stack frame 還在嗎？",
        "answer": "若只需要輸入，以值捕捉讓 closure 擁有一份資料。若要修改 caller 的結果，caller 必須擁有 result 並在離開 scope 前 join；若用 shared_ptr 延長存活，仍須另外同步共享修改。"
      },
      "qa": [
        {
          "q": "join 跟 mutex 差在哪？",
          "a": "join 協調 thread 完成與生命週期；mutex 協調物件的存取。持續運作中的多個 threads 通常需要 mutex 或其他協定，不能靠最後 join 修補先前的 data race。"
        },
        {
          "q": "shared_ptr 是 thread-safe，就能隨便修改裡面的物件？",
          "a": "不行。「shared_ptr 的 ownership／reference counting 是 thread-safe」必須加上條件：不同 threads 各自操作不同的 shared_ptr 實例，即使共同擁有同一物件，控制區的引用計數仍會正確同步。請分成三層看：① 共用控制區：令 a = make_shared<int>(42)、b = a，兩個 threads 分別執行 a.reset()、b.reset() 是安全的。② 同一個 shared_ptr 變數：一個 thread 執行 a.reset()，另一個同時複製 a，仍有未同步的衝突存取；需 mutex，或在 C++20 使用 atomic<shared_ptr<T>> 管理該指標變數。③ 被管理物件：兩個 threads 同時執行 ++*a、++*b，修改的是同一個普通 int，仍會 data race；要另外同步。若物件保持存活，且沒有其他 thread 同時修改，同時讀取 *a、*b 則可安全進行。"
        },
        {
          "q": "為什麼還要強調 shared_ptr 的 ownership 管理是 thread-safe？",
          "a": "因為不同擁有者可能在不同 threads 同時取得或放棄 ownership，卻共同更新同一控制區。若引用計數沒有同步，更新可能遺失，造成物件未釋放、過早釋放等生命週期錯誤。shared_ptr 處理的是這部分：正確管理強引用數，並在最後一個 shared owner 放棄 ownership 時銷毀被管理物件。它沒有替物件內部資料加鎖，也沒有讓同一個 shared_ptr 變數的衝突操作自動安全。面試可說：「不同 shared_ptr 實例之間的 shared ownership 管理安全；同一指標變數與被指向物件的衝突存取，需分別處理同步。」"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_2.3.cpp",
          "note": "觀察 thread_guard 管理 scope。此上游 listing 的 some_local_state 未初始化；若要執行，先在自己的副本初始化為 0，不修改 submodule。",
          "local": "upstream/ccia/listings/listing_2.3.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_2.3.cpp"
        },
        {
          "repo": "tlpi-dist",
          "path": "threads/simple_thread.c",
          "note": "對照 pthread_create 與 pthread_join。",
          "local": "upstream/tlpi-dist/threads/simple_thread.c",
          "url": "https://github.com/bradfa/tlpi-dist/blob/a00ffc86b77ef407792a9bbd87f39326ba6dd481/threads/simple_thread.c"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：thread.join",
          "url": "https://eel.is/c++draft/thread.thread.member"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <thread>\nint main() {\n    int result = 0;\n    std::thread worker([&result] { result = 42; });\n    // result is still alive. Do not read it concurrently here.\n    worker.join(); // worker completion synchronizes with successful join\n    assert(result == 42);\n}\n"
    },
    {
      "id": "02-races",
      "title": "Data race 與 race condition，不是同一層問題",
      "group": "並行基礎",
      "minutes": 45,
      "lead": "把變數改成 atomic，可能消除了 undefined behavior，卻仍然超賣最後一張票。",
      "goals": [
        "用衝突存取與 happens-before 辨認 data race",
        "推演 check-then-act 的邏輯競態",
        "理解 atomic read–modify–write 與 CAS"
      ],
      "model": [
        "C++ data race 的核心條件：不同 threads 的潛在並行衝突動作，至少一個非 atomic，且沒有 happens-before 關係（此處討論一般 threads）。結果是 undefined behavior，不只是「偶爾少加一次」。",
        "Race condition 是更廣的設計問題：正確性依賴不受控制的執行順序。例如兩個客戶都先確認剩一張票，再各自減一；即使每次讀寫都是 atomic，整個預約仍可能違反 tickets >= 0。",
        "下方程式用單一 thread 刻意重播 A 讀、B 讀、A 減、B 減的交錯。它是邏輯競態模型，沒有執行 UB。真正的錯誤多執行緒範例另在 02_race_unsafe.cpp，正常驗證只編譯、不執行。"
      ],
      "invariant": "預約成功必須同時完成「確認尚有名額」和「扣除一個名額」；slots 永遠不小於零。",
      "steps": [
        {
          "title": "先重播錯誤",
          "body": "slots = 1；A 與 B 的判斷都讀到 true，兩次 fetch_sub 後變成 -1。每一步 atomic，整體仍錯。"
        },
        {
          "title": "定義成功點",
          "body": "CAS 只有在 slots 仍等於 expected 時才把它改成 expected - 1；成功的 CAS 就是這次預約的 linearization point。"
        },
        {
          "title": "處理失敗",
          "body": "compare_exchange_weak 失敗可能是值改變或 spurious failure；expected 會更新，必須重新檢查是否仍大於零。"
        }
      ],
      "codeFile": "02_atomic_logic.cpp",
      "pitfalls": [
        "volatile 主要與實作／硬體可觀察存取有關，不提供 inter-thread 原子性或 happens-before。",
        "x = x + 1 即使 x 是 atomic，也含分開的 load 和 store；用 fetch_add 或 ++x 才是單次 atomic RMW。",
        "測試跑一萬次都對，仍不能證明沒有 data race；ThreadSanitizer 是偵錯工具，不能證明所有交錯正確。"
      ],
      "exercise": {
        "task": "畫出兩個 threads 對 atomic counter 執行 load → 加一 → store，導致兩次增加只留下 +1 的交錯；再各用 mutex 與 fetch_add 修正。",
        "criteria": [
          "標明兩次 load 都讀到 0",
          "分清 atomic 操作和整筆 transaction",
          "能解釋為什麼 join 無法修補先前的 race"
        ],
        "hint": "先不要把 ++counter 與 counter.store(counter.load() + 1) 當成同一件事。",
        "answer": "A load 0、B load 0、A store 1、B store 1。原子存取本身沒有 data race，但 lost update 違反計數要求。mutex 要包住讀改寫整段；fetch_add(1) 本身就是不可分割的讀改寫。"
      },
      "qa": [
        {
          "q": "data race 一定會看到錯的數字嗎？",
          "a": "不一定；它是語言層級 UB，不能用觀察到某個輸出判定程式合法。"
        },
        {
          "q": "所有欄位都 atomic 就安全？",
          "a": "只保證各自操作的性質，多欄位 invariant、check-then-act、物件 lifetime 和記憶體回收仍可能錯。"
        }
      ],
      "sources": [
        {
          "repo": "ostep-code",
          "path": "threads-intro/t1.c",
          "note": "閱讀未同步共享 counter；程式含故意展示的 data race。",
          "local": "upstream/ostep-code/threads-intro/t1.c",
          "url": "https://github.com/remzi-arpacidusseau/ostep-code/blob/ba628e3dd929389dcd78c933d330dd5e70ddca85/threads-intro/t1.c"
        },
        {
          "repo": "tlpi-dist",
          "path": "threads/thread_incr.c",
          "note": "與下一課 mutex 版本對照。",
          "local": "upstream/tlpi-dist/threads/thread_incr.c",
          "url": "https://github.com/bradfa/tlpi-dist/blob/a00ffc86b77ef407792a9bbd87f39326ba6dd481/threads/thread_incr.c"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：data races",
          "url": "https://eel.is/c++draft/intro.races"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <atomic>\n#include <cassert>\nint main() {\n    std::atomic<int> slots{1};\n    // Deterministic simulation of two clients' check-then-act interleaving.\n    const bool a_can_take = slots.load() > 0;\n    const bool b_can_take = slots.load() > 0;\n    if (a_can_take) slots.fetch_sub(1);\n    if (b_can_take) slots.fetch_sub(1);\n    assert(slots.load() == -1); // no data race, but the invariant is broken\n\n    slots.store(1);\n    auto reserve = [&] {\n        int expected = slots.load();\n        while (expected > 0) {\n            if (slots.compare_exchange_weak(expected, expected - 1)) return true;\n            // On failure, expected is refreshed; retry the condition as well.\n        }\n        return false;\n    };\n    assert(reserve()); assert(!reserve()); assert(slots.load() == 0);\n}\n"
    },
    {
      "id": "03-mutex",
      "title": "Mutex 保護 invariant，RAII 保護解鎖路徑",
      "group": "並行基礎",
      "minutes": 40,
      "lead": "先說明共享狀態與必須一起成立的條件，才決定鎖的邊界。",
      "goals": [
        "畫出 critical section",
        "區分 mutual exclusion 與 visibility",
        "選用 lock_guard、unique_lock、scoped_lock"
      ],
      "model": [
        "Mutex 不會自動「綁住」某個變數。它是一套所有參與者都遵守的協定：存取同一受保護狀態時，先取得同一把 mutex。漏掉一條讀取路徑也可能產生 data race。",
        "互斥讓 critical sections 不重疊；前一次 unlock 與後續取得同一 mutex 的 lock 建立同步，讓受保護的寫入有可見性。不要只用「鎖住 CPU」來解釋 mutex。",
        "lock_guard 適合 scope 全程持鎖。unique_lock 允許延後上鎖、提前解鎖與交給 condition_variable。C++17 scoped_lock 適合一次取得多把 mutex。RAII 在 return／exception 離開 scope 時也能解鎖，但不能解決 deadlock。"
      ],
      "invariant": "所有並行的 count 讀改寫均持有 mutex；join 後已無 writer，main 才直接讀最終值。",
      "steps": [
        {
          "title": "縮小狀態",
          "body": "範例只有 count 一個共享資料，不把迴圈控制變數或 thread 物件混進 invariant。"
        },
        {
          "title": "界定操作",
          "body": "一次 ++count 要在同一 critical section 內完成；鎖放在 ++ 前，unlock 由 scope 結束處理。"
        },
        {
          "title": "比較粒度",
          "body": "每次加一都上鎖可正確，但成本較高；可用每個 thread 的 local counter 最後合併，減少共享與 contention。"
        }
      ],
      "codeFile": "03_mutex.cpp",
      "pitfalls": [
        "只鎖寫入、不鎖並行讀取，通常仍有 data race。",
        "不要在鎖內呼叫未知 callback、進行慢速 I/O，或等待可能反過來需要此鎖的 thread。",
        "try_lock 可能失敗；必須定義失敗時如何處理資料。取得失敗不能讀取受保護資料。"
      ],
      "exercise": {
        "task": "改為每個 worker 先計算 local count，最後只鎖一次合併。再說明如果 UI 需要即時讀取進度，哪條讀取路徑也要改。",
        "criteria": [
          "每個 worker 只上鎖一次",
          "總和維持 20000",
          "即時讀取透過同一 mutex 的 snapshot 函式"
        ],
        "hint": "不要因為回傳 int 就以為讀取一定安全。",
        "answer": "local 是每次 worker 呼叫自己的區域變數，無共享；合併 local 到 count 時持鎖。snapshot 也持同一把鎖再複製 count，回傳副本。若要進度更即時，需評估更新頻率與同步成本。"
      },
      "qa": [
        {
          "q": "鎖大一點還是小一點？",
          "a": "先確保整個 invariant 的維護不可分割，再縮小與該 invariant 無關的工作；過度切碎鎖會破壞 transaction，過大會增加 contention 和 blocking。"
        },
        {
          "q": "RAII 能保證 exception safety 嗎？",
          "a": "它保證鎖的資源釋放；資料是否仍符合 invariant、是否有部分更新，要另外設計。例如兩欄位更新途中拋例外仍可能留下不一致狀態。"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_3.1.cpp",
          "note": "觀察 list 的讀寫如何使用同一把 mutex。",
          "local": "upstream/ccia/listings/listing_3.1.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_3.1.cpp"
        },
        {
          "repo": "tlpi-dist",
          "path": "threads/thread_incr_mutex.c",
          "note": "對照 pthread 的手動 lock／unlock。",
          "local": "upstream/tlpi-dist/threads/thread_incr_mutex.c",
          "url": "https://github.com/bradfa/tlpi-dist/blob/a00ffc86b77ef407792a9bbd87f39326ba6dd481/threads/thread_incr_mutex.c"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：mutex",
          "url": "https://eel.is/c++draft/thread.mutex.requirements.mutex"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <mutex>\n#include <thread>\nint main() {\n    int count = 0;\n    std::mutex mutex;\n    auto increment = [&] {\n        for (int i = 0; i < 10000; ++i) {\n            std::lock_guard<std::mutex> lock(mutex);\n            ++count; // every conflicting access uses the same mutex\n        } // lock destroyed; mutex unlocked\n    };\n    std::thread a(increment), b(increment);\n    a.join(); b.join();\n    assert(count == 20000);\n}\n"
    },
    {
      "id": "04-deadlock",
      "title": "兩把鎖：先畫等待圖，再談避免方式",
      "group": "並行基礎",
      "minutes": 40,
      "lead": "每個物件各有一把 mutex，不代表跨物件操作就能安全組合。",
      "goals": [
        "用 wait-for graph 找 circular wait",
        "解釋固定鎖順序與多鎖演算法",
        "區分 deadlock、starvation、livelock"
      ],
      "model": [
        "考慮 A 持有帳戶 X 的鎖、等待 Y；B 持有 Y、等待 X。即使每條資料存取都有鎖，兩者仍可能永遠等下去。先寫「誰持有什麼，還在等什麼」，比背誦術語更有用。",
        "經典 deadlock 條件為 mutual exclusion、hold-and-wait、no preemption、circular wait；破壞其中一項可避開此模式。固定全域鎖順序消除 circular wait，但所有跨物件路徑都必須遵守。",
        "下方 C++17 scoped_lock 同時管理兩把鎖，使用 deadlock-avoidance 方式取得；不保證公平，也不排除 callback、其他鎖或資源造成的等待循環。"
      ],
      "invariant": "轉帳維持 a.balance + b.balance 不變，且餘額不負；檢查與兩筆更新都在同時持有兩把鎖時完成。",
      "steps": [
        {
          "title": "先處理別名",
          "body": "from 與 to 可能指向同一物件；相同 nonrecursive mutex 不可交給雙鎖流程當成兩把獨立鎖。"
        },
        {
          "title": "一次鎖住整筆操作",
          "body": "檢查餘額、扣款、加款是一筆 transaction。不可先解鎖 from 再修改 to。"
        },
        {
          "title": "分離 correctness 與 progress",
          "body": "餘額正確是 safety；thread 最終是否能完成是 liveness。測試總和正確不能證明沒有 starvation。"
        }
      ],
      "codeFile": "04_transfer.cpp",
      "pitfalls": [
        "把第二把 lock 改成 try_lock 後無限重試，可能從 deadlock 變成 livelock／starvation。",
        "recursive_mutex 允許同一 thread 重入，不會自動解決多 thread 的鎖順序循環。",
        "兩把 mutex 以位址排序若自行比較不相關物件的裸指標，需小心排序語義；實務可用穩定 ID 或 std::less。"
      ],
      "exercise": {
        "task": "畫出錯誤版「先鎖 from 再鎖 to」的四步 deadlock。再提出固定 account ID 順序的修法，並涵蓋 self-transfer。",
        "criteria": [
          "四步包含持鎖與等待狀態",
          "所有操作共用同一 ID 排序規則",
          "說得出解法不保證公平"
        ],
        "hint": "把 X→Y 與 Y→X 放在兩欄。",
        "answer": "A lock X；B lock Y；A 等 Y；B 等 X。若所有 transaction 均先取得較小 ID 的鎖，就無法形成鎖 ID 嚴格遞增又回到起點的循環。self-transfer 先返回，避免重複上鎖。"
      },
      "qa": [
        {
          "q": "deadlock 與 starvation？",
          "a": "Deadlock 是等待循環導致參與者無法前進；starvation 是某個 thread 一直拿不到服務，但其他 threads 仍在前進；livelock 是持續反應／重試，卻沒有有用進展。"
        },
        {
          "q": "std::lock 保證不會 deadlock？",
          "a": "它解決這一組鎖的取得方式；若 caller 原本持有別的鎖、錯誤傳入相同鎖或牽涉其他等待，整個程式仍可能 deadlock。"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_3.6.cpp",
          "note": "std::lock 加 adopt_lock，對照 scoped_lock。",
          "local": "upstream/ccia/listings/listing_3.6.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_3.6.cpp"
        },
        {
          "repo": "ccia",
          "path": "listings/listing_3.8.cpp",
          "note": "hierarchical_mutex 以數值檢查鎖順序。",
          "local": "upstream/ccia/listings/listing_3.8.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_3.8.cpp"
        },
        {
          "repo": "ostep-code",
          "path": "threads-bugs/deadlock.c",
          "note": "閱讀等待循環，不需真的把程式跑到卡住。",
          "local": "upstream/ostep-code/threads-bugs/deadlock.c",
          "url": "https://github.com/remzi-arpacidusseau/ostep-code/blob/ba628e3dd929389dcd78c933d330dd5e70ddca85/threads-bugs/deadlock.c"
        }
      ],
      "refs": [],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <mutex>\n#include <thread>\nstruct Account { std::mutex mutex; int balance = 100; };\nbool transfer(Account& from, Account& to, int amount) {\n    if (amount <= 0) return false;\n    if (&from == &to) return true; // never lock the same nonrecursive mutex twice\n    std::scoped_lock lock(from.mutex, to.mutex); // C++17 deadlock avoidance\n    if (from.balance < amount) return false;\n    from.balance -= amount;\n    to.balance += amount;\n    return true;\n}\nint main() {\n    Account a, b;\n    std::thread t1([&] { for (int i = 0; i < 100; ++i) transfer(a, b, 1); });\n    std::thread t2([&] { for (int i = 0; i < 100; ++i) transfer(b, a, 1); });\n    t1.join(); t2.join();\n    assert(a.balance >= 0 && b.balance >= 0);\n    assert(a.balance + b.balance == 200);\n}\n"
    },
    {
      "id": "05-cv",
      "title": "Condition variable 等的是狀態，不是通知",
      "group": "協作與資料結構",
      "minutes": 50,
      "lead": "通知可能發生在 wait 之前；共享狀態必須把「事情已經發生」記住。",
      "goals": [
        "解釋 wait 的解鎖、等待、重新上鎖",
        "用 predicate 處理 spurious wakeup",
        "說明 notify 與資料可見性的角色"
      ],
      "model": [
        "Condition variable 是等待機制；ready、queue size、closed 等共享狀態才是條件本身。通知不會像 semaphore 的 token 一樣累積保存。",
        "cv.wait(lock, pred) 可理解為 while (!pred()) cv.wait(lock)。檢查 pred 時持鎖；等待會原子地釋放 mutex 並進入等待；返回前重新取得 mutex。這避免「檢查完還沒開始等」的空窗讓通知遺失。",
        "即使被通知，也可能有其他 consumer 先取走資料；也可能 spurious wakeup。因此醒來必須重新確認條件。生產者應在同一 mutex 下更新條件，notify 常可在解鎖後做，減少醒來又卡在 mutex。"
      ],
      "invariant": "ready 與 payload 由同一 mutex 保護；consumer 只有在持鎖且 ready 為 true 時才能讀 payload。",
      "steps": [
        {
          "title": "consumer 先來",
          "body": "它發現 ready = false，wait 釋放 mutex，讓 producer 能取得鎖並寫入。"
        },
        {
          "title": "producer 先來",
          "body": "producer 先把 ready 設為 true；即使通知沒人接到，稍後 consumer 仍會在 predicate 看到 true，完全不進入等待。"
        },
        {
          "title": "回傳時的鎖",
          "body": "wait 返回後 unique_lock 仍持有 mutex；consumer 在鎖內讀 payload，離開 lambda 才解鎖。"
        }
      ],
      "codeFile": "05_mailbox.cpp",
      "pitfalls": [
        "在持鎖狀態 busy-wait ready，producer 永遠無法拿鎖改 ready。",
        "只有 if (!ready) wait(lock) 不足以應付 spurious wakeup 與其他 consumer 搶先消費。",
        "timeout 不是成功；wait_for 的 predicate 版本回傳 false 時，不可假設資料已準備好。"
      ],
      "exercise": {
        "task": "將 mailbox 改成可等待關閉的版本：predicate 為 ready || closed，close 可以在尚無 payload 時叫醒 consumer。先定義 closed 且 ready 同時為 true 時，要消費還是丟棄。",
        "criteria": [
          "closed 也由同一 mutex 保護",
          "close 設狀態後通知所有等待者",
          "答案明確說明 drain 或 discard 合約"
        ],
        "hint": "等待條件除了有工作，也要涵蓋「永遠不會再有工作」。",
        "answer": "採 drain：醒來後若 ready 就消費；若 !ready && closed 則退出。close 在鎖內設 closed，鎖外 notify_all。多 consumer 時，消費必須在持鎖下把 ready 設回 false。銷毀前還要 join 所有使用者。"
      },
      "qa": [
        {
          "q": "為什麼一定要 unique_lock？",
          "a": "std::condition_variable 的 wait 需要 unique_lock<mutex>，因為它要暫時 unlock 再 lock；lock_guard 不提供這個控制介面。"
        },
        {
          "q": "notify 要拿鎖嗎？",
          "a": "notify 本身不要求持鎖；但 predicate 的讀寫必須遵守同一同步協定。解鎖後通知常較有效率，物件仍必須活著。"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_4.5.cpp",
          "note": "閱讀 wait predicate。此上游版本 try_pop(T&) 有 empty 少括號的 typo，不要直接當成已驗證成品。",
          "local": "upstream/ccia/listings/listing_4.5.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_4.5.cpp"
        },
        {
          "repo": "ostep-code",
          "path": "threads-cv/join_no_state_var.c",
          "note": "對照缺少狀態變數時會失去什麼資訊。",
          "local": "upstream/ostep-code/threads-cv/join_no_state_var.c",
          "url": "https://github.com/remzi-arpacidusseau/ostep-code/blob/ba628e3dd929389dcd78c933d330dd5e70ddca85/threads-cv/join_no_state_var.c"
        },
        {
          "repo": "ostep-code",
          "path": "threads-cv/pc.c",
          "note": "觀察 while 與兩個 condition variables。",
          "local": "upstream/ostep-code/threads-cv/pc.c",
          "url": "https://github.com/remzi-arpacidusseau/ostep-code/blob/ba628e3dd929389dcd78c933d330dd5e70ddca85/threads-cv/pc.c"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：condition_variable",
          "url": "https://eel.is/c++draft/thread.condition.condvar"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <condition_variable>\n#include <mutex>\n#include <thread>\nint main() {\n    std::mutex mutex;\n    std::condition_variable cv;\n    bool ready = false;\n    int payload = 0;\n    std::thread consumer([&] {\n        std::unique_lock<std::mutex> lock(mutex);\n        cv.wait(lock, [&] { return ready; });\n        // wait releases the mutex while blocked, and reacquires before returning.\n        assert(payload == 42); // predicate and payload both protected by mutex\n    });\n    {\n        std::lock_guard<std::mutex> lock(mutex);\n        payload = 42;\n        ready = true;\n    }\n    cv.notify_one(); // state persists even if consumer has not started waiting\n    consumer.join();\n}\n"
    },
    {
      "id": "06-concurrent-api",
      "title": "Thread-safe methods，不等於 thread-safe workflow",
      "group": "協作與資料結構",
      "minutes": 45,
      "lead": "不要讓 caller 組合 empty、top、pop 來完成本來應該不可分割的一步。",
      "goals": [
        "用 invariant 設計 concurrent API",
        "指出 linearization point",
        "避免鎖外失效的 reference"
      ],
      "model": [
        "即使 empty()、top()、pop() 各自都有 mutex，A 在 empty() 後、pop() 前，B 仍可能取走最後一個元素。每個 method 安全，不等於 method 的組合安全。",
        "把「檢查是否有值、讀取值、移除值」合成 try_pop()。用 optional 表達沒有元素，不用 magic value；回傳值而不是 reference，避免解鎖後 container 被修改讓 reference 失效。",
        "Linearizability 是讓每個並行操作看起來像在呼叫到返回之間的某個瞬間完成，且保留不重疊操作的先後關係。這個 stack 的成功 pop 可選移除元素的那一刻；空 pop 可選鎖內判斷 empty 的那一刻。"
      ],
      "invariant": "每個成功 try_pop 移除且回傳唯一一個當時的 top；空 stack 回傳 nullopt，不改變狀態。",
      "steps": [
        {
          "title": "先看合約",
          "body": "呼叫者只需判斷 optional 是否有值；不必先問 empty。這直接消除 check-then-act 介面空窗。"
        },
        {
          "title": "鎖內複製",
          "body": "先複製 int，再 pop；回傳的 int 有獨立生命週期。"
        },
        {
          "title": "面對泛型",
          "body": "本範例限定 int。若 T 的 move／copy 會拋例外，先 move 再移除可能讓原元素被改動；泛型版本要另外定義 exception guarantee。"
        }
      ],
      "codeFile": "06_stack.cpp",
      "pitfalls": [
        "empty() 最多是某一時刻的 snapshot，不能當下一次操作的保證。",
        "回傳 top 的 reference 不會延長持鎖時間；caller 使用時可能早已失效。",
        "push 使用 vector 可能配置記憶體，mutex 可能阻塞，所以此結構沒有 hard real-time 保證。"
      ],
      "exercise": {
        "task": "把兩個 consumer 對一個元素的行為列成結果表：正確的 try_pop 只能有幾種成功／失敗組合？再寫出你會測試的 edge cases。",
        "criteria": [
          "只有一個 consumer 成功",
          "成功的值恰好是原元素",
          "涵蓋空、單元素、反覆 push/pop 與並行操作"
        ],
        "hint": "不要要求哪個 consumer 先拿到；要求資料不重複、不憑空消失。",
        "answer": "合法結果只有 A 成功/B 失敗，或 B 成功/A 失敗。誰獲鎖沒有保證。大量測試可檢查唯一性，但正確性仍要靠「檢查到移除都在同一把鎖內」的推理。"
      },
      "qa": [
        {
          "q": "linearizable 就一定快？",
          "a": "不是。Linearizability 是可觀察正確性；延遲、吞吐、公平、是否 lock-free 是不同維度。"
        },
        {
          "q": "generic queue 的 exception safety 要問什麼？",
          "a": "T 的建構／複製／移動會不會拋例外？失敗後元素還在嗎？是否已被 move-from？通知是否仍正確？先明確定義 basic 或 strong guarantee。"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_6.1.cpp",
          "note": "對照 threadsafe_stack 的 pop 合約與 exception 處理。",
          "local": "upstream/ccia/listings/listing_6.1.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_6.1.cpp"
        }
      ],
      "refs": [],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <mutex>\n#include <optional>\n#include <vector>\nclass Stack {\n    std::mutex mutex_;\n    std::vector<int> data_;\npublic:\n    void push(int value) {\n        std::lock_guard<std::mutex> lock(mutex_);\n        data_.push_back(value);\n    }\n    std::optional<int> try_pop() {\n        std::lock_guard<std::mutex> lock(mutex_);\n        if (data_.empty()) return std::nullopt;\n        const int value = data_.back();\n        data_.pop_back();\n        return value; // no reference escapes the lock\n    }\n};\nint main() {\n    Stack stack; assert(!stack.try_pop());\n    stack.push(1); stack.push(2);\n    assert(stack.try_pop() == 2); assert(stack.try_pop() == 1);\n    assert(!stack.try_pop());\n}\n"
    },
    {
      "id": "07-atomics",
      "title": "Atomic 解決單點操作，ordering 才建立發布關係",
      "group": "協作與資料結構",
      "minutes": 60,
      "lead": "看到 release／acquire 時，先找「這次 load 讀到了哪一次 store」，不要背 CPU cache 口訣。",
      "goals": [
        "解釋 relaxed 與 release/acquire",
        "畫出 happens-before 鏈",
        "區分 lock-free、wait-free 與 real-time"
      ],
      "model": [
        "獨立統計數字可用 fetch_add(relaxed)：需要的是此 counter 的不可分割更新，不需要它發布其他資料。但 counter 的值不能順便被當成「其他資料都已安全可讀」的信號。",
        "本課是一次性的發布：producer 先寫非 atomic payload，再 release-store ready=true；consumer 的 acquire-load 若讀到這次 true，就與該 release 同步。串起先寫 payload → release → acquire → 讀 payload 的 happens-before 鏈。",
        "seq_cst 為 seq_cst 操作增加單一總順序，並有相應 acquire/release 性質；仍不把多步 check-then-act 自動變成 transaction。先用預設 ordering 保持簡單，只有能證明需求時才弱化。"
      ],
      "invariant": "Consumer 只在 acquire 讀到 producer 發布的 true 後讀 payload；producer 發布後不再修改 payload。",
      "steps": [
        {
          "title": "標出非 atomic 存取",
          "body": "payload 不是 atomic，但只寫一次；同步關係讓寫與讀有先後，所以沒有 data race。"
        },
        {
          "title": "找同步對",
          "body": "若 load 仍讀到初始 false，它沒有取得這次發布；迴圈必須繼續。讀到 true 才退出。"
        },
        {
          "title": "限制重用",
          "body": "把 ready 改回 false 並重寫 payload 需要新的完整協定。這個 one-shot 範例不能直接當成重複使用的 mailbox。"
        }
      ],
      "codeFile": "07_publication.cpp",
      "pitfalls": [
        "把 ready 改成 relaxed，非 atomic payload 的寫讀失去這條同步關係，可能形成 data race。",
        "yield 只是排程提示，不提供資料同步或有界等待。",
        "atomic<T> 不一定 lock-free，要看型別與平台；即使 lock-free，某個 thread 仍可能重試很久。"
      ],
      "exercise": {
        "task": "在紙上畫出範例的四個事件與三條箭頭，再解釋為什麼將兩端都改成 relaxed 不足以發布 payload。",
        "criteria": [
          "producer 內的 sequenced-before",
          "release 與讀到它的 acquire 間 synchronizes-with",
          "consumer 內的 sequenced-before，最後合成 happens-before"
        ],
        "hint": "「讀到了 true」的意義來自 atomic ordering，不是單純時間過了多久。",
        "answer": "W(payload) sequenced-before store-release；store-release synchronizes-with load-acquire（讀到該 true）；load-acquire sequenced-before R(payload)。因此 W happens-before R。relaxed 保留 ready 的原子性，卻沒有上述跨物件發布關係。"
      },
      "qa": [
        {
          "q": "lock-free 跟 wait-free？",
          "a": "Lock-free 保證系統整體持續有操作完成，個別 thread 可能 starvation；wait-free 對每個操作要求有界步數。兩者都不直接給 wall-clock deadline，還要考慮排程與硬體。"
        },
        {
          "q": "CAS stack 為什麼難？",
          "a": "除了 CAS 還有 ABA 與 memory reclamation。其他 thread 可能仍持有舊 node 指標；不能 pop 後直接 delete 就宣稱正確。先學 hazard pointers／epoch 的需求，再研究實作。"
        }
      ],
      "sources": [
        {
          "repo": "ccia",
          "path": "listings/listing_5.2.cpp",
          "note": "對照預設 seq_cst 的一次性資料發布。",
          "local": "upstream/ccia/listings/listing_5.2.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_5.2.cpp"
        },
        {
          "repo": "ccia",
          "path": "listings/listing_7.1.cpp",
          "note": "進階閱讀入口：先辨認省略的 lifetime／回收問題，不要把初步 listing 當 production queue。",
          "local": "upstream/ccia/listings/listing_7.1.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_7.1.cpp"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：atomic ordering",
          "url": "https://eel.is/c++draft/atomics.order"
        },
        {
          "title": "C++ 工作草案：lock-free property",
          "url": "https://eel.is/c++draft/atomics.lockfree"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <atomic>\n#include <cassert>\n#include <thread>\nint main() {\n    int payload = 0;\n    std::atomic<bool> ready{false};\n    std::thread producer([&] {\n        payload = 42;\n        ready.store(true, std::memory_order_release);\n    });\n    std::thread consumer([&] {\n        while (!ready.load(std::memory_order_acquire)) std::this_thread::yield();\n        assert(payload == 42);\n    });\n    producer.join(); consumer.join();\n    // One publication only. Producer never modifies payload after publishing it.\n}\n"
    },
    {
      "id": "08-inheritance",
      "title": "繼承先談合約與生命週期，再談 virtual",
      "group": "物件與抽象",
      "minutes": 50,
      "lead": "用 Sensor 介面抽換實作；呼叫方式相同，ownership 與解構方式也必須正確。",
      "goals": [
        "理解 public inheritance 的 substitutability",
        "解釋 virtual destructor、override、slicing",
        "區分 composition 與 inheritance"
      ],
      "model": [
        "Public inheritance 表達 derived 可被當作 base 使用。除了編譯通過，也應維持 base 的行為合約：不能突然增加 caller 原本不需滿足的前置條件，或削弱承諾的結果。",
        "透過 base reference／pointer 呼叫 virtual function，選擇最終覆寫者。override 讓編譯器檢查簽名是否真的覆寫，例如漏了 const 就能及早報錯。",
        "若用一般 delete 經由 Base* 銷毀 derived，base 必須有適當 virtual destructor。本例 unique_ptr<Sensor> 的預設 deleter 最終 delete Sensor*，所以 Sensor 的 virtual destructor 是必要合約。若不允許 base ownership，可採 protected nonvirtual destructor。"
      ],
      "invariant": "Sensor 的使用者只依賴 read() 合約；透過 Sensor 擁有的 derived 物件，銷毀時必須完整解構。",
      "steps": [
        {
          "title": "分離介面與實作",
          "body": "Sensor 提供 pure virtual read；FixedSensor 用 override 實作，sample 只接收 const Sensor&。"
        },
        {
          "title": "確認 ownership",
          "body": "unique_ptr<Sensor> 擁有 FixedSensor。離開 main 時先執行 derived destructor，再執行 base destructor。"
        },
        {
          "title": "檢查值傳遞",
          "body": "若 concrete Base 接收 Derived 的值複製，derived 部分會被切掉（slicing）；本例 abstract Sensor 無法按值建立，因此 sample 使用 reference。"
        }
      ],
      "codeFile": "08_inheritance.cpp",
      "pitfalls": [
        "建構／解構期間的 virtual 呼叫受目前建構／解構階段限制，不會跳到尚未建立或已銷毀的 derived 部分。",
        "virtual 不等於每次都必定產生間接呼叫；編譯器可能 devirtualize，不能只靠語法推斷成本。",
        "不要為了重用兩個 helper functions 就硬做 public inheritance；has-a 關係通常適合 composition。"
      ],
      "exercise": {
        "task": "新增 CountingSensor：包住另一個 Sensor，記錄 read 次數。先用 composition 實作，再說明它與繼承 FixedSensor 的差異。",
        "criteria": [
          "明確定義被包住物件的 ownership",
          "read 的 const 與計數狀態設計合理",
          "若多 thread 共享，另外交代 counter 同步"
        ],
        "hint": "介面可以繼承 Sensor；具體資料來源則作為 member。",
        "answer": "CountingSensor 可繼承 Sensor 以滿足同一介面，並以 unique_ptr<Sensor> member 擁有任意資料來源。const read 可用 mutable counter，但 mutable 不提供 thread safety；若需共享讀取，可用 atomic counter，或完整鎖住被包裝物件的協定。"
      },
      "qa": [
        {
          "q": "virtual destructor 的成本與必要性？",
          "a": "它讓經由 base pointer 的多型刪除正確。典型 ABI 會使用 vptr／vtable，但標準不指定布局；是否值得取決於 ownership 合約，不能為省成本拿掉必要的解構語義。"
        },
        {
          "q": "multiple inheritance 與 virtual inheritance？",
          "a": "多重繼承有多個 base subobjects，可能有名稱歧義與 pointer adjustment。菱形結構中 virtual inheritance 讓指定的 base 共用一個 subobject，並由 most-derived 負責初始化；不是 virtual function 的同義詞。"
        }
      ],
      "sources": [
        {
          "repo": "tmplbook",
          "path": "poly/dynahier.hpp",
          "note": "抽象 GeoObj 介面與 Circle／Line。",
          "local": "upstream/tmplbook/poly/dynahier.hpp",
          "url": "https://github.com/mpoullet/tmplbook/blob/bebb71d7fa5aa7771a99339d96a94389466551fc/poly/dynahier.hpp"
        },
        {
          "repo": "real-time-cpp",
          "path": "code_snippets/chapter04/chapter04_01-001_led_hierarchy.cpp",
          "note": "在硬體抽象中閱讀 led_base 與 override；MMIO 示意不作為本機安全範例執行。",
          "local": "upstream/real-time-cpp/code_snippets/chapter04/chapter04_01-001_led_hierarchy.cpp",
          "url": "https://github.com/ckormanyos/real-time-cpp/blob/7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a/code_snippets/chapter04/chapter04_01-001_led_hierarchy.cpp"
        },
        {
          "repo": "tmplbook",
          "path": "inherit/virtual.cpp",
          "note": "比較基底是否宣告 virtual 的呼叫結果。",
          "local": "upstream/tmplbook/inherit/virtual.cpp",
          "url": "https://github.com/mpoullet/tmplbook/blob/bebb71d7fa5aa7771a99339d96a94389466551fc/inherit/virtual.cpp"
        }
      ],
      "refs": [
        {
          "title": "C++ 工作草案：virtual functions",
          "url": "https://eel.is/c++draft/class.virtual"
        },
        {
          "title": "C++ 工作草案：construction and destruction",
          "url": "https://eel.is/c++draft/class.cdtor"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\n#include <memory>\nstruct Sensor {\n    virtual ~Sensor() = default;\n    virtual int read() const = 0;\n};\nstruct FixedSensor final : Sensor {\n    int read() const override { return 42; }\n};\nint sample(const Sensor& sensor) { return sensor.read(); }\nint main() {\n    std::unique_ptr<Sensor> sensor = std::make_unique<FixedSensor>();\n    assert(sample(*sensor) == 42);\n    // Destruction through Sensor* invokes the derived destructor correctly.\n}\n"
    },
    {
      "id": "09-crtp",
      "title": "Static polymorphism：把選擇移到編譯期",
      "group": "物件與抽象",
      "minutes": 45,
      "lead": "CRTP 不只是「比較快的繼承」。先問：型別是在編譯期已知，還是在執行期才選？",
      "goals": [
        "拆解 Base<Derived> 的角色",
        "比較 runtime 與 compile-time polymorphism",
        "理解 EBO 與 layout 不保證"
      ],
      "model": [
        "CRTP 的形狀是 Derived 繼承 Base<Derived>。Base 用 static_cast 回到 Derived，呼叫 derived 提供的實作；沒有依賴 virtual dispatch。前提是 this 實際屬於正確的 derived 子物件。",
        "模板 sample<S> 會依 S 產生適合的呼叫，可讓 inline／最佳化有更多機會；代價可能是 code size、編譯時間，以及錯誤訊息。virtual 則適合以共同介面持有異質物件、執行期換策略。",
        "EBO（empty base optimization）利用空 base 不需像普通完整物件那樣獨佔儲存的可能性減少大小；不是「空 class sizeof 等於零」。同型別子物件的位址限制等仍需考慮，實際 layout 要在目標 ABI 上量測。"
      ],
      "invariant": "Sensor<Derived> 的物件必須作為對應 Derived 的 base 使用；不經由這個 nonvirtual base 擁有或刪除 derived。",
      "steps": [
        {
          "title": "辨認靜態呼叫",
          "body": "read() 中的 Derived 來自模板參數，編譯期已知；read_impl 不必 virtual。"
        },
        {
          "title": "限制錯誤用法",
          "body": "protected constructor／destructor 防止直接建立這個 base 或從外部 delete base pointer；仍需遵守正確 CRTP 配對。"
        },
        {
          "title": "對照需求",
          "body": "若要 vector<unique_ptr<Sensor>> 存放 runtime 不同感測器，上一課的介面比較直接；CRTP 不提供共同非模板 runtime base。"
        }
      ],
      "codeFile": "09_crtp.cpp",
      "pitfalls": [
        "static_cast 不做 runtime 型別檢查；CRTP 配對錯誤可能導致 UB。",
        "不要在 base constructor 呼叫依賴 derived 已初始化狀態的 hook。",
        "模板 inline 的可能性不等於一定比較快；要在目標上量測 code size 與效能。"
      ],
      "exercise": {
        "task": "比較「固定編譯兩種感測器的 MCU」與「執行期載入不同裝置 plugin」；分別選 template、virtual 或組合設計，說明代價。",
        "criteria": [
          "型別選擇時機清楚",
          "提到異質容器與 binary boundary",
          "不把 EBO 或 inline 當標準保證"
        ],
        "hint": "先決定型別何時知道，再選 dispatch。",
        "answer": "固定 MCU 可用 template 注入 concrete driver，降低 runtime dispatch 並保留編譯期檢查；plugin 通常需穩定 runtime 介面，還要設計 ABI／ownership。也可在外層用 virtual，內層 driver 用 templates，各自服務不同邊界。"
      },
      "qa": [
        {
          "q": "CRTP 一定要用嗎？",
          "a": "不一定。若只需呼叫 read()，一般 function template 就足夠；CRTP 適合 base 提供可重用行為並回呼 derived hook。"
        },
        {
          "q": "物件計數器是 thread-safe 嗎？",
          "a": "tmplbook 的 ObjectCounter 使用共享非 atomic static count；同一模板實例若跨 threads 並行建構／解構／讀取而無同步，就可能 data race。CRTP 本身不提供同步。"
        }
      ],
      "sources": [
        {
          "repo": "tmplbook",
          "path": "inherit/countertest.cpp",
          "note": "CRTP 的每型別物件計數。",
          "local": "upstream/tmplbook/inherit/countertest.cpp",
          "url": "https://github.com/mpoullet/tmplbook/blob/bebb71d7fa5aa7771a99339d96a94389466551fc/inherit/countertest.cpp"
        },
        {
          "repo": "tmplbook",
          "path": "inherit/objectcounter.hpp",
          "note": "把本課連回 data race：共享 static count。",
          "local": "upstream/tmplbook/inherit/objectcounter.hpp",
          "url": "https://github.com/mpoullet/tmplbook/blob/bebb71d7fa5aa7771a99339d96a94389466551fc/inherit/objectcounter.hpp"
        },
        {
          "repo": "tmplbook",
          "path": "inherit/ebco2.cpp",
          "note": "量測空 base 與重複 base 的 layout。",
          "local": "upstream/tmplbook/inherit/ebco2.cpp",
          "url": "https://github.com/mpoullet/tmplbook/blob/bebb71d7fa5aa7771a99339d96a94389466551fc/inherit/ebco2.cpp"
        },
        {
          "repo": "real-time-cpp",
          "path": "code_snippets/chapter05/chapter05_07-001_led_static_polymorphism.cpp",
          "note": "對照沒有共同 base 的 template static polymorphism。",
          "local": "upstream/real-time-cpp/code_snippets/chapter05/chapter05_07-001_led_static_polymorphism.cpp",
          "url": "https://github.com/ckormanyos/real-time-cpp/blob/7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a/code_snippets/chapter05/chapter05_07-001_led_static_polymorphism.cpp"
        }
      ],
      "refs": [],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <cassert>\ntemplate<class Derived>\nclass Sensor {\nprotected:\n    Sensor() = default; // construct only as part of a derived object\n    ~Sensor() = default; // this is not a polymorphic ownership interface\npublic:\n    int read() const { return static_cast<const Derived&>(*this).read_impl(); }\n};\nclass FixedSensor : public Sensor<FixedSensor> {\npublic:\n    int read_impl() const { return 42; }\n};\ntemplate<class S> int sample(const S& sensor) { return sensor.read(); }\nint main() { FixedSensor sensor; assert(sample(sensor) == 42); }\n"
    },
    {
      "id": "10-realtime",
      "title": "Real-time 的問題是截止時間，不是平均速度",
      "group": "即時系統",
      "minutes": 60,
      "lead": "平均只花 1 ms 的工作，也可能在最需要它時花 20 ms。面試要把 timing contract 說完整。",
      "goals": [
        "分辨 period、deadline、WCET、jitter",
        "理解固定 release timeline 與 overrun policy",
        "使用有假設的 schedulability 推理"
      ],
      "model": [
        "Period T 是工作的釋放間隔；relative deadline D 是自 release 起允許完成的時間；execution time C 是消耗 CPU 的執行時間，WCET 是在指定平台與假設下的上界。Response time 還包含 blocking 與被高優先序工作搶占的時間。",
        "Hard real-time 要在假設下保證 deadline；soft real-time 可容忍部分 miss，但仍要定義品質影響。測試測到的最大值只是 observed maximum，不能直接當成已證明的 WCET。",
        "本課用 steady_clock 加固定 release 時間。相較 work 後 sleep_for(T)，它不會把每次 work 時間持續加進名義週期。但排程、interrupts、page faults、allocation、I/O 仍可能造成 jitter 或 miss；sleep_until 不保證準時醒來。"
      ],
      "invariant": "第 k 次工作的名義 release = start + kT；deadline = release + D。量測以此基準計算，不把晚起的時間重新定義為準時。",
      "steps": [
        {
          "title": "先寫時間合約",
          "body": "例如 T = D = 5 ms，先記錄 start、release、finish，判斷 finish 是否超過 release + D。"
        },
        {
          "title": "處理 overrun",
          "body": "若已錯過下次 release，sleep_until 可能立即返回；本例只有五次迴圈。產品必須選擇追趕、跳過或回報故障，不能默默累積。"
        },
        {
          "title": "看排程模型",
          "body": "單核心、可搶占、固定優先序、獨立週期工作、D=T、無 blocking/jitter/overhead 時，可用基本 response-time iteration；真實系統要把資源阻塞等加回。"
        }
      ],
      "codeFile": "10_periodic.cpp",
      "pitfalls": [
        "O(1) 不等於固定 wall-clock latency；mutex 取得與 cache miss 等仍有時間變異。",
        "SCHED_FIFO 是排程政策，不是整台 Linux 自動變成 hard real-time；權限、kernel、interrupts、memory、負載與 WCET 都要交代。",
        "平均 latency 與 p99 對效能有用，但不能替代 hard deadline 的最壞情況分析。"
      ],
      "exercise": {
        "task": "單核心 preemptive fixed-priority：高優先序 A 的 C=1,T=D=4；低優先序 B 的 C=2,T=D=5。假設無 blocking、jitter、切換成本，推算 B 的 response-time upper bound。",
        "criteria": [
          "寫出 R = C_B + ceil(R/T_A) C_A",
          "從 R0 = C_B 迭代到收斂",
          "比較 R_B 與 D_B，並說明假設"
        ],
        "hint": "先算 R0=2，再算 ceil(2/4)。",
        "answer": "R0=2；R1=2+ceil(2/4)×1=3；R2=2+ceil(3/4)×1=3，收斂於 3 ≤ D_B=5。A 的 response 為 1 ≤ 4。此結論依賴題目模型；有共享鎖、ISR 或 nonpreemptive 區段，就必須加入對應 blocking／interference。"
      },
      "qa": [
        {
          "q": "hard real-time 可以 malloc 嗎？",
          "a": "不是只用語法禁止，而是要證明時間與失敗行為的界限。一般 allocator 可能鎖、配置、page fault，難以給界限；常用啟動時預配置或有界 pool，仍需分析。"
        },
        {
          "q": "SCHED_FIFO 和 RR？",
          "a": "同優先序下 FIFO 沒有一般 RR time quantum；會在阻塞、主動 yield 或更高優先序可執行時讓出 CPU。RR 增加同優先序時間片。兩者仍受 Linux 的其他限制與環境設定影響。"
        }
      ],
      "sources": [
        {
          "repo": "real-time-cpp",
          "path": "ref_app/src/os/os.cpp",
          "note": "讀取 ready-task 的尋找與執行；不要把此 scheduler 當成完整 preemptive RTOS。",
          "local": "upstream/real-time-cpp/ref_app/src/os/os.cpp",
          "url": "https://github.com/ckormanyos/real-time-cpp/blob/7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a/ref_app/src/os/os.cpp"
        },
        {
          "repo": "real-time-cpp",
          "path": "ref_app/src/os/os_cfg.h",
          "note": "讀 period 與 offset。",
          "local": "upstream/real-time-cpp/ref_app/src/os/os_cfg.h",
          "url": "https://github.com/ckormanyos/real-time-cpp/blob/7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a/ref_app/src/os/os_cfg.h"
        },
        {
          "repo": "tlpi-dist",
          "path": "procpri/demo_sched_fifo.c",
          "note": "Linux-only：先讀政策、affinity 與權限，再於隔離環境實驗。",
          "local": "upstream/tlpi-dist/procpri/demo_sched_fifo.c",
          "url": "https://github.com/bradfa/tlpi-dist/blob/a00ffc86b77ef407792a9bbd87f39326ba6dd481/procpri/demo_sched_fifo.c"
        },
        {
          "repo": "tlpi-dist",
          "path": "timers/t_clock_nanosleep.c",
          "note": "延伸閱讀 absolute／relative sleep。",
          "local": "upstream/tlpi-dist/timers/t_clock_nanosleep.c",
          "url": "https://github.com/bradfa/tlpi-dist/blob/a00ffc86b77ef407792a9bbd87f39326ba6dd481/timers/t_clock_nanosleep.c"
        }
      ],
      "refs": [
        {
          "title": "Linux 作者文件：sched(7)",
          "url": "https://man7.org/linux/man-pages/man7/sched.7.html"
        }
      ],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#include <chrono>\n#include <iostream>\n#include <thread>\nint main() {\n    using Clock = std::chrono::steady_clock;\n    const auto period = std::chrono::milliseconds(5);\n    auto release = Clock::now();\n    int deadline_misses = 0;\n    for (int i = 0; i < 5; ++i) {\n        std::this_thread::sleep_until(release);\n        const auto deadline = release + period;\n        // Replace this with work whose execution time you can measure.\n        std::this_thread::sleep_for(std::chrono::milliseconds(1));\n        if (Clock::now() > deadline) ++deadline_misses;\n        release += period; // keep a fixed release timeline\n    }\n    std::cout << \"observed deadline misses: \" << deadline_misses << '\\n';\n    // An observation on a desktop OS is not a hard real-time guarantee.\n}\n"
    },
    {
      "id": "11-isr",
      "title": "ISR、critical section 與 priority inversion",
      "group": "即時系統",
      "minutes": 55,
      "lead": "同樣是保護共享資料，thread 與 ISR 可用的機制、以及付出的 latency 成本不同。",
      "goals": [
        "解釋單核心關中斷的保護範圍",
        "推演 priority inversion",
        "辨認 ISR 可用 API 與有界工作"
      ],
      "model": [
        "單核心上，若共享資料只由 task 與可被遮蔽的 ISR 存取，短暫遮蔽該 interrupt 可防止本核心被它打斷。這不阻止另一顆核心，不必然遮蔽 NMI，也不停止 DMA。必須依目標硬體與 RTOS 的 memory／interrupt 規則分析。",
        "關中斷 critical section 應保存並恢復先前的 interrupt mask；無條件 disable 再 enable 可能破壞外層已關中斷的狀態。時間越長，受遮蔽 ISR 的最壞反應時間越差。",
        "Priority inversion：低優先序 L 持鎖，高優先序 H 等鎖，中優先序 M 搶占 L，讓 H 間接等 M。Priority inheritance 暫時提升 L，讓它完成臨界區；priority ceiling 則以預先定義的資源優先序協定控制阻塞，具體規則依系統。"
      ],
      "invariant": "ISR 不等待必須由被它中斷的 task 才能釋放的資源；critical section 只保護指定範圍，並恢復原有 interrupt 狀態。",
      "steps": [
        {
          "title": "畫出 inversion",
          "body": "L lock → H ready 並等鎖 → M ready，搶走 L 的 CPU → H 間接等待 M。mutex 的 safety 正確，timing 卻受影響。"
        },
        {
          "title": "啟用 inheritance",
          "body": "H 等鎖時 L 暫時以較高有效優先序執行，完成並 unlock 後恢復；若 critical section 本身太長，inheritance 也無法讓它瞬間結束。"
        },
        {
          "title": "把工作移出 ISR",
          "body": "ISR 只擷取必要狀態，用平台支援的 nonblocking FromISR API 或經證明安全的 queue 通知 task；昂貴運算移到 task。queue 滿要有 drop／overwrite／fault 合約。"
        }
      ],
      "codeFile": null,
      "pitfalls": [
        "在 ISR 呼叫一般 blocking mutex 可能無法使用，且可能與被中斷 task 自我僵持；依 RTOS 文件選擇 ISR-safe API。",
        "Binary semaphore 不一定有 mutex ownership 或 priority inheritance；不能只因數值是 0/1 就當 mutex 替代品。",
        "atomic 操作也要驗證目標是否 lock-free、是否適用 ISR；volatile MMIO 存取不自動等於 CPU memory barrier 或 thread synchronization。"
      ],
      "exercise": {
        "task": "設計 sensor ISR → processing task：buffer 容量 8，資料不能阻塞 ISR。列出 producer／consumer 數量、滿時政策、資料發布協定與最壞中斷延遲來源。",
        "criteria": [
          "說明單核心／多核心與 ISR nesting 假設",
          "明確選 drop-new、overwrite-old 或 fault",
          "不使用一般 blocking mutex，也不把 volatile 當同步"
        ],
        "hint": "先說系統合約，再說 ring buffer。單 producer／single consumer 也要證明 publication 與 slot reuse。",
        "answer": "一個可行方案是在特定 RTOS 上使用文件保證可在 ISR 呼叫且不等待的 queue API，固定容量 8、滿時 drop-new 並累計 overflow。需驗證該 API 的 interrupt priority 限制、拷貝資料大小與 WCET。若自製 SPSC ring，還需證明 head/tail 原子性、release/acquire 或平台對應協定、buffer lifetime；只寫 volatile head/tail 不足以完成證明。"
      },
      "qa": [
        {
          "q": "priority inheritance 解決所有 deadline miss？",
          "a": "不會。它減少特定 priority inversion，仍有 critical-section execution、interrupts、排程干擾、巢狀鎖與協定限制；必須把 blocking upper bound 放入 timing analysis。"
        },
        {
          "q": "關中斷可以取代 mutex？",
          "a": "只有在明確限定的單核心與 interrupt 存取模型下可保護對應區段。它不是通用跨核心同步，也不能直接套用桌面 C++ 的 portable thread model。"
        }
      ],
      "sources": [
        {
          "repo": "real-time-cpp",
          "path": "ref_app/src/os/os.cpp",
          "note": "set_event／get_event／clear_event 示範關中斷區段；閱讀其平台假設與恢復策略。",
          "local": "upstream/real-time-cpp/ref_app/src/os/os.cpp",
          "url": "https://github.com/ckormanyos/real-time-cpp/blob/7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a/ref_app/src/os/os.cpp"
        }
      ],
      "refs": [
        {
          "title": "FreeRTOS 官方：mutex 與 priority inheritance",
          "url": "https://www.freertos.org/Documentation/02-Kernel/02-Kernel-features/02-Queues-mutexes-and-semaphores/04-Mutexes"
        },
        {
          "title": "Linux：pthread mutex priority protocol",
          "url": "https://man7.org/linux/man-pages/man3/pthread_mutexattr_getprotocol.3p.html"
        }
      ],
      "code": null
    },
    {
      "id": "12-capstone",
      "title": "綜合實作：有容量、有關閉協定的 queue",
      "group": "綜合面試",
      "minutes": 90,
      "lead": "能寫 push/pop 是起點；能說明 shutdown、資料所有權與時間限制，才是完整設計。",
      "goals": [
        "從合約推導 ring-buffer state",
        "解釋 shutdown 與 drain 的狀態轉移",
        "區分 nonblocking API 名稱與真正有界等待"
      ],
      "model": [
        "先定義：容量大於零；push 在滿時等待，close 後失敗；pop 在空且未關閉時等待，關閉後可讀完既有資料，只有關閉且空才回傳 nullopt。close 是單向且可重複操作。",
        "ring buffer 保留 head、tail、size，明確區分空與滿，不保留一個空槽。buffer 在 constructor 配置；範例限定 int，避免泛型 move／allocation exception 把教學主軸弄亂。",
        "兩個 CV 分別代表可讀與可寫。兩種 wait predicate 都包含 closed，否則 shutdown 時 thread 醒來後又睡回去。close 必須通知兩組所有等待者；owner 再 join 全部使用者，最後才可銷毀 queue。"
      ],
      "invariant": "在 critical section 入口／出口及其他操作可觀察到狀態時：0 ≤ size ≤ capacity，tail = (head + size) mod capacity。鎖內更新的中間步驟可暫時不滿足表示式，但必須在解鎖前恢復。closed 只從 false 變 true；成功 push/pop 各增加／減少一個元素。",
      "steps": [
        {
          "title": "推導 predicate",
          "body": "producer：closed || size < capacity；醒來先拒絕 closed。consumer：closed || size > 0；醒來若 size == 0 代表 closed 且 drained。"
        },
        {
          "title": "找 linearization point",
          "body": "成功 push 選 ++size；成功 pop 選 --size；close 選 closed=true。都在同一把 mutex 中，所以可以排列成符合 FIFO 合約的序列。"
        },
        {
          "title": "界定效能承諾",
          "body": "buffer 操作固定步數且不逐筆 allocation，但 mutex 仍可能等待，condition_variable 也會阻塞。try_push／try_pop 只是不等 queue 狀態，仍會等 mutex，不是 lock-free／ISR-safe。"
        },
        {
          "title": "驗證而不過度宣稱",
          "body": "測容量 0/1、full/empty、close twice、blocked waiter、drain、多 producer／consumer。驗證程式能找反例；不等於已列舉所有交錯或證明 WCET。"
        }
      ],
      "codeFile": "bounded_queue.hpp",
      "pitfalls": [
        "close 並不等於已 join；通知後立即解構 queue 可能讓仍在執行的使用者存取已死亡物件。",
        "try_pop 的 nullopt 可能是「目前空但未關閉」，不能把它當 EOF；blocking pop 的 nullopt 才是此合約的終止訊號。",
        "解鎖後再 notify 需要 queue／CV 仍存活；本實作由 owner 的 close→join→destroy 協定保證。"
      ],
      "exercise": {
        "task": "先遮住實作，從空檔重寫 BoundedQueue。再用 tests/queue_test.cpp 驗證，並以三分鐘講解合約、invariant、linearization point、shutdown 與 real-time 限制。",
        "criteria": [
          "通過 scripts/verify.py 的 queue 測試",
          "不輪詢、不以 sleep 假裝同步",
          "能解釋 try_push 為何仍可能阻塞",
          "能說明換成 generic T 時新增的 exception 問題"
        ],
        "hint": "先寫狀態與兩個 predicates，最後才寫函式 body。",
        "answer": "push：wait not_full；closed 則 false；寫 tail、更新 tail／size；unlock、notify not_empty。pop：wait not_empty；若 size==0 則 EOF；讀 head、更新 head／size；unlock、notify not_full。close：鎖內設 closed，鎖外 notify_all 兩組。owner 停止 producers／close／join 所有 users／destroy；具體 producer 結束政策需由呼叫端定義。"
      },
      "qa": [
        {
          "q": "為什麼不用一個 CV？",
          "a": "一個 CV 可搭配 notify_all 與 predicates 做正確協調，但較多無效喚醒。分成 not_empty/not_full 能通知適當角色；若一個 CV 隨意 notify_one，可能只喚醒仍無法工作的同類角色而卡住。"
        },
        {
          "q": "要用在 audio callback 或 ISR？",
          "a": "此版本不適用：mutex 可能阻塞。需先定義 producer／consumer 模型、overflow policy、deadline，再選經驗證的有界同步或 SPSC 設計，並分析 target 上的原子性與 memory reclamation。"
        },
        {
          "q": "三分鐘回答骨架？",
          "a": "先說容量與 close/drain 合約；再列 head/tail/size invariant；說明同一 mutex 與兩個 predicates；指出操作成功點；最後交代測試、生命週期與沒有 hard real-time 保證。"
        }
      ],
      "sources": [
        {
          "repo": "ostep-code",
          "path": "threads-cv/pc.c",
          "note": "對照以 sentinel 結束的 producer／consumer 與本課 close 狀態。",
          "local": "upstream/ostep-code/threads-cv/pc.c",
          "url": "https://github.com/remzi-arpacidusseau/ostep-code/blob/ba628e3dd929389dcd78c933d330dd5e70ddca85/threads-cv/pc.c"
        },
        {
          "repo": "ccia",
          "path": "listings/listing_4.5.cpp",
          "note": "比較 unbounded queue 與本課 bounded queue；辨認教材 typo。",
          "local": "upstream/ccia/listings/listing_4.5.cpp",
          "url": "https://github.com/anthonywilliams/ccia_code_samples/blob/6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388/listings/listing_4.5.cpp"
        }
      ],
      "refs": [],
      "code": "// C++ Systems Interview Lab: original educational example, MIT license.\n#pragma once\n#include <condition_variable>\n#include <cstddef>\n#include <mutex>\n#include <optional>\n#include <stdexcept>\n#include <vector>\n\n// Original teaching implementation for int, C++17. Not a hard real-time queue.\n// Contract: close rejects new pushes, permits draining, wakes all waiters.\n// Owner MUST close and join all accessing threads before destroying this object.\nclass BoundedQueue {\n    std::vector<int> buffer_;\n    std::size_t head_ = 0, tail_ = 0, size_ = 0;\n    bool closed_ = false;\n    std::mutex mutex_;\n    std::condition_variable not_empty_, not_full_;\npublic:\n    explicit BoundedQueue(std::size_t capacity) : buffer_(capacity) {\n        if (capacity == 0) throw std::invalid_argument(\"capacity must be positive\");\n    }\n    BoundedQueue(const BoundedQueue&) = delete;\n    BoundedQueue& operator=(const BoundedQueue&) = delete;\n\n    bool push(int value) {\n        std::unique_lock<std::mutex> lock(mutex_);\n        not_full_.wait(lock, [&] { return closed_ || size_ < buffer_.size(); });\n        if (closed_) return false;\n        buffer_[tail_] = value;\n        tail_ = (tail_ + 1) % buffer_.size();\n        ++size_;\n        lock.unlock();\n        not_empty_.notify_one();\n        return true;\n    }\n    std::optional<int> pop() {\n        std::unique_lock<std::mutex> lock(mutex_);\n        not_empty_.wait(lock, [&] { return closed_ || size_ > 0; });\n        if (size_ == 0) return std::nullopt; // closed AND drained\n        const int value = buffer_[head_];\n        head_ = (head_ + 1) % buffer_.size();\n        --size_;\n        lock.unlock();\n        not_full_.notify_one();\n        return value;\n    }\n    bool try_push(int value) {\n        std::unique_lock<std::mutex> lock(mutex_);\n        if (closed_ || size_ == buffer_.size()) return false;\n        buffer_[tail_] = value;\n        tail_ = (tail_ + 1) % buffer_.size();\n        ++size_;\n        lock.unlock();\n        not_empty_.notify_one();\n        return true;\n    }\n    std::optional<int> try_pop() {\n        std::unique_lock<std::mutex> lock(mutex_);\n        if (size_ == 0) return std::nullopt;\n        const int value = buffer_[head_];\n        head_ = (head_ + 1) % buffer_.size();\n        --size_;\n        lock.unlock();\n        not_full_.notify_one();\n        return value;\n    }\n    void close() {\n        {\n            std::lock_guard<std::mutex> lock(mutex_);\n            closed_ = true;\n        }\n        not_empty_.notify_all();\n        not_full_.notify_all();\n    }\n};\n"
    }
  ],
  "sources": [
    {
      "key": "ccia",
      "title": "C++ Concurrency in Action, 2nd ed.",
      "repo": "anthonywilliams/ccia_code_samples",
      "provenance": "作者官方",
      "license": "Boost Software License 1.0；見 upstream README",
      "commit": "6e7ae1d66dbd2e8f1ad18a5cf5c6d25a37b92388",
      "url": "https://github.com/anthonywilliams/ccia_code_samples"
    },
    {
      "key": "ostep-code",
      "title": "Operating Systems: Three Easy Pieces",
      "repo": "remzi-arpacidusseau/ostep-code",
      "provenance": "作者官方",
      "license": "依各檔案與作者說明；未替上游重新授權",
      "commit": "ba628e3dd929389dcd78c933d330dd5e70ddca85",
      "url": "https://github.com/remzi-arpacidusseau/ostep-code"
    },
    {
      "key": "real-time-cpp",
      "title": "Real-Time C++, 4th ed. companion",
      "repo": "ckormanyos/real-time-cpp",
      "provenance": "作者官方",
      "license": "主要為 Boost 1.0；部分檔案有其他授權，見各檔案",
      "commit": "7cedfc1d7440e375e14b6e7e0b0a4a9fa6b12d5a",
      "url": "https://github.com/ckormanyos/real-time-cpp"
    },
    {
      "key": "tlpi-dist",
      "title": "The Linux Programming Interface",
      "repo": "bradfa/tlpi-dist",
      "provenance": "第三方 distribution repo",
      "license": "完整程式 GPLv3+；library LGPLv3+，見各檔案",
      "commit": "a00ffc86b77ef407792a9bbd87f39326ba6dd481",
      "url": "https://github.com/bradfa/tlpi-dist"
    },
    {
      "key": "tmplbook",
      "title": "C++ Templates — The Complete Guide, 2nd ed.",
      "repo": "mpoullet/tmplbook",
      "provenance": "第三方書籍範例 repo",
      "license": "個人／教育用途依 README 授權；商用另需出版社許可",
      "commit": "bebb71d7fa5aa7771a99339d96a94389466551fc",
      "url": "https://github.com/mpoullet/tmplbook"
    }
  ]
};
