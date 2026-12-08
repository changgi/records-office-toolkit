import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import {
  findDocNumbers, expandRange, normDash, countLetters, detectDelimiter,
  parseDelimited, parseCSV, toCSV, toTSV, pickIdColumn, extractTable, DOC_COLUMNS,
} from '../assets/docno.js';

describe('문서번호 패턴', () => {
  it('기본형 한 건', () => {
    const hits = findDocNumbers('기획행정담당관-351-92');
    expect(hits).toHaveLength(1);
    expect(hits[0].org).toBe('기획행정담당관');
    expect(hits[0].seg).toBe('351-92');
    expect(hits[0].expanded).toEqual(['기획행정담당관-351-92']);
    expect(hits[0].kind).toBe('single');
  });

  it('물결표 범위를 낱개로 펼친다', () => {
    const [hit] = findDocNumbers('기획행정담당관-351-92~94');
    expect(hit.expanded).toEqual([
      '기획행정담당관-351-92',
      '기획행정담당관-351-93',
      '기획행정담당관-351-94',
    ]);
    expect(hit.flags).toEqual([]);
    expect(hit.kind).toBe('range');
  });

  it('네 가지 물결표를 모두 인정한다', () => {
    for (const tilde of ['~', '∼', '〜', '～']) {
      const [hit] = findDocNumbers(`조사1과-1005${tilde}1007`);
      expect(hit.expanded).toHaveLength(3);
    }
  });

  it('대시 일곱 가지를 보통 하이픈으로 통일한다', () => {
    const [hit] = findDocNumbers('조사1과–540');
    expect(hit.raw).toBe('조사1과-540');
    expect(normDash('\u2014')).toBe('-');
  });

  it('0을 채운 자릿수를 유지한다 (08~10)', () => {
    const { expanded } = expandRange('운영지원과', '77-08', '10');
    expect(expanded).toEqual(['운영지원과-77-08', '운영지원과-77-09', '운영지원과-77-10']);
  });

  it('역순 범위는 펼치지 않고 원문을 남긴다', () => {
    const { expanded, flags } = expandRange('기획행정담당관', '351-94', '92');
    expect(expanded).toEqual(['기획행정담당관-351-94']);
    expect(flags).toContain('reversed');
  });

  it('500건을 넘는 범위는 펼치지 않는다', () => {
    const { flags } = expandRange('조사1과', '100', '900');
    expect(flags).toContain('too-wide');
  });

  it('범위 끝이 기관명까지 적힌 형태도 읽는다', () => {
    const [hit] = findDocNumbers('기획행정담당관-351-92~기획행정담당관-351-94');
    expect(hit.expanded).toEqual([
      '기획행정담당관-351-92',
      '기획행정담당관-351-93',
      '기획행정담당관-351-94',
    ]);
  });

  it('지번(산63-2)은 기관 글자가 1개라 문서번호가 아니다', () => {
    expect(findDocNumbers('산63-2 지번')).toHaveLength(0);
    expect(countLetters('산63')).toBe(1);
  });

  it('문장 속에서 앞 글자에 붙은 경우는 잡지 않는다', () => {
    expect(findDocNumbers('문서기획행정담당관-351-92')).toHaveLength(1); // 앞이 한글이면 기관명 일부로 본다
    const hits = findDocNumbers('기획행정담당관-351-92호');
    expect(hits[0].org).toBe('기획행정담당관');
  });

  it('한 문자열의 여러 건을 모두 찾는다', () => {
    const hits = findDocNumbers('조사1과-1005~1008, 운영지원과-77');
    expect(hits).toHaveLength(2);
    expect(hits[0].expanded).toHaveLength(4);
    expect(hits[1].expanded).toEqual(['운영지원과-77']);
  });
});

describe('표 읽기', () => {
  it('탭이 있으면 TSV 로 본다', () => {
    expect(detectDelimiter('a\tb\nc\td')).toBe('\t');
  });

  it('쉼표만 있으면 CSV 로 본다', () => {
    expect(detectDelimiter('a,b\nc,d')).toBe(',');
  });

  it('구분자가 없으면 줄 단위로 본다', () => {
    expect(detectDelimiter('한 줄\n두 줄')).toBe('line');
  });

  it('따옴표 안의 쉼표·줄바꿈을 지킨다', () => {
    const rows = parseCSV('a,b\n"x, y","z\nw"');
    expect(rows).toEqual([['a', 'b'], ['x, y', 'z\nw']]);
  });

  it('BOM 을 걷어내고 머리글을 읽는다', () => {
    const t = parseDelimited('\ufeff철관리번호\t제목\nEA1\t보고');
    expect(t.header).toEqual(['철관리번호', '제목']);
    expect(t.rows).toEqual([['EA1', '보고']]);
  });

  it('머리글 없는 표는 열1·열2 로 부른다', () => {
    const t = parseDelimited('a,b\nc,d', { header: false });
    expect(t.header).toEqual(['열1', '열2']);
    expect(t.rows).toHaveLength(2);
  });

  it('줄 단위 텍스트는 한 열로 읽고 머리글을 만들지 않는다', () => {
    const t = parseDelimited('기획행정담당관-351-92\n조사1과-540');
    expect(t.header).toEqual(['내용']);
    expect(t.rows).toHaveLength(2);
  });

  it('철관리번호 열을 자동으로 찾는다', () => {
    expect(pickIdColumn(['순번', '철관리번호', '제목'])).toBe('철관리번호');
    expect(pickIdColumn(['순번', '제목'])).toBe('');
    expect(pickIdColumn(['순번', '관리번호'], '관리번호')).toBe('관리번호');
  });

  it('CSV 내보내기는 BOM 으로 시작하고 쉼표를 감싼다', () => {
    const out = toCSV([{ a: 'x,y' }], [{ key: 'a', label: '값' }]);
    expect(out.charCodeAt(0)).toBe(0xfeff);
    expect(out).toContain('"x,y"');
  });

  it('TSV 내보내기는 탭을 공백으로 바꾼다', () => {
    const out = toTSV([{ a: 'x\ty' }], [{ key: 'a', label: '값' }]);
    expect(out.split('\n')[1]).toBe('x y');
  });
});

describe('표에서 문서번호 뽑기', () => {
  const sample = fs.readFileSync(new URL('../data/sample-rows.tsv', import.meta.url), 'utf8');

  it('샘플 표에서 행·건수를 센다', () => {
    const table = parseDelimited(sample);
    const res = extractTable(table, { idColumn: '철관리번호' });
    expect(res.summary.scanned).toBe(5);
    expect(res.summary.found).toBe(4);
    // 351-91(1) + 351-92~94(3) + 1005~1008, 77(5) + 540(1) = 10
    expect(res.summary.expanded).toBe(10);
    expect(res.warnings).toHaveLength(0);
  });

  it('펼치지 않으면 한 행에 모아 적는다', () => {
    const table = parseDelimited(sample);
    const res = extractTable(table, { idColumn: '철관리번호', explode: false });
    const row = res.rows.find((r) => r.id === 'DA1367042');
    expect(row.full.split(', ')).toHaveLength(3);
  });

  it('같은 행의 같은 표기는 한 번만 센다', () => {
    const table = parseDelimited('제목\n기획행정담당관-351-91 / 기획행정담당관-351-91');
    const res = extractTable(table);
    expect(res.rows).toHaveLength(1);
  });

  it('검색 열을 좁힐 수 있다', () => {
    const table = parseDelimited(sample);
    const res = extractTable(table, { idColumn: '철관리번호', searchColumns: ['비고'] });
    expect(res.summary.found).toBe(0);
  });

  it('역순 범위는 경고로 남기고 원문을 유지한다', () => {
    const table = parseDelimited('제목\n기획행정담당관-351-94~92');
    const res = extractTable(table);
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0].flags).toContain('reversed');
  });

  it('내보내기 열 정의가 5개다', () => {
    expect(DOC_COLUMNS.map((c) => c.key)).toEqual(['row', 'id', 'raw', 'full', 'source']);
  });
});
