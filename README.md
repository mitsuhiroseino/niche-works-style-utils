# @fringeworks/style-utils

`@fringeworks/style-utils` is a library some will find handy, providing types and functions for building CSS libraries.\
It provides the type of per-state values and the functions that handle them, shared by libraries that return class names and CSS variables for their options (such as [`@fringeworks/style-layouts`](https://www.npmjs.com/package/@fringeworks/style-layouts) and [`@fringeworks/style-scroll`](https://www.npmjs.com/package/@fringeworks/style-scroll)).

**[日本語のREADMEはこちら](./README.ja.md)**

## Features

- **Per-state values**: With `StyleState`, an option accepts either a single value (the same value for every state) or per-state values (such as `{ base, hover }`)
- **Omitted states keep the library default**: A state omitted from per-state values does not inherit the `base` value; it keeps the library's default
- **Environment-agnostic**: Only types and pure functions, with no dependency on the DOM or React

## Installation

```bash
npm install @fringeworks/style-utils
```

## Usage

Accept an option of a library as `StyleState`, turn it into per-state values with `fillStyleState`, and then into CSS variables.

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
// 'gray' for every state

scrollbar({ thumbColor: { base: 'gray', hover: 'black' } });
// base is 'gray', hover is 'black', active is undefined (keeps the library default)
```

Users of the library write the option in the shape of `StyleState`.

```ts
scrollbar({ thumbColor: 'gray' }); // the same value for every state
scrollbar({ thumbColor: { hover: 'black' } }); // change only hover
```

## API

| Function                                       | Description                                                                            |
| ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| `fillStyleState(value, states, defaultValue?)` | Turns a `StyleState` into an object filled only with the states whose value is decided |
| `resolveStyleState(value, state)`              | Gets the value of one state from a `StyleState`                                        |
| `resolveXY(common, x, y)`                      | Decides the X-axis and Y-axis values from a common value and per-axis values           |

### `fillStyleState`

```ts
fillStyleState<T, S extends string>(
  value: StyleState<T, S> | undefined,
  states: readonly S[],
  defaultValue?: StyleState<T, S>,
): StyleStateRecord<T, S>
```

Takes a `StyleState` and returns a `StyleStateRecord` filled only with the states whose value is decided by `value` and `defaultValue`. States whose value is not decided are left out (left to the library default).

- `value` is a single value: puts the same value into every state (`base` and `states`). `defaultValue` is not used
- `value` is a per-state object: specified states get their values, and omitted states are filled with the value from `defaultValue`
- `value` is `undefined`: treats `defaultValue` as `value`

When `T` includes `null` (such as `StyleState<string | null, S>`), `null` becomes a single value meaning "clear", and takes precedence over `defaultValue`. Use it for options that clear a lower layer, such as an app-wide value, and go back to the library default (for example, by not writing the CSS variable for a `null` state). `resolveStyleState` and `resolveXY` also treat `null` as a value in the same way.

| Parameter       | Type                            | Description                                                                          |
| --------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| `value`         | `StyleState<T, S> \| undefined` | The source value. `undefined` when the option was not specified                      |
| `states`        | `readonly S[]`                  | The names of all states other than `base`                                            |
| `defaultValue?` | `StyleState<T, S>`              | The value that fills states omitted in `value`. A single value or a per-state object |

```ts
fillStyleState<number, 'hover'>(8, ['hover']); // { base: 8, hover: 8 }
fillStyleState({ hover: 8 }, ['hover']); // { hover: 8 }
fillStyleState({ hover: 8 }, ['hover'], 2); // { base: 2, hover: 8 }
fillStyleState(undefined, ['hover'], { base: 2, hover: 3 }); // { base: 2, hover: 3 }
```

When you pass a single literal value (such as `8` or `'red'`) directly to `value`, `T` cannot be inferred correctly, so write the type arguments. They are not needed when you pass a variable whose type is already decided (such as an option value).

### `resolveStyleState`

```ts
resolveStyleState<T, S extends string>(
  value: StyleState<T, S> | undefined,
  state: 'base' | S,
): T | undefined
```

Returns the value of the specified state from a `StyleState`. A single value is returned for every state, and a per-state object returns the value of the specified state. An omitted state returns `undefined` without inheriting the `base` value.

| Parameter | Type                            | Description                               |
| --------- | ------------------------------- | ----------------------------------------- |
| `value`   | `StyleState<T, S> \| undefined` | The source value                          |
| `state`   | `'base' \| S`                   | The name of the state to get the value of |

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

Decides the X-axis and Y-axis values from a common value (such as `gap`) and per-axis values (such as `gapX` and `gapY`). An axis whose value is `undefined` uses the common value (`null` is treated as a value and does not use the common value). `0` and `''` are treated as values.

| Parameter | Type             | Description                   |
| --------- | ---------------- | ----------------------------- |
| `common`  | `T \| undefined` | The common value              |
| `x`       | `T \| undefined` | The value for the X axis only |
| `y`       | `T \| undefined` | The value for the Y axis only |

```ts
resolveXY(4, undefined, 2); // { x: 4, y: 2 }
```

### Types

| Type                     | Description                                                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `StyleState<T, S>`       | A style value that can change by state. A single value (`T`, applied to every state) or a `StyleStateRecord<T, S>`                           |
| `StyleStateRecord<T, S>` | An object of values keyed by state name (`{ base?: T }` and an optional value for each state in `S`). Omitted states use the library default |
| `WithChildStyle<I, C>`   | The type that flatly merges the child options `I` into the container options `C`. Omitting `C` gives `I` alone                               |
| `ElementStyle`           | The class and style to apply to an element (`{ className?: string; style?: CSSCustomProperties }`)                                           |
| `ResolveXYResult<T>`     | The return value of `resolveXY` (`{ x: T \| undefined; y: T \| undefined }`)                                                                 |
| `CSSCustomProperties`    | An object of CSS variables (keys start with `--`, values are `string \| undefined`)                                                          |

## License

MIT
