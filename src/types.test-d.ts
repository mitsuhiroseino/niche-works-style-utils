import { describe, expectTypeOf, it } from 'vitest';
import type { StyleState, StyleStateRecord, WithChildStyle } from './types';

// tsc（pnpm check）で確かめる型のテスト
describe('StyleState の型', () => {
  it('単純値と、状態ごとのオブジェクトを受け付ける', () => {
    expectTypeOf<8>().toExtend<StyleState<number, 'hover'>>();
    expectTypeOf<{ base: 4; hover: 8 }>().toExtend<
      StyleState<number, 'hover'>
    >();
    expectTypeOf<{ hover: 8 }>().toExtend<StyleState<number, 'hover'>>();
    expectTypeOf<{ base: 4; hover: 8 }>().toExtend<
      StyleStateRecord<number, 'hover'>
    >();
  });

  it('値の型と違う値は、型エラーになる', () => {
    // 状態ごとのオブジェクトの側（すべて省略できる型）に、違う型の値が当てはまらない
    // @ts-expect-error 真偽値は number の StyleState に渡せない
    const a: StyleState<number, 'hover'> = true;
    // @ts-expect-error 数値は string の StyleState に渡せない
    const b: StyleState<string, 'hover'> = 1;
    // @ts-expect-error 配列は number の StyleState に渡せない
    const c: StyleState<number, 'hover'> = [1, 2];
    // @ts-expect-error 状態ごとの値の型も確かめる
    const d: StyleState<number, 'hover'> = { hover: 'x' };
    // @ts-expect-error 知らない状態は受け付けない
    const e: StyleState<number, 'hover'> = { focus: 8 };
    expectTypeOf([a, b, c, d, e]).toBeArray();
  });
});

describe('WithChildStyle の型', () => {
  it('コンテナ側と子要素側のオプションを1つにする', () => {
    expectTypeOf<
      WithChildStyle<{ align?: 'start' }, { axis?: 'x' | 'y' }>
    >().toEqualTypeOf<{ axis?: 'x' | 'y' } & { align?: 'start' }>();
  });

  it('コンテナ側を省略すると、子要素側だけの型になる', () => {
    expectTypeOf<WithChildStyle<{ align?: 'start' }>>().toExtend<{
      align?: 'start';
    }>();
  });
});
