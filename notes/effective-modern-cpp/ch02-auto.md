# Effective Modern C++ — Ch 2 auto（Item 5–6）

## Item 5 — 優先使用 auto

> Keywords: `auto`, `closure`, `std::function`, `type mismatch`, `uninitialized variable`

```cpp
int raw;                     // 可能忘了初始化
// auto raw2;                // 編譯失敗：auto 強制要有初值

std::map<std::string, int> hits;
for (const std::pair<std::string, int>& kv : hits) {}
// Pitfall：元素其實是 pair<const std::string, int>，型別不符 -> 每圈都建立暫時副本
for (const auto& kv : hits) {}            // 正確，無複製

std::vector<int> v;
unsigned sz1 = v.size();                  // 64-bit 平台可能截斷
auto sz2 = v.size();                      // 正確的 size_type

auto less = [](const auto& a, const auto& b) { return a.prio < b.prio; };
std::function<bool(const Job&, const Job&)> less2 = less;
// auto 存的是 closure 本身；std::function 可能配置 heap，且呼叫較難 inline

// 取捨：型別對理解很重要時，明寫型別也完全合理。變數名稱要取得夠清楚。
```

## Item 6 — auto 推導出非預期型別時，明確指定

> Keywords: `proxy class`, `std::vector<bool>`, `expression template`, `static_cast`

```cpp
std::vector<bool> flags();

auto ready = flags()[2];
// Pitfall：型別是 vector<bool>::reference（proxy）。flags() 的暫時物件在分號後消滅
//          -> proxy 可能內含懸空指標，之後使用即 UB

auto ready2 = static_cast<bool>(flags()[2]);   // 寫出想要的型別
bool ready3 = flags()[2];                      // 或直接明寫

// 同類陷阱：expression template
auto sum = m1 + m2;            // 可能是記著 m1、m2 reference 的運算式物件，不是矩陣
Matrix sum2 = m1 + m2;         // 真正求值

// 也可用來表明「我是故意縮減精度」
auto gain = static_cast<float>(computeGain());   // double -> float
// 如何發現 proxy：看文件或 header 裡 operator[] / operator+ 的回傳型別。
```
