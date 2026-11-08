---
slug: /foundations/theming
title: Theming
description: The themes of Oneki UI, the structure of a theme, and how to customize a theme or build your own.
sidebar_position: 1
---

# Theming

Every component of Oneki UI reads its colors, spacings, fonts and sizes from a **theme**. Change the theme and
every component follows: you never hard-code a color in a component.

```tsx
import { BaseTheme, TailwindTheme, baseTheme, tailwindTheme, tailwindPalette } from 'onekijs-ui';
import { ClarityTheme, clarityTheme, clarityPalette } from 'onekijs-theme-clarity';
```

## The provided themes

| Theme | Import | Content |
| ----- | ------ | ------- |
| `ClarityTheme` | `onekijs-theme-clarity` | Inspired by the [Clarity Design System](https://clarity.design): the Clarity palette, the Clarity City font, uppercase buttons, global styles. |
| `TailwindTheme` | `onekijs-ui` | The default tokens with the Tailwind CSS palette. No global styles. |
| `BaseTheme` | `onekijs-ui` | The default tokens **without a palette**. It is the base of the two other themes, and of yours. |

A theme is a React component. It puts the theme in the context of
[styled-components](https://styled-components.com) (a `ThemeProvider`) and renders the global styles of the theme, if
any. Wrap your application in it, inside the `<App>` of Oneki.js:

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';

createRoot(document.getElementById('root')!).render(
  <App>
    <ClarityTheme>
      <AppRoutes />
    </ClarityTheme>
  </App>,
);
```

:::note Next.js
With `onekijs-next`, give the theme to the `Theme` prop of `<App>` and import it from `onekijs-theme-clarity/next`
(this entry does not import the font). Load the Clarity City font with
`import 'onekijs-theme-clarity/font.css'` in your root layout.
:::

Each theme also exists as a function that returns the theme object: `baseTheme()`, `tailwindTheme()`,
`clarityTheme()`. They accept the same overrides as the `theme` prop (see [Customize a theme](#customize-a-theme)).

## How a color is resolved

Colors go through two levels:

1. A **semantic color** (`theme.colors`): `primary`, `success`, `danger`, `lighter`, `background`, ... Its value is
   the key of a color of the palette: `colors.primary` is `'blue-600'` in the Clarity theme.
2. The **palette** (`theme.palette.colors`): the actual CSS values. `palette.colors['blue-600']` is
   `'hsl(198, 100%, 32%)'` in the Clarity theme.

The components and the [style helpers](./styling.md) resolve a color in this order: a semantic color, then a key of
the palette, then the value as is. So `'primary'`, `'blue-600'` and `'#0072a3'` are all valid colors.

```tsx live
import styled from 'styled-components';
import { backgroundColor, color, padding, borderRadius } from 'onekijs-ui';

const Swatch = styled.div<{ $value: string }>`
  ${(props) => backgroundColor(props.$value)}
  ${color('white')}
  ${padding('md')}
  ${borderRadius('sm')}
`;

export default function Example() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
      <Swatch $value="primary">primary (semantic)</Swatch>
      <Swatch $value="purple-600">purple-600 (palette)</Swatch>
      <Swatch $value="#2f855a">#2f855a (CSS value)</Swatch>
    </div>
  );
}
```

Change the theme of the example (Clarity or Tailwind): `primary` and `purple-600` change, the CSS value does not.

## Structure of a theme

The type of a theme is `Theme` (from `onekijs-ui`). The default values are in
[`theme/base.tsx`](https://github.com/oneki/onekijs/blob/master/packages/onekijs-ui/src/theme/base.tsx), the Clarity
values in [`onekijs-theme-clarity`](https://github.com/oneki/onekijs/blob/master/packages/onekijs-theme-clarity/src/base.tsx).

### Global tokens

| Key | Content | Keys | Example (base theme) |
| --- | ------- | ---- | -------------------- |
| `breakpoints` | The minimal widths of the responsive variants | `xs`, `sm`, `md`, `lg`, `xl` | `md: '992px'` |
| `colors` | The semantic colors: a key of the palette (or a CSS color) | see below | `primary: 'blue-500'` |
| `palette.colors` | The CSS values of the colors | `<color>-<weight>`, `white`, `black`, `transparent`, `current` | `'blue-500': '#4299e1'` (Tailwind) |
| `spacings` | Margins, paddings and gaps | `none`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` ... `13xl`, `px` | `lg: '1rem'` |
| `font.families` | The font stacks | `sans`, `serif`, `mono` | `sans: 'Roboto, ...'` |
| `font.sizes` | The font sizes | `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` ... `6xl`, `default` | `default: '.875rem'` |
| `font.lineHeights` | The line heights | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl` | `md: 1.5` |
| `font.spacings` | The letter spacings | `xs`, `sm`, `md`, `lg`, `xl`, `2xl` | `lg: '0.025em'` |
| `font.weights` | The font weights | `hairline`, `thin`, `light`, `normal`, `medium`, `semibold`, `bold`, `extrabold`, `black` | `bold: 700` |
| `radius` | The border radiuses | `none`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `full` | `sm: '0.25rem'` |
| `shadow` | The box shadows | `default`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `inner`, `outline`, `none` | |
| `sizes` | Widths and heights | `0` ... `64`, `px`, `xs` ... `6xl`, `screen-sm` ... `screen-xl` | `64: '16rem'` |
| `GlobalStyles` | A component created with `createGlobalStyle`, rendered by the theme | | Clarity only |

The semantic colors (`ColorKeys`) are: `white`, `lightest`, `lighter`, `light`, `dark`, `darker`, `darkest`,
`black`, `success`, `info`, `warning`, `danger`, `primary`, `secondary`, `blue`, `red`, `purple`, `pink`, `indigo`,
`teal`, `orange`, `yellow`, `green`, `lightblue`, `lightred`, `lightpurple`, `lightpink`, `lightindigo`, `lightteal`,
`lightorange`, `lightyellow`, `lightgreen` and `background` (the background of the page).

:::note Clarity and the rem unit
The global styles of the Clarity theme set the font size of `html` to `125%`: `1rem` is `20px`. That is why the
Clarity spacings and font sizes have smaller rem values than the base theme.
:::

### Component tokens

Each component has its own block of tokens. The values are usually theme keys (`'primary'`, `'sm'`, `'bold'`), but
any CSS value works.

| Key | Component |
| --- | --------- |
| `buttons.<color>` | `Button`, one block per semantic color (the `kind` of the button): colors per pattern (`bgColor`, `bgColorOutline`, `bgColorFlat`, `hoverBgColor`, ...), paddings, radius, font size and line height per size (`paddingXMedium`, `borderRadiusSmall`, `fontSizeLarge`, ...) |
| `tooltip.<color>` | `Tooltip`, one block per color |
| `input`, `textarea` | `Input`, `Textarea`: colors, borders, focus, paddings and font size per size (`smPaddingY`, `lgFontSize`, ...) |
| `checkbox` | `Checkbox` |
| `slider` | `Slider` |
| `label` | The label of the form fields |
| `fieldLayout` | The layout of the form fields: margins, help icon, description |
| `link` | The links (`<a>`), used by the global styles of the Clarity theme |
| `table` | `Table`: header (`th*`), cells (`td*`), filters, hover and strip colors |
| `tab` | `Tabs` |
| `wizard` | `Wizard` |
| `accordion` | `Accordion` |
| `card` | `Card`, `FormCard` |
| `properties` | `Properties` |
| `modal` | `Modal`: mask, sizes, radius |
| `dashboard.<area>` | `Dashboard`: the `bgColor` of `header`, `left`, `body`, `right` and `footer` |

The [page of each component](../components/index.md) lists its tokens. The exact list is the `Theme` type in
[`styles/typings.ts`](https://github.com/oneki/onekijs/blob/master/packages/onekijs-ui/src/styles/typings.ts).

## Customize a theme

`ClarityTheme`, `TailwindTheme` and `BaseTheme` accept a `theme` prop. It is **deep-merged** with the theme: pass
only the tokens you change, the other tokens keep their value.

```tsx live theme=clarity
import { ClarityTheme } from 'onekijs-theme-clarity';
import { Button, Checkbox, DeepPartial, Theme } from 'onekijs-ui';

const overrides: DeepPartial<Theme> = {
  colors: {
    primary: 'purple-600',
  },
};

export default function Example() {
  return (
    <ClarityTheme theme={overrides} globalStyles={false}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Button>Solid</Button>
        <Button pattern="outline">Outline</Button>
        <Checkbox label="Remember me" value={true} />
      </div>
    </ClarityTheme>
  );
}
```

Everything that uses `primary` (buttons, checkboxes, focused inputs, active tabs, ...) is now purple, including the
hover colors.

A few tokens are **derived** from the colors when the theme is built: the hover colors of the buttons
(`buttons.<color>.hoverBgColor`, `hoverBorderColor`, `hoverColorFlat`, `hoverBgColorOutline`), the hover color of the
table rows (`table.tdHoverBgColor`), the colors of the accordion (`accordion.hoverBgColor`, `activeBgColor`) and the
link color of the tooltips. They are lighter or darker shades of the color on its palette scale (`purple-600` gives
`purple-500`, ...), so they follow a color you override when it is a key of the palette. With a CSS color
(`'#7c3aed'`), there is no scale: the derived tokens take the color itself, set them to choose a hover color.

:::tip TypeScript
The type of the `theme` prop is `DeepPartial<Theme>` (exported by `onekijs-ui`): every token is optional, at any depth.
Type your overrides with it to have the completion of the tokens.
:::

### Customize a component

The tokens of a component change all its instances. Here, the cards and the inputs:

```tsx live theme=clarity
import { ClarityTheme } from 'onekijs-theme-clarity';
import { Card, DeepPartial, Input, Theme } from 'onekijs-ui';

const overrides: DeepPartial<Theme> = {
  card: {
    bgColor: 'lightest',
    borderColor: 'primary',
    borderRadius: 'lg',
    fontCase: 'none',
    fontColor: 'darkest',
  },
  input: {
    borderRadius: 'lg',
    borderFocusColor: 'success',
    paddingX: 'lg',
  },
};

export default function Example() {
  return (
    <ClarityTheme theme={overrides} globalStyles={false}>
      <Card title="Profile">
        <Input placeholder="Your name" />
      </Card>
    </ClarityTheme>
  );
}
```

### Where to put the overrides

Pass the overrides to the theme at the root of your application:

```tsx title="src/main.tsx"
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { DeepPartial, Theme } from 'onekijs-ui';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';

const overrides: DeepPartial<Theme> = {
  colors: { primary: 'purple-600' },
  font: { families: { sans: 'Inter, sans-serif' } },
};

createRoot(document.getElementById('root')!).render(
  <App>
    <ClarityTheme theme={overrides}>
      <AppRoutes />
    </ClarityTheme>
  </App>,
);
```

A theme can also be nested to restyle one part of the page, as in the examples above. The nested theme replaces the
theme for its children. Its global styles (if any) would apply to the whole page: give `globalStyles={false}` to a
nested theme, so that only the theme at the root renders them.

The theme does not modify the object of the overrides: the same object can be given to several themes.

## Global styles

`GlobalStyles` is a component created with `createGlobalStyle` of styled-components. The theme renders it once, with
the theme in its props. The Clarity theme uses it to reset the box model (`preflight()`), set the font of the `body`
and style the links. `TailwindTheme` and `BaseTheme` have no global styles.

Replace them by your own in the `theme` prop. `preflight()`, exported by `onekijs-ui`, is the reset of the box model
(`box-sizing: border-box` and no border by default):

```tsx title="src/theme.tsx"
import { createGlobalStyle } from 'styled-components';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { FCC } from 'onekijs';
import { DeepPartial, fontFamily, preflight, Theme } from 'onekijs-ui';

const GlobalStyles = createGlobalStyle`
  ${preflight()}
  body {
    margin: 0;
    ${fontFamily('sans')}
  }
`;

const overrides: DeepPartial<Theme> = { GlobalStyles };

export const AppTheme: FCC = ({ children }) => <ClarityTheme theme={overrides}>{children}</ClarityTheme>;
```

## Create your own theme

A theme is the base tokens (`baseTheme`) plus a palette and your semantic colors. Write a function that builds the
theme, and a component that renders it with `BaseTheme`. This is how `TailwindTheme` and `ClarityTheme` are built.

The base colors reference the keys of the Tailwind palette (`gray-100` ... `gray-900`, `blue-500`, `green-500`,
...): start from `tailwindPalette` and add your colors, or give a palette with the same keys.

```tsx live
import { FCC } from 'onekijs';
import {
  BaseTheme,
  baseTheme,
  Button,
  DeepPartial,
  mergeTheme,
  Palette,
  tailwindPalette,
  Theme,
  ThemeProps,
} from 'onekijs-ui';

const brandPalette: Palette = {
  colors: {
    ...tailwindPalette.colors,
    'brand-100': '#fdf2e9',
    'brand-500': '#e67e22',
    'brand-600': '#d35400',
    'brand-700': '#a04000',
  },
};

export const brandTheme = (customTheme: DeepPartial<Theme> = {}): Theme => {
  const theme = {
    palette: brandPalette,
    colors: { primary: 'brand-600' },
    buttons: {
      primary: {
        hoverBgColor: 'brand-700',
        hoverBorderColor: 'brand-700',
        hoverBgColorOutline: 'brand-100',
        borderRadiusMedium: 'full',
      },
    },
  };
  // the values of customTheme win over the values of the brand theme
  return baseTheme(mergeTheme(customTheme, theme));
};

export const BrandTheme: FCC<ThemeProps> = (props) => <BaseTheme {...props} theme={brandTheme(props.theme)} />;

export default function Example() {
  return (
    <BrandTheme globalStyles={false}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button>Primary</Button>
        <Button pattern="outline">Outline</Button>
        <Button kind="secondary">Secondary</Button>
      </div>
    </BrandTheme>
  );
}
```

`mergeTheme(customTheme, theme)` (from `onekijs-ui`) deep-merges the tokens of `theme` with the overrides: the first
argument wins, and it is not modified. `baseTheme(theme)` then adds the default tokens that are still missing, and
derives the hover colors from your colors.

To compute the derived tokens of every color, as the provided themes do, loop over `ColorKeys` and use the helpers
`lighten(paletteKey, gap)` and `darken(paletteKey, gap)` (from `onekijs-ui`): `lighten('blue-600', 100)` returns
`'blue-500'`, `darken('blue-600', 100)` returns `'blue-700'`.

## Use the theme in your components

### With the style helpers

The [style helpers](./styling.md) of Oneki UI read the theme for you: `padding('lg')` is the `lg` spacing of the
theme, `color('primary')` is the primary color. This is the easiest way to stay consistent with the components.

```tsx live
import styled from 'styled-components';
import { backgroundColor, borderRadius, boxShadow, color, fontSize, fontWeight, padding } from 'onekijs-ui';

const Banner = styled.div`
  ${backgroundColor('primary')}
  ${color('white')}
  ${padding('lg')}
  ${borderRadius('md')}
  ${boxShadow('md')}
  ${fontSize('lg')}
  ${fontWeight('semibold')}
`;

export default function Example() {
  return <Banner>Your trial ends in 3 days</Banner>;
}
```

### With props.theme

In a styled component, `props.theme` is the theme. Remember that `theme.colors.primary` is a key of the palette, not a
CSS color: read the palette to get the value.

```tsx live
import styled, { useTheme } from 'styled-components';

const Note = styled.p`
  border-left: 4px solid
    ${({ theme }) => theme.palette.colors[theme.colors.warning] ?? theme.colors.warning};
  padding: ${({ theme }) => theme.spacings.sm} ${({ theme }) => theme.spacings.lg};
  font-family: ${({ theme }) => theme.font.families.mono};
`;

export default function Example() {
  const theme = useTheme();
  return (
    <>
      <Note>A note styled with props.theme</Note>
      <p>The primary color of this theme is {theme.colors.primary}.</p>
    </>
  );
}
```

`useTheme()` of styled-components returns the theme in a component.

### Typing the theme

Declare once that the theme of styled-components is the theme of Oneki UI. `props.theme` and `useTheme()` are then
typed:

```ts title="src/styled.d.ts"
import 'styled-components';
import { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

If your theme has tokens of its own, add them to the interface and pass them in the `theme` prop:

```ts title="src/styled.d.ts"
import 'styled-components';
import { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  export interface DefaultTheme extends Theme {
    sidebar: { width: string };
  }
}
```

## API

| Export | Package | Description |
| ------ | ------- | ----------- |
| `ClarityTheme`, `TailwindTheme`, `BaseTheme` | `onekijs-theme-clarity`, `onekijs-ui` | Theme components. Props: `theme?: DeepPartial<Theme>`, deep-merged with the tokens of the theme, and `globalStyles` (`true` by default: renders the global styles of the theme). |
| `clarityTheme(overrides?)`, `tailwindTheme(overrides?)`, `baseTheme(overrides?)` | idem | Build the theme object. |
| `clarityPalette`, `tailwindPalette` | idem | The palettes (`{ colors: { 'blue-500': '...' } }`). |
| `mergeTheme(customTheme, theme)` | `onekijs-ui` | Deep-merges `theme` with the overrides (`customTheme` wins), without modifying them. |
| `Theme`, `DeepPartial`, `ThemeProps`, `Palette`, `ColorKeys` | `onekijs-ui` | The types of a theme. `DeepPartial<Theme>` is the type of the overrides. |
| `lighten(color, gap)`, `darken(color, gap)` | `onekijs-ui` | Move a palette key on its scale (`blue-500` → `blue-400` / `blue-600`). |
| `preflight()` | `onekijs-ui` | The CSS reset of the box model, for your global styles. |

## Related

- [Styling](./styling.md): the style helpers, the variants and the restyling of a component.
- The [page of each component](../components/index.md) lists its theme tokens.
