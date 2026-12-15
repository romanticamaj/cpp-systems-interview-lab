# Effective C++ — Ch 8 自訂 new 與 delete（Item 49–52）

## Item 49 — 了解 new-handler 的行為

> Keywords: `new-handler`, `set_new_handler`, `bad_alloc`, `nothrow new`, `CRTP`

```cpp
void onOom() {
    static bool released = false;
    if (!released) { freeEmergencyPool(); released = true; return; }  // 回去後 new 會重試
    std::set_new_handler(nullptr);      // 沒招了：卸下 handler，下次就丟 bad_alloc
}
std::set_new_handler(onOom);

// operator new 配置失敗時會「反覆」呼叫 handler，所以 handler 必須做到其中一項：
//   釋出記憶體 / 換上別的 handler / 卸下 handler / 丟 bad_alloc / abort 不返回
// Pitfall：handler 什麼都不做就返回 -> 無窮迴圈

// class 專屬 handler：用 RAII 保證還原全域設定
class HandlerGuard {
    std::new_handler old_;
public:
    explicit HandlerGuard(std::new_handler h) : old_(std::set_new_handler(h)) {}
    ~HandlerGuard() { std::set_new_handler(old_); }
    HandlerGuard(const HandlerGuard&) = delete;
    HandlerGuard& operator=(const HandlerGuard&) = delete;
};
class Frame {
public:
    static void* operator new(std::size_t n) {
        HandlerGuard g(onOom);
        return ::operator new(n);
    }
};

auto* p = new (std::nothrow) Frame2;
// Pitfall：nothrow 只管「配置」這一步；Frame2 的 ctor 仍可能丟例外。
```

## Item 50 — 什麼時候值得替換 new / delete

> Keywords: `custom operator new`, `alignment`, `overrun`, `underrun`, `memory pool`

```cpp
// 常見理由：
//   偵錯      越界寫入、重複釋放、洩漏追蹤
//   效能      固定大小 pool、單執行緒免鎖、相關物件放在一起
//   統計      配置大小分布、存活時間
//   特殊需求  對齊、shared memory、釋放時清零

constexpr std::uint32_t kGuard = 0xFEEDFACE;
void* debugAlloc(std::size_t n) {
    auto* raw = static_cast<char*>(std::malloc(n + 2 * sizeof kGuard));
    if (!raw) throw std::bad_alloc();
    std::memcpy(raw, &kGuard, sizeof kGuard);
    std::memcpy(raw + sizeof kGuard + n, &kGuard, sizeof kGuard);
    return raw + sizeof kGuard;
    // Pitfall：malloc 回傳的位址有對齊保證，位移 4 bytes 後就沒有了。
    //   放 double 或 SIMD 型別，可能變慢甚至當掉。
}
// 建議：先試 ASan / Valgrind 或現成配置器（jemalloc、tcmalloc），真的不夠再自己寫。
```

## Item 51 — 寫 new / delete 要遵守慣例

> Keywords: `operator new`, `operator delete`, `infinite loop`, `zero-byte request`, `new-handler`

```cpp
class Cell {
public:
    static void* operator new(std::size_t n) {
        if (n != sizeof(Cell)) return ::operator new(n);  // derived 會繼承這個函式，大小不同就轉交
        for (;;) {
            if (void* p = poolTake()) return p;
            std::new_handler h = std::get_new_handler();
            if (!h) throw std::bad_alloc();
            h();                                          // 呼叫 handler 後重試
        }
    }
    static void operator delete(void* p, std::size_t n) noexcept {
        if (!p) return;                                   // delete nullptr 必須安全
        if (n != sizeof(Cell)) { ::operator delete(p); return; }
        poolGive(p);
    }
};
// 慣例：全域 operator new 收到 0 bytes，也要回傳合法指標（通常當成 1 byte）。
// Pitfall：base 沒有 virtual destructor 時，傳給 operator delete 的 size 可能是錯的。
// Pitfall：operator new[] 只該配置原始記憶體，無法推得元素個數（可能多了存個數的空間）。
```

## Item 52 — 有 placement new 就要有對應的 placement delete

> Keywords: `placement new`, `placement delete`, `constructor exception`, `name hiding`

```cpp
class Node {
public:
    Node();   // 可能丟例外
    static void* operator new(std::size_t n, Arena& a) { return a.alloc(n); }
    static void  operator delete(void* p, Arena& a) noexcept { a.release(p); }  // 對應版
    static void  operator delete(void* p) noexcept { ::operator delete(p); }
};

Node* p = new (arena) Node;
// 記憶體已配置、ctor 卻丟例外時，執行期系統會找「額外參數相同」的 operator delete。
// 找不到 -> 什麼都不做 -> 靜靜洩漏。

delete p;
// Pitfall：這裡呼叫的是「一般」版，不是 placement 版，所以兩種都要提供，
//   而且一般版要能處理 arena 來的記憶體（此例的 ::operator delete 其實不行，需依設計調整）。

// Pitfall：class 內宣告任何 operator new，都會遮蔽全域的所有形式（new T 會編譯失敗）。
//   需要的話把 normal / placement / nothrow 三種標準形式一併補回。
```
