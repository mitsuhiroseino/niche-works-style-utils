import type { ResolveXYResult } from './types';

/**
 * 共通値・X値・Y値からX軸とY軸の値を確定する。
 * 軸別の値が未指定（undefined）の場合は共通値にフォールバックする。
 * T に null を含めた場合、null は「取り消す」ことを表す値として扱い、共通値にフォールバックしない。
 */
export default function resolveXY<T>(
  common: T | undefined,
  x: T | undefined,
  y: T | undefined,
): ResolveXYResult<T> {
  return {
    x: x === undefined ? common : x,
    y: y === undefined ? common : y,
  };
}
