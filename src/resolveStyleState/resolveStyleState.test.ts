import resolveStyleState from './resolveStyleState';

type State = 'hover' | 'active';

const resolve = resolveStyleState<number, State>;

describe('resolveStyleState', () => {
  it('単純値はどの状態でもその値を返す', () => {
    expect(resolve(8, 'base')).toBe(8);
    expect(resolve(8, 'hover')).toBe(8);
    expect(resolve(0, 'active')).toBe(0);
  });

  it('StyleStateRecord は指定した状態の値を返す', () => {
    const value = { base: 4, hover: 8 };
    expect(resolve(value, 'base')).toBe(4);
    expect(resolve(value, 'hover')).toBe(8);
  });

  it('StyleStateRecord で省略した状態は undefined を返す（base の値は引き継がない）', () => {
    expect(resolve({ base: 4 }, 'hover')).toBeUndefined();
    expect(resolve({ hover: 8 }, 'base')).toBeUndefined();
  });

  it('undefined は undefined を返す', () => {
    expect(resolve(undefined, 'base')).toBeUndefined();
  });

  it('文字列の値も扱える', () => {
    expect(resolveStyleState<string, State>('red', 'hover')).toBe('red');
    expect(resolveStyleState({ base: 'red', hover: 'blue' }, 'hover')).toBe(
      'blue',
    );
  });

  it('null は、どの状態でも null を返す（取り消す値）', () => {
    const resolveNullable = resolveStyleState<number | null, State>;
    expect(resolveNullable(null, 'hover')).toBeNull();
    expect(resolveNullable({ hover: null }, 'hover')).toBeNull();
  });
});
