/* 명단 대조 엔진 — 두 목록의 이름·부서·번호를 정규화해 겹침/차이/중복/오타 후보를 찾는다.
 *
 * 원본: 2026-10-07 세션의 Excel 이름 비교(VBA·openpyxl MATCH). 원본은 정확히 같은
 * 문자열만 찾았기 때문에 「홍길동」과 「홍 길동」, 「(주)누리」와 「누리」를 다른 사람으로
 * 셌다. 이 엔진은 정규화 단계를 눈에 보이게 두고, 어느 규칙이 작동했는지 돌려준다.
 */

export const DEFAULT_OPTIONS = {
  ignoreSpace: true,
  ignoreCase: true,
  unifyWidth: true,
  unifyMarks: true,
  stripParen: false,
};

/* 전각 → 반각(NFKC), 자주 섞이는 가운뎃점·하이픈·점을 하나로. */
export function unifyWidth(s) {
  return String(s).normalize ? String(s).normalize('NFKC') : String(s);
}

export function unifyMarks(s) {
  return String(s)
    .replace(/[\u00b7\u2027\u30fb\u318d\uff65\u22c5]/g, '·')
    .replace(/[-\u2010\u2011\u2012\u2013\u2014\u2015\uff0d]/g, '-')
    .replace(/[\u3001\uff0c]/g, ',');
}

export function stripParen(s) {
  return String(s).replace(/[(（\[【][^)）\]】]*[)）\]】]/g, ' ');
}

export function normalize(s, opts = DEFAULT_OPTIONS) {
  let v = String(s == null ? '' : s);
  if (opts.unifyWidth) v = unifyWidth(v);
  if (opts.stripParen) v = stripParen(v);
  if (opts.unifyMarks) v = unifyMarks(v);
  v = v.trim();
  if (opts.ignoreCase) v = v.toLowerCase();
  if (opts.ignoreSpace) v = v.replace(/\s+/g, '');
  else v = v.replace(/\s+/g, ' ');
  return v;
}

/* 목록 문자열 → 항목 배열. 빈 줄은 버리고, 줄 번호는 남긴다. */
export function parseList(text, { splitComma = false } = {}) {
  const out = [];
  String(text || '')
    .split(/\r?\n/)
    .forEach((line, i) => {
      const parts = splitComma ? line.split(/[,;\t]/) : [line];
      parts.forEach((p) => {
        const value = p.trim();
        if (value) out.push({ value, line: i + 1 });
      });
    });
  return out;
}

export function levenshtein(a, b, cap = 3) {
  const s = String(a);
  const t = String(b);
  if (s === t) return 0;
  if (Math.abs(s.length - t.length) > cap) return cap + 1;
  let prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < best) best = cur[j];
    }
    if (best > cap) return cap + 1;
    prev = cur;
  }
  return prev[t.length];
}

export function compareLists(listA, listB, opts = DEFAULT_OPTIONS, { nearDistance = 1, nearLimit = 60 } = {}) {
  const A = parseList(listA);
  const B = parseList(listB);
  const keyOf = (item) => normalize(item.value, opts);

  function bucket(items) {
    const map = new Map();
    for (const item of items) {
      const key = keyOf(item);
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return map;
  }

  const ma = bucket(A);
  const mb = bucket(B);

  const both = [];
  const onlyA = [];
  const onlyB = [];
  const dupA = [];
  const dupB = [];

  for (const [key, items] of ma) {
    if (mb.has(key)) {
      both.push({ key, a: items, b: mb.get(key) });
      if (items.length > 1) dupA.push({ key, items });
      if (mb.get(key).length > 1) dupB.push({ key, items: mb.get(key) });
    } else onlyA.push({ key, items });
  }
  for (const [key, items] of mb) {
    if (!ma.has(key)) onlyB.push({ key, items });
  }

  /* 오타 후보 — 정규화 키끼리 편집거리 1 이하인 짝(양쪽 모두 한 번만 나온 경우만). */
  const near = [];
  if (nearDistance > 0) {
    const aSingles = onlyA.filter((x) => x.items.length === 1);
    const bSingles = onlyB.filter((x) => x.items.length === 1);
    for (const a of aSingles) {
      for (const b of bSingles) {
        const d = levenshtein(a.key, b.key, nearDistance);
        if (d > 0 && d <= nearDistance) {
          near.push({ a: a.items[0].value, b: b.items[0].value, distance: d, lineA: a.items[0].line, lineB: b.items[0].line });
        }
      }
    }
    near.sort((x, y) => x.distance - y.distance || x.a.localeCompare(y.a, 'ko'));
  }

  return {
    counts: {
      a: A.length,
      b: B.length,
      both: both.reduce((n, x) => n + Math.min(x.a.length, x.b.length), 0),
      onlyA: onlyA.reduce((n, x) => n + x.items.length, 0),
      onlyB: onlyB.reduce((n, x) => n + x.items.length, 0),
      dupA: dupA.reduce((n, x) => n + x.items.length - 1, 0),
      dupB: dupB.reduce((n, x) => n + x.items.length - 1, 0),
    },
    both,
    onlyA,
    onlyB,
    dupA,
    dupB,
    near: near.slice(0, nearLimit),
    nearTruncated: near.length > nearLimit,
  };
}

export function compareRows(result) {
  const rows = [];
  const push = (status, ko, value, extra = {}) => rows.push({ status, ko, value, ...extra });
  result.both.forEach((x) => push('both', '겹침', x.a.map((i) => i.value).join(' / '), {
    note: x.a.length > 1 || x.b.length > 1 ? `A ${x.a.length}건 · B ${x.b.length}건` : '',
  }));
  result.onlyA.forEach((x) => x.items.forEach((i) => push('onlyA', 'A에만', i.value, { note: `A ${i.line}행` })));
  result.onlyB.forEach((x) => x.items.forEach((i) => push('onlyB', 'B에만', i.value, { note: `B ${i.line}행` })));
  result.dupA.forEach((x) => x.items.slice(1).forEach((i) => push('dupA', 'A 중복', i.value, { note: `A ${i.line}행` })));
  result.dupB.forEach((x) => x.items.slice(1).forEach((i) => push('dupB', 'B 중복', i.value, { note: `B ${i.line}행` })));
  result.near.forEach((x) => push('near', '오타 후보', `${x.a} ↔ ${x.b}`, { note: `거리 ${x.distance}` }));
  return rows;
}

export const MATCH_COLUMNS = [
  { key: 'status', label: '구분' },
  { key: 'ko', label: '판정' },
  { key: 'value', label: '값' },
  { key: 'note', label: '비고' },
];
