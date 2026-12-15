# Effective Modern C++ — Ch 3 邁向現代 C++（Item 7–17）

## Item 7 — 區分 () 與 {} 初始化

> Keywords: `braced initialization`, `uniform initialization`, `narrowing conversion`, `most vexing parse`, `std::initializer_list`

```cpp
double d = 3.7;
int a(d);                // 靜靜截斷
// int b{d};             // 編譯失敗：{} 禁止 narrowing

// Timer t();            // Pitfall：這是「函式宣告」（most vexing parse）
Timer t{};               // 確實是物件

std::vector<int> v1(5, 1);   // 5 個 1
std::vector<int> v2{5, 1};   // 兩個元素：5 和 1

struct Opt {
    Opt(int, bool);
    Opt(std::initializer_list<double>);
};
Opt o1(1, true);         // 第一個 ctor
// Opt o2{1, true};      // 強烈偏好 initializer_list 版；int / bool 引數轉 double：
                         //   常數值可精確表示時允許，bool -> double 則算 narrowing -> 報錯
Opt o3{};                // 空大括號 = default ctor（此例沒有，於是用空 list）

// Pitfall：替既有 class 新增 initializer_list ctor，可能改變所有 {} 呼叫端的意義。
// template 作者的難題：T obj(args...) 還是 T obj{args...}？make_unique 選 ()，並寫進文件。
```

## Item 8 — 用 nullptr，不用 0 或 NULL

> Keywords: `nullptr`, `std::nullptr_t`, `NULL`, `overload resolution`

```cpp
void route(int id);
void route(void* ctx);

route(0);            // int 版
// route(NULL);      // 視實作而定：int 版或歧義，反正不會是你想要的
route(nullptr);      // void* 版

template <class F, class P>
auto locked(std::mutex& m, F f, P p) { std::lock_guard<std::mutex> g(m); return f(p); }
int open(std::shared_ptr<Cfg>);
// locked(m, open, 0);     // P 推導成 int，int 變數不能轉成 shared_ptr -> 編譯失敗
locked(m, open, nullptr);  // P = std::nullptr_t -> OK
```

## Item 9 — 優先使用 alias declaration

> Keywords: `alias declaration`, `alias template`, `typedef`, `type traits`, `dependent type`

```cpp
typedef void (*OnDone1)(int, const std::string&);   // 名字藏在中間
using OnDone2 = void (*)(int, const std::string&);  // 好讀

template <class T>
using PoolVec = std::vector<T, PoolAlloc<T>>;       // using 可以是 template，typedef 不行

template <class T> struct PoolVecOld { typedef std::vector<T, PoolAlloc<T>> type; };
template <class T> struct Holder {
    PoolVec<T> a;                          // 不需 typename
    typename PoolVecOld<T>::type b;        // 相依型別，必須加 typename
};
// 標準庫也跟進：typename std::remove_const<T>::type -> std::remove_const_t<T>（C++14）
```

## Item 10 — 優先使用 scoped enum

> Keywords: `scoped enum`, `unscoped enum`, `enum class`, `underlying type`, `forward declaration`

```cpp
enum Level { low, high };            // low / high 外洩到外圍 scope
// int low = 0;                      // 名稱衝突

enum class Power : std::uint8_t { low, high };   // 不外洩；可指定底層型別；可前置宣告
enum class State;                    // 預設底層型別是 int，所以能直接前置宣告

// if (Power::low < 3.5) {}          // 編譯失敗：不會隱式轉成數字
auto raw = static_cast<std::uint8_t>(Power::high);   // 需要時明確轉換

// unscoped 較方便的場合：當 tuple 欄位索引
enum Field { kName, kAge };
std::get<kName>(rec);
template <class E>
constexpr auto toU(E e) noexcept { return static_cast<std::underlying_type_t<E>>(e); }
std::get<toU(FieldC::name)>(rec);    // scoped 的寫法；C++23 有 std::to_underlying
```

## Item 11 — 用 deleted function，不用未定義的 private

> Keywords: `deleted function`, `= delete`, `overload resolution`, `template instantiation`

```cpp
class Lease {
public:
    Lease(const Lease&) = delete;              // 慣例放 public：錯誤訊息較清楚
    Lease& operator=(const Lease&) = delete;
};

bool isPrime(int n);
bool isPrime(double) = delete;                 // 任何函式都能 delete：擋掉 isPrime(3.5)，float 也會走到這裡
bool isPrime(bool) = delete;
bool isPrime(char) = delete;

template <class T> void store(T* p);
template <> void store<void>(void*) = delete;  // 擋掉特定具現化
template <> void store<char>(char*) = delete;
// private 技巧做不到這點：member template 的特化不能有不同的存取權限。
// 補充：deleted 函式仍參與 overload resolution，被選中才報錯，這正是它有效的原因。
```

## Item 12 — 覆寫函式要加 override

> Keywords: `override`, `final`, `reference qualifier`, `contextual keyword`

```cpp
struct Node {
    virtual ~Node() = default;
    virtual void visit(int) const;
    virtual void mark() &;
    void close();                              // 不是 virtual
};
struct Leaf : Node {
    // void visit(int) override;               // 少 const -> 報錯；沒寫 override 就靜靜變成新函式
    // void mark() && override;                // reference qualifier 不同 -> 報錯
    // void close() override;                  // base 非 virtual -> 報錯
    void visit(int) const override;            // 正確
};
// 覆寫條件：名稱、參數、constness、ref-qualifier 都相同，回傳型別與例外規格相容

class Packet {                                 // ref-qualifier 的用途
    std::vector<char> d_;
public:
    std::vector<char>& data() & { return d_; }
    std::vector<char> data() && { return std::move(d_); }   // 暫時物件：直接搬走
};
// override 與 final 是 contextual keyword，舊程式拿來當識別字仍合法。
```

## Item 13 — 優先使用 const_iterator

> Keywords: `const_iterator`, `cbegin`, `cend`, `non-member function`

```cpp
std::vector<int> v{1, 3, 5};
auto it = std::find(v.cbegin(), v.cend(), 3);  // C++11：取得 const_iterator 很容易
v.insert(it, 2);                               // insert / erase 也都接受 const_iterator

template <class C, class T>
void insertBefore(C& c, const T& target, const T& val) {
    using std::cbegin; using std::cend;        // non-member 版：陣列與第三方容器也支援（C++14）
    c.insert(std::find(cbegin(c), cend(c), target), val);
}
// C++98 的 const_iterator 難取得又不能用於 insert，所以當年常被放棄。
```

## Item 14 — 不會丟例外就標 noexcept

> Keywords: `noexcept`, `move_if_noexcept`, `strong guarantee`, `wide contract`, `narrow contract`

```cpp
class Chunk {
    std::unique_ptr<char[]> p_;
public:
    Chunk(Chunk&&) noexcept = default;
    Chunk(const Chunk&);
};
std::vector<Chunk> v;
v.push_back(makeChunk());
// 擴容時 vector 要維持 strong guarantee：move ctor 是 noexcept 才敢用 move，否則退回 copy
//   Pitfall：忘了 noexcept，效能默默變差，沒有任何錯誤

void swapAll(Chunk& a, Chunk& b) noexcept(noexcept(swap(a, b)));   // 條件式

// noexcept 是介面的一部分：之後拿掉會破壞呼叫端，所以要有長期把握才加。
// 多數函式是 exception-neutral（自己不丟，但讓下層的例外通過），這種不該標。
// wide contract（無前置條件）適合標；narrow contract 有人會刻意不標，好在測試時丟例外回報違規。
```

## Item 15 — 能用 constexpr 就用

> Keywords: `constexpr`, `compile-time constant`, `literal type`, `integral constant expression`

```cpp
constexpr int kRows = 4;                        // constexpr 物件：編譯期已知的 const
std::array<int, kRows * 8> table;
const int sz = runtimeValue();                  // const 不一定編譯期已知
// std::array<int, sz> bad;                     // 編譯失敗

constexpr int ipow(int b, unsigned e) {         // C++14 起可用迴圈
    int r = 1;
    while (e--) r *= b;
    return r;
}
std::array<int, ipow(3, 4)> cells;              // 編譯期計算
int x = ipow(readInt(), 2);                     // 引數執行期才知道，就當普通函式用

class Hz {                                      // 自訂型別也能成為 literal type
    double v_;
public:
    constexpr explicit Hz(double v) : v_(v) {}
    constexpr double period() const { return 1.0 / v_; }
};
constexpr Hz clk(50);
static_assert(clk.period() == 0.02);
// Pitfall：constexpr 函式不保證在編譯期執行；要強制可用 constexpr 變數接，或 C++20 consteval。
// Pitfall：constexpr 也是介面承諾，日後加入 I/O 就得移除。
```

## Item 16 — 讓 const 成員函式 thread-safe

> Keywords: `const member function`, `thread safety`, `mutable`, `std::mutex`, `std::atomic`

```cpp
class Route {
public:
    double length() const {                  // 邏輯上唯讀，使用者會放心並行呼叫
        std::lock_guard<std::mutex> g(m_);   // 所以快取必須同步
        if (!valid_) { len_ = compute(); valid_ = true; }
        return len_;
    }
private:
    double compute() const;
    mutable std::mutex m_;                   // 副作用：class 變成不可複製、不可移動
    mutable double len_ = 0;
    mutable bool valid_ = false;
};

class Probe {
    mutable std::atomic<unsigned> calls_{0};
public:
    int read() const { calls_.fetch_add(1, std::memory_order_relaxed); return sample(); }
    int sample() const;
};
// 單一變數 -> atomic 通常較便宜
// Pitfall：兩個以上相關變數（len_ + valid_）各用 atomic 不夠，先設哪個都有空窗，必須用 mutex。
```

## Item 17 — 了解特殊成員函式的產生規則

> Keywords: `special member functions`, `Rule of Three`, `move constructor`, `= default`

```cpp
// move 操作只在「沒有宣告 copy 操作、move 操作、destructor」時才自動產生
// 宣告任一 move 操作 -> 另一個 move 不產生，copy 操作被 delete
// 宣告 destructor 或 copy -> copy 仍會產生，但已 deprecated

class Trace {
    std::map<int, std::string> big_;
public:
    ~Trace() { logEnd(); }        // Pitfall：只為了加一行 log，move 就消失了
};
Trace a;
Trace b = std::move(a);           // 編得過，但實際上是昂貴的 copy

class Trace2 {                    // 對策：明確要回來
public:
    ~Trace2() { logEnd(); }
    Trace2(Trace2&&) = default;
    Trace2& operator=(Trace2&&) = default;
    Trace2(const Trace2&) = default;
    Trace2& operator=(const Trace2&) = default;
};
// Rule of Three -> 現代是 Rule of Five；最理想是 Rule of Zero：成員都自己管好，什麼都不寫。
// 補充：member function template 永遠不會抑制特殊成員函式的產生。
```
