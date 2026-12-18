# Effective C++ 系列筆記

[回到專案總覽](../README.md) · [網頁筆記閱讀器](../index.html#notes) · [搜尋全部內容](../index.html#search)

Scott Meyers 三本書的逐 item 學習筆記，共 132 個 item。每個 item 一段程式片段，觀念、討論與 pitfall 寫在註解裡。

**範例與說明皆為原創，不是書中原文**；item 編號與章節對齊原書，請搭配原書閱讀。片段著重重點，省略了 include 與部分型別定義，**未經編譯驗證**。

## 怎麼閱讀

網頁與 Markdown 使用同一份原文。網頁提供章節目錄、前後章切換、item 直達連結，以及標題／英文關鍵字／程式註解搜尋；GitHub 或編輯器中可直接閱讀下方 Markdown 檔案。

- 想補物件模型、RAII 與介面設計：先讀 Effective C++。
- 想補 C++11/14 的語義：閱讀 Effective Modern C++ 的型別、智慧指標、move 與 Lambda。
- 想深入例外、效率與技術取捨：選讀 More Effective C++。
- 想連到並行與系統實作：使用[主題交叉索引](../index.html#topics)。

早期兩本書反映 C++98/03 年代的問題與工具，請搭配現代替代方案理解；Modern 以 C++11/14 為主，筆記若對照較新語法，需留意版本條件。閱讀時先猜規則、型別與最小反例，再看註解；片段不等同於可直接執行的完整程式。筆記閱讀不計入 12 課實作進度。

<a id="effective-cpp"></a>

## Effective C++（第三版，55 items）

- [Ch 1 基礎習慣](effective-cpp/ch01-基礎習慣.md) — Item 1–4 · [網頁閱讀](../index.html#notes/effective-cpp/ch01)
- [Ch 2 建構、解構與賦值](effective-cpp/ch02-建構解構與賦值.md) — Item 5–12 · [網頁閱讀](../index.html#notes/effective-cpp/ch02)
- [Ch 3 資源管理](effective-cpp/ch03-資源管理.md) — Item 13–17 · [網頁閱讀](../index.html#notes/effective-cpp/ch03)
- [Ch 4 設計與宣告](effective-cpp/ch04-設計與宣告.md) — Item 18–25 · [網頁閱讀](../index.html#notes/effective-cpp/ch04)
- [Ch 5 實作](effective-cpp/ch05-實作.md) — Item 26–31 · [網頁閱讀](../index.html#notes/effective-cpp/ch05)
- [Ch 6 繼承與物件導向設計](effective-cpp/ch06-繼承與物件導向設計.md) — Item 32–40 · [網頁閱讀](../index.html#notes/effective-cpp/ch06)
- [Ch 7 模板與泛型程式設計](effective-cpp/ch07-模板與泛型程式設計.md) — Item 41–48 · [網頁閱讀](../index.html#notes/effective-cpp/ch07)
- [Ch 8 自訂 new 與 delete](effective-cpp/ch08-自訂new與delete.md) — Item 49–52 · [網頁閱讀](../index.html#notes/effective-cpp/ch08)
- [Ch 9 雜項](effective-cpp/ch09-雜項.md) — Item 53–55 · [網頁閱讀](../index.html#notes/effective-cpp/ch09)

<a id="more-effective-cpp"></a>

## More Effective C++（35 items）

- [Ch 1 基礎議題](more-effective-cpp/ch01-基礎議題.md) — Item 1–4 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch01)
- [Ch 2 運算子](more-effective-cpp/ch02-運算子.md) — Item 5–8 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch02)
- [Ch 3 例外](more-effective-cpp/ch03-例外.md) — Item 9–15 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch03)
- [Ch 4 效率](more-effective-cpp/ch04-效率.md) — Item 16–24 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch04)
- [Ch 5 技術](more-effective-cpp/ch05-技術.md) — Item 25–31 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch05)
- [Ch 6 雜項討論](more-effective-cpp/ch06-雜項討論.md) — Item 32–35 · [網頁閱讀](../index.html#notes/more-effective-cpp/ch06)

<a id="effective-modern-cpp"></a>

## Effective Modern C++（42 items）

- [Ch 1 型別推導](effective-modern-cpp/ch01-型別推導.md) — Item 1–4 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch01)
- [Ch 2 auto](effective-modern-cpp/ch02-auto.md) — Item 5–6 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch02)
- [Ch 3 邁向現代 C++](effective-modern-cpp/ch03-邁向現代C++.md) — Item 7–17 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch03)
- [Ch 4 智慧指標](effective-modern-cpp/ch04-智慧指標.md) — Item 18–22 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch04)
- [Ch 5 右值參考與完美轉發](effective-modern-cpp/ch05-右值參考與完美轉發.md) — Item 23–30 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch05)
- [Ch 6 Lambda](effective-modern-cpp/ch06-Lambda.md) — Item 31–34 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch06)
- [Ch 7 並行 API](effective-modern-cpp/ch07-並行API.md) — Item 35–40 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch07)
- [Ch 8 微調](effective-modern-cpp/ch08-微調.md) — Item 41–42 · [網頁閱讀](../index.html#notes/effective-modern-cpp/ch08)

## 維護

原始內容位於各章 Markdown；修改後執行 `python3 scripts/build_library.py` 使離線閱讀器同步。完整格式與驗證方式見[維護說明](../docs/maintenance.md)。
