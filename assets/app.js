/* Original tutorial UI; MIT license. No external libraries or network requests. */
(() => {
  'use strict';
  const { lessons, sources } = window.COURSE;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const paragraphs = values => values.map(value => `<p>${escape(value)}</p>`).join('');
  const list = values => `<ul>${values.map(value => `<li>${escape(value)}</li>`).join('')}</ul>`;
  let storage;
  try { storage = window.localStorage; } catch (_) { storage = null; }
  const progress = window.LabState.createProgress(storage, lessons.map(l => l.id));
  let interview = false;
  let activeLesson = null;
  let statusTimer;

  function status(message) {
    clearTimeout(statusTimer);
    $('#status').textContent = message;
    statusTimer = setTimeout(() => { $('#status').textContent = ''; }, 4000);
  }
  function codeMarkup(code) {
    // Tokenize before escaping; source code is always rendered as text, never HTML.
    const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:alignas|auto|bool|break|case|catch|class|const|constexpr|continue|default|delete|do|else|enum|explicit|false|final|for|if|int|mutable|namespace|noexcept|nullptr|override|private|protected|public|return|sizeof|static|static_cast|struct|template|this|throw|true|try|typename|using|virtual|void|while)\b/g;
    let result = '', offset = 0;
    for (const match of code.matchAll(tokens)) {
      result += escape(code.slice(offset, match.index));
      const token = match[0];
      const type = token.startsWith('//') || token.startsWith('/*') ? 'comment' : /^["']/.test(token) ? 'string' : 'keyword';
      result += `<span class="tok-${type}">${escape(token)}</span>`;
      offset = match.index + token.length;
    }
    result += escape(code.slice(offset));
    return result.trimEnd().split('\n').map((line, i) => `<span class="code-line"><span class="line-no" aria-hidden="true">${i + 1}</span>${line || ' '}</span>`).join('');
  }
  function nav() {
    const hash = location.hash.slice(1) || 'home';
    for (const link of document.querySelectorAll('.project-nav a')) {
      const target = link.hash.slice(1);
      const current = hash === target || hash.startsWith(target + '/');
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    $('#book-nav').innerHTML = library.books.map(b => `<a href="#notes/${b.id}" ${hash.startsWith(`notes/${b.id}`) ? 'aria-current="page"' : ''}>${escape(b.title)}</a>`).join('');
    let previous = '';
    $('#lesson-nav').innerHTML = lessons.map((l, i) => {
      const heading = l.group === previous ? '' : `<h2 class="nav-group">${escape(l.group)}</h2>`;
      previous = l.group;
      return `${heading}<a class="lesson-link" href="#${l.id}" ${activeLesson?.id === l.id ? 'aria-current="page"' : ''}><span class="lesson-number">${String(i + 1).padStart(2, '0')}</span><span class="nav-name">${escape(l.title.split('：').pop())}</span>${progress.has(l.id) ? '<span class="done-dot" aria-label="已完成">✓</span>' : ''}</a>`;
    }).join('');
    $('#progress-text').textContent = `${progress.completed().length} / ${lessons.length}`;
    $('#course-progress').value = progress.completed().length;
  }
  function warning() {
    return progress.available() ? '' : '<p class="storage-warning">瀏覽器目前無法持久儲存進度；本次閱讀仍可勾選，重新開啟可能不會保留。</p>';
  }
  function roadmap() {
    const next = lessons.find(l => !progress.has(l.id)) || lessons[0];
    $('#breadcrumb').textContent = '課程總覽';
    $('#main').innerHTML = `
      <header class="lesson-head"><p class="eyebrow">十二課系統面試實作</p><h1>把「我知道」<br>變成「我能解釋」。</h1><p class="lead">從共享資料與物件生命週期開始，逐步連起並行、繼承與即時系統。讀短程式、推演交錯、動手改寫，再用自己的話回答追問。</p></header>
      <div class="route-intro"><div><p>這不是關鍵字速記。每課先定義合約與 invariant，再追蹤程式如何維持它。預估主線約 <strong>${Math.round(lessons.reduce((sum, l) => sum + l.minutes, 0) / 60)} 小時</strong>；建議一次一到兩課，隔天不看答案重新說明。</p><a class="primary-link" href="#${next.id}">${progress.completed().length ? '繼續學習' : '從第一課開始'}</a>${warning()}</div><div class="intro-schematic" aria-label="學習順序"><span class="flow-label">先後關係就是你的理解地圖</span><span>Ownership & lifetime</span><span>State & synchronization</span><span>Abstraction & dispatch</span><span>Timing & guarantees</span></div></div>
      <section class="study-section"><h2>每一課，走完這三步</h2><div class="method-list"><div><h3>先推理</h3><p>找出誰共享什麼、哪個條件必須永遠成立。先猜輸出或錯誤交錯，再看解說。</p></div><div><h3>再實作</h3><p>從空檔重寫核心操作，測試最小 edge case。不要只複製貼上後看它跑完。</p></div><div><h3>最後口述</h3><p>開啟口述模式，先說三十秒，再接追問。能講出假設與限制，才勾選完成。</p></div></div></section>
      <section class="study-section"><h2>你的學習路線</h2><ol class="route-list">${lessons.map((l, i) => `<li class="route-row"><span class="route-no">${String(i + 1).padStart(2, '0')}</span><div><a href="#${l.id}">${escape(l.title)}</a><p>${escape(l.lead)}</p></div><span class="route-time">${progress.has(l.id) ? '✓ 已完成' : `${l.minutes} 分鐘`}</span></li>`).join('')}</ol></section>
      <section class="study-section"><h2>先拆開這六組概念</h2><div class="table-scroll"><table><thead><tr><th>概念</th><th>回答的是什麼</th></tr></thead><tbody><tr><td>Lifetime / synchronization</td><td>物件還活著？／存取是否有正確先後？</td></tr><tr><td>Data race / race condition</td><td>語言層級 UB？／流程是否依賴錯誤交錯？</td></tr><tr><td>Atomic / transaction</td><td>單次操作不可分割？／整組狀態轉移不可分割？</td></tr><tr><td>Safety / liveness</td><td>不會出錯？／最終能否前進？</td></tr><tr><td>Virtual / static dispatch</td><td>選擇是在執行期，還是在編譯期？</td></tr><tr><td>Throughput / real-time</td><td>平均做得多快？／是否在期限內完成？</td></tr></tbody></table></div></section>
      <section class="study-section"><h2>怎麼知道自己真的懂了？</h2><p class="prose">合上解說，對每段程式說出：合約、invariant、最小反例、同步關係、生命週期和時間限制。面試時先確認 producer／consumer 數量、平台、是否可阻塞與 shutdown 要求；不要在需求未明時直接選 lock-free。</p><p class="screen-only-note">本課程協助建立可推理、可驗證的回答，無法保證特定面試結果。練習時間為參考，完成紀錄不是能力評分。</p></section>`;
  }
  const library = window.LIBRARY;
  const chapterById = id => library.chapters.find(c => c.id === id);
  const bookById = id => library.books.find(b => b.id === id);
  const chapterURL = (c, item) => `#notes/${c.id}${item ? `/item-${item}` : ''}`;
  const chapterLabel = c => `Ch ${c.number} ${c.title}`;
  const noteWarning = '<p class="scope-note">筆記範例與說明皆為原創，item 編號對齊原書。程式片段可能省略 include 與型別定義，未經編譯驗證；請搭配原書與版本脈絡閱讀。</p>';

  function searchForm(value = '') {
    return `<form class="search-form" role="search"><label for="library-search">搜尋課程與 132 個筆記 item</label><div class="search-controls"><input id="library-search" name="q" type="search" placeholder="例如：RAII、shared_ptr、move、shutdown" value="${escape(value)}"><button type="submit">搜尋</button></div></form>`;
  }
  function bindSearch(onInput) {
    const form = $('.search-form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const query = $('#library-search').value.trim();
      location.hash = query ? `search/${encodeURIComponent(query)}` : 'search';
    });
    if (onInput) $('#library-search').addEventListener('input', onInput);
  }
  function homePage() {
    $('#breadcrumb').textContent = '專案總覽';
    const next = lessons.find(l => !progress.has(l.id)) || lessons[0];
    $('#main').innerHTML = `
      <header class="lesson-head home-head"><p class="eyebrow">C++ Systems Interview Lab</p><h1>從語言規則，走到<br>能推理的系統設計。</h1><p class="lead">一個繁體中文學習工作台。用 Effective C++ 系列補齊語言與設計觀念，再用並行與即時系統實作，練習把假設、合約和取捨講清楚。</p><div class="home-actions"><a class="primary-link" href="#${next.id}">${progress.completed().length ? '繼續實作課程' : '開始第一課'}</a><a href="#notes">瀏覽三套書籍筆記</a></div></header>
      ${searchForm()}
      <section class="study-section"><h2>這裡有什麼？</h2><div class="collection-list">
        <article><div><h3><a href="#roadmap">系統面試實作課</a></h3><p>12 課循序學習，涵蓋 thread lifetime、同步、concurrent API、繼承、CRTP、deadline、ISR 與 bounded queue。</p><p class="section-caption">C++17 原創範例、逐步推演、練習、口述追問與本機進度。</p></div><a href="#roadmap">查看課程路線</a></article>
        <article><div><h3><a href="#notes">Effective C++ 系列筆記</a></h3><p>三本書，23 章、132 個 item。用原創短程式與註解，複習語言規則、設計取捨和容易踩到的陷阱。</p><p class="section-caption">完整網頁閱讀、關鍵字搜尋、item 直達連結；Markdown 原文同步保留。</p></div><a href="#notes">查看筆記目錄</a></article>
        <article><div><h3><a href="#sources">經典教材與原始碼</a></h3><p>C++ Concurrency in Action、OSTEP、Real-Time C++、TLPI 與 C++ Templates 的五個固定版本教材 repo。</p><p class="section-caption">課程附對應檔案，能回到本機原碼與固定 commit 的 GitHub 來源。</p></div><a href="#sources">查看來源與授權</a></article>
      </div></section>
      <section class="study-section"><h2>依現在的目標選入口</h2><div class="table-scroll"><table><thead><tr><th>你的目標</th><th>建議開始方式</th></tr></thead><tbody>
        <tr><td>建立系統面試主線</td><td><a href="#roadmap">從第 1 課依序實作</a>，每次一到兩課，最後完成 bounded queue。</td></tr>
        <tr><td>補 C++ 基礎與物件設計</td><td><a href="#notes/effective-cpp">Effective C++</a>，從建構、RAII、複製與介面合約開始。</td></tr>
        <tr><td>複習現代 C++</td><td><a href="#notes/effective-modern-cpp">Effective Modern C++</a>，聚焦型別推導、ownership、move 與 Lambda。</td></tr>
        <tr><td>深入效率與設計取捨</td><td><a href="#notes/more-effective-cpp">More Effective C++</a>，搭配原書年代與現代替代方案理解。</td></tr>
        <tr><td>釐清某個概念</td><td><a href="#topics">依主題交叉閱讀</a>，或搜尋關鍵字後直接跳到課程與 item。</td></tr>
      </tbody></table></div></section>
      <section class="study-section"><h2>讓閱讀變成可驗證的理解</h2><p class="prose">先說明物件由誰擁有、狀態如何轉移，再找出 invariant、最小反例與失敗路徑。合上解說後重寫核心操作，最後用 30 秒回答「為什麼這樣設計」。</p><p><a href="#guide">閱讀使用與練習指南</a>，了解離線使用、編譯方式、進度與驗證範圍。</p>${warning()}</section>`;
    bindSearch();
  }
  function notesPage(bookId) {
    const selected = bookById(bookId);
    $('#breadcrumb').textContent = selected ? `系列筆記 / ${selected.title}` : 'Effective C++ 系列筆記';
    $('#main').innerHTML = `<header class="lesson-head"><p class="eyebrow">書籍學習筆記</p><h1>${escape(selected?.title || '三套筆記，連起 C++ 的設計判斷。')}</h1><p class="lead">${escape(selected?.description || '依照 Scott Meyers 三本書的章節與 item 編號整理，共 23 章、132 個 item。每個 item 以程式片段、註解與英文關鍵字輔助複習。')}</p>${selected ? '<a href="#notes">回到全部系列</a>' : '<a href="notes/README.md">開啟 Markdown 總目錄</a>'}</header>
      ${noteWarning}
      <p class="prose">建議先讀 Effective C++ 的物件與資源管理，再補 Effective Modern C++ 的現代語義；More Effective C++ 適合深入例外、效率與進階技術。舊書中的技巧需結合版本脈絡評估。</p>
      <p><a href="#search">搜尋 item 標題、英文關鍵字與程式註解</a>，也可以<a href="#topics">依主題交叉閱讀</a>。</p>
      ${library.books.filter(b => !selected || b.id === selected.id).map(b => `<section class="study-section book-section"><h2>${escape(b.title)}</h2><p class="section-caption">${escape(b.edition)} ／ ${b.items} items</p><p class="prose">${escape(b.context)}</p><ol class="chapter-list">${library.chapters.filter(c => c.book === b.id).map(c => `<li><a href="${chapterURL(c)}">${escape(chapterLabel(c))}</a><span>Item ${c.first}–${c.last}</span></li>`).join('')}</ol></section>`).join('')}`;
  }
  function chapterPage(chapter) {
    const book = bookById(chapter.book);
    const siblings = library.chapters.filter(c => c.book === book.id);
    const index = siblings.indexOf(chapter);
    $('#breadcrumb').textContent = `${book.title} / Ch ${chapter.number}`;
    $('#main').innerHTML = `<header class="lesson-head"><p class="eyebrow">${escape(book.title)} ／ ${escape(book.edition)}</p><h1>${escape(chapterLabel(chapter))}</h1><p class="lead">Item ${chapter.first}–${chapter.last}</p><div class="note-links"><a href="#notes/${book.id}">本書目錄</a><a href="${escape(chapter.path)}">Markdown 原文</a><a href="#topics">主題對照</a></div></header>
      ${noteWarning}<p class="section-caption">${escape(book.context)}</p>${paragraphs(chapter.intro)}
      <nav class="item-toc" aria-label="本章 item"><h2>本章內容</h2><ol>${chapter.items.map(item => `<li><a href="${chapterURL(chapter, item.number)}">Item ${item.number}：${escape(item.title)}</a></li>`).join('')}</ol></nav>
      ${chapter.items.map(item => `<section class="study-section note-item" id="item-${item.number}"><h2><a class="item-permalink" href="${chapterURL(chapter, item.number)}">Item ${item.number}</a> ${escape(item.title)}</h2><ul class="keyword-list" aria-label="英文關鍵字">${item.keywords.map(k => `<li>${escape(k)}</li>`).join('')}</ul>${item.blocks.map(block => block.kind === 'code' ? `<div class="code-frame"><div class="code-toolbar"><span>原創學習片段 ／ 未經編譯驗證</span></div><pre tabindex="0" aria-label="Item ${item.number} 程式片段"><code>${codeMarkup(block.text)}</code></pre></div>` : `<blockquote>${escape(block.text)}</blockquote>`).join('')}</section>`).join('')}
      <nav class="pager" aria-label="前後章節"><a href="${index ? chapterURL(siblings[index - 1]) : '#notes/' + book.id}">${index ? '上一章：' + escape(siblings[index - 1].title) : '回到本書目錄'}</a><a class="next" href="${index + 1 < siblings.length ? chapterURL(siblings[index + 1]) : '#notes/' + book.id}">${index + 1 < siblings.length ? '下一章：' + escape(siblings[index + 1].title) : '完成本書，回到目錄'}</a></nav>`;
  }
  function topicsPage() {
    $('#breadcrumb').textContent = '依主題交叉閱讀';
    $('#main').innerHTML = `<header class="lesson-head"><h1>從同一個問題，讀不同層次的答案。</h1><p class="lead">課程練系統推理，筆記補語言與設計細節。這份對照是選讀入口；完整章節仍請回到各自目錄。</p></header>${library.topics.map(t => `<section class="study-section topic-section"><h2>${escape(t.title)}</h2><p>${escape(t.question)}</p><div class="topic-columns"><div><h3>實作與推演</h3><ul>${t.lessons.map(id => { const l = lessons.find(l => l.id === id); return `<li><a href="#${l.id}">${escape(l.title)}</a></li>`; }).join('')}</ul></div><div><h3>書籍筆記</h3>${t.chapters.length ? `<ul>${t.chapters.map(id => { const c = chapterById(id); return `<li><a href="${chapterURL(c)}">${escape(bookById(c.book).title)}：${escape(c.title)}</a></li>`; }).join('')}</ul>` : '<p class="section-caption">此主題以課程與原始教材為主；請從第 10、11 課的來源連結延伸閱讀。</p>'}</div></div></section>`).join('')}`;
  }
  function guidePage() {
    $('#breadcrumb').textContent = '使用與練習指南';
    $('#main').innerHTML = `<header class="lesson-head"><h1>找到入口，完成一輪練習。</h1><p class="lead">閱讀不需要安裝套件。要編譯與驗證時，再準備對應工具。</p></header>
      <section class="study-section"><h2>開啟與離線閱讀</h2><p>直接用瀏覽器開啟 index.html，即可閱讀課程、三套筆記、主題索引與搜尋。GitHub 與外部參考需要網路；本機教材原碼需先下載 submodules。</p><pre class="command-block"><code>open ~/cpp-systems-interview-lab/index.html</code></pre><p>若希望使用固定的本機網址，請在專案根目錄啟動：</p><pre class="command-block"><code>python3 -m http.server 8765 --bind 127.0.0.1</code></pre><p>再開啟 <a href="http://127.0.0.1:8765">http://127.0.0.1:8765</a>。進度存在目前瀏覽器；file://、不同 port、不同瀏覽器的紀錄不會自動同步。</p></section>
      <section class="study-section"><h2>一次課程練習</h2><ol><li>先確認 C++ 基本語法、reference、scope 與物件生命週期。</li><li>讀問題與合約，自己寫下 invariant，預測程式交錯。</li><li>編譯原創範例，從空檔重寫核心操作，完成課後練習。</li><li>在課程頁開啟「口述練習模式」，先回答再展開解答。</li><li>能獨立解釋且完成練習後再勾選；隔天不看答案重做。</li></ol><p>12 課主線約 10 小時，不含延伸閱讀；完成紀錄不是能力評分。筆記沒有完成勾選，不計入課程進度。</p></section>
      <section class="study-section"><h2>一次筆記複習</h2><p>從 item 標題猜規則與反例，追蹤片段中的型別、生命週期與副作用，再讀註解。利用英文關鍵字搜尋相關 item，對照原書與語言版本；需要實作時，自行補齊前置宣告與測試。</p>${noteWarning}</section>
      <section class="study-section"><h2>編譯與驗證</h2><p>完整檢查需要 Python 3.9+、Git、Node.js 與 C++17 compiler。macOS 可使用 Xcode Command Line Tools；Linux 可使用 GCC 或 Clang。</p><pre class="command-block"><code>python3 scripts/verify.py</code></pre><p>只試一個安全範例：</p><pre class="command-block"><code>c++ -std=c++17 -Wall -Wextra -pthread exercises/05_mailbox.cpp -o /tmp/mailbox\n/tmp/mailbox</code></pre><p>驗證會檢查網頁內容與原始檔一致，執行安全的 C++ 範例與 queue 測試。02_race_unsafe.cpp 故意包含 data race，只編譯不執行。筆記片段、上游 listings、MCU targets 與 hard real-time bounds 不在執行驗證範圍。</p></section>
      <section class="study-section"><h2>專案檔案地圖</h2><div class="table-scroll"><table><thead><tr><th>路徑</th><th>用途</th></tr></thead><tbody><tr><td><a href="README.md">README.md</a></td><td>專案總覽、快速開始與全部目錄。</td></tr><tr><td><a href="notes/README.md">notes/</a></td><td>三套書籍筆記的 Markdown 原文。</td></tr><tr><td><a href="exercises/README.md">exercises/</a></td><td>C++17 原創範例與 bounded queue。</td></tr><tr><td>content/</td><td>12 課原始資料、筆記目錄設定與來源版本。</td></tr><tr><td>assets/</td><td>網頁呈現、課程進度與離線內容 bundle。</td></tr><tr><td>tests/</td><td>Queue、進度儲存與瀏覽器互動檢查。</td></tr><tr><td>upstream/</td><td>五個固定版本的外部教材 submodules。</td></tr><tr><td><a href="docs/README.md">docs/</a></td><td>維護說明、原始設計與歷史執行紀錄。</td></tr></tbody></table></div><p><a href="docs/maintenance.md">內容維護與驗證流程</a>說明如何修改課程、筆記與來源版本。</p></section>
      <section class="study-section"><h2>常見問題</h2><details><summary>怎麼看不到最新的筆記修改？</summary><p>筆記原文修改後需執行 python3 scripts/build_library.py，再重新整理頁面。維護者也可使用 python3 scripts/build_content.py 一次重建兩套內容。</p></details><details><summary>點本機教材連結找不到檔案？</summary><p>在專案根目錄執行 git submodule update --init --recursive，取得固定版本教材。本機 Markdown 或 C++ 原始檔可使用編輯器閱讀。</p></details><details><summary>怎麼沒有保存進度？</summary><p>檢查是否換了瀏覽器或網址，或瀏覽器禁止 localStorage。禁止儲存時當次仍能操作，但重新開啟可能失去紀錄。</p></details><details><summary>可以直接把片段用在 production 或 ISR 嗎？</summary><p>這些是教學材料。Queue 是固定容量 int、mutex 與 blocking wait 的範例；不是 lock-free、wait-free 或 ISR-safe。請按實際平台與合約重新設計及驗證。</p></details></section>`;
  }
  const searchEntries = [
    ...lessons.map(l => ({type: 'lesson', title: l.title, context: `實作課程 ／ ${l.group}`, href: `#${l.id}`, text: [l.title, l.lead, ...l.goals, ...l.model, l.invariant, ...l.steps.map(step => step.title + ' ' + step.body), ...Object.values(l.exercise).flat(), ...l.pitfalls, ...l.qa.map(q => q.q + ' ' + q.a), l.code || ''].join(' '), preview: l.lead})),
    ...library.chapters.flatMap(c => c.items.map(item => ({type: 'note', title: `Item ${item.number}：${item.title}`, context: `${bookById(c.book).title} ／ ${chapterLabel(c)}`, href: chapterURL(c, item.number), text: [bookById(c.book).title, c.title, `Item ${item.number}`, item.title, ...item.keywords, ...item.blocks.map(b => b.text)].join(' '), preview: item.keywords.join('、')})))
  ];
  function searchPage(query) {
    $('#breadcrumb').textContent = '搜尋課程與筆記';
    $('#main').innerHTML = `<header class="lesson-head"><h1>找到概念，回到上下文。</h1><p class="lead">搜尋 12 課與 132 個 item 的標題、說明、英文關鍵字及程式碼。多個詞以空白分隔，結果需同時符合。</p></header>${searchForm(query)}<label class="search-filter" for="search-kind">內容範圍 <select id="search-kind"><option value="all">全部內容</option><option value="lesson">實作課程</option><option value="note">書籍筆記</option></select></label><p id="search-count" class="section-caption" role="status"></p><div id="search-results"></div>`;
    function update() {
      const value = $('#library-search').value.trim();
      const words = value.toLocaleLowerCase().split(/\s+/).filter(Boolean);
      const kind = $('#search-kind').value;
      const results = words.length ? searchEntries.filter(e => (kind === 'all' || kind === e.type) && words.every(w => e.text.toLocaleLowerCase().includes(w))) : [];
      $('#search-count').textContent = words.length ? `找到 ${results.length} 筆結果` : '輸入關鍵字開始搜尋，例如 ownership、RAII 或 condition variable。';
      $('#search-results').innerHTML = results.length ? `<ul class="search-results">${results.map(e => `<li><p class="section-caption">${escape(e.context)}</p><h2><a href="${e.href}">${escape(e.title)}</a></h2><p>${escape(e.preview)}</p></li>`).join('')}</ul>` : words.length ? '<p class="empty-results">沒有符合的內容。試試較短的詞或英文關鍵字，也可以<a href="#topics">從主題索引選讀</a>。</p>' : '';
      // Keep the query shareable without replacing the focused search field.
      history.replaceState(null, '', value ? `#search/${encodeURIComponent(value)}` : '#search');
    }
    bindSearch(update);
    $('#search-kind').addEventListener('change', update);
    update();
  }

  function simulator() {
    return `<section class="study-section reading"><h2>親手重播：最後一個名額</h2><div class="simulator"><p class="sim-explanation">這是合法步驟的邏輯模型，不模擬 data race 的 UB。點四次「下一步」，看 atomic 操作為何仍可能超賣。</p><div class="sim-controls"><button id="sim-broken" aria-pressed="true">分開檢查與扣除</button><button id="sim-cas" aria-pressed="false">CAS 合併操作</button></div><div class="sim-counter"><small>剩餘名額</small><span id="sim-count">1</span></div><ol id="sim-trace" class="sim-trace"></ol><p id="sim-verdict" class="sim-verdict" aria-live="polite">先讓 A 與 B 都看到最後一個名額。</p><div class="sim-controls"><button id="sim-next">下一步</button><button id="sim-reset">重新推演</button></div></div></section>`;
  }
  function lessonPage(l) {
    const index = lessons.indexOf(l);
    $('#breadcrumb').textContent = `${l.group} / 第 ${index + 1} 課`;
    $('#main').innerHTML = `
      <header class="lesson-head"><p class="eyebrow">第 ${String(index + 1).padStart(2, '0')} 課 ／ ${escape(l.group)}</p><h1>${escape(l.title)}</h1><p class="lead">${escape(l.lead)}</p><div class="lesson-meta"><span>建議 ${l.minutes} 分鐘，含練習</span><span>${index ? `先完成第 ${index} 課` : '預備：C++ 基本語法、reference 與 scope'}</span><span>原創範例 · C++17</span></div></header>
      ${warning()}${interview ? '<div class="interview-banner">先不看答案，用 30 秒解釋這課的問題，再用 2 分鐘說明解法與限制。下面保留練習與追問；展開後可對照回答。</div>' : ''}
      <section class="goals reading"><h2>這課學完，你應該能</h2>${list(l.goals)}</section>
      <section class="study-section reading"><h2>先建立正確的模型</h2><div class="prose">${paragraphs(l.model)}</div><aside class="invariant"><h3>Invariant ／ 必須一直成立的條件</h3><p>${escape(l.invariant)}</p></aside></section>
      ${l.id === '02-races' ? simulator() : ''}
      <section class="study-section reading"><h2>${l.code ? '讀一段完整、可編譯的程式' : '用執行順序推理'}</h2>${l.code ? `<div class="code-frame"><div class="code-toolbar"><a href="exercises/${l.codeFile}">${escape(l.codeFile)}</a><button id="copy-code">複製程式碼</button></div><pre tabindex="0" aria-label="${escape(l.codeFile)} 程式碼"><code>${codeMarkup(l.code)}</code></pre></div><p class="code-note">原創教學範例，非書籍程式碼轉載。${l.codeFile.endsWith('.hpp') ? '完整測試：python3 scripts/verify.py；使用方式見 exercises/12_queue_demo.cpp。' : `在專案根目錄執行：c++ -std=c++17 -Wall -Wextra -pthread exercises/${escape(l.codeFile)} -o /tmp/cpp-lab-example && /tmp/cpp-lab-example`}</p>` : '<p class="prose">本課涉及硬體與 RTOS 專屬語義，使用下列順序推演與上游閱讀，不提供假裝可攜的 ISR 實作。</p>'}<ol class="steps">${l.steps.map(step => `<li><h3>${escape(step.title)}</h3><p>${escape(step.body)}</p></li>`).join('')}</ol></section>
      <section class="study-section reading"><h2>容易答錯的地方</h2><ul class="pitfalls">${l.pitfalls.map(p => `<li>${escape(p)}</li>`).join('')}</ul></section>
      <section class="study-section exercise"><p class="exercise-tag">現在輪到你</p><h2>先動手，再看解答</h2><p>${escape(l.exercise.task)}</p><h3>完成條件</h3>${list(l.exercise.criteria)}<details><summary>需要一個提示</summary><p>${escape(l.exercise.hint)}</p></details><details><summary>展開推理與參考解答</summary><p>${escape(l.exercise.answer)}</p></details></section>
      <section class="study-section qa"><h2>面試追問：先用自己的話回答</h2>${l.qa.map(q => `<details><summary>${escape(q.q)}</summary><p>${escape(q.a)}</p></details>`).join('')}</section>
      <section class="study-section reading"><h2>回到經典教材讀原碼</h2><p class="screen-only-note">GitHub 連結固定到此專案記錄的 commit；「本機檔案」對應 submodule。上游 listings 未全部執行驗證，閱讀時留意示意、省略與平台限制。</p>${l.sources.map(s => `<div class="source-item"><a href="${s.url}" target="_blank" rel="noopener">${escape(s.repo + '/' + s.path)}</a><p>${escape(s.note)}</p><a class="local-link" href="${s.local}">開啟本機原始檔</a></div>`).join('')}${l.refs.length ? `<ul class="references">${l.refs.map(r => `<li><a href="${r.url}" target="_blank" rel="noopener">${escape(r.title)}</a></li>`).join('')}</ul>` : ''}</section>
      <section class="completion"><label class="complete-label"><input id="complete-lesson" type="checkbox" ${progress.has(l.id) ? 'checked' : ''}><span>我能不看解答解釋這課，並完成練習</span></label><small>若只能辨認答案，先不要急著勾選；隔天再從空白重做一次。</small></section>
      <nav class="pager" aria-label="前後課程"><a href="#${index ? lessons[index - 1].id : 'roadmap'}">上一頁：${index ? `第 ${index} 課` : '學習路線'}</a><a class="next" href="#${index < lessons.length - 1 ? lessons[index + 1].id : 'roadmap'}">${index < lessons.length - 1 ? `下一課：${escape(lessons[index + 1].title.split('：').pop())}` : '完成主線，回到學習路線'}</a></nav>`;
    $('#complete-lesson').addEventListener('change', event => {
      progress.set(l.id, event.target.checked);
      nav();
      status(progress.available() ? (event.target.checked ? '已記錄完成；隔天再試一次不看解答的口述。' : '已取消完成紀錄。') : '本次已記錄；瀏覽器無法永久保存進度。');
    });
    if (l.code) $('#copy-code').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(l.code); status('已複製完整程式碼。'); }
      catch (_) {
        let fallback = $('#copy-fallback');
        if (!fallback) {
          fallback = document.createElement('textarea');
          fallback.id = 'copy-fallback';
          fallback.className = 'copy-fallback';
          fallback.readOnly = true;
          fallback.rows = 8;
          fallback.setAttribute('aria-label', '完整原始碼，已選取，可手動複製');
          $('.code-frame').after(fallback);
        }
        fallback.value = l.code;
        fallback.focus();
        fallback.select();
        status('瀏覽器未允許自動複製；已選取下方完整原始碼，請按 ⌘C 或 Ctrl+C。');
      }
    });
    if (l.id === '02-races') bindSimulator();
  }
  function bindSimulator() {
    let mode = 'broken', step = 0;
    const traces = {
      broken: ['A：load 讀到 1，記下可預約。', 'B：load 也讀到 1，記下可預約。', 'A：fetch_sub(1)，預約成功；剩 0。', 'B：依舊使用舊判斷扣除，剩 -1。'],
      cas: ['A：讀到 expected = 1。', 'B：也讀到 expected = 1。', 'A：CAS(1 → 0) 成功，預約成立。', 'B：CAS(1 → 0) 失敗，expected 變 0；拒絕預約。']
    };
    function draw() {
      $('#sim-count').textContent = mode === 'broken' ? [1, 1, 1, 0, -1][step] : [1, 1, 1, 0, 0][step];
      $('#sim-trace').innerHTML = traces[mode].slice(0, step).map(t => `<li>${escape(t)}</li>`).join('');
      $('#sim-verdict').textContent = step === 4 ? (mode === 'broken' ? '單次操作都 atomic，整個流程卻超賣了。' : '檢查與扣除在成功 CAS 的同一瞬間完成。') : '把每次讀取到的值寫下來，再看下一步。';
      $('#sim-next').disabled = step === 4;
      $('#sim-broken').setAttribute('aria-pressed', String(mode === 'broken'));
      $('#sim-cas').setAttribute('aria-pressed', String(mode === 'cas'));
    }
    $('#sim-next').onclick = () => { if (step < 4) ++step; draw(); };
    $('#sim-reset').onclick = () => { step = 0; draw(); };
    $('#sim-broken').onclick = () => { mode = 'broken'; step = 0; draw(); };
    $('#sim-cas').onclick = () => { mode = 'cas'; step = 0; draw(); };
    draw();
  }
  function sourcesPage() {
    $('#breadcrumb').textContent = '教材來源與版本';
    $('#main').innerHTML = `<header class="lesson-head"><p class="eyebrow">可追溯的閱讀起點</p><h1>每段閱讀，都找得到原處。</h1><p class="lead">五個教材 repo 以 Git submodule 固定版本。原始碼保持上游原樣，本課程的短範例與解說另行撰寫。</p></header>
      <section class="study-section"><h2>Effective C++ 系列筆記的來源脈絡</h2><p>另有 Scott Meyers 三本書的原創學習筆記，依原書章節與 item 編號整理。Effective C++ 與 More Effective C++ 以早期 C++ 的議題為背景；Effective Modern C++ 以 C++11/14 為主。筆記不是書籍原文轉載，程式片段未經編譯驗證，請搭配原書閱讀。</p><p><a href="#notes">查看三套筆記與版本說明</a>。以下五個 submodule 是另一組課程延伸教材。</p></section>
      ${sources.map(s => `<section class="repo-block"><h2><a href="${s.url}" target="_blank" rel="noopener">${escape(s.title)}</a></h2><p>${escape(s.provenance)} ／ ${escape(s.repo)}</p><p>${escape(s.license)}</p><code>upstream/${escape(s.key)}<br>commit ${s.commit}</code></section>`).join('')}
      <section class="study-section"><h2>怎麼使用與更新？</h2><p>在專案根目錄執行 git submodule update --init --recursive，可取得記錄版本。一般閱讀不需追蹤最新上游；若主動更新 submodule，請重新檢查課程指向的檔案，再執行 python3 scripts/build_content.py 及 python3 scripts/verify.py。</p><p>TLPI 的作者來源是 <a href="https://man7.org/tlpi/code/" target="_blank" rel="noopener">Michael Kerrisk 的官方網站</a>，本專案為方便 clone 使用第三方 distribution repo。tmplbook 同樣標示為第三方 repo，並非假稱作者帳號。</p></section>
      <section class="study-section"><h2>驗證與解讀的範圍</h2><p>scripts/verify.py 編譯本課程的原創 C++17 範例，執行安全範例與 bounded queue 測試，並檢查教材路徑、固定版本及網頁資產。02_race_unsafe.cpp 含故意的 UB，正常驗證只編譯；ISR 內容是平台推理題，不假裝有可攜的主機實作。</p><p>上游全部 listings、Linux real-time 排程、各 MCU 的交叉編譯與 hard real-time timing 並未因此獲得驗證。C++ 語義另連結工作草案作為查閱入口，課程範例以 C++17 為基準；較新草案不是所有舊版本細節的替代品。</p><p>本專案的自寫程式碼與教材依 LICENSE 授權；upstream/ 各自保留原本授權，不能因父專案有 MIT 就當成全部重新授權。</p></section>`;
  }
  function render(moveFocus = false) {
    clearTimeout(statusTimer);
    $('#status').textContent = '';
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (_) { hash = ''; }
    if (!hash) hash = 'home';
    activeLesson = lessons.find(l => l.id === hash) || null;
    const parts = hash.split('/');
    const chapter = parts[0] === 'notes' && parts.length >= 3 ? chapterById(parts.slice(1, 3).join('/')) : null;
    const item = chapter && parts.length === 4 ? chapter.items.find(i => `item-${i.number}` === parts[3]) : null;
    const validNote = chapter && (parts.length === 3 || (parts.length === 4 && item));
    const validBook = parts[0] === 'notes' && parts.length === 2 && bookById(parts[1]);
    document.body.classList.toggle('interview-mode', interview && Boolean(activeLesson));
    $('#interview-toggle').setAttribute('aria-pressed', String(interview));
    $('#interview-toggle').textContent = interview ? '返回解說模式' : '口述練習模式';
    $('#interview-toggle').hidden = !activeLesson;
    if (activeLesson) lessonPage(activeLesson);
    else if (hash === 'home') homePage();
    else if (hash === 'roadmap') roadmap();
    else if (hash === 'sources') sourcesPage();
    else if (hash === 'notes' || validBook) notesPage(parts[1]);
    else if (validNote) chapterPage(chapter);
    else if (hash === 'topics') topicsPage();
    else if (hash === 'guide') guidePage();
    else if (parts[0] === 'search') searchPage(parts.slice(1).join('/'));
    else {
      $('#breadcrumb').textContent = '找不到頁面';
      $('#main').innerHTML = '<header class="lesson-head"><h1>這個閱讀位置不存在。</h1><p class="lead">請從專案總覽、課程路線或筆記目錄重新選擇內容。</p><div class="note-links"><a href="#home">專案總覽</a><a href="#roadmap">12 課路線</a><a href="#notes">筆記目錄</a></div></header>';
    }
    nav();
    document.title = `${activeLesson ? activeLesson.title : $('#breadcrumb').textContent}｜C++ Systems Interview Lab`;
    $('#sidebar').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    $('#menu-toggle').textContent = '開啟目錄';
    if (moveFocus) { $('#main').focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
    if (validNote && item) document.getElementById(`item-${item.number}`).scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  $('#interview-toggle').addEventListener('click', () => {
    interview = !interview;
    if (!activeLesson && interview) location.hash = lessons[0].id;
    else render(true);
  });
  $('#menu-toggle').addEventListener('click', () => {
    const open = $('#sidebar').classList.toggle('open');
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
    $('#menu-toggle').textContent = open ? '關閉目錄' : '開啟目錄';
  });
  $('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    $('#main').focus({ preventScroll: true });
    $('#main').scrollIntoView({ behavior: 'instant' });
  });
  window.addEventListener('hashchange', () => render(true));
  render();
})();
