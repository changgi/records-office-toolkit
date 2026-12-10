/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"0 경고": "0 warnings",
"0 전송": "0 sent",
"01 — 번호 추출": "01 — extract",
"02 — 결과": "02 — result",
"03 — 명단 대조": "03 — roster",
"04 — 규칙": "04 — rules",
"500건": "500 max",
"7 펼친 번호": "7 expanded",
"8종": "8 forms",
"A 명단": "Roster A",
"A 중복": "Duplicate in A",
"A에만": "Only in A",
"B 명단": "Roster B",
"B 중복": "Duplicate in B",
"B에만": "Only in B",
"CSV를 내려받았습니다(UTF-8 BOM).": "CSV downloaded (UTF-8 BOM).",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Records Desk 홈": "Records Desk home",
"TSV · CSV · 줄 단위": "TSV · CSV · lines",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page",
"가운뎃점·하이픈 통일": "Unify dots and hyphens",
"값": "Value",
"같은 행에서 같은 표기가 두 번 나와도 한 번만 셉니다. 펼치지 못한 범위는 경고로 남기고 원문을 그대로 둡니다.": "A number that appears twice in one row is counted once. A range that cannot be expanded stays as written and is listed as a warning.",
"검색 열": "Search column",
"결과": "Result",
"결과 CSV": "Result CSV",
"결과 표만 인쇄": "print the result table only",
"겹침": "In both",
"경고": "Warnings",
"공백 무시": "Ignore spaces",
"괄호 주석 제거": "Strip bracketed notes",
"구분": "Group",
"규칙": "Rules",
"기관·부서명(한글 또는 영문 2글자 이상) 뒤에 대시, 그 뒤에 숫자 마디 하나 이상. 「산63-2」 같은 지번은 기관 글자가 한 글자뿐이라 번호로 보지 않습니다.": "An office or unit name (two or more letters) followed by a dash and at least one numeric segment. A land-lot reference such as “plot 63-2“ has only one letter before the dash, so it is not read as a number.",
"기록물 목록": "Records list",
"기록물 목록을 붙여넣으면 문서번호를 찾아 철관리번호와 함께 표로 돌려줍니다. 「기획행정담당관-351-92~94」처럼 적힌 범위는 낱개로 펼치고, 두 명단은 띄어쓰기·전각·가운뎃점을 넘겨 겹침과 차이를 셉니다.": "Paste a records list and get every document number back as a table, tied to its file number. Ranges written like PlanningDiv-351-92~94 are expanded one by one, and two rosters are compared across spacing, width and punctuation marks.",
"기록물 목록의 문서번호 추출·범위 펼치기와 명단 대조를 브라우저 안에서 수행합니다. 자동 결과는 원문 대조를 대신하지 않습니다.": "Document-number extraction, range expansion and roster comparison, all inside the browser. Automated output does not replace checking the original.",
"기준": "base",
"기획행정담당관-351-92": "PlanningDiv-351-92",
"기획행정담당관-351-92~94": "PlanningDiv-351-92~94",
"기획행정담당관-351-93": "PlanningDiv-351-93",
"기획행정담당관-351-94": "PlanningDiv-351-94",
"김민수 이서연 박지훈": "Kim Min-su\nLee Seo-yeon\nPark Ji-hun",
"끝 번호를 읽지 못함": "end number unreadable",
"내 표 넣기": "Use my own table",
"대소문자 무시": "Ignore case",
"대시·물결표 표기 흡수": "dash and tilde variants absorbed",
"대조 옵션": "Comparison options",
"두 명단 모두 비어 있습니다.": "Both rosters are empty.",
"두 명단, 같은 사람 찾기": "Two rosters, the same people",
"두 명단을 넣고 「명단 대조」를 누르면 결과가 여기에 나옵니다.": "Put both rosters in and press “Compare“ to see the result here.",
"두 명단을 모두 넣어 주세요.": "Please fill in both rosters.",
"만든 사람": "Made by",
"먼저 명단을 대조해 주세요.": "Compare the rosters first.",
"먼저 문서번호를 뽑아 주세요.": "Extract document numbers first.",
"명단 대조": "Roster",
"명단 대조 결과 — 구분, 판정, 값, 비고": "Roster result — group, verdict, value, note",
"명단 대조 결과를 내려받았습니다.": "Roster result downloaded.",
"문서번호 뽑기": "Extract numbers",
"문서번호 아님": "not a document number",
"문서번호 전체": "All numbers",
"문서번호 추출": "Document numbers",
"문서번호 추출 · 명단 대조": "document numbers · roster comparison",
"문서번호 추출 결과 — 행, 철관리번호, 원문, 펼친 번호, 출처 열": "Extraction result — row, file number, original text, expanded numbers, source column",
"문서번호 추출로 바로 가기": "Skip to the document-number step",
"문서번호(원문)": "Document number (as written)",
"문서번호를 뽑을 표 또는 목록": "Table or list to extract document numbers from",
"문서번호의 모양": "The shape of a document number",
"물결표 4종 · 대시 8종": "4 tilde and 8 dash forms",
"물결표 네 가지를 모두 읽고, 0을 채운 자릿수를 지킵니다. 역순이거나 500건을 넘으면 펼치지 않고 「확인할 범위」로 남깁니다.": "All four tilde forms are read, and zero padding is preserved. A backwards range or one over 500 numbers is left unexpanded as “to check“.",
"바닥글 링크": "Footer links",
"버전": "Version",
"번호 찾기": "Find a number",
"번호 추출": "Numbers",
"번호가 있는 행": "rows with numbers",
"번호는 기계가 뽑고, 확인은 사람이 합니다": "Machines pull the numbers,<br><em>people</em> check them",
"번호를 찾지 못했습니다. 머리글 설정과 검색 열을 확인하세요.": "No document numbers found. Check the header setting and the search column.",
"범위 펼치기": "Expanding a range",
"범위 펼침": "Ranges",
"범위가 너무 넓음": "range too wide",
"범위를 한 줄에 하나씩 펼치기": "Expand ranges one per row",
"보고에 붙일 3줄": "three lines for a report",
"복사가 막혔습니다. CSV 내보내기를 사용하세요.": "Copying was blocked. Use the CSV export instead.",
"붙여넣은 글자는 서버로 가지 않습니다.": "Pasted text is never sent to a server.",
"비고": "Note",
"비교": "compare",
"비우기": "Clear",
"사람 이름 맞추기": "Matching people's names",
"사용 안내": "How to use",
"산63-2": "plot 63-2",
"샘플 명단": "Sample rosters",
"샘플 표로 체험하기": "Try a sample table",
"샘플을 불러오고 「문서번호 뽑기」를 누르면 결과가 여기에 나옵니다.": "Load a sample and press “Extract numbers“ to see the result here.",
"샘플을 불러오지 못했습니다. 파일을 직접 열어 주세요(정적 서버 필요).": "Could not load the sample. Open the file directly — a static server is required.",
"소스": "Source",
"숫자가 너무 김": "number too long",
"식별번호 열": "ID column",
"어떻게 읽고, 무엇을 일부러 하지 않는가": "How it reads, and what it deliberately will not do",
"엑셀에서 셀 범위를 복사해 붙이면 탭으로 나뉜 표로 읽습니다. CSV 파일은 「파일 선택」으로 열 수 있고, 열이 하나뿐인 목록은 줄 단위로 봅니다.": "Copy a cell range in Excel and it is read as a tab-separated table. CSV files open with “Choose file“, and a single-column list is read line by line.",
"엑셀에서 이어 작업": "continue in Excel",
"역순 범위": "backwards range",
"역순이거나 500건을 넘는 범위는 자동으로 펼치지 않았습니다. 원문 표기를 확인하세요.": "A range that runs backwards or exceeds 500 numbers was not expanded. Check the text as written.",
"오타 후보": "Typo candidate",
"요약 복사": "Copy summary",
"운영지원과-77-08": "SupportDiv-77-08",
"운영지원과-77-08~10": "SupportDiv-77-08~10",
"운영지원과-77-09": "SupportDiv-77-09",
"운영지원과-77-10": "SupportDiv-77-10",
"원문 표기": "as written",
"이 도구는 브라우저에서 표를 계산합니다. JavaScript를 켜 주세요.": "This tool computes the table in your browser. Please enable JavaScript.",
"이서연 박지훈 한지우": "Lee Seo-yeon\nPark Ji-hun\nHan Ji-woo",
"인쇄 / PDF": "Print / PDF",
"읽은 행": "rows read",
"자동": "Auto",
"자동 처리의 결과는 「확정」이 아니라 「확인 목록」입니다. 규칙 밖의 표기는 지우지 않고 원문을 남깁니다.": "The output is a list to check, not a verdict. Anything outside the rules is left in its original form rather than deleted.",
"전각/반각 통일": "Unify character width",
"전체": "All",
"전체 열": "All columns",
"정규화 규칙은 화면에 보이는 그대로입니다. 전각을 반각으로 바꾸고, 공백·대소문자·가운뎃점을 하나로 모은 뒤 비교합니다. 괄호 주석 제거는 기본으로 꺼 둡니다.": "The normalisation rules are exactly the ones on screen. Wide characters become narrow, and spaces, case and middle dots are unified before comparing. Stripping bracketed notes is off by default.",
"정규화 키로 다시 비교합니다": "compared again by the normalised key",
"조건에 맞는 행이 없습니다.": "No rows match the filter.",
"주요 섹션": "Main sections",
"줄 단위 목록으로 읽었습니다. 번호가 아닌 줄은 결과에서 빠집니다.": "Read as a line-by-line list. Lines that are not numbers are left out.",
"줄 단위 샘플": "Line sample",
"철관리번호": "File no.",
"철관리번호 HB-A-102": "file no. HB-A-102",
"철관리번호 기록물건제목 구기록물문서번호 HB-A-102 제19차 회의 속기록 기획행정담당관-351-92~94": "file no.  title  old document no.  HB-A-102  meeting minutes  PlanningDiv-351-92~94",
"철관리번호에 붙은 번호 전부": "Every number attached to its file number",
"첫 줄이 머리글": "First row is a header",
"추출 결과 예시": "Example extraction result",
"추출 규칙": "Extraction rules",
"추출 옵션": "Extraction options",
"출처 열": "Source column",
"클립보드에 복사했습니다.": "Copied to the clipboard.",
"클립보드에 탭 구분": "tab-separated to clipboard",
"탭 구분 표를 클립보드에 복사했습니다. 엑셀에 그대로 붙여넣으세요.": "Tab-separated table copied. Paste it straight into Excel.",
"파일 선택": "Choose file",
"파일을 읽지 못했습니다.": "Could not read the file.",
"판정": "Verdict",
"펼친 번호": "expanded",
"표가 브라우저를 떠나지 않음": "the table never leaves the browser",
"표로 복사": "Copy as table",
"표를 그대로 붙여넣으세요": "Paste the table as it is",
"표를 먼저 붙여넣으세요.": "Paste a table first.",
"표에는 담당자 이름과 연락처가 들어 있습니다. 이 도구는 파일을 올리지 않고, 붙여넣은 글자를 네트워크로 보내지 않으며, 결과도 내보내기 전까지 이 탭에만 둡니다.": "A records list carries staff names and phone numbers. This tool uploads nothing, never sends pasted text over the network, and keeps the result in this tab until you export it.",
"한 범위 펼침 상한": "per-range expansion limit",
"한 줄에 한 명씩 넣으세요. 띄어쓰기·전각/반각·대소문자·가운뎃점을 맞춘 뒤 겹침, 한쪽에만 있는 사람, 중복, 한 글자 차이(오타 후보)를 셉니다.": "One name per line. After matching spacing, character width, case and middle dots, it counts overlaps, names on one side only, duplicates and one-letter differences (typo candidates).",
"한쪽에만": "One side only",
"행": "Row",
"행 필터": "Row filter",
"확인": "Check",
"확인이 필요한 범위": "Ranges that need a check",
"확인할 범위": "ranges to check",
"기록물건제목": "Item title",
"기록물철제목": "File title",
"구기록물문서번호": "Old doc. no.",
"내용": "Content",
"순번": "No.",
"명단_대조.csv": "roster-comparison.csv",
"문서번호_추출.csv": "document-numbers.csv",
"확인: 없음": "check: none"
};
  var RULES = [["(\\d+)행을 읽어 (\\d+)행에서 (\\d+)건을 찾았습니다\\.", "g", "Read $1 rows · numbers in $2 · $3 expanded"], ["겹침 (\\d+)명 · A에만 (\\d+)명 · B에만 (\\d+)명 · 중복 (\\d+)명 · 오타 후보 (\\d+)쌍", "g", "$1 in both · $2 only in A · $3 only in B · $4 duplicates · $5 near matches"], ["A (\\d+)건 · B (\\d+)건", "g", "A $1 · B $2"], ["거리 (\\d+)", "g", "distance $1"], ["A (\\d+)행", "g", "A line $1"], ["B (\\d+)행", "g", "B line $1"], ["— 자동으로 펼치지 않았습니다\\.", "g", "— kept as written, not expanded."], ["(\\d+)행 · ", "g", "Row $1 · "], ["문서번호 추출 — 읽은 행 (\\d+) · 번호 있는 행 (\\d+) · 펼친 번호 (\\d+) · 확인할 범위 (\\d+)", "g", "Document numbers — $1 rows read · $2 with numbers · $3 expanded · $4 to check"]];
  var TITLE_EN = "Records Desk — document numbers and roster comparison";
  var META_EN = {"description": "Pull document numbers out of a records list, expand ranges like PlanningDiv-351-92~94 into single numbers, and compare two rosters after normalising spacing, width and marks. Tables and names never leave the browser.", "og:title": "Machines pull the numbers, people check them", "og:description": "Expand document-number ranges · attach them to file numbers · compare rosters. Paste from Excel and get a table back. Nothing is sent.", "twitter:title": "Records Desk — document numbers and rosters", "twitter:description": "Extract document numbers, expand their ranges and find overlaps, gaps and duplicates between two rosters. Everything runs in the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
