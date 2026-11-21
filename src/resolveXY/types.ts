/**
 * `resolveXY` の戻り値。X 軸と Y 軸の値
 */
export type ResolveXYResult<T> = {
  /**
   * X 軸の値
   */
  x: T | undefined;

  /**
   * Y 軸の値
   */
  y: T | undefined;
};
