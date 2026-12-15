# Effective Modern C++ — Ch 7 並行 API（Item 35–40）

## Item 35 — 優先 task-based 而非 thread-based

> Keywords: `std::async`, `std::thread`, `task-based`, `thread-based`, `oversubscription`, `load balancing`

```cpp
int decode(int id);

std::thread t([&] { out = decode(1); });   // 回傳值要自己傳；decode 丟例外 -> std::terminate
t.join();

auto fut = std::async([] { return decode(1); });
int r = fut.get();                         // 拿得到回傳值，例外也會在這裡重新丟出

// 三種 thread：hardware thread / OS thread / std::thread 物件（handle）
// 自己管理要面對：thread 耗盡（丟 std::system_error）、oversubscription、負載平衡

// 仍該直接用 std::thread 的情況：
//   需要 native_handle() 設定優先權或 affinity（即時系統常見）
//   自行實作 thread pool 這類標準沒提供的機制
```

## Item 36 — 需要非同步時，明確指定 launch::async

> Keywords: `std::launch::async`, `std::launch::deferred`, `launch policy`, `wait_for`

```cpp
auto f1 = std::async(work);      // 預設 = async | deferred，由實作決定
// 無法預測：是否並行、在哪個 thread 執行、甚至是否會執行
// Pitfall：thread_local 變數可能屬於呼叫 get() 的 thread

// while (f1.wait_for(100ms) != std::future_status::ready) {}
// Pitfall：若是 deferred，永遠回傳 deferred -> 無窮迴圈；低負載測試通常抓不到

if (f1.wait_for(0s) == std::future_status::deferred) f1.get();   // 先檢查是否 deferred

auto f2 = std::async(std::launch::async, work);   // 一定在另一個 thread 上執行

template <class F, class... A>
auto spawn(F&& f, A&&... a) {
    return std::async(std::launch::async, std::forward<F>(f), std::forward<A>(a)...);
}
```

## Item 37 — 讓 std::thread 在所有路徑都 unjoinable

> Keywords: `joinable`, `unjoinable`, `std::thread`, `RAII`, `join`, `detach`

```cpp
void run() {
    std::thread t(work);
    if (!prepare()) return;      // Pitfall：t 仍 joinable，destructor 直接 std::terminate
    t.join();
}
// 標準為何這樣選？隱式 join 可能莫名卡住；隱式 detach 可能讓 thread 存取已消滅的 local，更糟

class Joiner {                   // RAII：明確選擇 join
    std::thread t_;              // 若還有其他成員，thread 放最後宣告：等其他成員就緒才啟動
public:
    explicit Joiner(std::thread t) : t_(std::move(t)) {}
    ~Joiner() { if (t_.joinable()) t_.join(); }
    Joiner(Joiner&&) = default;
    std::thread& get() { return t_; }
};

std::jthread jt([](std::stop_token st) {   // C++20：解構時 request_stop + join
    while (!st.stop_requested()) poll();
});
// unjoinable 的情況：預設建構、已 move、已 join、已 detach
```

## Item 38 — 注意 future 的 destructor 行為

> Keywords: `shared state`, `std::future`, `std::packaged_task`, `destructor blocking`

```cpp
{
    auto f = std::async(std::launch::async, slowWork);
}   // 會在此阻塞到 slowWork 結束

// Pitfall：沒接回傳值 -> 暫時 future 立刻解構 -> 兩行變成循序執行
std::async(std::launch::async, a);
std::async(std::launch::async, b);

// 阻塞條件（三者皆成立）：
//   shared state 由 std::async 建立、policy 為 async、這是最後一個引用它的 future
// 其他情況：只銷毀 future 本身，不 join 也不 detach

std::packaged_task<int()> task(compute);
auto fut = task.get_future();               // 來自 packaged_task：解構不阻塞
std::thread t(std::move(task));
t.join();                                   // 因為 thread 的 join / detach 已由你決定

// 結果存在 shared state 裡：callee 可能先結束，caller 的 future 也可能被搬走，兩邊都不適合存放。
```

## Item 39 — 一次性事件通知可用 void future

> Keywords: `std::promise`, `void future`, `condition variable`, `spurious wakeup`, `event communication`

```cpp
// 作法 1：condition_variable，需要 mutex + predicate，處理 spurious wakeup 與漏接通知
std::unique_lock<std::mutex> lk(m);
cv.wait(lk, [] { return ready; });

// 作法 2：atomic flag 輪詢，簡單但持續消耗 CPU
while (!flag.load(std::memory_order_acquire)) std::this_thread::yield();

// 作法 3：promise<void> / future<void>
std::promise<void> go;
std::thread worker([f = go.get_future()] { f.wait(); react(); });
configure(worker.native_handle());   // thread 已建立但暫停，可先設定優先權
go.set_value();                      // 放行；先通知後等待也不會漏接
worker.join();
// Pitfall：configure 丟例外 -> set_value 沒執行；worker 仍 joinable -> terminate
// 限制：只能用一次；shared state 需要 heap 配置
// 多個等待者：go.get_future().share()，每個 thread 各持一份 shared_future
// 現代補充：C++20 的 std::latch、std::binary_semaphore、atomic::wait 更直接
```

## Item 40 — 並行用 atomic，特殊記憶體用 volatile

> Keywords: `std::atomic`, `volatile`, `memory-mapped I/O`, `special memory`, `code reordering`

```cpp
std::atomic<int> hits{0};
++hits;                        // 不可分割的 read-modify-write

volatile int bad = 0;
++bad;                         // Pitfall：多執行緒同時執行 = data race = UB，volatile 不提供原子性

int payload = 0;
std::atomic<bool> ready{false};
payload = 42;
ready = true;                  // 阻止 payload 的寫入被重排到後面；volatile bool 不保證

// volatile 的用途：告訴編譯器「每次讀寫都有意義，別省略」
volatile std::uint32_t& status = *reinterpret_cast<volatile std::uint32_t*>(0x40001000);
auto s1 = status;              // 兩次讀取都保留：暫存器可能變了
auto s2 = status;
status = 1; status = 0;        // 兩次寫入都保留

std::atomic<int> y{hits.load()};   // atomic 不可複製：要 load / store
volatile std::atomic<int> mmio;    // 兩者可併用：多執行緒存取 memory-mapped I/O
```
