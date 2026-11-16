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
      ${sources.map(s => `<section class="repo-block"><h2><a href="${s.url}" target="_blank" rel="noopener">${escape(s.title)}</a></h2><p>${escape(s.provenance)} ／ ${escape(s.repo)}</p><p>${escape(s.license)}</p><code>upstream/${escape(s.key)}<br>commit ${s.commit}</code></section>`).join('')}
      <section class="study-section"><h2>怎麼使用與更新？</h2><p>在專案根目錄執行 git submodule update --init --recursive，可取得記錄版本。一般閱讀不需追蹤最新上游；若主動更新 submodule，請重新檢查課程指向的檔案，再執行 python3 scripts/build_content.py 及 python3 scripts/verify.py。</p><p>TLPI 的作者來源是 <a href="https://man7.org/tlpi/code/" target="_blank" rel="noopener">Michael Kerrisk 的官方網站</a>，本專案為方便 clone 使用第三方 distribution repo。tmplbook 同樣標示為第三方 repo，並非假稱作者帳號。</p></section>
      <section class="study-section"><h2>驗證與解讀的範圍</h2><p>scripts/verify.py 編譯本課程的原創 C++17 範例，執行安全範例與 bounded queue 測試，並檢查教材路徑、固定版本及網頁資產。02_race_unsafe.cpp 含故意的 UB，正常驗證只編譯；ISR 內容是平台推理題，不假裝有可攜的主機實作。</p><p>上游全部 listings、Linux real-time 排程、各 MCU 的交叉編譯與 hard real-time timing 並未因此獲得驗證。C++ 語義另連結工作草案作為查閱入口，課程範例以 C++17 為基準；較新草案不是所有舊版本細節的替代品。</p><p>本專案的自寫程式碼與教材依 LICENSE 授權；upstream/ 各自保留原本授權，不能因父專案有 MIT 就當成全部重新授權。</p></section>`;
  }
  function render(moveFocus = false) {
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (_) { hash = ''; }
    if (!hash) hash = 'roadmap';
    activeLesson = lessons.find(l => l.id === hash) || null;
    if (hash !== 'roadmap' && hash !== 'sources' && !activeLesson) activeLesson = lessons[0];
    document.body.classList.toggle('interview-mode', interview && Boolean(activeLesson));
    $('#interview-toggle').setAttribute('aria-pressed', String(interview));
    $('#interview-toggle').textContent = interview ? '返回解說模式' : '口述練習模式';
    if (activeLesson) lessonPage(activeLesson); else if (hash === 'sources') sourcesPage(); else roadmap();
    nav();
    document.title = `${activeLesson ? activeLesson.title : hash === 'sources' ? '教材來源與版本' : '學習路線'}｜C++ Systems Interview Lab`;
    $('#sidebar').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    if (moveFocus) { $('#main').focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
  }
  $('#interview-toggle').addEventListener('click', () => {
    interview = !interview;
    if (!activeLesson && interview) location.hash = lessons[0].id;
    else render(true);
  });
  $('#menu-toggle').addEventListener('click', () => {
    const open = $('#sidebar').classList.toggle('open');
    $('#menu-toggle').setAttribute('aria-expanded', String(open));
  });
  $('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    $('#main').focus({ preventScroll: true });
    $('#main').scrollIntoView({ behavior: 'instant' });
  });
  window.addEventListener('hashchange', () => render(true));
  render();
})();
