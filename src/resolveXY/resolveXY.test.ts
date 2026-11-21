import resolveXY from './resolveXY';

describe('resolveXY', () => {
  it('軸ごとの値が無ければ、共通の値を両方の軸に使う', () => {
    expect(resolveXY(4, undefined, undefined)).toEqual({ x: 4, y: 4 });
  });

  it('軸ごとの値は、共通の値より優先する', () => {
    expect(resolveXY(4, 8, undefined)).toEqual({ x: 8, y: 4 });
    expect(resolveXY(4, undefined, 2)).toEqual({ x: 4, y: 2 });
    expect(resolveXY(4, 8, 2)).toEqual({ x: 8, y: 2 });
  });

  it('0 や空文字は値として扱い、共通の値で上書きしない', () => {
    expect(resolveXY<number | string>(4, 0, '')).toEqual({ x: 0, y: '' });
  });

  it('どれも無ければ、両方の軸が undefined になる', () => {
    expect(resolveXY(undefined, undefined, undefined)).toEqual({
      x: undefined,
      y: undefined,
    });
  });

  it('軸ごとの null は、共通の値を使わずに null のままにする（取り消す値）', () => {
    expect(resolveXY<number | null>(4, null, undefined)).toEqual({
      x: null,
      y: 4,
    });
  });
});
