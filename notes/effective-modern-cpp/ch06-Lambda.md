# Effective Modern C++ — Ch 6 Lambda（Item 31–34）

## Item 31 — 避免預設捕捉模式

> Keywords: `default capture mode`, `by-reference capture`, `by-value capture`, `this pointer`, `dangling`

```cpp
std::vector<std::function<bool(int)>> rules;

void addRule() {
    int limit = loadLimit();
    rules.emplace_back([&](int x) { return x < limit; });       // Pitfall：函式返回後 limit 懸空
    rules.emplace_back([limit](int x) { return x < limit; });   // 正確：明寫就看得出相依
}

class Gate {
    int min_ = 3;
public:
    void install() {
        rules.emplace_back([=](int x) { return x > min_; });
        // Pitfall：看似複製 min_，其實捕捉的是 this；Gate 死後就懸空（C++20 起 [=] 隱式捕捉 this 已棄用）
        rules.emplace_back([m = min_](int x) { return x > m; });    // 正確：真的複製成員
        rules.emplace_back([*this](int x) { return x > min_; });    // C++17：複製整個物件
    }
};

void bump() {
    static int base = 0;
    rules.emplace_back([=](int x) { return x > base; });  // Pitfall：static 不會被捕捉，
    ++base;                                               //   [=] 看似獨立，其實仍讀到最新的 base
}
```

## Item 32 — 用 init capture 把物件搬進 closure

> Keywords: `init capture`, `generalized lambda capture`, `move into closure`, `std::bind`

```cpp
auto buf = std::make_unique<Frame>();
auto job = [buf = std::move(buf)] { buf->encode(); };   // 左邊是 closure 的成員，右邊是外層變數
pool.post(std::move(job));
// Pitfall：closure 因此只能 move；C++23 前的 std::function 要求可複製，放不進去
//          -> 用 std::move_only_function（C++23）或 shared_ptr

auto job2 = [v = std::vector<int>(64)]() mutable { v.push_back(1); };  // 要改動就加 mutable

// C++11 沒有 init capture，兩種替代：
class EncodeJob {                                        // 1. 手寫 functor
    std::unique_ptr<Frame> f_;
public:
    explicit EncodeJob(std::unique_ptr<Frame> f) : f_(std::move(f)) {}
    void operator()() const { f_->encode(); }
};
auto job3 = std::bind([](const std::unique_ptr<Frame>& f) { f->encode(); },
                      std::make_unique<Frame>());        // 2. bind 物件持有，lambda 以 reference 使用
```

## Item 33 — 在 generic lambda 中用 decltype 搭配 forward

> Keywords: `generic lambda`, `decltype`, `std::forward`, `auto&&`, `variadic`

```cpp
auto relay = [](auto&& x) { return handle(std::forward<decltype(x)>(x)); };
// 沒有 T 可用，改用 decltype(x)：
//   左值 -> decltype = U&   -> forward 回傳 U&
//   右值 -> decltype = U&&  -> U&& && 摺疊為 U&&，與 forward<U> 結果相同

auto relayAll = [](auto&&... xs) {
    return handle(std::forward<decltype(xs)>(xs)...);
};

// C++20 可直接寫出 template 參數：
auto relay20 = []<class T>(T&& x) { return handle(std::forward<T>(x)); };
// Pitfall：handle(x) 不加 forward，右值也會被當左值傳下去。
```

## Item 34 — 優先使用 lambda 而非 std::bind

> Keywords: `std::bind`, `lambda`, `placeholder`, `closure`, `readability`

```cpp
using Clock = std::chrono::steady_clock;
void schedule(Clock::time_point at, int ch, int vol);

auto later = [](int ch) { schedule(Clock::now() + 1h, ch, 30); };   // now() 在「呼叫時」求值

auto laterB = std::bind(schedule, Clock::now() + 1h, std::placeholders::_1, 30);
// Pitfall：now() 在「bind 時」就求值，時間基準錯了
// Pitfall：schedule 一旦有重載，bind 只拿到名字 -> 歧義；lambda 正常做重載決議

int lo = 1, hi = 9;
auto in = [lo, hi](int x) { return lo <= x && x <= hi; };           // 一看就懂；bind 版要巢狀組合

// bind 的引數預設「複製」保存，呼叫時以 reference 傳入，都要靠記憶；要 reference 得加 std::ref
// lambda 較易 inline：bind 透過函式指標呼叫
// C++11 時 bind 還有兩個理由（move capture、泛型 operator()），C++14 起都不需要了。
```
