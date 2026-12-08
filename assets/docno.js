/* 문서번호 추출 엔진 — 의존 0, 브라우저와 Node(vitest)에서 같은 코드로 돈다.
 *
 * 원본: 2026-08-20 세션의 extract_docno.py / DocNoExtract.bas (기록물 목록 엑셀에서
 * 문서번호를 뽑고 「기획행정담당관-351-92~94」 같은 범위를 낱개로 펼치던 도구).
 * 원본이 실무에서 부딪힌 함정을 그대로 규칙으로 옮겼다.
 *   · 물결표는 ~ ∼ 〜 ～ 네 가지, 대시는 - ‐ ‑ ‒ – — ― － 일곱 가지가 섞인다
 *   · 「산63-2」 같은 지번은 기관명 글자가 1개뿐이라 문서번호가 아니다(최소 2글자)
 *   · 범위는 0을 채운 자릿수를 유지한다(08~10 → 08, 09, 10)
 *   · 역순(94~92)·비정상 범위(500 초과)는 펼치지 않고 원문을 남긴다
 *   · 같은 행 안에서 같은 표기가 두 번 나와도 한 번만 센다
 */

export const DASH_CHARS = '-\u2010\u2011\u2012\u2013\u2014\u2015\uff0d';
export const TILDE_CHARS = '~\u223c\u301c\uff5e\uffde';

const DASH_CLASS = '[' + DASH_CHARS.replace(/[-\\\]]/g, '\\$&') + ']';
const TILDE_CLASS = '[' + TILDE_CHARS.replace(/[-\\\]]/g, '\\$&') + ']';

function esc(ch) {
  return ch.replace(/[-\\^$.*+?()[\]{}|]/g, '\\$&');
}

/* 기관·부서명(2~30자) + 대시 + 숫자 마디 1개 이상 + 선택적 범위 */
export function buildPattern({ minOrgLetters = 2, maxOrgLen = 30 } = {}) {
  const org = `[가-힣A-Za-z][가-힣A-Za-z0-9()]{0,${Math.max(0, maxOrgLen - 1)}}`;
  /* 범위 끝은 「94」처럼 숫자만 올 수도, 「기획행정담당관-351-94」처럼 통째로 올 수도 있다.
     토큰 문자를 모두 허용하되 마지막이 숫자여야 하므로, 탐욕 매칭이 토큰 끝까지 먹는다. */
  const end = `[가-힣A-Za-z0-9()${DASH_CLASS.slice(1, -1)}]*\\d+`;
  return new RegExp(
    `(?<![가-힣A-Za-z0-9])(${org})${DASH_CLASS}(\\d+(?:${DASH_CLASS}\\d+)*)` +
      `(?:\\s*${TILDE_CLASS}\\s*(${end}))?`,
    'g',
  );
}

export function normDash(s) {
  return String(s).replace(new RegExp(DASH_CLASS, 'g'), '-');
}

export function normTilde(s) {
  return String(s).replace(new RegExp(TILDE_CLASS, 'g'), '~');
}

export function countLetters(s) {
  const m = String(s).match(/[가-힣A-Za-z]/g);
  return m ? m.length : 0;
}

/* '기획행정담당관-351-92' + end '94' → ['기획행정담당관-351-92', …, '-94'] */
export function expandRange(org, seg, end, { maxSpan = 500 } = {}) {
  const base = `${org}-${seg}`;
  if (!end) return { expanded: [base], flags: [] };

  const tail = String(end).match(/(\d+)$/);
  if (!tail) return { expanded: [base], flags: ['no-end'] };

  const segTail = String(seg).match(/(\d+)$/);
  if (!segTail) return { expanded: [base], flags: ['no-end'] };

  const head = seg.slice(0, segTail.index);
  const startText = segTail[1];
  const endText = tail[1];
  if (startText.length > 9 || endText.length > 9) return { expanded: [base], flags: ['too-long'] };

  const start = Number(startText);
  const stop = Number(endText);
  if (stop < start) return { expanded: [base], flags: ['reversed'] };
  if (stop - start > maxSpan) return { expanded: [base], flags: ['too-wide'] };

  const width = startText.length;
  const out = [];
  for (let n = start; n <= stop; n++) out.push(`${org}-${head}${String(n).padStart(width, '0')}`);
  return { expanded: out, flags: [] };
}

/* 한 문자열에서 문서번호 후보를 모두 뽑는다. */
export function findDocNumbers(text, opts = {}) {
  const { minOrgLetters = 2, maxOrgLen = 30, maxSpan = 500 } = opts;
  const re = buildPattern({ minOrgLetters, maxOrgLen });
  const source = normTilde(normDash(text == null ? '' : text));
  const out = [];
  let m;
  while ((m = re.exec(source))) {
    const raw = m[0].trim();
    const org = m[1];
    const seg = m[2];
    const end = m[3] || '';
    if (countLetters(org) < minOrgLetters) continue;
    const { expanded, flags } = expandRange(org, seg, end, { maxSpan });
    out.push({
      raw,
      org,
      seg,
      end,
      expanded,
      flags,
      kind: end ? (flags.length ? 'range-kept' : 'range') : 'single',
    });
  }
  return out;
}

/* ── 표 읽기 ─────────────────────────────────────────────────────────────── */

export function detectDelimiter(text) {
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return 'line';
  const sample = lines.slice(0, 12);
  const tabs = sample.reduce((n, l) => n + (l.match(/\t/g) || []).length, 0);
  if (tabs > 0) return '\t';
  const quotedCommas = sample.some((l) => /"[^"]*,[^"]*"/.test(l));
  const commas = sample.reduce((n, l) => n + (l.match(/,/g) || []).length, 0);
  if (commas >= sample.length && (!quotedCommas || commas > sample.length)) return ',';
  const pipes = sample.reduce((n, l) => n + (l.match(/\|/g) || []).length, 0);
  if (pipes >= sample.length) return '|';
  return 'line';
}

export function parseDelimited(text, { delimiter = 'auto', header = true } = {}) {
  const raw = String(text || '').replace(/^\ufeff/, '');
  const delim = delimiter === 'auto' ? detectDelimiter(raw) : delimiter;
  const rows = [];
  if (delim === 'line') {
    raw.split(/\r?\n/).forEach((line) => {
      if (line.trim()) rows.push([line.trim()]);
    });
    return { delimiter: 'line', header: ['내용'], rows };
  }
  if (delim === ',') {
    const parsed = parseCSV(raw);
    const head = header ? parsed.shift() || [] : parsed[0].map((_, i) => `열${i + 1}`);
    return { delimiter: ',', header: head.map((h) => h.trim()), rows: parsed };
  }
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length);
  const cells = lines.map((l) => l.split(delim).map((c) => c.trim()));
  const head = header ? cells.shift() || [] : cells[0].map((_, i) => `열${i + 1}`);
  return { delimiter: delim, header: head.map((h) => h.trim()), rows: cells };
}

/* 따옴표·줄바꿈이 든 CSV를 읽는다(엑셀에서 저장한 파일 그대로). */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim().length)) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim().length)) rows.push(row);
  return rows;
}

export function toCSV(rows, columns) {
  const head = columns.map((c) => c.label);
  const body = rows.map((r) => columns.map((c) => r[c.key] == null ? '' : String(r[c.key])));
  const q = (v) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return '\ufeff' + [head, ...body].map((line) => line.map(q).join(',')).join('\r\n') + '\r\n';
}

export function toTSV(rows, columns) {
  const head = columns.map((c) => c.label);
  const body = rows.map((r) => columns.map((c) => String(r[c.key] ?? '').replace(/[\t\r\n]/g, ' ')));
  return [head, ...body].map((line) => line.join('\t')).join('\n');
}

/* ── 표에서 문서번호 뽑기 ───────────────────────────────────────────────── */

const ID_KEYS = ['철관리번호', '현관리번호', '관리번호', '등록번호', '식별번호'];

export function pickIdColumn(header, wanted) {
  if (wanted && header.includes(wanted)) return wanted;
  for (const key of ID_KEYS) {
    const found = header.find((h) => h.includes(key));
    if (found) return found;
  }
  return '';
}

export function extractTable(table, { idColumn = '', searchColumns = [], explode = true, maxSpan = 500 } = {}) {
  const header = table.header || [];
  const idIndex = idColumn ? header.indexOf(idColumn) : -1;
  const searchIdx = (searchColumns && searchColumns.length
    ? searchColumns.map((c) => header.indexOf(c)).filter((i) => i >= 0)
    : header.map((_, i) => i)
  ).filter((i) => i !== idIndex);

  const rows = [];
  const warnings = [];
  let found = 0;
  let expandedTotal = 0;
  let flagged = 0;

  table.rows.forEach((cells, r) => {
    const rawSeen = new Set();
    const fullSeen = new Set();
    const sources = new Set();
    const hits = [];
    for (const ci of searchIdx) {
      const value = cells[ci];
      if (!value) continue;
      for (const hit of findDocNumbers(value, { maxSpan })) {
        if (rawSeen.has(hit.raw)) continue;
        rawSeen.add(hit.raw);
        hit.expanded.forEach((e) => fullSeen.add(e));
        sources.add(header[ci] || `열${ci + 1}`);
        hits.push(hit);
        if (hit.flags.length) {
          flagged++;
          warnings.push({
            row: r + 1,
            column: header[ci] || `열${ci + 1}`,
            raw: hit.raw,
            flags: hit.flags.slice(),
          });
        }
      }
    }
    if (!hits.length) return;
    found++;
    const hasRange = hits.some((h) => h.kind === 'range');
    const fulls = [...fullSeen];
    expandedTotal += fulls.length;
    const id = idIndex >= 0 ? String(cells[idIndex] || '').trim() : '';
    if (explode) {
      fulls.forEach((full, k) => {
        rows.push({
          row: r + 1,
          id,
          raw: [...rawSeen].join(', '),
          full,
          source: [...sources].join(', '),
          range: hasRange,
          first: k === 0,
        });
      });
    } else {
      rows.push({
        row: r + 1,
        id,
        raw: [...rawSeen].join(', '),
        full: fulls.join(', '),
        source: [...sources].join(', '),
        range: hasRange,
        first: true,
      });
    }
  });

  return {
    rows,
    warnings,
    summary: {
      scanned: table.rows.length,
      found,
      expanded: expandedTotal,
      flagged,
      missingId: idIndex >= 0 ? table.rows.filter((c) => !String(c[idIndex] || '').trim()).length : 0,
    },
  };
}

export const FLAG_TEXT = {
  reversed: '역순 범위',
  'too-wide': '범위가 너무 넓음',
  'too-long': '숫자가 너무 김',
  'no-end': '끝 번호를 읽지 못함',
};

export const DOC_COLUMNS = [
  { key: 'row', label: '행' },
  { key: 'id', label: '철관리번호' },
  { key: 'raw', label: '문서번호(원문)' },
  { key: 'full', label: '문서번호 전체' },
  { key: 'source', label: '출처 열' },
];
