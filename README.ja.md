# @fringeworks/style-utils

`@fringeworks/style-utils` は、CSS のライブラリを作るための型と関数を集めた、誰かにとっては便利なライブラリです。\
オプションに応じたクラス名と CSS 変数を返すライブラリ（[`@fringeworks/style-layouts`](https://www.npmjs.com/package/@fringeworks/style-layouts)・[`@fringeworks/style-scroll`](https://www.npmjs.com/package/@fringeworks/style-scroll) など）で共通に使う、状態ごとの値の型と、それを扱う関数を提供します。

**[English README is available here](./README.md)**

## 特徴

- **状態ごとの値**: `StyleState` で、1つの値（すべての状態に同じ値）と、状態ごとの値（`{ base, hover }` など）のどちらでも受け付けるオプションを書けます
- **省略した状態はライブラリの既定値**: 状態ごとの値で省略した状態は、`base` の値を引き継がず、ライブラリの既定値のままにします
- **環境を問わない**: 型と純粋な関数だけで、DOM や React に依存しません

## インストール

```bash
npm install @fringeworks/style-utils
```

## 使い方

ライブラリのオプションを `StyleState` で受け付け、`fillStyleState` で状態ごとの値に揃えてから、CSS 変数にします。

```ts
import { fillStyleState, type StyleState } from '@fringeworks/style-utils';

type ThumbState = 'hover' | 'active';

type ScrollbarOptions = {
  thumbColor?: StyleState<string, ThumbState>;
};

function scrollbar(options: ScrollbarOptions) {
  const color = fillStyleState(options.thumbColor, ['hover', 'active']);
  return {
    '--my-scrollbar-thumbColor': color.base,
    '--my-scrollbar-thumbColor-hover': color.hover,
    '--my-scrollbar-thumbColor-active': color.active,
  };
}

scrollbar({ thumbColor: 'gray' });
// すべての状態が 'gray'

scrollbar({ thumbColor: { base: 'gray', hover: 'black' } });
// base は 'gray'、hover は 'black'、active は undefined（ライブラリの既定値のまま）
```

ライブラリの利用者は、`StyleState` の形でオプションを書きます。

```ts
scrollbar({ thumbColor: 'gray' }); // すべての状態で同じ値
scrollbar({ thumbColor: { hover: 'black' } }); // hover だけを変える
```

## API

| 関数                                           | 説明                                                            |
| ---------------------------------------------- | --------------------------------------------------------------- |
| `fillStyleState(value, states, defaultValue?)` | `StyleState` を、値が決まった状態だけを埋めたオブジェクトにする |
| `resolveStyleState(value, state)`              | `StyleState` から、1つの状態の値を取り出す                      |
| `resolveXY(common, x, y)`                      | 共通の値と軸ごとの値から、X 軸と Y 軸の値を決める               |

### `fillStyleState`

```ts
fillStyleState<T, S extends string>(
  value: StyleState<T, S> | undefined,
  states: readonly S[],
  defaultValue?: StyleState<T, S>,
): StyleStateRecord<T, S>
```

`StyleState` を受け取り、`value` と `defaultValue` から値が決まった状態だけを埋めた `StyleStateRecord` を返します。値が決まらなかった状態は含めません（ライブラリの既定値に任せます）。

- `value` が1つの値: すべての状態（`base` と `states`）に同じ値を入れます。`defaultValue` は使いません
- `value` が状態ごとのオブジェクト: 指定した状態はその値、省略した状態は `defaultValue` の値で埋めます
- `value` が `undefined`: `defaultValue` を `value` として扱います

`T` に `null` を含めると（`StyleState<string | null, S>` など）、`null` は「取り消す」ことを表す1つの値になり、`defaultValue` より優先します。アプリで共通の値などの下の層を取り消し、ライブラリの既定値に戻すオプションに使います（`null` の状態の CSS 変数は書かない、など）。`resolveStyleState` と `resolveXY` も、`null` を同じく値として扱います。

| 引数            | 型                              | 説明                                                                        |
| --------------- | ------------------------------- | --------------------------------------------------------------------------- |
| `value`         | `StyleState<T, S> \| undefined` | 元の値。オプションに指定されなかった場合は `undefined`                      |
| `states`        | `readonly S[]`                  | `base` 以外のすべての状態の名前                                             |
| `defaultValue?` | `StyleState<T, S>`              | `value` で省略した状態を補う値。1つの値か、状態ごとのオブジェクトで指定する |

```ts
fillStyleState<number, 'hover'>(8, ['hover']); // { base: 8, hover: 8 }
fillStyleState({ hover: 8 }, ['hover']); // { hover: 8 }
fillStyleState({ hover: 8 }, ['hover'], 2); // { base: 2, hover: 8 }
fillStyleState(undefined, ['hover'], { base: 2, hover: 3 }); // { base: 2, hover: 3 }
```

`value` に1つの値のリテラル（`8` や `'red'` など）を直接渡すと、`T` を正しく推論できないため、型引数を書きます。型が決まった変数（オプションの値など）を渡す場合は要りません。

### `resolveStyleState`

```ts
resolveStyleState<T, S extends string>(
  value: StyleState<T, S> | undefined,
  state: 'base' | S,
): T | undefined
```

`StyleState` から、指定した状態の値を返します。1つの値はどの状態でもその値を返し、状態ごとのオブジェクトは指定した状態の値を返します。省略した状態は、`base` の値を引き継がずに `undefined` を返します。

| 引数    | 型                              | 説明                   |
| ------- | ------------------------------- | ---------------------- |
| `value` | `StyleState<T, S> \| undefined` | 元の値                 |
| `state` | `'base' \| S`                   | 値を取り出す状態の名前 |

```ts
resolveStyleState<number, 'hover'>(8, 'hover'); // 8
resolveStyleState({ base: 4, hover: 8 }, 'hover'); // 8
resolveStyleState({ base: 4 }, 'hover'); // undefined
```

### `resolveXY`

```ts
resolveXY<T>(
  common: T | undefined,
  x: T | undefined,
  y: T | undefined,
): ResolveXYResult<T>
```

共通の値（`gap` など）と軸ごとの値（`gapX`・`gapY` など）から、X 軸と Y 軸の値を決めます。軸ごとの値が `undefined` の軸は、共通の値を使います（`null` は値として扱い、共通の値を使いません）。`0` や `''` は値として扱います。

| 引数     | 型               | 説明         |
| -------- | ---------------- | ------------ |
| `common` | `T \| undefined` | 共通の値     |
| `x`      | `T \| undefined` | X 軸だけの値 |
| `y`      | `T \| undefined` | Y 軸だけの値 |

```ts
resolveXY(4, undefined, 2); // { x: 4, y: 2 }
```

### 型

| 型                       | 説明                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `StyleState<T, S>`       | 状態によって値を変えられるスタイルの値。1つの値（`T`。すべての状態に効く）か `StyleStateRecord<T, S>`                     |
| `StyleStateRecord<T, S>` | 状態の名前をキーにした値のオブジェクト（`{ base?: T }` と、`S` の各状態の省略できる値）。省略した状態はライブラリの既定値 |
| `WithChildStyle<I, C>`   | コンテナーのオプション `C` に、子要素のオプション `I` をフラットに合わせた型。`C` を省略すると `I` だけになる             |
| `ElementStyle`           | 要素に付けるクラスとスタイル（`{ className?: string; style?: CSSCustomProperties }`）                                     |
| `ResolveXYResult<T>`     | `resolveXY` の戻り値（`{ x: T \| undefined; y: T \| undefined }`）                                                        |
| `CSSCustomProperties`    | CSS 変数のオブジェクト（キーが `--` で始まり、値が `string \| undefined`）                                                |

## ライセンス

MIT
