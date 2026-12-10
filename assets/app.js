import {
  parseDelimited, extractTable, pickIdColumn, toCSV, toTSV, DOC_COLUMNS, FLAG_TEXT,
} from './docno.js';
import {
  compareLists, compareRows, MATCH_COLUMNS, DEFAULT_OPTIONS,
} from './match.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ?lang=en 이면 샘플 데이터·인원 명단도 영문판을 쓴다 — 화면 문구는 i18n.js 가 바꾸고,
   여기서는 데이터 자체(열 이름·표본)를 영문으로 바꾼다. */
const EN = (() => {
  try {
    const d = document.documentElement;
    return (d.getAttribute('data-lang') || d.lang || 'ko') === 'en';
  } catch (e) { return false; }
})();
const DATA = (ko, en) => (EN ? en : ko);

const state = {
  table: null,
  result: null,
  filter: 'all',
  query: '',
  match: null,
};

/* ── 상태 문구 ───────────────────────────────────────────────────────────── */
function note(el, text, bad = false) {
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

/* ── 입력 표 읽기 ───────────────────────────────────────────────────────── */
function readTable() {
  const text = $('#docno-input').value;
  if (!text.trim()) return null;
  const table = parseDelimited(text, { header: $('#opt-header').checked });
  return table;
}

function refreshColumns(table) {
  const idSel = $('#id-col');
  const searchSel = $('#search-col');
  const keepId = idSel.value;
  const keepSearch = searchSel.value;
  const header = table ? table.header : [];
  idSel.innerHTML = '<option value="">자동</option>' +
    header.map((h) => `<option value="${escAttr(h)}">${esc(h)}</option>`).join('');
  searchSel.innerHTML = '<option value="">전체 열</option>' +
    header.map((h) => `<option value="${escAttr(h)}">${esc(h)}</option>`).join('');
  if (header.includes(keepId)) idSel.value = keepId;
  if (header.includes(keepSearch)) searchSel.value = keepSearch;
  if (table && $('#opt-header').checked) {
    const auto = pickIdColumn(header);
    if (!idSel.value && auto) idSel.value = auto;
  }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function escAttr(s) { return esc(s); }

/* ── 추출 ───────────────────────────────────────────────────────────────── */
function runExtract({ quiet = false } = {}) {
  const el = $('#extract-note');
  const table = readTable();
  if (!table || !table.rows.length) {
    note(el, '표를 먼저 붙여넣으세요.', true);
    return;
  }
  state.table = table;
  refreshColumns(table);
  const idColumn = $('#id-col').value;
  const searchColumn = $('#search-col').value;
  const res = extractTable(table, {
    idColumn,
    searchColumns: searchColumn ? [searchColumn] : [],
    explode: $('#opt-explode').checked,
  });
  state.result = res;
  state.filter = 'all';
  state.query = '';
  $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === 'all')));
  $('#rows-search').value = '';
  renderResult();
  if (!res.rows.length) note(el, '번호를 찾지 못했습니다. 머리글 설정과 검색 열을 확인하세요.', true);
  else if (!quiet) note(el, `${res.summary.scanned}행을 읽어 ${res.summary.found}행에서 ${res.summary.expanded}건을 찾았습니다.`);
}

function renderResult() {
  const res = state.result;
  const rows = res ? res.rows : [];
  $('#kpi-rows').textContent = fmt(res ? res.summary.scanned : 0);
  $('#kpi-found').textContent = fmt(res ? res.summary.found : 0);
  $('#kpi-expanded').textContent = fmt(res ? res.summary.expanded : 0);
  $('#kpi-warn').textContent = fmt(res ? res.summary.flagged : 0);

  const rangeCount = rows.filter((r) => r.range).length;
  const flaggedRows = new Set((res ? res.warnings : []).map((w) => w.row));
  $('#cnt-all').textContent = fmt(rows.length);
  $('#cnt-range').textContent = fmt(rangeCount);
  $('#cnt-flagged').textContent = fmt(flaggedRows.size);

  const filtered = rows.filter((r) => {
    if (state.filter === 'range' && !r.range) return false;
    if (state.filter === 'flagged' && !flaggedRows.has(r.row)) return false;
    if (state.query) {
      const q = state.query.toLowerCase();
      const hay = `${r.id} ${r.raw} ${r.full} ${r.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const body = $('#rows');
  if (!filtered.length) {
    body.innerHTML = `<tr><td colspan="5" class="empty">${res ? '조건에 맞는 행이 없습니다.' : '샘플을 불러오고 「문서번호 뽑기」를 누르면 결과가 여기에 나옵니다.'}</td></tr>`;
  } else {
    body.innerHTML = filtered.map((r) => {
      const flagged = flaggedRows.has(r.row);
      const cls = r.first ? ' class="group"' : '';
      return `<tr${cls}>` +
        `<td class="num">${r.first ? r.row : ''}</td>` +
        `<td class="mono">${r.first ? esc(r.id) : ''}</td>` +
        `<td class="mono">${r.first ? esc(r.raw) : ''}${flagged && r.first ? ' <span class="badge med">확인</span>' : ''}</td>` +
        `<td class="mono">${esc(r.full)}</td>` +
        `<td>${r.first ? esc(r.source) : ''}</td>` +
      '</tr>';
    }).join('');
  }

  const warnBox = $('#warnings');
  const list = $('#warning-list');
  if (res && res.warnings.length) {
    warnBox.hidden = false;
    list.innerHTML = res.warnings.map((w) => (
      `<div class="finding med"><span class="badge med">확인</span><div>` +
      `<h3>${w.row}행 · ${esc(w.raw)}</h3>` +
      `<p>${w.flags.map((f) => esc(FLAG_TEXT[f] || f)).join(' · ')} — 자동으로 펼치지 않았습니다.</p>` +
      `<div class="rows">${esc(w.column)}</div></div></div>`
    )).join('');
  } else {
    warnBox.hidden = true;
  }
}

/* ── 내보내기 ───────────────────────────────────────────────────────────── */
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copy(text, okText) {
  try {
    await navigator.clipboard.writeText(text);
    note($('#export-note'), okText || '클립보드에 복사했습니다.');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); note($('#export-note'), okText || '클립보드에 복사했습니다.'); }
    catch (err) { note($('#export-note'), '복사가 막혔습니다. CSV 내보내기를 사용하세요.', true); }
    ta.remove();
  }
}

function summaryText() {
  const s = state.result ? state.result.summary : { scanned: 0, found: 0, expanded: 0, flagged: 0 };
  const lines = [
    `문서번호 추출 — 읽은 행 ${s.scanned} · 번호 있는 행 ${s.found} · 펼친 번호 ${s.expanded} · 확인할 범위 ${s.flagged}`,
    state.result && state.result.warnings.length
      ? `확인: ${state.result.warnings.map((w) => `${w.row}행 ${w.raw}(${w.flags.map((f) => FLAG_TEXT[f] || f).join('/')})`).join(', ')}`
      : '확인: 없음',
    '처리: 브라우저 안에서만(서버 전송 없음) · Records Desk',
  ];
  return lines.join('\n');
}

/* ── 명단 대조 ──────────────────────────────────────────────────────────── */
function currentOptions() {
  return {
    ...DEFAULT_OPTIONS,
    ignoreSpace: $('#opt-space').checked,
    ignoreCase: $('#opt-case').checked,
    unifyWidth: $('#opt-width').checked,
    unifyMarks: $('#opt-marks').checked,
    stripParen: $('#opt-paren').checked,
  };
}

function runMatch() {
  const el = $('#match-note');
  const a = $('#list-a').value;
  const b = $('#list-b').value;
  if (!a.trim() || !b.trim()) {
    note(el, '두 명단을 모두 넣어 주세요.', true);
    return;
  }
  const res = compareLists(a, b, currentOptions());
  state.match = res;
  $('#m-a').textContent = fmt(res.counts.a);
  $('#m-b').textContent = fmt(res.counts.b);
  $('#m-both').textContent = fmt(res.counts.both);
  $('#m-only').textContent = fmt(res.counts.onlyA + res.counts.onlyB);
  note(el, `겹침 ${res.counts.both}명 · A에만 ${res.counts.onlyA}명 · B에만 ${res.counts.onlyB}명 · 중복 ${res.counts.dupA + res.counts.dupB}명 · 오타 후보 ${res.near.length}쌍`);

  const rows = compareRows(res);
  const body = $('#match-rows');
  if (!rows.length) {
    body.innerHTML = '<tr><td colspan="4" class="empty">두 명단 모두 비어 있습니다.</td></tr>';
    return;
  }
  const label = { both: 'ok', onlyA: 'med', onlyB: 'med', dupA: 'high', dupB: 'high', near: 'low' };
  body.innerHTML = rows.map((r) => (
    `<tr><td><span class="badge ${label[r.status]}">${esc(r.ko)}</span></td>` +
    `<td>${esc(r.ko)}</td><td class="mono">${esc(r.value)}</td><td>${esc(r.note)}</td></tr>`
  )).join('');
}

/* ── 샘플 ───────────────────────────────────────────────────────────────── */
async function loadSample() {
  const el = $('#extract-note');
  try {
    const res = await fetch(DATA('data/sample-rows.tsv', 'data/sample-rows-en.tsv'), { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    $('#docno-input').value = await res.text();
    $('#opt-header').checked = true;
    $('#opt-explode').checked = true;
    const table = readTable();
    refreshColumns(table);
    $('#id-col').value = DATA('철관리번호', 'File no.');
    $('#search-col').value = '';
    runExtract();
    document.querySelector('#extract').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    note(el, '샘플을 불러오지 못했습니다. 파일을 직접 열어 주세요(정적 서버 필요).', true);
  }
}

async function loadLines() {
  const el = $('#extract-note');
  try {
    const res = await fetch(DATA('data/sample-lines.txt', 'data/sample-lines-en.txt'), { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    $('#docno-input').value = await res.text();
    $('#opt-header').checked = false;
    $('#opt-explode').checked = true;
    refreshColumns(readTable());
    runExtract();
    note(el, '줄 단위 목록으로 읽었습니다. 번호가 아닌 줄은 결과에서 빠집니다.');
  } catch (e) {
    note(el, '샘플을 불러오지 못했습니다. 파일을 직접 열어 주세요(정적 서버 필요).', true);
  }
}

const PEOPLE_A = DATA(['김민수', '이서연', '박지훈', '최유진', '정다은', '홍 길동', '윤서준'],
  ['Minsu Kim', 'Seoyeon Lee', 'Jihun Park', 'Yujin Choi', 'Daeun Jung', 'Gildong Hong', 'Seojun Yun']);
const PEOPLE_B = DATA(['이서연', '박지훈', '한지우', '정다은', '최유진', '홍길동', '김민서'],
  ['Seoyeon Lee', 'Jihun Park', 'Jiwoo Han', 'Daeun Jung', 'Yujin Choi', 'Gildong Hong', 'Minseo Kim']);

function loadPeople() {
  $('#list-a').value = PEOPLE_A.join('\n');
  $('#list-b').value = PEOPLE_B.join('\n');
  runMatch();
}

/* ── 연결 ───────────────────────────────────────────────────────────────── */
function bind() {
  $('#load-sample').addEventListener('click', loadSample);
  $('#load-lines').addEventListener('click', loadLines);
  $('#clear-docno').addEventListener('click', () => {
    $('#docno-input').value = '';
    state.result = null;
    renderResult();
    note($('#extract-note'), '');
  });
  $('#run-extract').addEventListener('click', () => runExtract());
  $('#docno-input').addEventListener('input', () => {
    const table = readTable();
    refreshColumns(table);
    state.result = null;
    renderResult();
  });
  $('#opt-header').addEventListener('change', () => {
    const table = readTable();
    refreshColumns(table);
    if (table && table.rows.length) runExtract({ quiet: true });
  });
  $('#opt-explode').addEventListener('change', () => {
    if (state.result) runExtract({ quiet: true });
  });
  $('#id-col').addEventListener('change', () => { if (state.result) runExtract({ quiet: true }); });
  $('#search-col').addEventListener('change', () => { if (state.result) runExtract({ quiet: true }); });

  $$('.chip').forEach((chip) => chip.addEventListener('click', () => {
    state.filter = chip.dataset.filter;
    $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    if (state.result) renderResult();
  }));
  $('#rows-search').addEventListener('input', (e) => {
    state.query = e.target.value.trim();
    if (state.result) renderResult();
  });

  $('#file-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      $('#docno-input').value = text;
      $('#opt-header').checked = /^[^\n]*[,\t]/.test(text.split(/\r?\n/)[0] || '');
      refreshColumns(readTable());
      runExtract();
    } catch (err) {
      note($('#extract-note'), '파일을 읽지 못했습니다.', true);
    }
    e.target.value = '';
  });

  $('#exp-csv').addEventListener('click', () => {
    if (!state.result || !state.result.rows.length) return note($('#export-note'), '먼저 문서번호를 뽑아 주세요.', true);
    download('문서번호_추출.csv', toCSV(state.result.rows, DOC_COLUMNS), 'text/csv;charset=utf-8');
    note($('#export-note'), 'CSV를 내려받았습니다(UTF-8 BOM).');
  });
  $('#exp-tsv').addEventListener('click', () => {
    if (!state.result || !state.result.rows.length) return note($('#export-note'), '먼저 문서번호를 뽑아 주세요.', true);
    copy(toTSV(state.result.rows, DOC_COLUMNS), '탭 구분 표를 클립보드에 복사했습니다. 엑셀에 그대로 붙여넣으세요.');
  });
  $('#exp-summary').addEventListener('click', () => {
    if (!state.result) return note($('#export-note'), '먼저 문서번호를 뽑아 주세요.', true);
    copy(summaryText());
  });
  $('#exp-print').addEventListener('click', () => window.print());

  $('#run-match').addEventListener('click', runMatch);
  $('#load-people').addEventListener('click', loadPeople);
  $$('#match input[type=checkbox]').forEach((el) => el.addEventListener('change', () => {
    if (state.match) runMatch();
  }));
  $('#exp-match').addEventListener('click', () => {
    if (!state.match) return note($('#match-note'), '먼저 명단을 대조해 주세요.', true);
    const rows = compareRows(state.match);
    download('명단_대조.csv', toCSV(rows, MATCH_COLUMNS), 'text/csv;charset=utf-8');
    note($('#match-note'), '명단 대조 결과를 내려받았습니다.');
  });
}

function fmt(n) {
  return Number(n || 0).toLocaleString('ko-KR');
}

bind();
