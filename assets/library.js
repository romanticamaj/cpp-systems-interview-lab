window.LIBRARY = {
  "books": [
    {
      "id": "effective-cpp",
      "title": "Effective C++",
      "edition": "第三版",
      "items": 55,
      "description": "從建構、資源管理到介面設計，建立 C++ 物件模型與日常設計的判斷基礎。",
      "context": "以 C++98/03 時代的議題為背景；閱讀時對照現代 C++ 的 RAII、智慧指標與特殊成員函式。"
    },
    {
      "id": "more-effective-cpp",
      "title": "More Effective C++",
      "edition": "35 個設計與效率議題",
      "items": 35,
      "description": "深入轉型、例外安全、效率與物件技術，練習說明設計背後的成本與取捨。",
      "context": "部分技巧反映早期 C++ 的限制；以歷史脈絡理解，再評估現代標準與程式庫的替代方案。"
    },
    {
      "id": "effective-modern-cpp",
      "title": "Effective Modern C++",
      "edition": "C++11 / C++14",
      "items": 42,
      "description": "串起型別推導、智慧指標、move、Lambda 與並行 API，補齊現代 C++ 的語義。",
      "context": "書籍主軸是 C++11/14；筆記可能對照較新語法，請留意各段註解與版本條件。"
    }
  ],
  "topics": [
    {
      "title": "生命週期與 ownership",
      "question": "誰擁有物件？什麼時候可以銷毀？",
      "lessons": [
        "01-lifetime",
        "03-mutex"
      ],
      "chapters": [
        "effective-cpp/ch03",
        "effective-modern-cpp/ch04"
      ]
    },
    {
      "title": "物件模型與介面設計",
      "question": "複製、繼承與 dispatch 各自承諾了什麼？",
      "lessons": [
        "06-concurrent-api",
        "08-inheritance",
        "09-crtp"
      ],
      "chapters": [
        "effective-cpp/ch02",
        "effective-cpp/ch04",
        "effective-cpp/ch06",
        "more-effective-cpp/ch05"
      ]
    },
    {
      "title": "型別、模板與值類別",
      "question": "推導出的型別與實際呼叫是否符合預期？",
      "lessons": [
        "09-crtp"
      ],
      "chapters": [
        "effective-cpp/ch07",
        "effective-modern-cpp/ch01",
        "effective-modern-cpp/ch02",
        "effective-modern-cpp/ch05"
      ]
    },
    {
      "title": "並行與同步",
      "question": "共享狀態如何轉移？哪些操作需要成為同一個 transaction？",
      "lessons": [
        "02-races",
        "03-mutex",
        "04-deadlock",
        "05-cv",
        "07-atomics",
        "12-capstone"
      ],
      "chapters": [
        "effective-modern-cpp/ch07"
      ]
    },
    {
      "title": "例外與效率取捨",
      "question": "失敗後保留什麼狀態？效率成本有沒有量測證據？",
      "lessons": [
        "06-concurrent-api",
        "09-crtp"
      ],
      "chapters": [
        "more-effective-cpp/ch03",
        "more-effective-cpp/ch04",
        "effective-cpp/ch05"
      ]
    },
    {
      "title": "即時系統與平台限制",
      "question": "可阻塞嗎？最壞時間與中斷情境是否符合合約？",
      "lessons": [
        "10-realtime",
        "11-isr",
        "12-capstone"
      ],
      "chapters": []
    }
  ],
  "chapters": [
    {
      "id": "effective-cpp/ch01",
      "book": "effective-cpp",
      "number": 1,
      "title": "基礎習慣",
      "first": 1,
      "last": 4,
      "intro": [
        "範例與註解皆為原創，item 編號對齊原書第三版，方便對照。"
      ],
      "items": [
        {
          "number": 1,
          "title": "C++ 是多種子語言的集合",
          "keywords": [
            "multiparadigm",
            "STL",
            "pass-by-value",
            "sublanguage"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 觀念：C++ 至少有四種「方言」，各有自己的最佳寫法：\n//   C / 物件導向 / template / STL\n// 換方言時，「怎樣才有效率」的答案也會跟著換。\n\nvoid setGain(int gain);                  // C 方言：內建型別 by value 最便宜\nvoid logFrame(const SensorFrame& f);     // OO 方言：class 用 const&，避免 copy ctor\n\ntemplate <class T>\nvoid publish(const T& value);            // template 方言：不知道 T 是什麼，保守用 const&\n\ntemplate <class It, class Pred>\nIt firstMatch(It b, It e, Pred p);       // STL 方言：iterator / functor 仿指標，by value\n\n// Pitfall：把某一方言的規則當成全域真理。\n//   「一律 const&」用在 int 上，反而多一層間接存取。\n"
            }
          ]
        },
        {
          "number": 2,
          "title": "能交給編譯器的，就別交給前置處理器",
          "keywords": [
            "preprocessor",
            "macro",
            "enum hack",
            "inline function",
            "symbol table"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "#define MAX_RETRY 5          // 不進 symbol table：錯誤訊息只看得到 5，debugger 也找不到名字\nconstexpr int kMaxRetry = 5; // 有型別、有 scope、可被 debugger 看見\n\nclass RingLog {\n    static constexpr std::size_t kSlots = 64;  // class 專屬常數；#define 做不到封裝\n    std::array<int, kSlots> slots_{};\n};\n\nclass LegacyRing {\n    enum { Slots = 64 };     // enum hack：老編譯器的替代方案\n    int slots_[Slots];       // 特性：不能取址，所以絕不會佔儲存空間\n};\n\n// 巨集「函式」的經典災難：引數被求值多次\n#define SQUARE(x) ((x) * (x))\nint i = 3;\nint bad = SQUARE(i++);       // i 被改兩次且無順序保證 -> UB；加再多括號也救不了\n\ntemplate <class T>\nconstexpr T square(const T& x) { return x * x; }  // 一樣零成本，但只求值一次、有型別檢查\nint good = square(i++);\n\n// 討論：#include 與 #ifdef 仍有用途，目標是減少、不是消滅前置處理器。\n"
            }
          ]
        },
        {
          "number": 3,
          "title": "只要語意上不變，就標 const",
          "keywords": [
            "bitwise constness",
            "logical constness",
            "mutable",
            "const_cast",
            "const_iterator"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "const char* p1 = buf;        // const 在 * 左邊：所指內容不可改\nchar* const p2 = buf;        // const 在 * 右邊：指標本身不可改\n\nconst std::vector<int>::iterator it = v.begin(); // 像 T* const：*it = 1 可以，++it 不行\nstd::vector<int>::const_iterator cit = v.cbegin(); // 像 const T*：++cit 可以，*cit = 1 不行\n\nclass Packet {\npublic:\n    // 成員函式可以只靠 constness 重載\n    const std::uint8_t& at(std::size_t i) const {\n        if (i >= bytes_.size()) throw std::out_of_range(\"packet\");\n        return bytes_[i];\n    }\n    // non-const 版呼叫 const 版，避免重複邏輯\n    std::uint8_t& at(std::size_t i) {\n        return const_cast<std::uint8_t&>(std::as_const(*this).at(i));\n    }\n    // Pitfall：方向不可顛倒。const 版呼叫 non-const 版，等於打破「我不改物件」的承諾。\n\n    std::uint32_t checksum() const {\n        if (!cached_) { crc_ = compute(bytes_); cached_ = true; }\n        return crc_;\n    }\nprivate:\n    std::vector<std::uint8_t> bytes_;\n    // 觀念：編譯器檢查 bitwise constness，你該設計的是 logical constness。\n    // 外部觀察不到的快取用 mutable 放行。\n    mutable std::uint32_t crc_ = 0;\n    mutable bool cached_ = false;   // Pitfall：多執行緒同時呼叫 const 函式 -> data race\n};\n\n// Pitfall：bitwise const 的漏洞。成員若是指標，const 函式仍能交出可改寫的內容：\nclass Leaky {\n    char* data_;\npublic:\n    char& first() const { return data_[0]; }  // 編得過，但 const 物件可被外部改掉\n};\n"
            }
          ]
        },
        {
          "number": 4,
          "title": "使用前一定要先初始化",
          "keywords": [
            "member initialization list",
            "non-local static object",
            "translation unit",
            "initialization order"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int n;                       // local 內建型別：值不確定，讀取即 UB\nint m{};                     // 0\n\nclass Session {\npublic:\n    // initializer list 是「初始化」；寫在 body 裡則是「先 default 建構、再賦值」\n    Session(std::string peer, int fd) : peer_(std::move(peer)), fd_(fd) {}\nprivate:\n    // Pitfall：初始化順序看「宣告順序」，不看 initializer list 的書寫順序\n    std::string peer_;\n    const int fd_;           // const 與 reference 成員只能初始化，不能賦值\n};\n\n// 跨編譯單元的 non-local static：初始化順序未定義\n// a.cpp:  Config gConfig;\n// b.cpp:  Logger gLogger(gConfig.path());   // gConfig 可能還沒建構！\n\nConfig& config() {           // 解法：換成 function-local static，首次呼叫時才建構\n    static Config c;         // C++11 起，這個初始化保證 thread-safe\n    return c;\n}\n// 討論：解構順序問題仍在。若其他 static 的 destructor 會用到 config()，要另外設計。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch01-基礎習慣.md"
    },
    {
      "id": "effective-cpp/ch02",
      "book": "effective-cpp",
      "number": 2,
      "title": "建構、解構與賦值",
      "first": 5,
      "last": 12,
      "intro": [],
      "items": [
        {
          "number": 5,
          "title": "編譯器會默默幫你產生哪些函式",
          "keywords": [
            "default constructor",
            "copy constructor",
            "copy assignment operator",
            "compiler-generated"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Empty {};\n// 用到時才產生：default ctor、copy ctor、copy assignment、destructor（皆 public inline）\n// C++11 起再加 move ctor / move assignment，條件更嚴格（見 Modern Item 17）\n\nclass Channel {\n    std::string& name_;      // reference 無法改綁\n    const int id_;           // const 無法重新賦值\npublic:\n    Channel(std::string& n, int id) : name_(n), id_(id) {}\n};\n// Channel a(s1, 1), b(s2, 2);\n// a = b;   // 錯誤：copy assignment 被隱式 delete，因為編譯器不知道該怎麼做才合理\n\n// Pitfall：只要自己宣告任何一個 ctor，default ctor 就不再自動產生。\n// Pitfall：base 的 copy assignment 若是 private，derived 也不會得到自動版本。\n"
            }
          ]
        },
        {
          "number": 6,
          "title": "不想要的自動函式，要明確禁止",
          "keywords": [
            "noncopyable",
            "private copy",
            "= delete",
            "link-time error"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class DeviceHandle {\npublic:\n    DeviceHandle() = default;\n    DeviceHandle(const DeviceHandle&) = delete;            // C++11：編譯期就擋下\n    DeviceHandle& operator=(const DeviceHandle&) = delete;\n};\n\n// C++98 做法：宣告成 private 且不實作。\n// 缺點是 member / friend 誤用時，要到 link 階段才報錯。\n// 改用 base class 可把錯誤提前到編譯期：\nclass NonCopyable {\nprotected:\n    NonCopyable() {}\n    ~NonCopyable() {}\nprivate:\n    NonCopyable(const NonCopyable&);\n    NonCopyable& operator=(const NonCopyable&);\n};\nclass Mailbox : private NonCopyable {};   // Mailbox 的 copy 需要呼叫 base copy -> 編譯失敗\n"
            }
          ]
        },
        {
          "number": 7,
          "title": "多型 base class 的 destructor 要 virtual",
          "keywords": [
            "virtual destructor",
            "polymorphic base class",
            "vptr",
            "vtbl",
            "pure virtual destructor"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Transport {\npublic:\n    virtual ~Transport() = default;       // 經由 base 指標 delete 時，才會解構到 derived\n    virtual void send(std::string_view) = 0;\n};\nclass TcpTransport : public Transport {\n    std::vector<char> txBuf_;\n    void send(std::string_view) override;\n};\n\nstd::unique_ptr<Transport> t = std::make_unique<TcpTransport>();\n// 若 ~Transport 非 virtual：這裡是 UB，實務上常見 txBuf_ 洩漏\n\nclass Point2 { int x_, y_; };\n// 反面：不當 base 用的 class 不要加 virtual。\n//   多一個 vptr，物件變大，也不再與 C struct 佈局相容。\n\n// Pitfall：std::string、STL 容器的 destructor 都不是 virtual，別繼承後再用 base 指標 delete。\n\nclass Plugin {\npublic:\n    virtual ~Plugin() = 0;                // 想要抽象但沒有其他純虛函式時的技巧\n};\nPlugin::~Plugin() {}                      // 仍必須提供定義：derived 解構時會呼叫到它\n"
            }
          ]
        },
        {
          "number": 8,
          "title": "別讓例外逃出 destructor",
          "keywords": [
            "destructor",
            "exception",
            "std::terminate",
            "stack unwinding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 觀念：stack unwinding 途中若 destructor 又丟例外 -> std::terminate\n// 而且 C++11 起 destructor 預設就是 noexcept，丟出去直接 terminate\n\nclass FileSink {\npublic:\n    void close() {                        // 給使用者處理錯誤的正式管道\n        flushOrThrow();\n        closed_ = true;\n    }\n    ~FileSink() {\n        if (closed_) return;\n        try { flushOrThrow(); }           // 保底：使用者忘了 close\n        catch (const std::exception& e) {\n            logError(e.what());           // 選項 A：吞掉並記錄\n            // std::abort();              // 選項 B：後續無法安全繼續時，直接終止\n        }\n    }\nprivate:\n    void flushOrThrow();\n    bool closed_ = false;\n};\n\n// 討論：吞掉錯誤不理想，所以重點是「提供 close()」，\n//       讓在意結果的呼叫端有機會反應。\n"
            }
          ]
        },
        {
          "number": 9,
          "title": "ctor / dtor 期間不要呼叫 virtual",
          "keywords": [
            "virtual call",
            "construction",
            "destruction",
            "dynamic type"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Task {\npublic:\n    Task() { announce(); }                // 呼叫到的是 Task::announce，不是 derived 版\n    virtual void announce() const { std::puts(\"task\"); }\n};\nclass UploadTask : public Task {\n    std::string url_;\n    void announce() const override { std::puts(url_.c_str()); }\n};\nUploadTask u;   // 印出 \"task\"\n// 原因：base 建構期間 derived 成員還不存在，物件此時的動態型別就是 Task。\n// 解構時同理：進到 ~Task 時 derived 部分已經消失。\n\n// Pitfall：間接呼叫更難抓。ctor -> 非虛的 init() -> virtual；若是純虛函式通常直接 abort。\n\n// 解法：不要往下呼叫，改由 derived 把資訊往上傳\nclass Task2 {\npublic:\n    explicit Task2(const std::string& label) { std::puts(label.c_str()); }\n};\nclass UploadTask2 : public Task2 {\npublic:\n    explicit UploadTask2(const std::string& url) : Task2(makeLabel(url)) {}\nprivate:\n    static std::string makeLabel(const std::string& u) { return \"upload \" + u; }\n    // 用 static：保證不會碰到尚未初始化的成員\n};\n"
            }
          ]
        },
        {
          "number": 10,
          "title": "operator= 回傳 *this 的 reference",
          "keywords": [
            "assignment operator",
            "*this",
            "chained assignment"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Duration {\n    long us_ = 0;\npublic:\n    Duration& operator=(const Duration& rhs) { us_ = rhs.us_; return *this; }\n    Duration& operator+=(const Duration& rhs) { us_ += rhs.us_; return *this; }\n    Duration& operator=(long us) { us_ = us; return *this; }  // 參數型別不同也照樣遵守\n};\n\nDuration a, b, c;\na = b = c;         // 右結合：a = (b = c)\n// 討論：只是慣例，不遵守也能編譯；但內建型別和標準庫都這樣做，別讓使用者意外。\n"
            }
          ]
        },
        {
          "number": 11,
          "title": "operator= 要能處理自我賦值",
          "keywords": [
            "self-assignment",
            "aliasing",
            "copy-and-swap",
            "exception safety"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Image {\n    Pixels* px_ = nullptr;\npublic:\n    // 錯誤版：\n    // Image& operator=(const Image& r) {\n    //     delete px_;                    // r 就是 *this 時，r.px_ 也跟著死了\n    //     px_ = new Pixels(*r.px_);      // 讀取已釋放的記憶體；new 丟例外則留下 dangling\n    //     return *this;\n    // }\n\n    // 版本 A：調整順序。例外安全，順便解決自我賦值\n    Image& operator=(const Image& r) {\n        Pixels* old = px_;\n        px_ = r.px_ ? new Pixels(*r.px_) : nullptr;  // 失敗時 px_ 原封不動\n        delete old;\n        return *this;\n    }\n\n    // 版本 B：copy-and-swap（擇一使用）\n    // Image& operator=(Image r) { swap(r); return *this; }   // by value 順便完成 copy\n};\n\n// 別名不一定長得像 x = x：\nframes[i] = frames[j];      // i == j 時\n*pa = *pb;                  // 指向同一物件時\n\n// 討論：if (this == &r) 可以省工，但本身不提供例外安全，且每次賦值都多一個分支。\n"
            }
          ]
        },
        {
          "number": 12,
          "title": "複製時，每個部分都要複製到",
          "keywords": [
            "copying functions",
            "base class part",
            "memberwise copy",
            "slicing"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Account {\n    std::string owner_;\n    long balance_ = 0;\npublic:\n    Account(const Account& r) : owner_(r.owner_), balance_(r.balance_) {}\n    Account& operator=(const Account& r) {\n        owner_ = r.owner_;\n        balance_ = r.balance_;\n        return *this;\n    }\n};\n\nclass MarginAccount : public Account {\n    double leverage_ = 1.0;\npublic:\n    MarginAccount(const MarginAccount& r)\n        : Account(r),                     // 漏掉這行 -> base 被 default 建構，編譯器不警告\n          leverage_(r.leverage_) {}\n    MarginAccount& operator=(const MarginAccount& r) {\n        Account::operator=(r);            // base 的 private 成員只能交給 base 複製\n        leverage_ = r.leverage_;\n        return *this;\n    }\n};\n\n// Pitfall：新增成員後忘記改 copy 函式，編譯器也不會提醒。\n//   最好的對策是讓成員自己會 copy，整組 = default（Rule of Zero）。\n// Pitfall：不要讓 copy ctor 與 copy assignment 互相呼叫。\n//   一個在建立物件，一個在改既有物件；共用邏輯請抽成 private 函式。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch02-建構解構與賦值.md"
    },
    {
      "id": "effective-cpp/ch03",
      "book": "effective-cpp",
      "number": 3,
      "title": "資源管理",
      "first": 13,
      "last": 17,
      "intro": [],
      "items": [
        {
          "number": 13,
          "title": "用物件管理資源（RAII）",
          "keywords": [
            "RAII",
            "smart pointer",
            "auto_ptr",
            "shared_ptr",
            "factory function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void process() {\n    Decoder* d = openDecoder();\n    if (!d->ready()) return;     // 洩漏\n    d->run();                    // 丟例外也洩漏\n    delete d;                    // 只有一路順利才會走到\n}\n\nvoid processSafe() {\n    std::unique_ptr<Decoder> d(openDecoder());  // 取得資源的同一行就交給管理物件\n    if (!d->ready()) return;                    // 任何離開路徑都會解構\n    d->run();\n}\n\nstd::shared_ptr<Decoder> s(openDecoder());      // 需要共享所有權時，用 reference counting\n\n// 討論：原書年代使用 auto_ptr / tr1::shared_ptr；auto_ptr 已於 C++17 移除。\n// Pitfall：shared_ptr 互指成環不會釋放，其中一邊改用 weak_ptr。\n// Pitfall：C++17 前 shared_ptr<T>(new T[n]) 會用 delete 而非 delete[]；動態陣列優先用 vector。\n"
            }
          ]
        },
        {
          "number": 14,
          "title": "想清楚 RAII 物件被複製時的行為",
          "keywords": [
            "RAII",
            "copying behavior",
            "reference counting",
            "custom deleter",
            "mutex lock"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class IrqGuard {\npublic:\n    explicit IrqGuard(int line) : line_(line) { disableIrq(line_); }\n    ~IrqGuard() { enableIrq(line_); }\n    // 策略 1：禁止複製。鎖、中斷遮罩這類資源複製沒有意義\n    IrqGuard(const IrqGuard&) = delete;\n    IrqGuard& operator=(const IrqGuard&) = delete;\nprivate:\n    int line_;\n};\n\nclass SharedLock {\n    // 策略 2：引用計數。自訂 deleter 讓「歸零」時做 unlock 而不是 delete\n    std::shared_ptr<RawMutex> m_;\npublic:\n    explicit SharedLock(RawMutex* m) : m_((lock(m), m), unlock) {}\n    // 不必寫 destructor，成員會處理\n};\n\n// 策略 3：深拷貝底層資源（std::string、vector 的做法）\n// 策略 4：轉移所有權（unique_ptr 的 move）\n\n// Pitfall：沒做決定就等於選了 memberwise copy，常見結果是 double release。\n"
            }
          ]
        },
        {
          "number": 15,
          "title": "RAII class 要提供原始資源的存取",
          "keywords": [
            "raw resource",
            "get()",
            "explicit conversion",
            "implicit conversion"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Socket {\npublic:\n    explicit Socket(int fd) : fd_(fd) {}\n    ~Socket() { if (fd_ >= 0) ::close(fd_); }\n    int get() const { return fd_; }        // 顯式：囉嗦但安全\n    // operator int() const { return fd_; } // 隱式：方便，但容易誤轉\nprivate:\n    int fd_;\n};\n\nSocket s(openSocket());\n::listen(s.get(), 16);                     // C API 只認得原始 handle\n\n// Pitfall（若開放隱式轉換）：\n// int raw = s;         // 本想複製 Socket，卻靜靜拿到 int；s 解構後 raw 就懸空\n// 討論：這不算破壞封裝。RAII class 的職責是保證釋放，不是藏住資源。\n"
            }
          ]
        },
        {
          "number": 16,
          "title": "new 與 delete 的形式要成對",
          "keywords": [
            "new[]",
            "delete[]",
            "array form",
            "typedef",
            "undefined behavior"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int* one  = new int(7);\nint* many = new int[128];\n\ndelete one;          // 單一物件\ndelete[] many;       // 陣列：需要知道要解構幾個元素\n\n// delete many;      // UB：常見是只解構第一個元素，或 heap metadata 損毀\n// delete[] one;     // UB：會把前方記憶體誤讀成元素個數\n\nusing Row = int[16];       // Pitfall：typedef / using 把陣列藏起來\nint* r = new Row;          // 看起來像單一物件，其實是 new int[16]\ndelete[] r;                // 必須用 []\n\nstd::array<int, 16> row;   // 對策：別 typedef 陣列，用 array / vector\n"
            }
          ]
        },
        {
          "number": 17,
          "title": "new 出來的物件要用獨立敘述放進智慧指標",
          "keywords": [
            "resource leak",
            "evaluation order",
            "make_shared",
            "standalone statement"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int currentPriority();     // 可能丟例外\nvoid enqueue(std::shared_ptr<Job> job, int prio);\n\n// 有風險（C++17 前）：\nenqueue(std::shared_ptr<Job>(new Job), currentPriority());\n// 編譯器可能排成：new Job -> currentPriority() 丟例外 -> shared_ptr 還沒接手 -> 洩漏\n\nauto job = std::shared_ptr<Job>(new Job);  // 獨立敘述：中間插不進別的運算\nenqueue(std::move(job), currentPriority());\n\nenqueue(std::make_shared<Job>(), currentPriority());  // 更簡潔，也同樣安全\n\n// 討論：C++17 規定各引數的求值不再交錯，上述洩漏已不會發生；\n//       但獨立敘述 / make 函式仍是較清楚的寫法，且相容舊標準。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch03-資源管理.md"
    },
    {
      "id": "effective-cpp/ch04",
      "book": "effective-cpp",
      "number": 4,
      "title": "設計與宣告",
      "first": 18,
      "last": 25,
      "intro": [],
      "items": [
        {
          "number": 18,
          "title": "讓介面容易用對、難以用錯",
          "keywords": [
            "interface design",
            "type safety",
            "custom deleter",
            "cross-DLL problem"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void setTimer(int delay, int period);       // setTimer(1000, 5)？單位？順序？全靠記憶\n\nstruct Delay  { std::chrono::milliseconds v; };\nstruct Period { std::chrono::milliseconds v; };\nvoid setTimer(Delay d, Period p);           // 順序寫反就編不過\n\nsetTimer(Delay{5ms}, Period{1s});           // 單位也寫在型別裡\n\n// 直接回傳智慧指標，使用者就不可能忘記釋放，也不會用錯釋放方式\nstd::shared_ptr<Codec> makeCodec() {\n    return std::shared_ptr<Codec>(codecAlloc(), codecFree);  // deleter 跟著指標走\n}\n// 好處：跨 DLL 時，仍會用建立方的釋放函式\n\n// 觀念：行為要與內建型別一致、命名要一致（容器都叫 size()）。\n// Pitfall：要求使用者「記得做某事」的介面，遲早會有人忘記。\n"
            }
          ]
        },
        {
          "number": 19,
          "title": "把設計 class 當成設計型別",
          "keywords": [
            "type design",
            "class design",
            "implicit conversion",
            "invariant"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 動手前的檢查表，以「定點數」為例：\nclass Fixed16 {\npublic:\n    explicit Fixed16(double v);             // 允許哪些轉換？隱式還是顯式？\n    static Fixed16 fromRaw(std::int32_t r); // 物件如何建立？\n    Fixed16(const Fixed16&) = default;      // by value 傳遞代表什麼？\n    friend Fixed16 operator+(Fixed16, Fixed16);  // 哪些運算子合理？\n    // 沒有 virtual：不打算被繼承，也就不需要 virtual destructor\nprivate:\n    std::int32_t raw_;                      // 合法值範圍？誰負責維持 invariant？\n};\n// 其他問題：初始化與賦值有何不同？夠一般化到該做成 template 嗎？\n// 最重要的一題：真的需要新型別嗎？也許一個 non-member 函式就夠了。\n"
            }
          ]
        },
        {
          "number": 20,
          "title": "傳 class 物件優先用 const reference",
          "keywords": [
            "pass-by-reference-to-const",
            "slicing problem",
            "pass-by-value"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Event { virtual std::string name() const { return \"event\"; } std::string src; };\nstruct KeyEvent : Event { std::string name() const override { return \"key\"; } int code; };\n\nvoid dumpByValue(Event e)      { std::cout << e.name(); }  // 複製 + slicing\nvoid dumpByRef(const Event& e) { std::cout << e.name(); }  // 無複製，保留多型\n\nKeyEvent k;\ndumpByValue(k);   // \"event\"：KeyEvent 的部分被切掉\ndumpByRef(k);     // \"key\"\n\n// 例外：內建型別、iterator、function object 用 by value。\n// Pitfall：「物件很小」不代表複製便宜，copy ctor 可能做深拷貝，物件日後也可能長大。\n// 現代補充：函式本來就要留一份副本時，by value + move 也合理（Modern Item 41）。\n"
            }
          ]
        },
        {
          "number": 21,
          "title": "必須回傳物件時，別硬要回傳 reference",
          "keywords": [
            "dangling reference",
            "local object",
            "RVO",
            "return by value"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Vec3 { double x, y, z; };\n\n// const Vec3& add(const Vec3& a, const Vec3& b) {\n//     Vec3 r{...};            return r;    // 指向已消滅的 local -> UB\n//     Vec3* r = new Vec3{...}; return *r;  // 誰來 delete？a+b+c 的中間值根本拿不到\n//     static Vec3 r; ...      return r;    // (a+b) == (c+d) 永遠為 true；也不 thread-safe\n// }\n\nVec3 operator+(const Vec3& a, const Vec3& b) {\n    return Vec3{a.x + b.x, a.y + b.y, a.z + b.z};  // 就回傳新物件\n}\n// 討論：RVO 通常能消除這次 copy；C++17 對 prvalue 更是保證省略。\n"
            }
          ]
        },
        {
          "number": 22,
          "title": "資料成員一律 private",
          "keywords": [
            "encapsulation",
            "private",
            "protected",
            "accessor function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Motor {\npublic:\n    double rpm() const { return rpm_; }      // 可讀\n    void setRpm(double r) {                  // 可寫，順便檢查範圍\n        if (r < 0 || r > kMax) throw std::invalid_argument(\"rpm\");\n        rpm_ = r;\n    }\n    double averageRpm() const;               // 呼叫端不知道是即時計算還是查快取 -> 可自由更換\nprivate:\n    static constexpr double kMax = 12000;\n    double rpm_ = 0;\n};\n// 觀念：封裝程度與「改動時會壞掉的程式碼量」成反比。\n//   public 成員：所有使用者都會壞。\n//   protected 成員：所有 derived class 都會壞，同樣是無法估計的數量。\n// 結論：從封裝角度看，protected 並沒有比 public 好多少。\n"
            }
          ]
        },
        {
          "number": 23,
          "title": "能用 non-member non-friend 就不用 member",
          "keywords": [
            "non-member non-friend",
            "encapsulation",
            "namespace",
            "convenience function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "namespace net {\nclass Connection {\npublic:\n    void flush();\n    void shutdown();\n    void releaseBuffers();\n};\n\n// 便利函式只用 public 介面 -> 沒有增加能碰到 private 的函式數量 -> 封裝更好\ninline void closeGracefully(Connection& c) {\n    c.flush();\n    c.shutdown();\n    c.releaseBuffers();\n}\n}\n\n// 擴充方便：namespace 可跨檔案，class 不行\n//   net/connection.h        核心\n//   net/connection_debug.h  除錯用便利函式，需要的人才 include\nnamespace net { void dumpStats(const Connection&); }\n\n// Pitfall：friend 對封裝的影響與 member 相同，所以重點是 non-member「且」non-friend。\n"
            }
          ]
        },
        {
          "number": 24,
          "title": "所有參數都要能隱式轉換時，用 non-member",
          "keywords": [
            "implicit type conversion",
            "non-member operator",
            "mixed-mode arithmetic"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Ratio {\npublic:\n    Ratio(int n = 0, int d = 1) : n_(n), d_(d) {}   // 刻意不加 explicit：允許 int -> Ratio\n    int num() const { return n_; }\n    int den() const { return d_; }\n    // Ratio operator*(const Ratio& r) const;\n    //   half * 2 可以：2 在參數列，可轉換\n    //   2 * half 不行：左邊是 this 所指物件，不參與隱式轉換\nprivate:\n    int n_, d_;\n};\n\nRatio operator*(const Ratio& a, const Ratio& b) {\n    return Ratio(a.num() * b.num(), a.den() * b.den());\n}\nRatio half(1, 2);\nauto x = half * 2;\nauto y = 2 * half;     // 兩邊都能轉了\n\n// 討論：public 介面已足夠，就不必做成 friend。\n// Pitfall：Ratio 變成 template 後，這招會失效（見 Item 46）。\n"
            }
          ]
        },
        {
          "number": 25,
          "title": "提供一個不丟例外的 swap",
          "keywords": [
            "swap",
            "pimpl",
            "ADL",
            "argument-dependent lookup",
            "total template specialization"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "namespace gfx {\nclass Texture {\npublic:\n    void swap(Texture& o) noexcept {\n        using std::swap;\n        swap(impl_, o.impl_);               // 只換指標，不複製像素\n    }\nprivate:\n    struct Impl;\n    Impl* impl_ = nullptr;\n};\ninline void swap(Texture& a, Texture& b) noexcept { a.swap(b); }  // 同 namespace，ADL 找得到\n}\n\ntemplate <class T>\nvoid rotatePair(T& a, T& b) {\n    using std::swap;   // 讓 std 版本成為備案\n    swap(a, b);        // 不加 std::，ADL 才會優先挑專屬版本\n}\n// Pitfall：寫成 std::swap(a, b) 會強制使用通用版，錯過專屬版。\n// Pitfall：不要往 namespace std 加新的 overload。\n// 現代補充：C++11 的 std::swap 用 move，所以只要 move 夠便宜，常常不必自寫。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch04-設計與宣告.md"
    },
    {
      "id": "effective-cpp/ch05",
      "book": "effective-cpp",
      "number": 5,
      "title": "實作",
      "first": 26,
      "last": 31,
      "intro": [],
      "items": [
        {
          "number": 26,
          "title": "變數定義盡量往後延",
          "keywords": [
            "variable definition",
            "default construction",
            "loop",
            "constructor cost"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::string seal(const std::string& plain) {\n    // std::string out;             // 太早：下面丟例外時，白白建構又解構\n    if (plain.empty()) throw std::invalid_argument(\"empty\");\n    std::string out(plain);         // 延到有初值才定義，省掉 default ctor + 賦值\n    scramble(out);\n    return out;\n}\n\n// 迴圈怎麼選？\nMatrix m;                           // A：1 ctor + 1 dtor + n 次賦值\nfor (int i = 0; i < n; ++i) { m = load(i); use(m); }\n\nfor (int i = 0; i < n; ++i) {       // B：n 次 ctor + n 次 dtor\n    Matrix t = load(i);\n    use(t);\n}\n// 預設選 B（scope 小、好維護）；確定賦值較便宜，且這段是效能熱點，才選 A。\n"
            }
          ]
        },
        {
          "number": 27,
          "title": "少用轉型",
          "keywords": [
            "static_cast",
            "dynamic_cast",
            "const_cast",
            "reinterpret_cast",
            "old-style cast"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// const_cast        去掉 const\n// dynamic_cast      安全向下轉型，有執行期成本\n// reinterpret_cast  低階重新解讀，不可攜\n// static_cast       一般的明確轉換\n// 新式 cast 好搜尋、意圖窄，編譯器也較能抓錯；避免 (T)x\n\nstruct View { virtual void resize() { w = 0; } int w = 1; };\nstruct PanelView : View {\n    void resize() override {\n        // static_cast<View>(*this).resize();  // 錯：改的是「暫時副本」，不是自己\n        View::resize();                        // 對\n    }\n    void blink();\n};\n\n// 避免一串 dynamic_cast：慢，而且新增 derived 就要回來改\nfor (auto& v : views)\n    if (auto* p = dynamic_cast<PanelView*>(v.get())) p->blink();\n\n// 替代 1：容器直接存 PanelView 指標\n// 替代 2：把 blink() 提升成 base 的 virtual，預設什麼都不做\n\n// Pitfall：轉型不只是「換個角度看」。\n//   多重繼承時，Base* 與 Derived* 的位址可能不同，別自行假設物件佈局。\n"
            }
          ]
        },
        {
          "number": 28,
          "title": "不要回傳指向內部的 handle",
          "keywords": [
            "handle",
            "dangling handle",
            "encapsulation",
            "internal data"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Region {\n    struct Corners { Pt ul, lr; };\n    std::shared_ptr<Corners> c_;\npublic:\n    Pt& upperLeft() const { return c_->ul; }            // const 函式卻讓外部能改內部\n    const Pt& upperLeftRO() const { return c_->ul; }    // 修好了 const，但仍有 dangling 風險\n    Pt upperLeftCopy() const { return c_->ul; }         // 最安全\n};\n\nRegion boundsOf(const Window&);\nconst Pt* p = &boundsOf(win).upperLeftRO();   // 暫時物件在分號處死亡 -> p 懸空\n\n// 觀念：handle = reference / 指標 / iterator。\n//   成員的封裝程度，等於「回傳它的 handle 的函式」裡最寬鬆的那一個。\n// 例外：vector::operator[] 必須回傳 reference，但那是特例。\n"
            }
          ]
        },
        {
          "number": 29,
          "title": "為例外安全而努力",
          "keywords": [
            "exception safety",
            "basic guarantee",
            "strong guarantee",
            "nothrow guarantee",
            "copy-and-swap"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 例外安全的兩個要求：不洩漏資源、不留下損壞的資料\n// 三種保證：\n//   basic    失敗後物件仍有效，但狀態不確定\n//   strong   失敗就像沒呼叫過（commit or rollback）\n//   nothrow  保證不丟\n\nclass Profile {\n    mutable std::mutex m_;\n    std::shared_ptr<const Settings> cur_;\n    int revision_ = 0;\npublic:\n    // void load(std::istream& in) {\n    //     m_.lock();\n    //     delete cur_;  ++revision_;      // 先破壞舊狀態\n    //     cur_ = new Settings(in);        // 丟例外 -> 鎖沒放、指標懸空、revision 錯誤\n    //     m_.unlock();\n    // }\n\n    void load(std::istream& in) {\n        auto next = std::make_shared<const Settings>(in);  // 會失敗的先做，且在鎖外\n        std::lock_guard<std::mutex> g(m_);\n        cur_.swap(next);                                   // 之後都不會丟\n        ++revision_;\n    }\n};\n\n// Pitfall：保證等級取決於最弱的一環。f() 先後呼叫兩個 strong 函式，f() 不會自動變成 strong：\n//   第一個成功、第二個失敗時，第一個的效果已經生效。\n// 討論：strong 不一定划算（要複製整份狀態），但至少該提供 basic，並寫進文件。\n"
            }
          ]
        },
        {
          "number": 30,
          "title": "徹底了解 inline 的取捨",
          "keywords": [
            "inline",
            "code bloat",
            "template instantiation",
            "library upgrade"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Counter {\npublic:\n    int value() const { return v_; }   // 定義在 class 內 = 隱含 inline\nprivate:\n    int v_ = 0;\n};\n\ninline int clampPct(int v) { return v < 0 ? 0 : v > 100 ? 100 : v; }\n\n// 觀念：inline 只是「請求」。有迴圈、遞迴、virtual 呼叫時，編譯器常會拒絕。\n// 現代語意更重要的是：允許多個編譯單元有相同定義（ODR）。\n\nint (*fp)(int) = clampPct;   // 取了位址 -> 必須產生實體函式；透過 fp 呼叫通常不會展開\n\n// Pitfall：看似空白的 ctor / dtor 其實藏著 base 與成員的建構解構碼，展開後可能很大。\n// Pitfall：library 的 inline 函式一改，所有使用者都要重新編譯，光 relink 不夠。\n// Pitfall：template 不必然要 inline，兩件事互不相干。\n// 策略：一開始只 inline 極小的函式，量測後再加。\n"
            }
          ]
        },
        {
          "number": 31,
          "title": "降低檔案之間的編譯相依",
          "keywords": [
            "compilation dependency",
            "forward declaration",
            "pimpl",
            "Handle class",
            "Interface class"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// --- player.h：只用前置宣告，不 include 重量級 header ---\nclass AudioTrack;                       // 參數 / 回傳型別只需要宣告\nclass Player {                          // 手法 1：pimpl（handle class）\npublic:\n    Player();\n    ~Player();                          // 必須在 .cpp 定義，那裡 Impl 才完整\n    void play(const AudioTrack& t);\nprivate:\n    struct Impl;\n    std::unique_ptr<Impl> impl_;\n};\n\n// --- player.cpp ---\nstruct Player::Impl { Mixer mixer; Device dev; };   // 改這裡，使用者不必重編\nPlayer::Player() : impl_(std::make_unique<Impl>()) {}\nPlayer::~Player() = default;\n\n// 手法 2：interface class + factory\nclass IStorage {\npublic:\n    virtual ~IStorage() = default;\n    virtual void put(std::string_view key, std::string_view val) = 0;\n    static std::unique_ptr<IStorage> create();\n};\n\n// 觀念：讓程式相依於「宣告」而非「定義」。\n// 代價：pimpl 多一次間接存取與配置；interface 多 vptr 與 virtual 呼叫。\n// Pitfall：標準庫型別不要自己前置宣告，用 <iosfwd> 這類官方 header。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch05-實作.md"
    },
    {
      "id": "effective-cpp/ch06",
      "book": "effective-cpp",
      "number": 6,
      "title": "繼承與物件導向設計",
      "first": 32,
      "last": 40,
      "intro": [],
      "items": [
        {
          "number": 32,
          "title": "public 繼承就是 is-a",
          "keywords": [
            "is-a",
            "public inheritance",
            "Liskov Substitution Principle"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Queue { public: virtual void push(int); virtual int pop(); };\nclass ReadOnlyQueue : public Queue { void push(int) override { throw std::logic_error(\"ro\"); } };\n// 直覺上「唯讀 queue 是一種 queue」，但 Queue 承諾可以 push -> 不是 is-a\n\nvoid fill(Queue& q) { q.push(1); }   // 對任何 Queue 都該成立；傳 ReadOnlyQueue 就爆\n\n// 較好：把能力拆開，錯誤提早到編譯期\nclass Source { public: virtual ~Source() = default; virtual int pop() = 0; };\nclass Sink   { public: virtual ~Sink() = default;   virtual void push(int) = 0; };\nclass FullQueue : public Source, public Sink { int pop() override; void push(int) override; };\n\n// 觀念：對 base 成立的每件事，對 derived 都必須成立（Liskov 替換原則）。\n// Pitfall：日常語言或數學上的「是一種」，不等於程式介面的 is-a。\n"
            }
          ]
        },
        {
          "number": 33,
          "title": "別遮蔽繼承來的名稱",
          "keywords": [
            "name hiding",
            "scope",
            "using declaration",
            "forwarding function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Writer {\n    virtual ~Writer() = default;\n    virtual void write(int);\n    void write(const std::string&);\n};\nstruct BinaryWriter : Writer {\n    void write(int) override;       // 遮蔽「所有」名為 write 的 base 函式，不看參數型別\n};\nBinaryWriter w;\n// w.write(std::string(\"x\"));       // 編譯失敗\n\nstruct FixedWriter : Writer {\n    using Writer::write;            // 把 base 的 overload 全部帶回來\n    void write(int) override;\n};\n\nstruct NarrowWriter : private Writer {\n    void write(int v) override { Writer::write(v); }  // private 繼承時，只轉發想公開的那個\n};\n// 觀念：名稱查找由內往外，找到名字就停，之後才做 overload resolution。\n"
            }
          ]
        },
        {
          "number": 34,
          "title": "分清楚「繼承介面」與「繼承實作」",
          "keywords": [
            "interface inheritance",
            "implementation inheritance",
            "pure virtual",
            "simple virtual",
            "non-virtual"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Filter {\npublic:\n    virtual ~Filter() = default;\n    virtual void apply(Frame&) = 0;         // 純虛：只繼承介面，derived 必須自己做\n    virtual void reset() {}                 // 一般虛：介面 + 預設實作\n    int id() const { return id_; }          // 非虛：介面 + 強制實作，不該被改\nprivate:\n    int id_ = 0;\n};\n\n// Pitfall：一般虛函式的預設值，可能被「忘了覆寫」的 derived 默默沿用。\n// 對策：純虛函式也能有定義，逼 derived 明說「我要用預設」\nclass Codec {\npublic:\n    virtual ~Codec() = default;\n    virtual void seek(long pos) = 0;\n};\nvoid Codec::seek(long) { /* 通用做法 */ }\n\nclass RawCodec : public Codec {\n    void seek(long p) override { Codec::seek(p); }   // 明確選用預設\n};\n"
            }
          ]
        },
        {
          "number": 35,
          "title": "virtual 之外的其他選擇",
          "keywords": [
            "NVI idiom",
            "Template Method",
            "Strategy pattern",
            "std::function",
            "function pointer"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 1. NVI：public 非虛函式包住 private virtual，統一處理前後置工作\nclass Stage {\npublic:\n    void run() { auto t0 = now(); doRun(); report(now() - t0); }\n    virtual ~Stage() = default;\nprivate:\n    virtual void doRun() = 0;               // derived 可以覆寫 private virtual\n};\n\n// 2. Strategy（std::function）：每個物件可用不同策略，執行期可更換\nclass Throttle {\npublic:\n    using Policy = std::function<int(const Throttle&)>;\n    explicit Throttle(Policy p) : policy_(std::move(p)) {}\n    int limit() const { return policy_(*this); }\n    void setPolicy(Policy p) { policy_ = std::move(p); }\nprivate:\n    Policy policy_;\n};\nThrottle a([](const Throttle&) { return 10; });\n\n// 3. 傳統 Strategy：另一個繼承體系的指標\nstruct LimitPolicy { virtual ~LimitPolicy() = default; virtual int limit() const = 0; };\nclass Throttle2 { std::shared_ptr<LimitPolicy> p_; };\n\n// 取捨：邏輯移到 class 外，就只能用 public 介面；需要更多資訊時，得放寬封裝。\n"
            }
          ]
        },
        {
          "number": 36,
          "title": "絕不重新定義繼承來的非虛函式",
          "keywords": [
            "non-virtual function",
            "static binding",
            "dynamic binding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Base    { void tag() const { std::puts(\"B\"); } };\nstruct Derived : Base { void tag() const { std::puts(\"D\"); } };   // 別這樣\n\nDerived d;\nBase* pb = &d;\nDerived* pd = &d;\npb->tag();   // B\npd->tag();   // D：同一個物件，行為卻由「指標型別」決定\n\n// 觀念：非虛函式是靜態綁定，代表「不隨特化而變」的不變性。\n//   需要不同行為 -> 應該是 virtual；不需要 -> 就不該重寫。\n// Item 7 是這條的特例：destructor 在每個 derived 都會被「重新定義」。\n"
            }
          ]
        },
        {
          "number": 37,
          "title": "絕不重新定義繼承來的預設參數值",
          "keywords": [
            "default parameter value",
            "static type",
            "dynamic type",
            "static binding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Logger {\n    virtual ~Logger() = default;\n    virtual void log(int level = 1) const = 0;\n};\nstruct FileLogger : Logger {\n    void log(int level = 3) const override { std::printf(\"%d\\n\", level); }\n};\n\nFileLogger f;\nLogger& r = f;\nr.log();      // 印 1：函式是動態綁定（FileLogger），預設值卻是靜態綁定（Logger）\nf.log();      // 印 3\n\n// 兩邊都寫一樣的預設值也不好：重複，且一改就要全改。\n// 對策：NVI，預設值只出現在非虛函式\nclass Logger2 {\npublic:\n    void log(int level = 1) const { doLog(level); }\n    virtual ~Logger2() = default;\nprivate:\n    virtual void doLog(int level) const = 0;\n};\n"
            }
          ]
        },
        {
          "number": 38,
          "title": "用複合表達 has-a 或「以…實作」",
          "keywords": [
            "composition",
            "has-a",
            "is-implemented-in-terms-of"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Vehicle {            // 應用領域：has-a\n    Engine engine_;\n    std::string plate_;\n};\n\nclass UniqueIds {          // 實作領域：is-implemented-in-terms-of\npublic:\n    bool add(int id) {\n        if (std::find(v_.begin(), v_.end(), id) != v_.end()) return false;\n        v_.push_back(id);\n        return true;\n    }\n    std::size_t size() const { return v_.size(); }\nprivate:\n    std::vector<int> v_;   // 元素少時省記憶體、cache 友善\n};\n// Pitfall：若寫成 class UniqueIds : public std::vector<int>，\n//   使用者能 push_back 重複值，「不重複」的 invariant 就破了 -> 不是 is-a。\n"
            }
          ]
        },
        {
          "number": 39,
          "title": "謹慎使用 private 繼承",
          "keywords": [
            "private inheritance",
            "EBO",
            "empty base optimization",
            "is-implemented-in-terms-of"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 意義：「以…實作」，純粹是實作技巧；編譯器不會把 Derived 轉成 Base\nclass Ticker { public: virtual ~Ticker() = default; virtual void onTick(); };\n\nclass Poller1 : private Ticker { void onTick() override; };\n\nclass Poller2 {                       // 通常更好：複合 + 巢狀 class\n    class Impl : public Ticker { void onTick() override; };\n    Impl t_;                          // 換成指標還能降低編譯相依\n};                                    // Poller2 的 derived 也無法覆寫 onTick\n\n// private 繼承的合理場合：要存取 protected 成員、要覆寫 virtual，或想用 EBO\nstruct Tag {};                        // 無資料\nstruct HoldsTag { int v; Tag t; };    // 通常 8 bytes：獨立物件大小不得為 0，再加對齊\nstruct ViaEbo : private Tag { int v; };  // 通常 4 bytes：空基底最佳化\n// 現代補充：C++20 的 [[no_unique_address]] 可用成員達到相同效果。\n"
            }
          ]
        },
        {
          "number": 40,
          "title": "謹慎使用多重繼承",
          "keywords": [
            "multiple inheritance",
            "virtual base class",
            "diamond",
            "ambiguity"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Reader { void close(); };\nstruct Sender { void close(); };\nstruct Duplex : Reader, Sender {};\nDuplex d;\n// d.close();            // 歧義，即使其中一個是 private 也一樣（先查找，後檢查存取權）\nd.Reader::close();       // 必須指名\n\n// 菱形繼承：預設有兩份 Node\nstruct Node { int id; };\nstruct In  : virtual Node {};        // virtual 繼承：共用一份\nstruct Out : virtual Node {};\nstruct Relay : In, Out {\n    Relay() : Node{7} {}             // virtual base 由「最底層」class 負責初始化\n};\n// 代價：物件較大、存取較慢、初始化規則複雜。\n// 建議：非必要不用 virtual base；要用就盡量別放資料。\n\n// 合理用途：public 繼承介面 + private 繼承實作\nstruct IClock { virtual ~IClock() = default; virtual long now() const = 0; };\nclass TscHelper { protected: long readTsc() const; };\nclass FastClock : public IClock, private TscHelper {\n    long now() const override { return readTsc(); }\n};\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch06-繼承與物件導向設計.md"
    },
    {
      "id": "effective-cpp/ch07",
      "book": "effective-cpp",
      "number": 7,
      "title": "模板與泛型程式設計",
      "first": 41,
      "last": 48,
      "intro": [],
      "items": [
        {
          "number": 41,
          "title": "隱式介面與編譯期多型",
          "keywords": [
            "implicit interface",
            "compile-time polymorphism",
            "valid expression"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void drain(Transport& t) { t.flush(); }     // 顯式介面：看 class 定義；執行期多型\n\ntemplate <class T>\nvoid drainT(T& t) {                         // 隱式介面：由「用到的運算式」構成\n    if (t.pending() > 0 && t.ok()) t.flush();\n}\n// T 不必有「回傳 int 的 pending()」，只要 t.pending() > 0 這個運算式成立即可。\n// 綁定發生在編譯期：不同 T 具現化出不同函式。\n\n// 現代補充：C++20 concepts 可把隱式介面寫成明文\ntemplate <class T>\nconcept Flushable = requires(T& t) { t.flush(); { t.pending() > 0 } -> std::convertible_to<bool>; };\n"
            }
          ]
        },
        {
          "number": 42,
          "title": "typename 的兩種意義",
          "keywords": [
            "typename",
            "nested dependent name",
            "dependent name"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class T> void f1(T);        // 宣告型別參數時，class 與 typename 完全相同\ntemplate <typename T> void f2(T);\n\ntemplate <typename C>\nvoid printSecond(const C& c) {\n    if (c.size() < 2) return;\n    typename C::const_iterator it = c.begin();  // 巢狀相依型別名稱：必須加 typename\n    ++it;\n    std::cout << *it;\n}\n// 原因：編譯器預設 C::const_iterator 不是型別，C::foo * x 甚至可能被解析成乘法。\n\ntemplate <typename T>\nstruct Adapter : Base<T>::Nested {               // 例外：base class list 不能加\n    explicit Adapter(int x) : Base<T>::Nested(x) {  // 例外：initializer list 也不能加\n        typename Base<T>::Nested tmp(x);         // 其他地方照加\n    }\n};\n// 補充：C++20 放寬了許多「只可能是型別」的位置，可省略 typename。\n"
            }
          ]
        },
        {
          "number": 43,
          "title": "存取模板化 base class 裡的名稱",
          "keywords": [
            "templatized base class",
            "dependent base",
            "this->",
            "total specialization"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class Bus>\nstruct Driver { void sendRaw(int v) { Bus::write(v); } };\n\ntemplate <class Bus>\nstruct TracedDriver : Driver<Bus> {\n    void sendTraced(int v) {\n        // sendRaw(v);              // 編譯失敗：編譯器不去 Driver<Bus> 裡找\n        this->sendRaw(v);           // 解法 1\n        // using Driver<Bus>::sendRaw;  解法 2（寫在 class scope）\n        // Driver<Bus>::sendRaw(v);     解法 3：缺點是若為 virtual，會關掉動態綁定\n    }\n};\n\nstruct NullBus {};\ntemplate <> struct Driver<NullBus> {};   // 原因在此：特化版可能根本沒有 sendRaw\n// TracedDriver<NullBus>{}.sendTraced(1); // 真的用到時，仍會在具現化時報錯\n"
            }
          ]
        },
        {
          "number": 44,
          "title": "把與參數無關的程式碼抽離模板",
          "keywords": [
            "code bloat",
            "non-type template parameter",
            "commonality and variability analysis"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 膨脹版：每個 N 都產生一份幾乎相同的 invert\ntemplate <class T, std::size_t N>\nstruct MatBloat { T d[N * N]; void invert(); };\n\n// 精簡版：與 N 無關的邏輯只依 T 產生一份\ntemplate <class T>\nclass MatBase {\nprotected:\n    MatBase(T* p, std::size_t n) : p_(p), n_(n) {}\n    void invertImpl();                 // 尺寸改成執行期參數\nprivate:\n    T* p_; std::size_t n_;\n};\ntemplate <class T, std::size_t N>\nclass Mat : private MatBase<T> {\n    T d_[N * N];\npublic:\n    Mat() : MatBase<T>(d_, N) {}\n    void invert() { this->invertImpl(); }   // 薄薄一層 inline\n};\n// 取捨：尺寸固定的版本較易最佳化（常數傳播）；共用版執行檔小、I-cache 較好 -> 要量測。\n// 型別參數也會膨脹：各種 T* 可共用同一份 void* 實作。\n"
            }
          ]
        },
        {
          "number": 45,
          "title": "用 member function template 接受所有相容型別",
          "keywords": [
            "member function template",
            "generalized copy constructor",
            "compatible types"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class T>\nclass Ref {\npublic:\n    explicit Ref(T* p = nullptr) : p_(p) {}\n    Ref(const Ref&) = default;               // 仍要自己宣告：template 不會取代 copy ctor\n\n    template <class U>\n    Ref(const Ref<U>& o) : p_(o.get()) {}    // Ref<Derived> -> Ref<Base>\n    // 關鍵：用 U* 初始化 T*，只有原生指標能轉時才編得過；反向轉換自然被擋\n\n    T* get() const { return p_; }\nprivate:\n    T* p_;\n};\nstruct B {}; struct D : B {};\nRef<D> rd(new D);\nRef<B> rb = rd;      // OK\n// Ref<D> x = rb;    // 編譯失敗，正確\n\n// 背景：Ref<B> 與 Ref<D> 是毫無關係的兩個 class，即使 B / D 有繼承關係。\n"
            }
          ]
        },
        {
          "number": 46,
          "title": "模板需要型別轉換時，把 non-member 定義在 class 內",
          "keywords": [
            "template argument deduction",
            "friend function",
            "implicit conversion"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class T>\nclass Fx {\npublic:\n    Fx(T v = T()) : v_(v) {}\n    T raw() const { return v_; }\n    // friend 定義在 class 內：Fx<int> 具現化時就同時宣告出「普通函式」，不需推導\n    friend Fx operator*(const Fx& a, const Fx& b) { return Fx(a.raw() * b.raw()); }\nprivate:\n    T v_;\n};\nFx<int> a(3);\nauto r = a * 2;      // OK：2 -> Fx<int>\n\n// 若寫成 template<class T> Fx<T> operator*(const Fx<T>&, const Fx<T>&)：\n//   template 引數推導不考慮使用者定義轉換，看到 2 推不出 T -> 失敗\n// 這裡用 friend 不是為了存取 private，只是為了能在 class 內宣告 non-member。\n// 本體很大時，讓 friend 轉呼叫外部 helper template。\n"
            }
          ]
        },
        {
          "number": 47,
          "title": "用 traits class 提供型別資訊",
          "keywords": [
            "traits",
            "iterator_traits",
            "iterator category",
            "tag dispatch",
            "std::advance"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct block_dev {}; struct stream_dev {};          // tag\n\ntemplate <class D> struct dev_traits { using kind = typename D::kind; };\ntemplate <> struct dev_traits<int> { using kind = stream_dev; };  // 內建型別靠特化支援\n\nstruct Disk { using kind = block_dev; void seek(long); };\n\ntemplate <class D> void skipImpl(D& d, long n, block_dev)  { d.seek(n); }\ntemplate <class D> void skipImpl(D& d, long n, stream_dev) { while (n--) readByte(d); }\n\ntemplate <class D>\nvoid skip(D& d, long n) {\n    skipImpl(d, n, typename dev_traits<D>::kind{});  // 用 overload 做編譯期 if\n}\n// 為什麼不用一般 if？兩個分支都必須能編譯，stream 型別沒有 seek 就失敗。\n// 現代補充：C++17 的 if constexpr 可直接寫在同一個函式裡。\n// 標準庫範例：iterator_traits 搭配 std::advance。\n"
            }
          ]
        },
        {
          "number": 48,
          "title": "認識 template metaprogramming",
          "keywords": [
            "TMP",
            "template metaprogramming",
            "recursive instantiation",
            "compile-time computation"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 遞迴具現化取代迴圈，用特化收尾\ntemplate <unsigned N> struct Pow2 { enum : unsigned long long { value = 2 * Pow2<N - 1>::value }; };\ntemplate <> struct Pow2<0> { enum : unsigned long long { value = 1 }; };\nstatic_assert(Pow2<10>::value == 1024);\n\n// 同樣的事，現代寫法好讀得多\nconstexpr unsigned long long pow2(unsigned n) { return n ? 2 * pow2(n - 1) : 1; }\nstatic_assert(pow2(10) == 1024);\n\n// 價值：錯誤從執行期提前到編譯期、執行檔更快更小、可依策略組合產生程式碼。\n// 代價：編譯時間變長、錯誤訊息難讀。能用 constexpr 就別用 TMP。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch07-模板與泛型程式設計.md"
    },
    {
      "id": "effective-cpp/ch08",
      "book": "effective-cpp",
      "number": 8,
      "title": "自訂 new 與 delete",
      "first": 49,
      "last": 52,
      "intro": [],
      "items": [
        {
          "number": 49,
          "title": "了解 new-handler 的行為",
          "keywords": [
            "new-handler",
            "set_new_handler",
            "bad_alloc",
            "nothrow new",
            "CRTP"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void onOom() {\n    static bool released = false;\n    if (!released) { freeEmergencyPool(); released = true; return; }  // 回去後 new 會重試\n    std::set_new_handler(nullptr);      // 沒招了：卸下 handler，下次就丟 bad_alloc\n}\nstd::set_new_handler(onOom);\n\n// operator new 配置失敗時會「反覆」呼叫 handler，所以 handler 必須做到其中一項：\n//   釋出記憶體 / 換上別的 handler / 卸下 handler / 丟 bad_alloc / abort 不返回\n// Pitfall：handler 什麼都不做就返回 -> 無窮迴圈\n\n// class 專屬 handler：用 RAII 保證還原全域設定\nclass HandlerGuard {\n    std::new_handler old_;\npublic:\n    explicit HandlerGuard(std::new_handler h) : old_(std::set_new_handler(h)) {}\n    ~HandlerGuard() { std::set_new_handler(old_); }\n    HandlerGuard(const HandlerGuard&) = delete;\n    HandlerGuard& operator=(const HandlerGuard&) = delete;\n};\nclass Frame {\npublic:\n    static void* operator new(std::size_t n) {\n        HandlerGuard g(onOom);\n        return ::operator new(n);\n    }\n};\n\nauto* p = new (std::nothrow) Frame2;\n// Pitfall：nothrow 只管「配置」這一步；Frame2 的 ctor 仍可能丟例外。\n"
            }
          ]
        },
        {
          "number": 50,
          "title": "什麼時候值得替換 new / delete",
          "keywords": [
            "custom operator new",
            "alignment",
            "overrun",
            "underrun",
            "memory pool"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 常見理由：\n//   偵錯      越界寫入、重複釋放、洩漏追蹤\n//   效能      固定大小 pool、單執行緒免鎖、相關物件放在一起\n//   統計      配置大小分布、存活時間\n//   特殊需求  對齊、shared memory、釋放時清零\n\nconstexpr std::uint32_t kGuard = 0xFEEDFACE;\nvoid* debugAlloc(std::size_t n) {\n    auto* raw = static_cast<char*>(std::malloc(n + 2 * sizeof kGuard));\n    if (!raw) throw std::bad_alloc();\n    std::memcpy(raw, &kGuard, sizeof kGuard);\n    std::memcpy(raw + sizeof kGuard + n, &kGuard, sizeof kGuard);\n    return raw + sizeof kGuard;\n    // Pitfall：malloc 回傳的位址有對齊保證，位移 4 bytes 後就沒有了。\n    //   放 double 或 SIMD 型別，可能變慢甚至當掉。\n}\n// 建議：先試 ASan / Valgrind 或現成配置器（jemalloc、tcmalloc），真的不夠再自己寫。\n"
            }
          ]
        },
        {
          "number": 51,
          "title": "寫 new / delete 要遵守慣例",
          "keywords": [
            "operator new",
            "operator delete",
            "infinite loop",
            "zero-byte request",
            "new-handler"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Cell {\npublic:\n    static void* operator new(std::size_t n) {\n        if (n != sizeof(Cell)) return ::operator new(n);  // derived 會繼承這個函式，大小不同就轉交\n        for (;;) {\n            if (void* p = poolTake()) return p;\n            std::new_handler h = std::get_new_handler();\n            if (!h) throw std::bad_alloc();\n            h();                                          // 呼叫 handler 後重試\n        }\n    }\n    static void operator delete(void* p, std::size_t n) noexcept {\n        if (!p) return;                                   // delete nullptr 必須安全\n        if (n != sizeof(Cell)) { ::operator delete(p); return; }\n        poolGive(p);\n    }\n};\n// 慣例：全域 operator new 收到 0 bytes，也要回傳合法指標（通常當成 1 byte）。\n// Pitfall：base 沒有 virtual destructor 時，傳給 operator delete 的 size 可能是錯的。\n// Pitfall：operator new[] 只該配置原始記憶體，無法推得元素個數（可能多了存個數的空間）。\n"
            }
          ]
        },
        {
          "number": 52,
          "title": "有 placement new 就要有對應的 placement delete",
          "keywords": [
            "placement new",
            "placement delete",
            "constructor exception",
            "name hiding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Node {\npublic:\n    Node();   // 可能丟例外\n    static void* operator new(std::size_t n, Arena& a) { return a.alloc(n); }\n    static void  operator delete(void* p, Arena& a) noexcept { a.release(p); }  // 對應版\n    static void  operator delete(void* p) noexcept { ::operator delete(p); }\n};\n\nNode* p = new (arena) Node;\n// 記憶體已配置、ctor 卻丟例外時，執行期系統會找「額外參數相同」的 operator delete。\n// 找不到 -> 什麼都不做 -> 靜靜洩漏。\n\ndelete p;\n// Pitfall：這裡呼叫的是「一般」版，不是 placement 版，所以兩種都要提供，\n//   而且一般版要能處理 arena 來的記憶體（此例的 ::operator delete 其實不行，需依設計調整）。\n\n// Pitfall：class 內宣告任何 operator new，都會遮蔽全域的所有形式（new T 會編譯失敗）。\n//   需要的話把 normal / placement / nothrow 三種標準形式一併補回。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch08-自訂new與delete.md"
    },
    {
      "id": "effective-cpp/ch09",
      "book": "effective-cpp",
      "number": 9,
      "title": "雜項",
      "first": 53,
      "last": 55,
      "intro": [],
      "items": [
        {
          "number": 53,
          "title": "認真看待編譯器警告",
          "keywords": [
            "compiler warning",
            "name hiding",
            "warning level"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Shape    { virtual void draw() const; };\nstruct RoundBox : Shape { virtual void draw(); };   // 少了 const：沒有覆寫，而是遮蔽\n// 警告可能寫著 \"hides overloaded virtual function\"，很容易誤以為是正常訊息\n\nstruct RoundBox2 : Shape { void draw() const override; };  // override 把警告升級成錯誤\n\n// 實務：-Wall -Wextra -Wpedantic（MSVC：/W4），CI 再加 -Werror。\n// Pitfall：警告因編譯器而異，換平台可能就沒有，別把它當成唯一防線。\n"
            }
          ]
        },
        {
          "number": 54,
          "title": "熟悉標準程式庫（原書談 TR1）",
          "keywords": [
            "TR1",
            "shared_ptr",
            "function",
            "unordered containers",
            "type traits"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 原書介紹的 TR1 元件，多數已進入 C++11 的 std：\nstd::shared_ptr<int> sp = std::make_shared<int>(1);\nstd::weak_ptr<int> wp = sp;                              // 打破循環引用\nstd::function<int(int)> fn = [](int x) { return x + 1; };\nstd::unordered_map<std::string, int> hits;               // hash table\nstd::array<int, 4> a{1, 2, 3, 4};\nstd::tuple<int, std::string> t{1, \"x\"};\nstd::regex re(R\"(\\d+)\");\nstd::mt19937 rng(std::random_device{}());\nstatic_assert(std::is_integral<int>::value);             // type traits\nauto ref = std::ref(a);                                  // reference_wrapper\n\n// Pitfall：舊文章裡的 std::tr1:: 已過時，直接用 std::。\n// Pitfall：std::bind 現在幾乎都能用 lambda 取代（Modern Item 34）。\n"
            }
          ]
        },
        {
          "number": 55,
          "title": "熟悉 Boost",
          "keywords": [
            "Boost",
            "library",
            "peer review",
            "TR1"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 觀念：Boost 是經同儕審查的函式庫集合，許多元件後來成為標準：\n//   boost::filesystem -> std::filesystem (C++17)\n//   boost::optional   -> std::optional   (C++17)\n//   boost::variant    -> std::variant    (C++17)\n// 尚無標準對應、仍常用的例子：\nboost::container::small_vector<int, 8> v;        // 元素少時不配置 heap\nboost::circular_buffer<int> recent(128);         // 固定容量環狀緩衝\nboost::intrusive::list<Job> jobs;                // 節點內嵌，插入不需配置\n\n// 取捨：先看 std 有沒有；再看 Boost；最後才自己寫。\n// Pitfall：部分元件編譯時間長或需要連結 library，引入前先確認成本。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-cpp/ch09-雜項.md"
    },
    {
      "id": "more-effective-cpp/ch01",
      "book": "more-effective-cpp",
      "number": 1,
      "title": "基礎議題",
      "first": 1,
      "last": 4,
      "intro": [
        "範例與註解皆為原創，item 編號對齊原書，方便對照。"
      ],
      "items": [
        {
          "number": 1,
          "title": "指標與 reference 的選擇",
          "keywords": [
            "pointer",
            "reference",
            "null pointer",
            "reassignment"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void calibrate(Sensor& s);          // 一定有物件：不需檢查 null\nvoid attach(Sensor* s);             // 可能沒有：nullptr 有意義，呼叫端也看得出來\n\nint a = 1, b = 2;\nint& r = a;\nr = b;                              // Pitfall：不是改綁，而是把 b 的值寫進 a\nint* p = &a;\np = &b;                             // 指標才能改指別人\n\n// Sensor& bad = *static_cast<Sensor*>(nullptr);   // UB，不是「null reference」\n\n// 選擇：可能不指向任何東西，或中途要改指 -> 指標；\n//       一旦綁定就不變，或 operator[] 這類需要自然語法的運算子 -> reference。\n"
            }
          ]
        },
        {
          "number": 2,
          "title": "優先使用 C++ 風格轉型",
          "keywords": [
            "static_cast",
            "const_cast",
            "dynamic_cast",
            "reinterpret_cast",
            "C-style cast"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "double ratio = static_cast<double>(hits) / total;      // 一般轉換\nlegacyPrint(const_cast<char*>(msg));                   // 只動 const；對方真的寫入原本 const 的物件即 UB\nif (auto* t = dynamic_cast<TlsStream*>(stream)) {}     // 指標失敗 -> nullptr\nauto& tr = dynamic_cast<TlsStream&>(*stream);          // reference 失敗 -> 丟 std::bad_cast\nauto addr = reinterpret_cast<std::uintptr_t>(ptr);     // 低階，不可攜\n\n// 好處：意圖明確、grep 得到、編譯器能拒絕不合理的用途。\n// Pitfall：dynamic_cast 的來源型別必須有 virtual 函式。\n// Pitfall：函式指標互轉再呼叫，型別不符就是 UB。\n"
            }
          ]
        },
        {
          "number": 3,
          "title": "不要把陣列當成多型來用",
          "keywords": [
            "array",
            "polymorphism",
            "pointer arithmetic",
            "derived class"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Rec    { virtual ~Rec() = default; int a; };\nstruct BigRec : Rec { int extra[8]; };\n\nvoid sum(const Rec arr[], int n) {\n    for (int i = 0; i < n; ++i) total += arr[i].a;\n    // arr[i] 的位移是 i * sizeof(Rec)；實際元素是 BigRec 時，i >= 1 就讀到錯的位置\n}\nBigRec big[4];\nsum(big, 4);                // 編得過，但結果是 UB\n\nRec* p = new BigRec[4];\n// delete[] p;              // UB：同樣會用錯誤的元素大小逐一解構\n\nstd::vector<std::unique_ptr<Rec>> ok;   // 對策：存指標，指標大小一致\n"
            }
          ]
        },
        {
          "number": 4,
          "title": "沒有道理就別提供 default constructor",
          "keywords": [
            "default constructor",
            "virtual base class",
            "placement new",
            "template container"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Endpoint {\npublic:\n    Endpoint(std::string host, int port);   // 沒有 host 的 Endpoint 沒有意義\n};\n\n// 代價 1：不能直接建陣列\n// Endpoint arr[4];                         // 編譯失敗\nstd::vector<Endpoint> v;                    // 對策：vector + emplace_back\nv.emplace_back(\"10.0.0.1\", 80);\n\n// 代價 2：部分容器操作要求 default ctor\nstd::map<int, Endpoint> m;\n// m[1];                                    // 編譯失敗：operator[] 需要 default ctor\nm.try_emplace(1, \"10.0.0.2\", 443);          // 對策（C++17）\n\n// 代價 3：作為 virtual base 時，最底層 class 都必須傳引數\n\n// 觀念：硬塞 default ctor 會產生「半成品」物件，每個成員函式都得先檢查是否有效。\n// 需要「可能沒有」時，用 std::optional<Endpoint> 表達。\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch01-基礎議題.md"
    },
    {
      "id": "more-effective-cpp/ch02",
      "book": "more-effective-cpp",
      "number": 2,
      "title": "運算子",
      "first": 5,
      "last": 8,
      "intro": [],
      "items": [
        {
          "number": 5,
          "title": "小心使用者定義的轉換函式",
          "keywords": [
            "conversion operator",
            "single-argument constructor",
            "explicit",
            "proxy class"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Volts {\npublic:\n    explicit Volts(double v) : v_(v) {}        // explicit：擋掉隱式建構\n    double value() const { return v_; }        // 具名函式，取代 operator double()\n    // operator double() const { return v_; }\n    //   問題：忘了寫 operator<< 時，cout << volts 不報錯，默默印出 double\nprivate:\n    double v_;\n};\n\nclass Grid {\npublic:\n    Grid(int n);                               // 沒加 explicit\n    bool operator==(const Grid&) const;\n};\nGrid g(8);\nif (g == 8) {}    // Pitfall：其實想寫 g.size() == 8，卻建立暫時的 Grid(8) 來比較\n\n// C++11 起轉換函式也能加 explicit：\nstruct Lease { bool ok_; explicit operator bool() const { return ok_; } };\nLease l{true};\nif (l) {}         // 條件式可用\n// int x = l;     // 編譯失敗，正確\n"
            }
          ]
        },
        {
          "number": 6,
          "title": "區分前置與後置的 ++ / --",
          "keywords": [
            "prefix",
            "postfix",
            "increment",
            "decrement",
            "temporary object"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class SeqNo {\n    std::uint32_t n_ = 0;\npublic:\n    SeqNo& operator++() { ++n_; return *this; }          // 前置：回傳自己\n    const SeqNo operator++(int) {                        // 後置：int 只用來區分，不命名\n        SeqNo old = *this;\n        ++*this;                                         // 以前置版實作，避免兩套邏輯\n        return old;\n    }\n};\n// 回傳 const 是為了擋掉 s++++：第二次 ++ 會作用在暫時物件上，與直覺不符。\n//   現代取捨：const 回傳值會妨礙 move，也可改用 & 修飾限制成員函式。\n// 效率：後置要多一份副本；迭代自訂型別時習慣寫 ++it。\n"
            }
          ]
        },
        {
          "number": 7,
          "title": "不要重載 &&、|| 與逗號",
          "keywords": [
            "short-circuit evaluation",
            "operator overloading",
            "comma operator"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "if (p && p->ready()) {}      // 內建 &&：左邊為 false 就不看右邊\n\nstruct Cond { bool v; };\nCond operator&&(const Cond& a, const Cond& b);   // 重載後變成函式呼叫\n\n// if (hasDev(p) && isReady(p))  ->  operator&&(hasDev(p), isReady(p))\n//   兩個引數都會求值：短路消失，p 為 null 時直接出事\n// C++17 起重載運算子沿用內建的求值順序，但短路依然沒有。\n\n// 逗號同理：for (...; ++i, --j) 依賴「由左到右、取右值」的語意，重載難以完整模仿。\n// 不能重載的：.  .*  ::  ?:  sizeof  typeid  以及具名 cast\n"
            }
          ]
        },
        {
          "number": 8,
          "title": "了解 new 與 delete 的各種意義",
          "keywords": [
            "new operator",
            "operator new",
            "placement new",
            "operator new[]"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// new 運算子：語言內建、行為固定 = 配置 + 建構\nauto* t = new Track(\"intro\");\n\n// 大致等同：\nvoid* mem = ::operator new(sizeof(Track));        // operator new：只配置，可重載\nTrack* t2 = ::new (mem) Track(\"intro\");           // placement new：在既有記憶體上建構\n\nt2->~Track();                                     // 只解構\n::operator delete(mem);                           // 只釋放\n\n// placement new 用途：shared memory、memory pool、裝置映射區\nalignas(Track) std::byte buf[sizeof(Track)];      // Pitfall：別忘了對齊\nTrack* t3 = ::new (buf) Track(\"loop\");\nt3->~Track();\n// delete t3;    // Pitfall：UB，這塊記憶體不是 operator new 配的\n\n// 陣列版走 operator new[] / operator delete[]，並逐一呼叫 ctor / dtor。\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch02-運算子.md"
    },
    {
      "id": "more-effective-cpp/ch03",
      "book": "more-effective-cpp",
      "number": 3,
      "title": "例外",
      "first": 9,
      "last": 15,
      "intro": [],
      "items": [
        {
          "number": 9,
          "title": "用 destructor 防止資源洩漏",
          "keywords": [
            "resource leak",
            "destructor",
            "smart pointer",
            "stack unwinding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void renderAll(Queue& q) {\n    while (auto job = std::unique_ptr<Job>(q.take())) {\n        job->render();        // 丟例外也沒關係，unwinding 會解構 job\n    }\n}\n\n// 非記憶體資源也一樣包起來\nclass GlContext {\n    Ctx c_;\npublic:\n    explicit GlContext(Window& w) : c_(acquireCtx(w)) {}\n    ~GlContext() { releaseCtx(c_); }\n    GlContext(const GlContext&) = delete;\n    GlContext& operator=(const GlContext&) = delete;\n    operator Ctx() const { return c_; }\n};\n// 替代寫法是 try / catch(...) { 清理; throw; } 再加正常路徑的清理：\n//   清理碼寫兩份，遲早有一份忘了改。\n"
            }
          ]
        },
        {
          "number": 10,
          "title": "防止 constructor 中途失敗造成洩漏",
          "keywords": [
            "constructor exception",
            "partially constructed object",
            "resource leak",
            "member initialization"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Recorder {\n    Mic* mic_;\n    File* file_;\npublic:\n    Recorder() : mic_(new Mic), file_(new File(\"a.wav\")) {}  // File 丟例外 -> mic_ 洩漏\n    ~Recorder() { delete file_; delete mic_; }               // 不會被呼叫！\n};\n// 觀念：C++ 只解構「完全建構好」的物件。ctor 丟例外，該物件的 dtor 就不執行；\n//       但「已完成的成員與 base」會自動解構。\n\nclass Recorder2 {            // 對策：每個資源各自由成員物件管理\n    std::unique_ptr<Mic> mic_ = std::make_unique<Mic>();\n    std::unique_ptr<File> file_ = std::make_unique<File>(\"a.wav\");\n};                           // 不必寫 dtor，也不需要 try/catch\n\n// Pitfall：呼叫端也救不了。Recorder* r = new Recorder; 丟例外時 r 根本沒被賦值。\n"
            }
          ]
        },
        {
          "number": 11,
          "title": "別讓例外離開 destructor",
          "keywords": [
            "destructor",
            "exception propagation",
            "terminate",
            "stack unwinding"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Span {\npublic:\n    ~Span() {                 // C++11 起預設 noexcept\n        try { exportTrace(); }\n        catch (...) {}        // 這裡也別呼叫可能丟例外的 logging\n    }\nprivate:\n    void exportTrace();\n};\n// 理由 1：unwinding 期間再逃出一個例外 -> std::terminate\n// 理由 2：dtor 中途離開，後面的清理就沒做完\n\n// 偵測是否正在 unwinding：用 C++17 的 std::uncaught_exceptions()（複數）\n//   舊的單數版已被移除，且無法分辨巢狀情況。\n"
            }
          ]
        },
        {
          "number": 12,
          "title": "拋出例外與傳參數、呼叫 virtual 的差異",
          "keywords": [
            "throw",
            "exception object",
            "catch clause",
            "first fit",
            "best fit",
            "rethrow"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct NetError : std::runtime_error { using runtime_error::runtime_error; };\nstruct TimeoutError : NetError { using NetError::NetError; };\n\nvoid f() {\n    static TimeoutError e(\"slow\");\n    throw e;                       // 差異 1：一定會複製，即使是 static、即使以 reference 捕捉\n}\nvoid g(NetError& r) { throw r; }   // Pitfall：依「靜態型別」複製，TimeoutError 被切成 NetError\n\ntry { f(); }\ncatch (TimeoutError&) {}           // 差異 2：依書寫順序 first-fit，不是 best-fit\ncatch (NetError&) { throw; }       // throw;  重拋原物件，保留型別、不再複製\n                                   // throw e; 則會複製並可能 slicing\n// catch (NetError&) 若寫在前面，後面的 TimeoutError 永遠到不了\n\ntry { throw 1; }\ncatch (double) {}                  // 差異 3：不做 int -> double 轉換，接不到\ncatch (int) {}\n// 允許的轉換：derived -> base、指標 -> const void*、加上 const 這類\n"
            }
          ]
        },
        {
          "number": 13,
          "title": "以 reference 捕捉例外",
          "keywords": [
            "catch by reference",
            "slicing",
            "exception specification",
            "what()"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "try { work(); }\ncatch (const std::exception& e) { log(e.what()); }   // 無 slicing、what() 保持多型\n\n// catch (std::exception e)    by value：多一次複製，而且 slicing 後 what() 變成 base 版\n// catch (std::exception* e)   by pointer：該不該 delete？丟 local 的位址更是懸空\n//   標準例外（bad_alloc、bad_cast …）都是以物件拋出，用指標也接不到\n"
            }
          ]
        },
        {
          "number": 14,
          "title": "謹慎使用 exception specification",
          "keywords": [
            "exception specification",
            "unexpected",
            "noexcept",
            "callback"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 原書談的是動態例外規格 void f() throw(X);\n//   在執行期檢查，違反時呼叫 unexpected()；已於 C++11 棄用、C++17 移除。\n\nvoid parse(std::string_view);         // 現代：不寫 = 可能丟任何例外\nvoid swapBuf(Buf&, Buf&) noexcept;    // 保證不丟；違反就 std::terminate\n\n// 原書的顧慮對 noexcept 仍成立：\ntemplate <class T>\nvoid assignAll(T* p, const T& v, int n) noexcept;   // Pitfall：T 的 operator= 可能會丟，不該這樣承諾\n\ntemplate <class T>\nvoid assignAll2(T* p, const T& v, int n)\n    noexcept(std::is_nothrow_copy_assignable_v<T>);  // 條件式 noexcept\n\n// Pitfall：callback 也要留意，noexcept 函式裡呼叫會丟的 callback = terminate。\n"
            }
          ]
        },
        {
          "number": 15,
          "title": "了解例外處理的成本",
          "keywords": [
            "exception handling cost",
            "try block",
            "code size",
            "runtime overhead"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 現代主流是 table-based（zero-cost）模型：\n//   沒丟例外：幾乎沒有執行期成本，但 unwind table 讓執行檔變大\n//   真的丟出：非常昂貴（查表、unwinding），遠高於一般 return\n\nstd::optional<int> findPort(std::string_view cfg);   // 預期中的「找不到」-> 回傳值\nConfig loadOrThrow(const std::string& path);         // 罕見且無法就地處理 -> 例外\n\n// Pitfall：用例外做一般流程控制（例如跳出迴圈），會把最慢的路徑放進熱點。\n// 即時系統：丟出例外的耗時難以估計上限，因此常見 -fno-exceptions 或限制使用範圍。\n// 原則：先量測，別憑感覺全面停用。\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch03-例外.md"
    },
    {
      "id": "more-effective-cpp/ch04",
      "book": "more-effective-cpp",
      "number": 4,
      "title": "效率",
      "first": 16,
      "last": 24,
      "intro": [],
      "items": [
        {
          "number": 16,
          "title": "記住 80-20 法則",
          "keywords": [
            "80-20 rule",
            "profiler",
            "bottleneck",
            "performance"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 少部分程式碼消耗大部分資源，而直覺通常猜錯位置 -> 用 profiler\n\n// perf record ./app && perf report      // CPU 熱點\n// heaptrack ./app                       // 配置次數與來源\n\n// Pitfall：profiler 給的是「次數」還是「時間」要分清楚。\n//   某函式被呼叫一百萬次，不代表它是瓶頸；但能提醒你設計哪裡不對。\n// Pitfall：輸入資料要具代表性，用玩具資料量測，熱點會完全不同。\n"
            }
          ]
        },
        {
          "number": 17,
          "title": "考慮 lazy evaluation",
          "keywords": [
            "lazy evaluation",
            "copy-on-write",
            "lazy fetching",
            "expression evaluation"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 1. 延遲載入：用到才讀\nclass Document {\npublic:\n    const std::string& body() const {\n        if (!body_) body_ = readFile(path_);\n        return *body_;\n    }\nprivate:\n    std::string path_;\n    mutable std::optional<std::string> body_;   // 多執行緒下需另外同步\n};\n\n// 2. 延遲複製（copy-on-write）：共享到有人要寫入才分家\nclass CowBuf {\n    std::shared_ptr<std::vector<char>> d_ = std::make_shared<std::vector<char>>();\npublic:\n    char read(std::size_t i) const { return (*d_)[i]; }\n    void write(std::size_t i, char c) {\n        if (d_.use_count() > 1) d_ = std::make_shared<std::vector<char>>(*d_);\n        (*d_)[i] = c;   // Pitfall：use_count 在並行環境只是近似值，這版僅限單執行緒\n    }\n};\n\n// 3. 延遲運算：m = a * b 只先記下運算式，真的讀到某格才算（expression template 的概念）\n\n// Pitfall：若結果終究全部都要用，lazy 只是多了簿記成本。\n"
            }
          ]
        },
        {
          "number": 18,
          "title": "分攤預期的計算成本",
          "keywords": [
            "over-eager evaluation",
            "caching",
            "prefetching",
            "amortized cost"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class RunningStats {                    // over-eager：順手維護，查詢 O(1)\n    double sum_ = 0, max_ = -INFINITY;\n    std::size_t n_ = 0;\npublic:\n    void add(double x) { sum_ += x; max_ = std::max(max_, x); ++n_; }\n    double mean() const { return n_ ? sum_ / n_ : 0; }\n};\n\nint userLevel(int id) {                 // 快取：同樣的查詢別付兩次錢\n    static std::unordered_map<int, int> cache;\n    auto it = cache.find(id);\n    if (it == cache.end()) it = cache.emplace(id, queryDb(id)).first;\n    return it->second;\n}\n// 另一例是預先配置：vector 成長時倍增容量；磁碟預讀相鄰區塊。\n// 與 Item 17 不衝突：不一定需要 -> lazy；幾乎一定需要且會重複 -> over-eager。\n// 代價是用空間換時間；快取過大反而造成 cache miss 或 paging。\n"
            }
          ]
        },
        {
          "number": 19,
          "title": "了解暫時物件的來源",
          "keywords": [
            "temporary object",
            "implicit conversion",
            "reference-to-const",
            "return value"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::size_t countCh(const std::string& s, char c);\nchar raw[] = \"telemetry\";\ncountCh(raw, 'e');            // 來源 1：隱式轉換，建立暫時 std::string\n\nvoid upper(std::string& s);\n// upper(raw);                // 編譯失敗：non-const reference 不綁暫時物件\n                              // 否則改到的是暫時物件，raw 毫無變化，使用者一頭霧水\n\nstd::string join(const std::string& a, const std::string& b);  // 來源 2：by value 回傳\n\nstd::size_t countCh(std::string_view s, char c);  // 對策：string_view 免配置\n\n// 定義：暫時物件指無名的 non-heap 物件；函式裡的 local 變數不算。\n"
            }
          ]
        },
        {
          "number": 20,
          "title": "協助編譯器做 RVO",
          "keywords": [
            "RVO",
            "return value optimization",
            "constructor argument",
            "temporary object"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "Ratio mul(const Ratio& a, const Ratio& b) {\n    return Ratio(a.num() * b.num(), a.den() * b.den());  // 直接回傳 prvalue\n}                                                         // C++17 起保證省略複製\n\nRatio named(const Ratio& a) {\n    Ratio r(a);\n    r.reduce();\n    return r;             // NRVO：允許但不保證；做不到時自動改用 move\n}\n// Pitfall：return std::move(r); 反而阻止 NRVO\n// Pitfall：不同分支回傳不同的具名物件，NRVO 通常做不到。\n"
            }
          ]
        },
        {
          "number": 21,
          "title": "用重載避免隱式轉換",
          "keywords": [
            "overloading",
            "implicit type conversion",
            "temporary object"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class BigNum { public: BigNum(int); BigNum(const BigNum&); };\n\nBigNum operator+(const BigNum&, const BigNum&);\nBigNum operator+(const BigNum&, int);      // 免去為 int 建立暫時 BigNum\nBigNum operator+(int, const BigNum&);\n// BigNum operator+(int, int);             // 不允許：至少一個參數要是使用者定義型別\n\nBigNum a(1);\nauto b = a + 5;                            // 直接命中第二個\n\n// 取捨：重載越多維護越累，確定是熱點才值得。\n"
            }
          ]
        },
        {
          "number": 22,
          "title": "考慮用 op= 取代單獨的 op",
          "keywords": [
            "operator+=",
            "stand-alone operator",
            "temporary object",
            "return value optimization"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Vec {\n    std::array<float, 4> v_{};\npublic:\n    Vec& operator+=(const Vec& r) {                 // 就地修改，不產生暫時物件\n        for (int i = 0; i < 4; ++i) v_[i] += r.v_[i];\n        return *this;\n    }\n};\ninline Vec operator+(Vec lhs, const Vec& rhs) {     // 以 += 實作，邏輯只維護一份\n    lhs += rhs;\n    return lhs;\n}\n\nVec s = a + b + c + d;          // 好讀，但有暫時物件\nVec t = a; t += b; t += c; t += d;   // 較省\n// 兩種都提供，由呼叫端在可讀性與效率之間選。\n"
            }
          ]
        },
        {
          "number": 23,
          "title": "考慮換用其他程式庫",
          "keywords": [
            "iostream",
            "stdio",
            "benchmark",
            "library performance"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 功能相近的程式庫，設計優先順序可能不同：速度、安全、可攜、擴充性\nstd::cout << x << '\\n';                         // 型別安全、可擴充\nstd::printf(\"%d\\n\", x);                         // 較輕量，但格式錯誤編譯器不一定擋\n\nauto [p, ec] = std::to_chars(buf, buf + 32, x); // C++17：不看 locale、不配置，很快\nstd::string s = std::format(\"{}\", x);           // C++20：型別安全且好讀\n\n// 實例：找到瓶頸後，換配置器、hash map 或 JSON 函式庫，常比微調自己的程式有效。\n// Pitfall：別人的 benchmark 不等於你的工作負載，自己量。\n"
            }
          ]
        },
        {
          "number": 24,
          "title": "了解 virtual、多重繼承、virtual base 與 RTTI 的成本",
          "keywords": [
            "vtbl",
            "vptr",
            "RTTI",
            "type_info",
            "virtual base class"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Plain { int a; };                          // 通常 4 bytes\nstruct Poly  { virtual ~Poly() = default; int a; };  // 64-bit 通常 16：vptr 8 + int 4 + padding 4\n\n// 常見實作（標準沒有規定）：\n//   每個 class 一份 vtable；每個物件一個 vptr\n//   呼叫：讀 vptr -> 讀 vtable 的 slot -> 間接呼叫\n\nvoid tick(Poly& p);      // 真正的代價多半不是那兩次讀取，而是「無法 inline」與分支預測失敗\n\nstruct Leaf final : Poly {};   // final 可幫助編譯器 devirtualize\n\n// 多重繼承：物件可能有多個 vptr，呼叫時需調整 this\n// virtual base：可能再多 offset / 指標，存取需間接\n// RTTI：每個 class 一份 type_info，通常掛在 vtable 上，所以需要至少一個 virtual 函式\n\n// 觀念：自己用 switch(type) 模擬也有成本，而且更難維護。需要多型時 virtual 通常划算。\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch04-效率.md"
    },
    {
      "id": "more-effective-cpp/ch05",
      "book": "more-effective-cpp",
      "number": 5,
      "title": "技術",
      "first": 25,
      "last": 31,
      "intro": [],
      "items": [
        {
          "number": 25,
          "title": "讓 constructor 與 non-member 函式表現得像 virtual",
          "keywords": [
            "virtual constructor",
            "virtual copy constructor",
            "clone",
            "covariant return type"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Msg {\n    virtual ~Msg() = default;\n    virtual std::unique_ptr<Msg> clone() const = 0;       // 「virtual copy ctor」\n    virtual std::ostream& print(std::ostream&) const = 0;\n};\nstruct Ping : Msg {\n    std::unique_ptr<Msg> clone() const override { return std::make_unique<Ping>(*this); }\n    std::ostream& print(std::ostream& o) const override { return o << \"ping\"; }\n};\n\n// 「virtual ctor」：依輸入決定建立哪種型別\nstd::unique_ptr<Msg> decode(std::istream& in);\n\n// non-member 看起來像 virtual：薄薄一層轉呼叫 virtual member\ninline std::ostream& operator<<(std::ostream& o, const Msg& m) { return m.print(o); }\n\n// 回傳原生指標時可用 covariant return type（Ping* clone()），智慧指標則不支援 covariance。\n"
            }
          ]
        },
        {
          "number": 26,
          "title": "限制物件的數量",
          "keywords": [
            "singleton",
            "object counting",
            "private constructor",
            "static object"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Scheduler {                          // 最多一個\npublic:\n    static Scheduler& instance() { static Scheduler s; return s; }\n    Scheduler(const Scheduler&) = delete;\nprivate:\n    Scheduler() = default;\n};\n\ntemplate <class T, std::size_t Max>        // 最多 N 個：可重用的計數基底\nclass Limited {\nprotected:\n    Limited() { if (count_ >= Max) throw std::runtime_error(\"too many\"); ++count_; }\n    Limited(const Limited&) : Limited() {} // Pitfall：copy 也要計數\n    ~Limited() { --count_; }\nprivate:\n    inline static std::size_t count_ = 0;  // 每個 T 各有一份；多執行緒需改 atomic\n};\nclass DmaChannel : private Limited<DmaChannel, 4> {};\n\n// Pitfall：計數會把「derived 的 base 部分」與「被包含的成員」都算進去，\n//   private ctor 可避免 class 被繼承或嵌入。\n"
            }
          ]
        },
        {
          "number": 27,
          "title": "要求或禁止物件產生於 heap",
          "keywords": [
            "heap-based object",
            "private destructor",
            "operator new",
            "abstract mixin"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class HeapOnly {\npublic:\n    static std::unique_ptr<HeapOnly, void (*)(HeapOnly*)> make() {\n        return {new HeapOnly, [](HeapOnly* p) { p->destroy(); }};\n    }\n    void destroy() { delete this; }\nprivate:\n    HeapOnly() = default;\n    ~HeapOnly() = default;       // private dtor：stack 物件無法自動解構 -> 編譯失敗\n};\n// HeapOnly h;                   // 錯誤。若要允許繼承，dtor 改成 protected\n\nclass StackOnly {\npublic:\n    static void* operator new(std::size_t) = delete;\n    static void* operator new[](std::size_t) = delete;\n};\n// auto* p = new StackOnly;      // 錯誤\nstruct Holder { StackOnly s; };\nauto* h = new Holder;            // Pitfall：擋不住，成員仍跟著 Holder 進了 heap\n\n// 討論：沒有可攜的方法判斷「某位址是否在 heap」，別靠比較位址高低。\n"
            }
          ]
        },
        {
          "number": 28,
          "title": "智慧指標的設計議題",
          "keywords": [
            "smart pointer",
            "dereferencing",
            "ownership",
            "member template",
            "dumb pointer"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class T>\nclass Owner {\npublic:\n    explicit Owner(T* p = nullptr) noexcept : p_(p) {}\n    ~Owner() { delete p_; }\n    Owner(Owner&& o) noexcept : p_(std::exchange(o.p_, nullptr)) {}   // 轉移所有權\n    Owner& operator=(Owner&& o) noexcept {\n        if (this != &o) { delete p_; p_ = std::exchange(o.p_, nullptr); }\n        return *this;\n    }\n    T& operator*() const { return *p_; }           // 回傳 reference 才保有多型\n    T* operator->() const noexcept { return p_; }\n    explicit operator bool() const noexcept { return p_ != nullptr; }  // explicit 防止誤比較\nprivate:\n    T* p_;\n};\n\n// 設計時要回答：複製代表什麼？如何測試 null？要不要隱式轉成原生指標？\n//   最後一題通常答「不要」：delete smart; 竟然會編過，接著 double delete。\n// Pitfall：auto_ptr 用「複製」語法做轉移，傳進函式就默默失去所有權，因此被 unique_ptr 取代。\n// 實務上直接用 std::unique_ptr / shared_ptr，自己寫是為了理解。\n"
            }
          ]
        },
        {
          "number": 29,
          "title": "Reference counting",
          "keywords": [
            "reference counting",
            "copy-on-write",
            "shareability",
            "intrusive"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class RcText {\n    struct Rep {\n        int refs = 1;\n        std::string s;\n        explicit Rep(std::string t) : s(std::move(t)) {}\n    };\n    Rep* r_;\n    void drop() { if (--r_->refs == 0) delete r_; }\npublic:\n    explicit RcText(std::string s) : r_(new Rep(std::move(s))) {}\n    RcText(const RcText& o) : r_(o.r_) { ++r_->refs; }      // 複製只加計數\n    RcText& operator=(const RcText& o) {\n        ++o.r_->refs;                                       // 先加後減：自我賦值也安全\n        drop();\n        r_ = o.r_;\n        return *this;\n    }\n    ~RcText() { drop(); }\n\n    char at(std::size_t i) const { return r_->s[i]; }\n    void set(std::size_t i, char c) {                       // 寫入前先分家\n        if (r_->refs > 1) { Rep* n = new Rep(r_->s); --r_->refs; r_ = n; }\n        r_->s[i] = c;\n    }\n};\n// Pitfall：若提供 char& operator[]，外部可留住 reference，之後的共享就會被偷改。\n// Pitfall：多執行緒下計數要 atomic；atomic 成本正是 std::string 放棄 COW 的原因之一。\n// 適用：許多物件共享少數內容，且內容建立昂貴。\n"
            }
          ]
        },
        {
          "number": 30,
          "title": "Proxy class",
          "keywords": [
            "proxy class",
            "operator[]",
            "lvalue",
            "rvalue",
            "two-dimensional array"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Bits {\n    std::vector<std::uint8_t> b_;\npublic:\n    explicit Bits(std::size_t n) : b_((n + 7) / 8) {}\n\n    class Ref {                                   // 代表「某一個 bit」，因為沒有 bit& 這種東西\n        std::uint8_t& byte_; int i_;\n    public:\n        Ref(std::uint8_t& b, int i) : byte_(b), i_(i) {}\n        operator bool() const { return byte_ >> i_ & 1; }          // 當右值：讀\n        Ref& operator=(bool v) {                                   // 當左值：寫\n            byte_ = v ? byte_ | (1 << i_) : byte_ & ~(1 << i_);\n            return *this;\n        }\n        Ref& operator=(const Ref& o) { return *this = bool(o); }   // x[0] = x[1] 也要正確\n    };\n    Ref operator[](std::size_t i) { return Ref(b_[i / 8], i % 8); }\n};\n\nBits x(16);\nx[3] = true;        // 寫\nbool v = x[3];      // 讀\nauto r = x[3];      // Pitfall：r 是 Ref，不是 bool；x 死後 r 就懸空（Modern Item 6）\n// 用途：區分讀寫、多維陣列 m[i][j]、延遲運算。\n// 限制：proxy 不是真的 T&，取址、+=、傳給 T& 參數都要另外支援或根本不行。\n"
            }
          ]
        },
        {
          "number": 31,
          "title": "依多個物件的型別決定行為（double dispatch）",
          "keywords": [
            "double dispatch",
            "multimethod",
            "visitor",
            "RTTI",
            "virtual function table"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// virtual 只看一個物件的動態型別；「A 與 B 互動」需要看兩個\n\n// 作法 1：兩次 virtual\nstruct Circle; struct Box;\nstruct Body {\n    virtual ~Body() = default;\n    virtual bool hit(const Body& o) const = 0;\n    virtual bool hitWith(const Circle&) const = 0;\n    virtual bool hitWith(const Box&) const = 0;\n};\nstruct Circle : Body {\n    bool hit(const Body& o) const override { return o.hitWith(*this); }  // 第二次分派\n    bool hitWith(const Circle&) const override;\n    bool hitWith(const Box&) const override;\n};\n// 缺點：新增一種 Body，所有 class 都要改並重新編譯\n\n// 作法 2：以型別配對查表，class 本身不必知道彼此\nusing Key = std::pair<std::type_index, std::type_index>;\nstd::map<Key, std::function<bool(const Body&, const Body&)>> table;\nbool collide(const Body& a, const Body& b) {\n    auto it = table.find({typeid(a), typeid(b)});\n    if (it == table.end()) throw std::logic_error(\"no handler\");\n    return it->second(a, b);\n}\n// Pitfall：查表不考慮繼承，derived 找不到 base 的項目；(a,b) 與 (b,a) 要各自處理。\n\n// 作法 3（現代）：型別集合固定時，用 std::variant\nusing Shape = std::variant<Round, Rect>;\nbool collide(const Shape& a, const Shape& b) {\n    return std::visit([](const auto& x, const auto& y) { return test(x, y); }, a, b);\n}   // 少寫任何一種組合就編譯失敗\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch05-技術.md"
    },
    {
      "id": "more-effective-cpp/ch06",
      "book": "more-effective-cpp",
      "number": 6,
      "title": "雜項討論",
      "first": 32,
      "last": 35,
      "intro": [],
      "items": [
        {
          "number": 32,
          "title": "以未來式思維設計程式",
          "keywords": [
            "future tense",
            "extensibility",
            "portability",
            "maintainability"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 假設事情會變：新增型別、換平台、由別人維護。把限制寫進程式碼，而不是註解。\n\nclass Token final {                          // 「請勿繼承」-> final\npublic:\n    Token(const Token&) = delete;            // 「請勿複製」-> delete\n    Token& operator=(const Token&) = delete;\n};\n\nstatic_assert(sizeof(void*) == 8, \"64-bit only\");   // 「僅支援 64-bit」-> static_assert\n\nenum class Mode { Fast, Safe };\nint cost(Mode m) {\n    switch (m) {                             // 不寫 default：新增 enumerator 時 -Wswitch 會提醒\n        case Mode::Fast: return 1;\n        case Mode::Safe: return 3;\n    }\n    throw std::logic_error(\"bad mode\");\n}\n// 平衡：未來式思維是「別堵死改變」，不是預先實作沒人要的功能。\n"
            }
          ]
        },
        {
          "number": 33,
          "title": "讓非尾端的 class 成為 abstract",
          "keywords": [
            "abstract class",
            "concrete class",
            "partial assignment",
            "leaf class"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 問題：具體 class 繼承具體 class，透過 base 賦值只改到一部分\nstruct Pump      { int flow; };\nstruct SmartPump : Pump { int firmware; };\nvoid copyTo(Pump& dst, const Pump& src) { dst = src; }   // SmartPump 只有 flow 被改\n\n// 對策：共同部分抽成 abstract base，具體 class 都放在葉端\nclass PumpBase {\npublic:\n    virtual ~PumpBase() = 0;\nprotected:\n    PumpBase() = default;\n    PumpBase(const PumpBase&) = default;\n    PumpBase& operator=(const PumpBase&) = default;   // protected：外部不能透過 base 賦值\nprivate:\n    int flow_ = 0;\n};\ninline PumpBase::~PumpBase() = default;\n\nclass BasicPump final : public PumpBase {};\nclass SmartPump2 final : public PumpBase { int firmware_ = 0; };\n\nBasicPump a, b;\na = b;                         // 同型別 OK\n// PumpBase& r = a; r = b;     // 編譯失敗，正確\n\n// 時機：發現需要從具體 class 衍生時，通常就代表藏著一個該抽出來的抽象概念。\n// 若 base 來自無法修改的程式庫：改用複合，或接受限制。\n"
            }
          ]
        },
        {
          "number": 34,
          "title": "在同一個程式中混用 C++ 與 C",
          "keywords": [
            "extern \"C\"",
            "name mangling",
            "static initialization",
            "data structure compatibility"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// codec.h：C 與 C++ 都能 include\n#ifdef __cplusplus\nextern \"C\" {                        // 關閉 name mangling\n#endif\nint codec_open(const char* path);\nvoid codec_close(int h);\n#ifdef __cplusplus\n}\n#endif\n\n// 給 C 呼叫的 C++ 函式：例外不可越過語言邊界\nextern \"C\" int api_run(const char* cfg) noexcept {\n    try { run(cfg); return 0; }\n    catch (...) { return -1; }\n}\n\n// 檢查清單：\n//   1. 兩邊編譯器的 ABI 相容\n//   2. main 最好由 C++ 編譯，確保 static 物件正確初始化\n//   3. new 配 delete、malloc 配 free，不可交叉（Pitfall：strdup 的結果要 free）\n//   4. 傳遞的 struct 要是 standard-layout；加 virtual 函式就不相容\nstatic_assert(std::is_standard_layout_v<Header>);\n// extern \"C\" 的函式不能依參數重載：名稱只有一個。\n"
            }
          ]
        },
        {
          "number": 35,
          "title": "熟悉語言標準",
          "keywords": [
            "language standard",
            "STL",
            "iterator",
            "algorithm",
            "namespace std"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 原書寫於 1996 年，重點是跟上當時即將定案的標準。今天對應的提醒：\n//   C++11  move、lambda、auto、智慧指標、thread 與 memory model\n//   C++14  generic lambda、make_unique\n//   C++17  optional / variant / string_view、structured binding、if constexpr\n//   C++20  concepts、ranges、coroutines、modules、jthread\n//   C++23  expected、print、deducing this\n\n#if __has_include(<expected>)\n#include <expected>                 // 偵測 header\n#endif\n#if defined(__cpp_concepts)         // feature-test macro，比檢查編譯器版本可靠\n#endif\n\n// 標準庫設計觀念：容器、iterator、演算法三者分離\nstd::vector<int> v{3, 1, 2};\nstd::sort(v.begin(), v.end());      // 任何符合 iterator 要求的型別都能用\n// Pitfall：std::list 的 iterator 不是 random access，不能用 std::sort，要用 list::sort。\n"
            }
          ]
        }
      ],
      "path": "notes/more-effective-cpp/ch06-雜項討論.md"
    },
    {
      "id": "effective-modern-cpp/ch01",
      "book": "effective-modern-cpp",
      "number": 1,
      "title": "型別推導",
      "first": 1,
      "last": 4,
      "intro": [
        "範例與註解皆為原創，item 編號對齊原書，方便對照。"
      ],
      "items": [
        {
          "number": 1,
          "title": "template 型別推導",
          "keywords": [
            "template type deduction",
            "ParamType",
            "array-to-pointer decay",
            "forwarding reference"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int n = 0; const int cn = n; const int& rn = n;\n\n// 情況 1：參數是 T& / const T&（不是 forwarding reference）\ntemplate <class T> void byRef(T& p);\nbyRef(n);    // T = int\nbyRef(cn);   // T = const int：const 保留，所以不會被偷改\nbyRef(rn);   // T = const int：引數的 reference 先被忽略\n\n// 情況 2：forwarding reference T&&\ntemplate <class T> void fwd(T&& p);\nfwd(cn);     // 左值 -> T = const int&，p = const int&\nfwd(42);     // 右值 -> T = int，p = int&&\n\n// 情況 3：by value，拿到的是獨立副本\ntemplate <class T> void byVal(T p);\nbyVal(rn);   // T = int：reference 與頂層 const 都去掉\nconst char* const msg = \"hi\";\nbyVal(msg);  // T = const char*：只去掉指標自己的 const，所指內容的 const 保留\n\n// 陣列與函式：by value 會退化成指標，by reference 則保留原貌\ntemplate <class T, std::size_t N>\nconstexpr std::size_t len(const T (&)[N]) noexcept { return N; }\ndouble samples[12];\nstatic_assert(len(samples) == 12);\n"
            }
          ]
        },
        {
          "number": 2,
          "title": "auto 型別推導",
          "keywords": [
            "auto type deduction",
            "std::initializer_list",
            "braced initializer"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto a = 5;            // auto 就相當於 T：int\nconst auto& b = a;     // const int&\nauto&& c = a;          // 左值 -> int&\nauto&& d = 5;          // 右值 -> int&&\n\n// 唯一差異：大括號\nauto e = {1, 2, 3};    // std::initializer_list<int>\nauto f{1};             // int（C++17 規則 N3922；更早的編譯器可能是 initializer_list）\n\ntemplate <class T> void take(T);\n// take({1, 2, 3});    // 編譯失敗：template 不推導大括號\ntemplate <class T> void takeList(std::initializer_list<T>);\ntakeList({1, 2, 3});   // OK\n\n// Pitfall：函式回傳型別與 lambda 參數的 auto 用的是 template 規則\n// auto make() { return {1, 2}; }   // 編譯失敗\n"
            }
          ]
        },
        {
          "number": 3,
          "title": "decltype",
          "keywords": [
            "decltype",
            "decltype(auto)",
            "trailing return type",
            "lvalue expression"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "const int k = 0;             // decltype(k)      -> const int\nstd::vector<int> v(4);       // decltype(v[0])   -> int&\n// 名稱：原樣回報宣告型別；其他左值運算式：回報 T&\n\ntemplate <class C, class I>\ndecltype(auto) fetch(C&& c, I i) {        // 原樣保留 operator[] 的回傳型別\n    return std::forward<C>(c)[i];\n}\nfetch(v, 1) = 9;                          // 若回傳 auto，會去掉 &，這行就編不過\n\ndecltype(auto) ok()  { int x = 0; return x; }     // int\n// decltype(auto) bad() { int x = 0; return (x); } // int&：多一層括號就變左值運算式 -> 懸空\n// Pitfall：decltype(auto) 的 return 不要隨手加括號\n"
            }
          ]
        },
        {
          "number": 4,
          "title": "如何查看推導出的型別",
          "keywords": [
            "typeid",
            "std::type_info",
            "Boost.TypeIndex",
            "compiler diagnostics"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 1. IDE 提示：簡單型別夠用，複雜時可能不準\n\n// 2. 編譯錯誤：故意使用未定義的 template，錯誤訊息會寫出型別\ntemplate <class T> struct Show;\nauto x = std::cref(n);\n// Show<decltype(x)> s;       // error: ... Show<std::reference_wrapper<const int>>\n\n// 3. 執行期：typeid(x).name() 會去掉 reference 與頂層 const，而且名稱可能經過 mangling\ntemplate <class T>\nvoid dump(const T&) {\n    std::cout << typeid(T).name() << '\\n';\n    std::cout << boost::typeindex::type_id_with_cvr<T>().pretty_name() << '\\n';  // 較準確\n}\n// 4. 直接驗證自己的猜想：\nstatic_assert(std::is_same_v<decltype(x), std::reference_wrapper<const int>>);\n// 觀念：工具是輔助，推導規則還是要懂。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch01-型別推導.md"
    },
    {
      "id": "effective-modern-cpp/ch02",
      "book": "effective-modern-cpp",
      "number": 2,
      "title": "auto",
      "first": 5,
      "last": 6,
      "intro": [],
      "items": [
        {
          "number": 5,
          "title": "優先使用 auto",
          "keywords": [
            "auto",
            "closure",
            "std::function",
            "type mismatch",
            "uninitialized variable"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int raw;                     // 可能忘了初始化\n// auto raw2;                // 編譯失敗：auto 強制要有初值\n\nstd::map<std::string, int> hits;\nfor (const std::pair<std::string, int>& kv : hits) {}\n// Pitfall：元素其實是 pair<const std::string, int>，型別不符 -> 每圈都建立暫時副本\nfor (const auto& kv : hits) {}            // 正確，無複製\n\nstd::vector<int> v;\nunsigned sz1 = v.size();                  // 64-bit 平台可能截斷\nauto sz2 = v.size();                      // 正確的 size_type\n\nauto less = [](const auto& a, const auto& b) { return a.prio < b.prio; };\nstd::function<bool(const Job&, const Job&)> less2 = less;\n// auto 存的是 closure 本身；std::function 可能配置 heap，且呼叫較難 inline\n\n// 取捨：型別對理解很重要時，明寫型別也完全合理。變數名稱要取得夠清楚。\n"
            }
          ]
        },
        {
          "number": 6,
          "title": "auto 推導出非預期型別時，明確指定",
          "keywords": [
            "proxy class",
            "std::vector<bool>",
            "expression template",
            "static_cast"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<bool> flags();\n\nauto ready = flags()[2];\n// Pitfall：型別是 vector<bool>::reference（proxy）。flags() 的暫時物件在分號後消滅\n//          -> proxy 可能內含懸空指標，之後使用即 UB\n\nauto ready2 = static_cast<bool>(flags()[2]);   // 寫出想要的型別\nbool ready3 = flags()[2];                      // 或直接明寫\n\n// 同類陷阱：expression template\nauto sum = m1 + m2;            // 可能是記著 m1、m2 reference 的運算式物件，不是矩陣\nMatrix sum2 = m1 + m2;         // 真正求值\n\n// 也可用來表明「我是故意縮減精度」\nauto gain = static_cast<float>(computeGain());   // double -> float\n// 如何發現 proxy：看文件或 header 裡 operator[] / operator+ 的回傳型別。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch02-auto.md"
    },
    {
      "id": "effective-modern-cpp/ch03",
      "book": "effective-modern-cpp",
      "number": 3,
      "title": "邁向現代 C++",
      "first": 7,
      "last": 17,
      "intro": [],
      "items": [
        {
          "number": 7,
          "title": "區分 () 與 {} 初始化",
          "keywords": [
            "braced initialization",
            "uniform initialization",
            "narrowing conversion",
            "most vexing parse",
            "std::initializer_list"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "double d = 3.7;\nint a(d);                // 靜靜截斷\n// int b{d};             // 編譯失敗：{} 禁止 narrowing\n\n// Timer t();            // Pitfall：這是「函式宣告」（most vexing parse）\nTimer t{};               // 確實是物件\n\nstd::vector<int> v1(5, 1);   // 5 個 1\nstd::vector<int> v2{5, 1};   // 兩個元素：5 和 1\n\nstruct Opt {\n    Opt(int, bool);\n    Opt(std::initializer_list<double>);\n};\nOpt o1(1, true);         // 第一個 ctor\n// Opt o2{1, true};      // 強烈偏好 initializer_list 版；int / bool 引數轉 double：\n                         //   常數值可精確表示時允許，bool -> double 則算 narrowing -> 報錯\nOpt o3{};                // 空大括號 = default ctor（此例沒有，於是用空 list）\n\n// Pitfall：替既有 class 新增 initializer_list ctor，可能改變所有 {} 呼叫端的意義。\n// template 作者的難題：T obj(args...) 還是 T obj{args...}？make_unique 選 ()，並寫進文件。\n"
            }
          ]
        },
        {
          "number": 8,
          "title": "用 nullptr，不用 0 或 NULL",
          "keywords": [
            "nullptr",
            "std::nullptr_t",
            "NULL",
            "overload resolution"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void route(int id);\nvoid route(void* ctx);\n\nroute(0);            // int 版\n// route(NULL);      // 視實作而定：int 版或歧義，反正不會是你想要的\nroute(nullptr);      // void* 版\n\ntemplate <class F, class P>\nauto locked(std::mutex& m, F f, P p) { std::lock_guard<std::mutex> g(m); return f(p); }\nint open(std::shared_ptr<Cfg>);\n// locked(m, open, 0);     // P 推導成 int，int 變數不能轉成 shared_ptr -> 編譯失敗\nlocked(m, open, nullptr);  // P = std::nullptr_t -> OK\n"
            }
          ]
        },
        {
          "number": 9,
          "title": "優先使用 alias declaration",
          "keywords": [
            "alias declaration",
            "alias template",
            "typedef",
            "type traits",
            "dependent type"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "typedef void (*OnDone1)(int, const std::string&);   // 名字藏在中間\nusing OnDone2 = void (*)(int, const std::string&);  // 好讀\n\ntemplate <class T>\nusing PoolVec = std::vector<T, PoolAlloc<T>>;       // using 可以是 template，typedef 不行\n\ntemplate <class T> struct PoolVecOld { typedef std::vector<T, PoolAlloc<T>> type; };\ntemplate <class T> struct Holder {\n    PoolVec<T> a;                          // 不需 typename\n    typename PoolVecOld<T>::type b;        // 相依型別，必須加 typename\n};\n// 標準庫也跟進：typename std::remove_const<T>::type -> std::remove_const_t<T>（C++14）\n"
            }
          ]
        },
        {
          "number": 10,
          "title": "優先使用 scoped enum",
          "keywords": [
            "scoped enum",
            "unscoped enum",
            "enum class",
            "underlying type",
            "forward declaration"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "enum Level { low, high };            // low / high 外洩到外圍 scope\n// int low = 0;                      // 名稱衝突\n\nenum class Power : std::uint8_t { low, high };   // 不外洩；可指定底層型別；可前置宣告\nenum class State;                    // 預設底層型別是 int，所以能直接前置宣告\n\n// if (Power::low < 3.5) {}          // 編譯失敗：不會隱式轉成數字\nauto raw = static_cast<std::uint8_t>(Power::high);   // 需要時明確轉換\n\n// unscoped 較方便的場合：當 tuple 欄位索引\nenum Field { kName, kAge };\nstd::get<kName>(rec);\ntemplate <class E>\nconstexpr auto toU(E e) noexcept { return static_cast<std::underlying_type_t<E>>(e); }\nstd::get<toU(FieldC::name)>(rec);    // scoped 的寫法；C++23 有 std::to_underlying\n"
            }
          ]
        },
        {
          "number": 11,
          "title": "用 deleted function，不用未定義的 private",
          "keywords": [
            "deleted function",
            "= delete",
            "overload resolution",
            "template instantiation"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Lease {\npublic:\n    Lease(const Lease&) = delete;              // 慣例放 public：錯誤訊息較清楚\n    Lease& operator=(const Lease&) = delete;\n};\n\nbool isPrime(int n);\nbool isPrime(double) = delete;                 // 任何函式都能 delete：擋掉 isPrime(3.5)，float 也會走到這裡\nbool isPrime(bool) = delete;\nbool isPrime(char) = delete;\n\ntemplate <class T> void store(T* p);\ntemplate <> void store<void>(void*) = delete;  // 擋掉特定具現化\ntemplate <> void store<char>(char*) = delete;\n// private 技巧做不到這點：member template 的特化不能有不同的存取權限。\n// 補充：deleted 函式仍參與 overload resolution，被選中才報錯，這正是它有效的原因。\n"
            }
          ]
        },
        {
          "number": 12,
          "title": "覆寫函式要加 override",
          "keywords": [
            "override",
            "final",
            "reference qualifier",
            "contextual keyword"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Node {\n    virtual ~Node() = default;\n    virtual void visit(int) const;\n    virtual void mark() &;\n    void close();                              // 不是 virtual\n};\nstruct Leaf : Node {\n    // void visit(int) override;               // 少 const -> 報錯；沒寫 override 就靜靜變成新函式\n    // void mark() && override;                // reference qualifier 不同 -> 報錯\n    // void close() override;                  // base 非 virtual -> 報錯\n    void visit(int) const override;            // 正確\n};\n// 覆寫條件：名稱、參數、constness、ref-qualifier 都相同，回傳型別與例外規格相容\n\nclass Packet {                                 // ref-qualifier 的用途\n    std::vector<char> d_;\npublic:\n    std::vector<char>& data() & { return d_; }\n    std::vector<char> data() && { return std::move(d_); }   // 暫時物件：直接搬走\n};\n// override 與 final 是 contextual keyword，舊程式拿來當識別字仍合法。\n"
            }
          ]
        },
        {
          "number": 13,
          "title": "優先使用 const_iterator",
          "keywords": [
            "const_iterator",
            "cbegin",
            "cend",
            "non-member function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<int> v{1, 3, 5};\nauto it = std::find(v.cbegin(), v.cend(), 3);  // C++11：取得 const_iterator 很容易\nv.insert(it, 2);                               // insert / erase 也都接受 const_iterator\n\ntemplate <class C, class T>\nvoid insertBefore(C& c, const T& target, const T& val) {\n    using std::cbegin; using std::cend;        // non-member 版：陣列與第三方容器也支援（C++14）\n    c.insert(std::find(cbegin(c), cend(c), target), val);\n}\n// C++98 的 const_iterator 難取得又不能用於 insert，所以當年常被放棄。\n"
            }
          ]
        },
        {
          "number": 14,
          "title": "不會丟例外就標 noexcept",
          "keywords": [
            "noexcept",
            "move_if_noexcept",
            "strong guarantee",
            "wide contract",
            "narrow contract"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Chunk {\n    std::unique_ptr<char[]> p_;\npublic:\n    Chunk(Chunk&&) noexcept = default;\n    Chunk(const Chunk&);\n};\nstd::vector<Chunk> v;\nv.push_back(makeChunk());\n// 擴容時 vector 要維持 strong guarantee：move ctor 是 noexcept 才敢用 move，否則退回 copy\n//   Pitfall：忘了 noexcept，效能默默變差，沒有任何錯誤\n\nvoid swapAll(Chunk& a, Chunk& b) noexcept(noexcept(swap(a, b)));   // 條件式\n\n// noexcept 是介面的一部分：之後拿掉會破壞呼叫端，所以要有長期把握才加。\n// 多數函式是 exception-neutral（自己不丟，但讓下層的例外通過），這種不該標。\n// wide contract（無前置條件）適合標；narrow contract 有人會刻意不標，好在測試時丟例外回報違規。\n"
            }
          ]
        },
        {
          "number": 15,
          "title": "能用 constexpr 就用",
          "keywords": [
            "constexpr",
            "compile-time constant",
            "literal type",
            "integral constant expression"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "constexpr int kRows = 4;                        // constexpr 物件：編譯期已知的 const\nstd::array<int, kRows * 8> table;\nconst int sz = runtimeValue();                  // const 不一定編譯期已知\n// std::array<int, sz> bad;                     // 編譯失敗\n\nconstexpr int ipow(int b, unsigned e) {         // C++14 起可用迴圈\n    int r = 1;\n    while (e--) r *= b;\n    return r;\n}\nstd::array<int, ipow(3, 4)> cells;              // 編譯期計算\nint x = ipow(readInt(), 2);                     // 引數執行期才知道，就當普通函式用\n\nclass Hz {                                      // 自訂型別也能成為 literal type\n    double v_;\npublic:\n    constexpr explicit Hz(double v) : v_(v) {}\n    constexpr double period() const { return 1.0 / v_; }\n};\nconstexpr Hz clk(50);\nstatic_assert(clk.period() == 0.02);\n// Pitfall：constexpr 函式不保證在編譯期執行；要強制可用 constexpr 變數接，或 C++20 consteval。\n// Pitfall：constexpr 也是介面承諾，日後加入 I/O 就得移除。\n"
            }
          ]
        },
        {
          "number": 16,
          "title": "讓 const 成員函式 thread-safe",
          "keywords": [
            "const member function",
            "thread safety",
            "mutable",
            "std::mutex",
            "std::atomic"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Route {\npublic:\n    double length() const {                  // 邏輯上唯讀，使用者會放心並行呼叫\n        std::lock_guard<std::mutex> g(m_);   // 所以快取必須同步\n        if (!valid_) { len_ = compute(); valid_ = true; }\n        return len_;\n    }\nprivate:\n    double compute() const;\n    mutable std::mutex m_;                   // 副作用：class 變成不可複製、不可移動\n    mutable double len_ = 0;\n    mutable bool valid_ = false;\n};\n\nclass Probe {\n    mutable std::atomic<unsigned> calls_{0};\npublic:\n    int read() const { calls_.fetch_add(1, std::memory_order_relaxed); return sample(); }\n    int sample() const;\n};\n// 單一變數 -> atomic 通常較便宜\n// Pitfall：兩個以上相關變數（len_ + valid_）各用 atomic 不夠，先設哪個都有空窗，必須用 mutex。\n"
            }
          ]
        },
        {
          "number": 17,
          "title": "了解特殊成員函式的產生規則",
          "keywords": [
            "special member functions",
            "Rule of Three",
            "move constructor",
            "= default"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// move 操作只在「沒有宣告 copy 操作、move 操作、destructor」時才自動產生\n// 宣告任一 move 操作 -> 另一個 move 不產生，copy 操作被 delete\n// 宣告 destructor 或 copy -> copy 仍會產生，但已 deprecated\n\nclass Trace {\n    std::map<int, std::string> big_;\npublic:\n    ~Trace() { logEnd(); }        // Pitfall：只為了加一行 log，move 就消失了\n};\nTrace a;\nTrace b = std::move(a);           // 編得過，但實際上是昂貴的 copy\n\nclass Trace2 {                    // 對策：明確要回來\npublic:\n    ~Trace2() { logEnd(); }\n    Trace2(Trace2&&) = default;\n    Trace2& operator=(Trace2&&) = default;\n    Trace2(const Trace2&) = default;\n    Trace2& operator=(const Trace2&) = default;\n};\n// Rule of Three -> 現代是 Rule of Five；最理想是 Rule of Zero：成員都自己管好，什麼都不寫。\n// 補充：member function template 永遠不會抑制特殊成員函式的產生。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch03-邁向現代C++.md"
    },
    {
      "id": "effective-modern-cpp/ch04",
      "book": "effective-modern-cpp",
      "number": 4,
      "title": "智慧指標",
      "first": 18,
      "last": 22,
      "intro": [],
      "items": [
        {
          "number": 18,
          "title": "獨占所有權用 unique_ptr",
          "keywords": [
            "std::unique_ptr",
            "exclusive ownership",
            "custom deleter",
            "factory function"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "struct Backend { virtual ~Backend() = default; };\nstruct FileBackend : Backend {}; struct MemBackend : Backend {};\n\nstd::unique_ptr<Backend> open(bool persistent) {      // factory 的理想回傳型別\n    if (persistent) return std::make_unique<FileBackend>();\n    return std::make_unique<MemBackend>();\n}\nstd::shared_ptr<Backend> shared = open(true);         // 需要時可輕易升級成 shared_ptr\n\nauto closer = [](std::FILE* f) { if (f) std::fclose(f); };\nstd::unique_ptr<std::FILE, decltype(closer)> fp(std::fopen(\"a.log\", \"w\"), closer);\n\nstatic_assert(sizeof(std::unique_ptr<int>) == sizeof(int*));   // 主流實作成立：零額外成本\n// deleter 是型別的一部分：無狀態 lambda 通常不增加大小；函式指標會多一個指標大小\n// 只能 move 不能 copy；reset() 才能接手原生指標，p = new T 編不過\n// Pitfall：透過 base 指標刪除時，base 仍需要 virtual destructor。\n"
            }
          ]
        },
        {
          "number": 19,
          "title": "共享所有權用 shared_ptr",
          "keywords": [
            "std::shared_ptr",
            "reference count",
            "control block",
            "enable_shared_from_this"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto a = std::make_shared<Session>();\nauto b = a;                       // 計數 +1：atomic 操作，有成本\nauto c = std::move(a);            // move 不動計數，較快\n\n// 大小通常是兩個指標：物件 + control block（強計數、弱計數、deleter、allocator）\nstd::shared_ptr<Conn> p1(new Conn, [](Conn* x) { x->bye(); delete x; });\nstd::shared_ptr<Conn> p2(new Conn);\np1 = p2;                          // deleter 不同仍是同一型別（與 unique_ptr 不同）\n\nConn* raw = new Conn;\nstd::shared_ptr<Conn> s1(raw);\n// std::shared_ptr<Conn> s2(raw); // Pitfall：第二個 control block -> double delete\n\nclass Client : public std::enable_shared_from_this<Client> {\npublic:\n    static std::shared_ptr<Client> create() { return std::shared_ptr<Client>(new Client); }\n    void start(Loop& l) { l.add(shared_from_this()); }   // 不可寫 shared_ptr<Client>(this)\nprivate:\n    Client() = default;           // 確保一定由 shared_ptr 管理，否則 shared_from_this 丟例外\n};\n// Pitfall：計數是 thread-safe，「所指物件」與「同一個 shared_ptr 變數」都不是。\n"
            }
          ]
        },
        {
          "number": 20,
          "title": "可能懸空的觀察用 weak_ptr",
          "keywords": [
            "std::weak_ptr",
            "dangling",
            "lock()",
            "expired()",
            "cache",
            "observer"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto s = std::make_shared<int>(5);\nstd::weak_ptr<int> w = s;                 // 不影響強計數\ns.reset();\n// if (!w.expired()) use(*w.lock());      // Pitfall：檢查與使用之間有 race\nif (auto p = w.lock()) use(*p);           // 原子地「檢查 + 取得」，失敗為 nullptr\n\nstd::shared_ptr<const Tile> loadTile(int id) {        // 用途 1：快取不延長壽命\n    static std::unordered_map<int, std::weak_ptr<const Tile>> cache;\n    if (auto hit = cache[id].lock()) return hit;\n    auto t = std::make_shared<const Tile>(id);\n    cache[id] = t;                        // Pitfall：過期的項目要另外清理\n    return t;\n}\n\nstruct Child;                                         // 用途 2：打破循環\nstruct Parent { std::shared_ptr<Child> kid; };\nstruct Child  { std::weak_ptr<Parent> up; };\n// 用途 3：observer 清單，通知前先確認對方還活著\n"
            }
          ]
        },
        {
          "number": 21,
          "title": "優先使用 make 函式",
          "keywords": [
            "std::make_unique",
            "std::make_shared",
            "exception safety",
            "control block"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto u = std::make_unique<Codec>(48000);\nauto s = std::make_shared<Codec>(48000);\n// 好處：型別只寫一次；例外安全；make_shared 把物件與 control block 一次配置，cache 友善\n\n// 不能或不該用 make 的情況：\nstd::unique_ptr<Codec, void (*)(Codec*)> a(new Codec(8000), codecFree);  // 1. 自訂 deleter\n\nauto v1 = std::make_shared<std::vector<int>>(3, 7);     // 2. make 用 ()：三個 7\nstd::initializer_list<int> il = {3, 7};                 //    想用 {}：先建 initializer_list\nauto v2 = std::make_shared<std::vector<int>>(il);\n\n// 3. 大物件 + 長壽的 weak_ptr：\n//    make_shared 只有一塊記憶體，最後一個 weak_ptr 消失前整塊都不能歸還\n//    （destructor 仍準時執行，只是記憶體晚還）\n// 4. class 有自訂 operator new / delete：make_shared 配置的大小不等於 sizeof(T)\n\n// 不能用 make 時：new 放在獨立敘述，再 std::move 傳進函式\n"
            }
          ]
        },
        {
          "number": 22,
          "title": "Pimpl 配 unique_ptr 時，特殊成員函式定義在 .cpp",
          "keywords": [
            "Pimpl Idiom",
            "incomplete type",
            "std::unique_ptr",
            "special member functions"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// --- engine.h ---\nclass Engine {\npublic:\n    Engine();\n    ~Engine();                              // 只宣告\n    Engine(Engine&&) noexcept;              // 只宣告\n    Engine& operator=(Engine&&) noexcept;\nprivate:\n    struct Impl;\n    std::unique_ptr<Impl> p_;\n};\n\n// --- engine.cpp ---\nstruct Engine::Impl { std::vector<Part> parts; Solver solver; };\nEngine::Engine() : p_(std::make_unique<Impl>()) {}\nEngine::~Engine() = default;                // 到這裡 Impl 才是完整型別\nEngine::Engine(Engine&&) noexcept = default;\nEngine& Engine::operator=(Engine&&) noexcept = default;\n\n// Pitfall：header 裡讓編譯器自動產生 dtor\n//   -> default_delete 對 incomplete type 做 sizeof -> 使用端編譯失敗，訊息很難懂\n// 改用 shared_ptr 不會有此問題：deleter 不在型別裡，建構時就記下來了。\n//   但 pimpl 語意是獨占，unique_ptr 才合適。\n// 需要 copy 時自己寫深拷貝：Engine(const Engine& o) : p_(std::make_unique<Impl>(*o.p_)) {}\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch04-智慧指標.md"
    },
    {
      "id": "effective-modern-cpp/ch05",
      "book": "effective-modern-cpp",
      "number": 5,
      "title": "右值參考、move 與完美轉發",
      "first": 23,
      "last": 30,
      "intro": [],
      "items": [
        {
          "number": 23,
          "title": "std::move 與 std::forward 的本質",
          "keywords": [
            "std::move",
            "std::forward",
            "rvalue cast",
            "conditional cast"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class T>\nconstexpr std::remove_reference_t<T>&& myMove(T&& t) noexcept {\n    return static_cast<std::remove_reference_t<T>&&>(t);   // 只是轉型，不搬任何東西\n}\n\nclass Label {\n    std::string s_;\npublic:\n    explicit Label(const std::string s) : s_(std::move(s)) {}\n    // Pitfall：s 是 const -> 得到 const string&& -> 不符 move ctor，靜靜變成 copy\n};\n// 想搬走的東西就別宣告 const\n\ntemplate <class T>\nvoid relay(T&& x) { sink(std::forward<T>(x)); }  // 有條件轉型：原引數是右值才轉成右值\n// 具名的 x 本身永遠是左值，所以才需要 forward\n// 兩者在執行期都不產生程式碼\n"
            }
          ]
        },
        {
          "number": 24,
          "title": "區分 forwarding reference 與右值 reference",
          "keywords": [
            "universal reference",
            "forwarding reference",
            "rvalue reference",
            "type deduction"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void a(Packet&& p);                          // 右值 reference：沒有推導\nauto&& r = expr();                           // forwarding reference\ntemplate <class T> void b(T&& p);            // forwarding reference：形式恰為 T&& 且有推導\n\ntemplate <class T> void c(std::vector<T>&& p);  // 右值 reference：形式不是 T&&\ntemplate <class T> void d(const T&& p);         // 右值 reference：多了 const\n\ntemplate <class T>\nstruct Ring {\n    void push(T&& x);                        // 右值 reference：T 在 class 具現化時已定\n    template <class... A> void emplace(A&&... a);  // forwarding reference：A 在呼叫時推導\n};\n\nauto timed = [](auto&& f, auto&&... xs) {    // C++14 lambda 也可以\n    return std::forward<decltype(f)>(f)(std::forward<decltype(xs)>(xs)...);\n};\n"
            }
          ]
        },
        {
          "number": 25,
          "title": "右值 reference 用 move，forwarding reference 用 forward",
          "keywords": [
            "std::move",
            "std::forward",
            "RVO",
            "NRVO",
            "copy elision"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Job {\n    std::string name_;\npublic:\n    Job(Job&& o) noexcept : name_(std::move(o.name_)) {}        // 一定是右值 -> move\n\n    template <class T>\n    void rename(T&& n) { name_ = std::forward<T>(n); }          // 可能是左值 -> forward\n    // Pitfall：這裡若寫 std::move(n)，呼叫端的左值變數會被偷偷掏空\n};\n\ntemplate <class T>\nvoid record(T&& x) {\n    log(x);                        // 先當左值用\n    store(std::forward<T>(x));     // 最後一次使用才 forward\n}\n\nMatrix add(Matrix&& a, const Matrix& b) {\n    a += b;\n    return std::move(a);           // a 是右值 reference 參數，不適用 NRVO -> move 有幫助\n}                                  // （C++20 起直接 return a; 也會隱式 move）\nMatrix build() {\n    Matrix m;\n    return m;                      // local 變數：別加 move，否則反而擋掉 NRVO\n}\n"
            }
          ]
        },
        {
          "number": 26,
          "title": "避免對 forwarding reference 重載",
          "keywords": [
            "overloading",
            "universal reference",
            "perfect-forwarding constructor",
            "exact match"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<std::string> names;\ntemplate <class T> void add(T&& n) { names.emplace_back(std::forward<T>(n)); }\nvoid add(int idx) { names.push_back(lookup(idx)); }\n\nadd(\"bob\");       // OK\nadd(3);           // int 版\nshort i = 3;\nadd(i);           // Pitfall：T = short& 是完全吻合，勝過 short -> int 的 promotion\n                  //          -> 拿 short 去建構 string -> 編譯失敗\n\nclass User {\n    std::string n_;\npublic:\n    template <class T> explicit User(T&& n) : n_(std::forward<T>(n)) {}\n    User(const User&) = default;\n};\nUser u(\"amy\");\n// User copy(u);  // Pitfall：u 是 non-const 左值，template 版 User& 比 const User& 更吻合 -> 編譯失敗\n// derived 的 copy / move ctor 呼叫 base 時，也會誤中 template 版\n// 原因：forwarding reference 幾乎對任何型別都能產生完全吻合。\n"
            }
          ]
        },
        {
          "number": 27,
          "title": "取代重載 forwarding reference 的方法",
          "keywords": [
            "tag dispatch",
            "std::enable_if",
            "std::decay",
            "std::is_base_of",
            "SFINAE"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 1. 改名：addByName / addByIndex（ctor 不適用）\n// 2. 用 const T&：少一點效率，換來簡單\n// 3. by value + move（Item 41）\n\n// 4. tag dispatch\ntemplate <class T> void addImpl(T&& n, std::false_type) { names.emplace_back(std::forward<T>(n)); }\nvoid addImpl(int i, std::true_type) { names.push_back(lookup(i)); }\ntemplate <class T> void add(T&& x) {\n    addImpl(std::forward<T>(x), std::is_integral<std::remove_reference_t<T>>{});\n    // Pitfall：忘了 remove_reference，int& 不是 integral -> 分派錯誤\n}\n\n// 5. 限制 template 參與重載的條件（ctor 適用）\nclass User {\n    std::string n_;\npublic:\n    template <class T, class = std::enable_if_t<\n        !std::is_base_of_v<User, std::decay_t<T>> &&          // 讓 copy / move 與 derived 走正規版\n        std::is_constructible_v<std::string, T>>>             // 順便改善錯誤訊息\n    explicit User(T&& n) : n_(std::forward<T>(n)) {}\n};\n\n// C++20：requires 寫起來清楚許多\n// template <class T> requires (!std::derived_from<std::remove_cvref_t<T>, User>)\n// explicit User(T&& n);\n"
            }
          ]
        },
        {
          "number": 28,
          "title": "Reference collapsing",
          "keywords": [
            "reference collapsing",
            "std::forward",
            "template instantiation",
            "auto&&"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 不能自己寫「reference 的 reference」，但編譯器推導過程會產生，並依規則摺疊：\n//   &  &  -> &      &  && -> &\n//   && &  -> &      && && -> &&\n// 口訣：只要有一個左值 reference，結果就是左值 reference\n\nusing L = int&; using R = int&&;\nstatic_assert(std::is_same_v<L&&, int&>);\nstatic_assert(std::is_same_v<R&&, int&&>);\n\ntemplate <class T>\nT&& myForward(std::remove_reference_t<T>& x) noexcept { return static_cast<T&&>(x); }\n// 傳左值：T = Foo&  -> Foo& &&  -> Foo&\n// 傳右值：T = Foo   -> Foo&&\n\n// 發生的四種場合：template 具現化、auto&& 推導、typedef / using、decltype\n// 因此 forwarding reference 不是新種類，而是「推導區分左右值 + 摺疊」的結果。\n"
            }
          ]
        },
        {
          "number": 29,
          "title": "別假設 move 一定存在、便宜、會被使用",
          "keywords": [
            "move semantics",
            "small string optimization",
            "SSO",
            "std::array",
            "noexcept"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<int> v(1'000'000);\nauto v2 = std::move(v);              // 便宜：交換幾個指標\n\nstd::array<Sample, 10000> a;\nauto a2 = std::move(a);              // 線性時間：資料就在物件裡，要逐一 move\n\nstd::string shortS = \"ok\";\nauto s2 = std::move(shortS);         // SSO：短字串存在物件內，與 copy 差不多\n\n// 用不到 move 的情況：\n//   型別沒有 move 操作（例如只寫了 destructor，見 Item 17）-> 退回 copy\n//   move 不是 noexcept，而容器需要 strong guarantee -> 用 copy\n//   來源是 const 或左值\n// 觀念：寫 template 時不知道 T，要保守；已知型別就查清楚再決定。\n"
            }
          ]
        },
        {
          "number": 30,
          "title": "完美轉發失敗的情況",
          "keywords": [
            "perfect forwarding",
            "braced initializer",
            "bitfield",
            "overloaded function name",
            "static const data member"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "template <class... A> void fwd(A&&... a) { f(std::forward<A>(a)...); }\n// 定義：f(x) 與 fwd(x) 行為不同，就是轉發失敗\n\nvoid f(const std::vector<int>&);\nf({1, 2});\n// fwd({1, 2});                      // 1. 大括號：無法推導\nauto il = {1, 2}; fwd(il);           //    對策：先用 auto 接\n\nvoid f(void*);\n// fwd(NULL) / fwd(0)                // 2. 推導成整數 -> 用 nullptr\n\nstruct Cfg { static const int kMax = 8; };   // 只有宣告、沒有定義\n// fwd(Cfg::kMax);                   // 3. 綁 reference 需要位址 -> 可能 link 失敗\n                                     //    對策：補定義，或 C++17 改用 static constexpr（隱含 inline）\n\nvoid f(int (*)(int));\nint step(int); int step(int, int);\n// fwd(step);                        // 4. 重載函式名 / template 名：不知道選哪個\nfwd(static_cast<int (*)(int)>(step));\n\nstruct Hdr { std::uint32_t ver : 4, len : 28; } h{};\n// fwd(h.len);                       // 5. bit-field 不能綁 non-const reference\nfwd(static_cast<std::uint32_t>(h.len));   // 對策：先複製\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch05-右值參考與完美轉發.md"
    },
    {
      "id": "effective-modern-cpp/ch06",
      "book": "effective-modern-cpp",
      "number": 6,
      "title": "Lambda",
      "first": 31,
      "last": 34,
      "intro": [],
      "items": [
        {
          "number": 31,
          "title": "避免預設捕捉模式",
          "keywords": [
            "default capture mode",
            "by-reference capture",
            "by-value capture",
            "this pointer",
            "dangling"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<std::function<bool(int)>> rules;\n\nvoid addRule() {\n    int limit = loadLimit();\n    rules.emplace_back([&](int x) { return x < limit; });       // Pitfall：函式返回後 limit 懸空\n    rules.emplace_back([limit](int x) { return x < limit; });   // 正確：明寫就看得出相依\n}\n\nclass Gate {\n    int min_ = 3;\npublic:\n    void install() {\n        rules.emplace_back([=](int x) { return x > min_; });\n        // Pitfall：看似複製 min_，其實捕捉的是 this；Gate 死後就懸空（C++20 起 [=] 隱式捕捉 this 已棄用）\n        rules.emplace_back([m = min_](int x) { return x > m; });    // 正確：真的複製成員\n        rules.emplace_back([*this](int x) { return x > min_; });    // C++17：複製整個物件\n    }\n};\n\nvoid bump() {\n    static int base = 0;\n    rules.emplace_back([=](int x) { return x > base; });  // Pitfall：static 不會被捕捉，\n    ++base;                                               //   [=] 看似獨立，其實仍讀到最新的 base\n}\n"
            }
          ]
        },
        {
          "number": 32,
          "title": "用 init capture 把物件搬進 closure",
          "keywords": [
            "init capture",
            "generalized lambda capture",
            "move into closure",
            "std::bind"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto buf = std::make_unique<Frame>();\nauto job = [buf = std::move(buf)] { buf->encode(); };   // 左邊是 closure 的成員，右邊是外層變數\npool.post(std::move(job));\n// Pitfall：closure 因此只能 move；C++23 前的 std::function 要求可複製，放不進去\n//          -> 用 std::move_only_function（C++23）或 shared_ptr\n\nauto job2 = [v = std::vector<int>(64)]() mutable { v.push_back(1); };  // 要改動就加 mutable\n\n// C++11 沒有 init capture，兩種替代：\nclass EncodeJob {                                        // 1. 手寫 functor\n    std::unique_ptr<Frame> f_;\npublic:\n    explicit EncodeJob(std::unique_ptr<Frame> f) : f_(std::move(f)) {}\n    void operator()() const { f_->encode(); }\n};\nauto job3 = std::bind([](const std::unique_ptr<Frame>& f) { f->encode(); },\n                      std::make_unique<Frame>());        // 2. bind 物件持有，lambda 以 reference 使用\n"
            }
          ]
        },
        {
          "number": 33,
          "title": "在 generic lambda 中用 decltype 搭配 forward",
          "keywords": [
            "generic lambda",
            "decltype",
            "std::forward",
            "auto&&",
            "variadic"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto relay = [](auto&& x) { return handle(std::forward<decltype(x)>(x)); };\n// 沒有 T 可用，改用 decltype(x)：\n//   左值 -> decltype = U&   -> forward 回傳 U&\n//   右值 -> decltype = U&&  -> U&& && 摺疊為 U&&，與 forward<U> 結果相同\n\nauto relayAll = [](auto&&... xs) {\n    return handle(std::forward<decltype(xs)>(xs)...);\n};\n\n// C++20 可直接寫出 template 參數：\nauto relay20 = []<class T>(T&& x) { return handle(std::forward<T>(x)); };\n// Pitfall：handle(x) 不加 forward，右值也會被當左值傳下去。\n"
            }
          ]
        },
        {
          "number": 34,
          "title": "優先使用 lambda 而非 std::bind",
          "keywords": [
            "std::bind",
            "lambda",
            "placeholder",
            "closure",
            "readability"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "using Clock = std::chrono::steady_clock;\nvoid schedule(Clock::time_point at, int ch, int vol);\n\nauto later = [](int ch) { schedule(Clock::now() + 1h, ch, 30); };   // now() 在「呼叫時」求值\n\nauto laterB = std::bind(schedule, Clock::now() + 1h, std::placeholders::_1, 30);\n// Pitfall：now() 在「bind 時」就求值，時間基準錯了\n// Pitfall：schedule 一旦有重載，bind 只拿到名字 -> 歧義；lambda 正常做重載決議\n\nint lo = 1, hi = 9;\nauto in = [lo, hi](int x) { return lo <= x && x <= hi; };           // 一看就懂；bind 版要巢狀組合\n\n// bind 的引數預設「複製」保存，呼叫時以 reference 傳入，都要靠記憶；要 reference 得加 std::ref\n// lambda 較易 inline：bind 透過函式指標呼叫\n// C++11 時 bind 還有兩個理由（move capture、泛型 operator()），C++14 起都不需要了。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch06-Lambda.md"
    },
    {
      "id": "effective-modern-cpp/ch07",
      "book": "effective-modern-cpp",
      "number": 7,
      "title": "並行 API",
      "first": 35,
      "last": 40,
      "intro": [],
      "items": [
        {
          "number": 35,
          "title": "優先 task-based 而非 thread-based",
          "keywords": [
            "std::async",
            "std::thread",
            "task-based",
            "thread-based",
            "oversubscription",
            "load balancing"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "int decode(int id);\n\nstd::thread t([&] { out = decode(1); });   // 回傳值要自己傳；decode 丟例外 -> std::terminate\nt.join();\n\nauto fut = std::async([] { return decode(1); });\nint r = fut.get();                         // 拿得到回傳值，例外也會在這裡重新丟出\n\n// 三種 thread：hardware thread / OS thread / std::thread 物件（handle）\n// 自己管理要面對：thread 耗盡（丟 std::system_error）、oversubscription、負載平衡\n\n// 仍該直接用 std::thread 的情況：\n//   需要 native_handle() 設定優先權或 affinity（即時系統常見）\n//   自行實作 thread pool 這類標準沒提供的機制\n"
            }
          ]
        },
        {
          "number": 36,
          "title": "需要非同步時，明確指定 launch::async",
          "keywords": [
            "std::launch::async",
            "std::launch::deferred",
            "launch policy",
            "wait_for"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "auto f1 = std::async(work);      // 預設 = async | deferred，由實作決定\n// 無法預測：是否並行、在哪個 thread 執行、甚至是否會執行\n// Pitfall：thread_local 變數可能屬於呼叫 get() 的 thread\n\n// while (f1.wait_for(100ms) != std::future_status::ready) {}\n// Pitfall：若是 deferred，永遠回傳 deferred -> 無窮迴圈；低負載測試通常抓不到\n\nif (f1.wait_for(0s) == std::future_status::deferred) f1.get();   // 先檢查是否 deferred\n\nauto f2 = std::async(std::launch::async, work);   // 一定在另一個 thread 上執行\n\ntemplate <class F, class... A>\nauto spawn(F&& f, A&&... a) {\n    return std::async(std::launch::async, std::forward<F>(f), std::forward<A>(a)...);\n}\n"
            }
          ]
        },
        {
          "number": 37,
          "title": "讓 std::thread 在所有路徑都 unjoinable",
          "keywords": [
            "joinable",
            "unjoinable",
            "std::thread",
            "RAII",
            "join",
            "detach"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "void run() {\n    std::thread t(work);\n    if (!prepare()) return;      // Pitfall：t 仍 joinable，destructor 直接 std::terminate\n    t.join();\n}\n// 標準為何這樣選？隱式 join 可能莫名卡住；隱式 detach 可能讓 thread 存取已消滅的 local，更糟\n\nclass Joiner {                   // RAII：明確選擇 join\n    std::thread t_;              // 若還有其他成員，thread 放最後宣告：等其他成員就緒才啟動\npublic:\n    explicit Joiner(std::thread t) : t_(std::move(t)) {}\n    ~Joiner() { if (t_.joinable()) t_.join(); }\n    Joiner(Joiner&&) = default;\n    std::thread& get() { return t_; }\n};\n\nstd::jthread jt([](std::stop_token st) {   // C++20：解構時 request_stop + join\n    while (!st.stop_requested()) poll();\n});\n// unjoinable 的情況：預設建構、已 move、已 join、已 detach\n"
            }
          ]
        },
        {
          "number": 38,
          "title": "注意 future 的 destructor 行為",
          "keywords": [
            "shared state",
            "std::future",
            "std::packaged_task",
            "destructor blocking"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "{\n    auto f = std::async(std::launch::async, slowWork);\n}   // 會在此阻塞到 slowWork 結束\n\n// Pitfall：沒接回傳值 -> 暫時 future 立刻解構 -> 兩行變成循序執行\nstd::async(std::launch::async, a);\nstd::async(std::launch::async, b);\n\n// 阻塞條件（三者皆成立）：\n//   shared state 由 std::async 建立、policy 為 async、這是最後一個引用它的 future\n// 其他情況：只銷毀 future 本身，不 join 也不 detach\n\nstd::packaged_task<int()> task(compute);\nauto fut = task.get_future();               // 來自 packaged_task：解構不阻塞\nstd::thread t(std::move(task));\nt.join();                                   // 因為 thread 的 join / detach 已由你決定\n\n// 結果存在 shared state 裡：callee 可能先結束，caller 的 future 也可能被搬走，兩邊都不適合存放。\n"
            }
          ]
        },
        {
          "number": 39,
          "title": "一次性事件通知可用 void future",
          "keywords": [
            "std::promise",
            "void future",
            "condition variable",
            "spurious wakeup",
            "event communication"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "// 作法 1：condition_variable，需要 mutex + predicate，處理 spurious wakeup 與漏接通知\nstd::unique_lock<std::mutex> lk(m);\ncv.wait(lk, [] { return ready; });\n\n// 作法 2：atomic flag 輪詢，簡單但持續消耗 CPU\nwhile (!flag.load(std::memory_order_acquire)) std::this_thread::yield();\n\n// 作法 3：promise<void> / future<void>\nstd::promise<void> go;\nstd::thread worker([f = go.get_future()] { f.wait(); react(); });\nconfigure(worker.native_handle());   // thread 已建立但暫停，可先設定優先權\ngo.set_value();                      // 放行；先通知後等待也不會漏接\nworker.join();\n// Pitfall：configure 丟例外 -> set_value 沒執行；worker 仍 joinable -> terminate\n// 限制：只能用一次；shared state 需要 heap 配置\n// 多個等待者：go.get_future().share()，每個 thread 各持一份 shared_future\n// 現代補充：C++20 的 std::latch、std::binary_semaphore、atomic::wait 更直接\n"
            }
          ]
        },
        {
          "number": 40,
          "title": "並行用 atomic，特殊記憶體用 volatile",
          "keywords": [
            "std::atomic",
            "volatile",
            "memory-mapped I/O",
            "special memory",
            "code reordering"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::atomic<int> hits{0};\n++hits;                        // 不可分割的 read-modify-write\n\nvolatile int bad = 0;\n++bad;                         // Pitfall：多執行緒同時執行 = data race = UB，volatile 不提供原子性\n\nint payload = 0;\nstd::atomic<bool> ready{false};\npayload = 42;\nready = true;                  // 阻止 payload 的寫入被重排到後面；volatile bool 不保證\n\n// volatile 的用途：告訴編譯器「每次讀寫都有意義，別省略」\nvolatile std::uint32_t& status = *reinterpret_cast<volatile std::uint32_t*>(0x40001000);\nauto s1 = status;              // 兩次讀取都保留：暫存器可能變了\nauto s2 = status;\nstatus = 1; status = 0;        // 兩次寫入都保留\n\nstd::atomic<int> y{hits.load()};   // atomic 不可複製：要 load / store\nvolatile std::atomic<int> mmio;    // 兩者可併用：多執行緒存取 memory-mapped I/O\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch07-並行API.md"
    },
    {
      "id": "effective-modern-cpp/ch08",
      "book": "effective-modern-cpp",
      "number": 8,
      "title": "微調",
      "first": 41,
      "last": 42,
      "intro": [],
      "items": [
        {
          "number": 41,
          "title": "一定會複製、且 move 便宜的參數，可考慮 by value",
          "keywords": [
            "pass by value",
            "copyable parameter",
            "move cost",
            "slicing problem"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "class Topic {\n    std::string name_;\n    std::vector<std::string> tags_;\npublic:\n    // 方案 A：兩個重載。左值 1 copy；右值 1 move。函式寫兩份\n    void tag(const std::string& t) { tags_.push_back(t); }\n    void tag(std::string&& t) { tags_.push_back(std::move(t)); }\n\n    // 方案 B：forwarding reference。效率最好，但要放 header、錯誤訊息難讀、有 Item 30 的限制\n    // template <class T> void tag(T&& t) { tags_.push_back(std::forward<T>(t)); }\n\n    // 方案 C：by value。左值 1 copy + 1 move；右值 2 move。只寫一份\n    // void tag(std::string t) { tags_.push_back(std::move(t)); }\n\n    void rename(std::string n) { name_ = std::move(n); }\n    // Pitfall：「賦值」時 by value 可能更慢。const& 版能重用 name_ 既有容量，\n    //          by value 一定先配置新的 buffer，再丟掉舊的\n};\n\n// 適用條件：參數可複製、move 便宜、而且「一定」會複製\n// Pitfall：條件不成立才 return 的函式，by value 已先付了複製成本\n// Pitfall：一層層都 by value 傳遞，每層多一次 move，會累積\n// Pitfall：多型的 base 型別絕不能 by value -> slicing\n// move-only 型別（unique_ptr）：只寫 && 版即可，沒有重載兩份的問題\n"
            }
          ]
        },
        {
          "number": 42,
          "title": "考慮用 emplace 取代 insert",
          "keywords": [
            "emplacement",
            "emplace_back",
            "push_back",
            "direct initialization",
            "explicit constructor"
          ],
          "blocks": [
            {
              "kind": "code",
              "text": "std::vector<std::string> v;\nv.push_back(\"boot\");         // 建立暫時 string -> move 進容器 -> 解構暫時物件\nv.emplace_back(\"boot\");      // 直接在容器的記憶體上建構\nv.emplace_back(8, '-');      // 可傳任意 ctor 引數\n\n// emplace 幾乎必定較快的條件：\n//   值以「建構」方式放入（例如加在尾端），不是賦值到已有元素的位置\n//   引數型別與元素型別不同\n//   容器不會因重複而拒絕（set / map 可能先建節點，發現重複又丟掉）\n\nstd::list<std::shared_ptr<Conn>> conns;\n// conns.emplace_back(new Conn, connClose);\n// Pitfall：配置 list 節點時丟例外 -> new 出來的 Conn 還沒人管 -> 洩漏\nstd::shared_ptr<Conn> c(new Conn, connClose);   // 對策：獨立敘述先接管\nconns.push_back(std::move(c));\n\nstd::vector<std::regex> rs;\n// rs.push_back(nullptr);    // 編譯失敗：explicit ctor 擋下\nrs.emplace_back(nullptr);    // Pitfall：編得過！emplace 用直接初始化，會呼叫 explicit ctor -> 執行期 UB\n// 結論：emplace 理論上不輸 insert，實務上差異不大時，選較清楚的那個。\n"
            }
          ]
        }
      ],
      "path": "notes/effective-modern-cpp/ch08-微調.md"
    }
  ]
};
