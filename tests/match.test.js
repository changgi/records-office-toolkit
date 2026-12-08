import { describe, it, expect } from 'vitest';
import {
  normalize, parseList, levenshtein, compareLists, compareRows,
  unifyWidth, unifyMarks, stripParen, DEFAULT_OPTIONS, MATCH_COLUMNS,
} from '../assets/match.js';

describe('정규화', () => {
  it('전각 영문·숫자를 반각으로', () => {
    expect(unifyWidth('ＡＢＣ１２３')).toBe('ABC123');
  });

  it('가운뎃점·하이픈 계열을 하나로', () => {
    expect(unifyMarks('가·나ㆍ다')).toBe('가·나·다');
    expect(unifyMarks('A—B–C')).toBe('A-B-C');
  });

  it('괄호 주석을 옵션으로 걷어낸다', () => {
    expect(stripParen('홍길동(기획과)')).toBe('홍길동 ');
    expect(normalize('홍길동(기획과)', { ...DEFAULT_OPTIONS, stripParen: true })).toBe('홍길동');
  });

  it('기본 옵션은 공백·대소문자를 무시한다', () => {
    expect(normalize('  Kim  Min-su ')).toBe(normalize('kimmin-su'));
  });

  it('공백 무시를 끄면 한 칸으로 줄인다', () => {
    expect(normalize('김  민수', { ...DEFAULT_OPTIONS, ignoreSpace: false })).toBe('김 민수');
  });
});

describe('목록 읽기', () => {
  it('빈 줄을 버리고 줄 번호를 남긴다', () => {
    const list = parseList('가\n\n나\n ');
    expect(list).toEqual([{ value: '가', line: 1 }, { value: '나', line: 3 }]);
  });

  it('쉼표로 나눌 수 있다', () => {
    expect(parseList('가, 나;다', { splitComma: true })).toHaveLength(3);
  });
});

describe('편집거리', () => {
  it('한 글자 차이를 센다', () => {
    expect(levenshtein('김민수', '김민서')).toBe(1);
    expect(levenshtein('홍길동', '홍길동')).toBe(0);
  });

  it('차이가 크면 상한에서 끊는다', () => {
    expect(levenshtein('가나다라', '마바사아', 1)).toBe(2);
  });
});

describe('명단 대조', () => {
  const A = '김민수\n이서연\n박지훈\n최유진\n정다은';
  const B = '이서연\n박지훈\n한지우\n정다은';

  it('겹침·A에만·B에만을 센다', () => {
    const r = compareLists(A, B);
    expect(r.counts.a).toBe(5);
    expect(r.counts.b).toBe(4);
    expect(r.counts.both).toBe(3);
    expect(r.counts.onlyA).toBe(2);
    expect(r.counts.onlyB).toBe(1);
  });

  it('공백·전각이 달라도 같은 사람으로 본다', () => {
    const r = compareLists('홍 길동\n김민수', '홍길동\nＫＩＭ민수');
    expect(r.counts.both).toBe(1);
    expect(r.counts.onlyA).toBe(1);
    expect(r.counts.onlyB).toBe(1);
  });

  it('중복을 따로 센다', () => {
    const r = compareLists('김민수\n김민수\n이서연', '김민수');
    expect(r.counts.dupA).toBe(1);
    expect(r.dupA[0].items).toHaveLength(2);
  });

  it('한 글자 차이는 오타 후보로 올린다', () => {
    const r = compareLists('김민수', '김민서');
    expect(r.near).toHaveLength(1);
    expect(r.near[0]).toMatchObject({ a: '김민수', b: '김민서', distance: 1 });
  });

  it('오타 후보는 끌 수 있다', () => {
    const r = compareLists('김민수', '김민서', DEFAULT_OPTIONS, { nearDistance: 0 });
    expect(r.near).toHaveLength(0);
  });

  it('괄호 주석 옵션이 켜지면 직함을 걷어내고 맞춘다', () => {
    const r = compareLists('홍길동(기획과)', '홍길동', { ...DEFAULT_OPTIONS, stripParen: true });
    expect(r.counts.both).toBe(1);
  });

  it('결과 표 행을 상태별로 만든다', () => {
    const rows = compareRows(compareLists(A, B));
    const statuses = new Set(rows.map((r) => r.status));
    expect(statuses.has('both')).toBe(true);
    expect(statuses.has('onlyA')).toBe(true);
    expect(statuses.has('onlyB')).toBe(true);
    expect(rows.filter((r) => r.status === 'onlyA')).toHaveLength(2);
  });

  it('내보내기 열 정의가 4개다', () => {
    expect(MATCH_COLUMNS.map((c) => c.label)).toEqual(['구분', '판정', '값', '비고']);
  });
});
