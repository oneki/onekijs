---
slug: /foundations/styling
title: Styling
description: The CSS helpers of Oneki UI, their variants (hover, focus, breakpoints), and the ways to restyle a component.
sidebar_position: 2
---

# Styling

Oneki UI is built with [styled-components](https://styled-components.com). It exports the CSS helpers its components
are made of: small functions that write one CSS property with a value of the [theme](./theming.md). Use them in your
own styled components, and restyle the Oneki components with `styled()`, class names or replaceable sub-components.

```tsx
import { backgroundColor, color, padding, borderRadius } from 'onekijs-ui';
```

## The CSS helpers

A helper takes a value and returns a CSS declaration. Put it in a styled component:

```tsx live
import styled from 'styled-components';
import { backgroundColor, borderRadius, boxShadow, color, fontWeight, padding, width } from 'onekijs-ui';

const Panel = styled.div`
  ${backgroundColor('lightest')}
  ${color('darkest')}
  ${padding('lg')}
  ${borderRadius('md')}
  ${boxShadow('md')}
  ${fontWeight('medium')}
  ${width('1/2')}
`;

export default function Example() {
  return <Panel>A panel styled with the theme</Panel>;
}
```

The value is resolved through the theme when it is a key of the matching scale, and used as is otherwise:

- `padding('lg')` writes the `lg` spacing of the theme, `padding('10px')` writes `10px`.
- `color('primary')` resolves the semantic color, then the palette; `color('purple-600')` reads the palette;
  `color('#333')` is written as is.
- `width('1/2')` writes `50%`, `width('full')` writes `100%`, `width('screen')` writes `100vw`, `width(300)` writes
  `300px`, `width(64)` writes the size `64` of the theme (`16rem`).
- `borderWidth(2)` writes `2px`.

The color helpers (`color`, `backgroundColor`, `borderColor`, ...) also declare an opacity variable
(`--text-opacity`, `--background-opacity`, `--border-opacity`): `textOpacity(0.5)` or `backgroundOpacity(0.5)` makes
the color semi-transparent when its value is a hex, `rgb()` or `hsl()` color.

## Variants

Every helper accepts a second argument: the values for a state or a screen size.

```ts
backgroundColor('white', { hover: 'lightest', active: 'lighter' });
padding('sm', { md: 'lg' });
color('darker', { hover: 'primary', mdHover: 'success' });
```

The keys of the variants object are:

| Key | CSS | Example |
| --- | --- | ------- |
| A pseudo-class | `&:<pseudo-class>` | `hover`, `focus`, `active`, `disabled`, `checked`, `visited`, `enabled`, `invalid`, `valid`, `required`, `optional`, `empty`, `target`, `indeterminate` |
| A pseudo-element | `&::<pseudo-element>` | `before`, `after`, `placeholder`, `selection`, `marker`, `backdrop` |
| A breakpoint | `@media (min-width: <theme.breakpoints.x>)` | `sm`, `md`, `lg`, `xl` |
| A breakpoint + a pseudo-class or element | both | `smHover`, `mdFocus`, `lgBefore` |

The breakpoints are the minimal widths of `theme.breakpoints`: `sm` (768px), `md` (992px), `lg` (1200px) and `xl`
(1850px) by default. `xs` is not a variant. Keys that are not a pseudo-class, a pseudo-element or a breakpoint are
ignored.

:::caution Pseudo-classes with a dash
The pseudo-classes with a dash in their name (`focusWithin`, `firstChild`, `lastChild`, `focusVisible`, ...)
currently generate an empty rule. Write them with plain CSS: `&:focus-within { ${borderColor('primary')} }`.
:::

The first argument is always written: it is the value without variant.

```tsx live
import styled from 'styled-components';
import { backgroundColor, borderColor, borderRadius, borderStyle, borderWidth, color, cursor, padding } from 'onekijs-ui';

const Tile = styled.div`
  ${backgroundColor('white', { hover: 'lightest', active: 'lighter' })}
  ${color('darker', { hover: 'primary' })}
  ${borderWidth(1)}
  ${borderStyle('solid')}
  ${borderColor('light', { hover: 'primary' })}
  ${borderRadius('sm')}
  ${padding('sm', { md: 'xl' })}
  ${cursor('pointer')}
  &:focus-within {
    ${borderColor('success')}
  }
`;

export default function Example() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <Tile>Hover and click me</Tile>
      <Tile>
        Focus the field: <input placeholder="..." style={{ border: '1px solid #999' }} />
      </Tile>
    </div>
  );
}
```

The padding of the tiles grows to `xl` when the window is wider than the `md` breakpoint (992px): open the example in
a wide window (StackBlitz) to see it.

## Catalog

The helpers are named after the CSS property, in camelCase. The "Theme values" column says which scale of the theme
the value is looked up in. Without a theme value, the value is written as is.

### Spacing

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `padding`, `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft` | `padding*` | `spacings` |
| `paddingX`, `paddingY` | `padding-left` + `padding-right`, `padding-top` + `padding-bottom` | `spacings` |
| `margin`, `marginTop`, `marginRight`, `marginBottom`, `marginLeft` | `margin*` | `spacings` |
| `marginX`, `marginY` | `margin-left` + `margin-right`, `margin-top` + `margin-bottom` | `spacings` |

### Size

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `width`, `minWidth`, `maxWidth` | `width`, `min-width`, `max-width` | `sizes`; `auto`, `none`, `full` (100%), `screen` (100vw), a fraction (`'1/3'`), a number (px) |
| `height`, `minHeight`, `maxHeight` | `height`, `min-height`, `max-height` | idem, `screen` is `100vh` |
| `overscrollBehavior`, `overscrollBehaviorX`, `overscrollBehaviorY`, `overscrollBehaviorBlock`, `overscrollBehaviorInline` | `overscroll-behavior*` | |

### Colors and backgrounds

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `color` | `color` | `colors`, `palette.colors` |
| `backgroundColor` | `background-color` | `colors`, `palette.colors` |
| `textOpacity`, `backgroundOpacity` | `--text-opacity`, `--background-opacity` | |
| `backgroundAttachment`, `backgroundClip`, `backgroundImage`, `backgroundOrigin`, `backgroundPosition`, `backgroundRepeat`, `backgroundSize` | `background-*` | |
| `opacity` | `opacity` | |

### Borders and shadows

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `border`, `borderTop`, `borderRight`, `borderBottom`, `borderLeft` | `border*` (shorthand) | |
| `borderColor`, `borderTopColor`, `borderRightColor`, `borderBottomColor`, `borderLeftColor` | `border*-color` | `colors`, `palette.colors` |
| `borderOpacity`, `borderTopOpacity`, `borderRightOpacity`, `borderLeftOpacity` | `--border*-opacity` | |
| `borderWidth`, `borderTopWidth`, `borderRightWidth`, `borderBottomWidth`, `borderLeftWidth` | `border*-width` | a number is in px |
| `borderStyle`, `borderTopStyle`, `borderRightStyle`, `borderBottomStyle`, `borderLeftStyle` | `border*-style` | |
| `borderRadius`, `borderTopLeftRadius`, `borderTopRightRadius`, `borderBottomLeftRadius`, `borderBottomRightRadius` | `border*-radius` | `radius` |
| `borderImage`, `borderImageOutset`, `borderImageRepeat`, `borderImageSlice`, `borderImageSource`, `borderImageWidth` | `border-image*` | |
| `boxShadow` | `box-shadow` | `shadow` |

### Typography

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `fontFamily` | `font-family` | `font.families` |
| `fontSize` | `font-size` | `font.sizes` |
| `fontWeight` | `font-weight` | `font.weights` |
| `lineHeight` | `line-height` | `font.lineHeights` |
| `letterSpacing` | `letter-spacing` | `font.spacings` |
| `textDecorationColor` | `text-decoration-color` | `colors`, `palette.colors` |
| `wordBreak` | `word-break` | `normal`, `words` (`overflow-wrap: break-word`), `all` (`break-all`), `truncate` (ellipsis on one line) |
| `font`, `fontStyle`, `fontVariant`, `fontVariantCaps`, `fontVariantNumeric`, `fontVariantLigatures`, `fontVariantEastAsian`, `fontVariantAlternates`, `fontVariantPosition`, `fontVariationSettings`, `fontFeatureSettings`, `fontKerning`, `fontLanguageOverride`, `fontOpticalSizing`, `fontSizeAdjust`, `fontSynthesis` | `font*` | |
| `textAlign`, `textDecoration`, `textDecorationLine`, `textDecorationStyle`, `textDecorationThickness`, `textOverflow`, `textTransform`, `textShadow`, `textJustify`, `textUnderlineOffset`, `textUnderlinePosition`, `textEmphasis`, `textEmphasisPosition`, `textEmphasisStyle` | `text-*` | |
| `whiteSpace`, `wordSpacing`, `overflowWrap`, `hyphens`, `lineHeightStep` | idem | |
| `verticalAlign` | `vertical-align` | |

### Display, position and overflow

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `display` | `display` | |
| `visibility` | `visibility` | `true` (visible) or `false` (hidden) |
| `zoom` | `zoom` | |
| `position`, `top`, `right`, `bottom`, `left`, `zIndex`, `float`, `clear` | idem | |
| `overflow`, `overflowX`, `overflowY`, `overflowBlock`, `overflowInline` | `overflow*` | |

### Flexbox, grid and alignment

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `flex` | `flex` | `1` (`1 1 0%`), `auto` (`1 1 auto`), `initial` (`0 1 auto`), `none` |
| `flexDirection`, `flexWrap`, `flexGrow`, `flexShrink` | `flex-*` | |
| `order` | `order` | `first` (-9999), `last` (9999), `none` (0), a number |
| `gap`, `rowGap`, `columnGap` (alias `gridGap`, `gridRowGap`, `gridColumnGap`) | `gap` + `grid-gap`, ... | `spacings` |
| `alignContent`, `alignItems`, `alignSelf`, `justifyContent`, `justifySelf`, `placeContent`, `placeItems`, `placeSelf` | idem | |
| `grid`, `gridTemplate`, `gridTemplateColumns`, `gridTemplateRows`, `gridTemplateAreas`, `gridAutoColumns`, `gridAutoRows`, `gridAutoFlow`, `gridColumn`, `gridColumnStart`, `gridRow`, `gridRowStart`, `gridRowEnd` | `grid*` | |
| `columns`, `columnCount`, `columnFill`, `columnSpan`, `columnRule`, `columnRuleStyle` | `column*` | |
| `columnRuleColor` | `column-rule-color` | `colors`, `palette.colors` |
| `columnWidth`, `columnRuleWidth` | idem | a number is in px |

### Interactivity

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `cursor`, `pointerEvents`, `userSelect`, `touchAction`, `resize`, `appearance`, `boxSizing`, `aspectRatio` | idem | |
| `outline`, `outlineStyle`, `outlineOffset` | idem | |
| `outlineColor`, `caretColor` | idem | `colors`, `palette.colors` |

### Transitions, animations and transforms

| Helper | CSS |
| ------ | --- |
| `transition`, `transitionProperty`, `transitionDuration`, `transitionTimingFunction`, `transitionDelay` | `transition*` |
| `animation`, `animationName`, `animationDuration`, `animationTimingFunction`, `animationDelay`, `animationIterationCount`, `animationDirection`, `animationFillMode`, `animationPlayState` | `animation*` |
| `transform`, `transformOrigin`, `rotate`, `scale`, `perspective`, `perspectiveOrigin` | idem |

### Other

| Helper | CSS | Theme values |
| ------ | --- | ------------ |
| `fill`, `stroke` | `fill`, `stroke` (SVG) | `colors`, `palette.colors` |
| `strokeWidth` | `stroke-width` | |
| `iconWidth`, `iconHeight` | `width`, `height` | `font.sizes` (an icon as big as a text) |
| `objectFit`, `objectPosition`, `imageRendering` | idem | |
| `listStyle`, `listStyleType`, `listStylePosition`, `listStyleImage` | `list-style*` | |
| `borderCollapse`, `captionSide`, `emptyCells`, `tableLayout` | idem | |
| `borderSpacing` | `border-spacing` | a number is in px |
| `breakAfter`, `breakBefore`, `breakInside`, `orphans`, `widows` | idem | |

:::caution Helpers with a bug
A few helpers write a wrong CSS property: `flexBasis` (`flex-basic`), `gridColumnEnd` (`grid-column-start`),
`outlineWidth` (`outline`), `fontStretch` (`font-stetch`), `textIdent` (`text-ident`), `textEmphasisColor`
(`text-emphasis`) and `borderBottomOpacity` (`-border-bottom-opacity`). `container` generates an invalid declaration.
Write these properties with plain CSS until they are fixed.
:::

### Your own helper

`cssProperty(property, formatter)` creates a helper, with the variants. The formatters resolve a value through the
theme: `themeFormatter('spacings')` reads a scale of the theme, `colorFormatter('outline-color')` resolves a color.

```tsx live
import styled from 'styled-components';
import { cssProperty, themeFormatter, color, padding } from 'onekijs-ui';

// text-indent with the spacings of the theme
const textIndent = cssProperty('text-indent', themeFormatter('spacings'));

const Paragraph = styled.p`
  ${textIndent('3xl', { md: '6xl' })}
  ${color('darker')}
  ${padding('none')}
`;

export default function Example() {
  return (
    <Paragraph>
      The first line of this paragraph is indented with the 3xl spacing of the theme. The indentation follows the
      theme: switch between Clarity and Tailwind to see it change.
    </Paragraph>
  );
}
```

## Restyle a component

### Extend it with styled()

Every component is a styled component. `styled(Component)` adds your style after the style of the component:

```tsx live
import styled from 'styled-components';
import { Card, borderColor, borderWidth } from 'onekijs-ui';

const HighlightedCard = styled(Card)`
  ${borderColor('warning')}
  ${borderWidth(2)}
  .o-card-content {
    font-style: italic;
  }
`;

export default function Example() {
  return <HighlightedCard title="Warning">The style of the card, plus a border.</HighlightedCard>;
}
```

### Start from the unstyled component

Most components are made of an unstyled `XxxComponent` and a style function `xxxStyle`:

```tsx
// how Tag is built in onekijs-ui
const Tag = styled(TagComponent)`
  ${tagStyle}
`;
```

Both are exported. Build your own version: keep the style function and add yours, or replace it completely. The
style function receives the props of the component and the theme, so your version still accepts the props (`kind`,
`size`, ...) that the style reads.

```tsx live
import styled from 'styled-components';
import { TagComponent, backgroundColor, borderRadius, color, fontSize, fontWeight, paddingX, paddingY } from 'onekijs-ui';

// a new style: the props of Tag that only the original style reads (bgColor, size, ...) have no effect
const Pill = styled(TagComponent)`
  display: inline-flex;
  ${backgroundColor('lightgreen')}
  ${color('darkest')}
  ${paddingX('md')}
  ${paddingY('2xs')}
  ${borderRadius('full')}
  ${fontSize('sm')}
  ${fontWeight('semibold')}
`;

export default function Example() {
  return <Pill>Active</Pill>;
}
```

The pairs exported by `onekijs-ui` include `AccordionComponent` / `accordionStyle`, `AlertComponent` / `alertStyle`,
`CardComponent` / `cardStyle`, `CheckboxComponent` / `checkboxStyle`, `ContextMenuComponent` / `contextMenuStyle`,
`DropdownComponent` / `dropdownStyle`, `ModalComponent` / `modalStyle`, `PasswordComponent` / `passwordStyle`,
`PropertiesComponent` / `propertiesStyle`, `SliderComponent` / `sliderStyle`, `TagComponent` / `tagStyle` and
`TimerComponent` / `timerStyle`. For `Button` and `Table`, only the style (`buttonStyle`, `tableStyle`) is exported:
extend the component with `styled(Button)`.

### Class names

The DOM elements of the components have class names prefixed with `o-`: the root element has the name of the
component (`o-button`, `o-card`, `o-input`, `o-tag`, ...), its parts have longer names (`o-button-content`,
`o-card-title-container`, `o-card-content`, `o-input-field`, ...) and some states add a class (`o-button-loading`,
`o-button-disabled`, `o-input-focus`, `o-input-size-small`, ...). Inspect a component in the developer tools of
your browser to find them.

Most components also accept a `className`, added to their root element. Use the two together to style a component
from its parent, or from a global stylesheet:

```tsx live
import styled from 'styled-components';
import { Button } from 'onekijs-ui';

const Toolbar = styled.div`
  display: flex;
  gap: 8px;
  .o-button.danger-zone {
    margin-left: auto;
  }
  .o-button-content {
    letter-spacing: 0.1em;
  }
`;

export default function Example() {
  return (
    <Toolbar>
      <Button>Save</Button>
      <Button pattern="outline">Cancel</Button>
      <Button kind="danger" className="danger-zone">
        Delete
      </Button>
    </Toolbar>
  );
}
```

The class names are not part of a typed API: prefer the theme tokens and `styled()` when they are enough.

### Replace a part of the component

The props named `XxxComponent` replace a part of a component by your own component: `IconComponent` of `Button`,
`PrefixComponent` and `SuffixComponent` of `Input`, `TitleComponent` of `Card` and `Tabs`, `NotFoundComponent`,
`ExpandedComponent` and the toolbars of `Table`, `ItemComponent` of `List`, `OptionComponent` of `Select`, ... The
[page of each component](../components/index.md) lists them and the props they receive.

```tsx live
import { Card, CardTitleProps, Input, InputProps } from 'onekijs-ui';

const Euro: React.FC<InputProps> = ({ className }) => (
  <span className={className} style={{ paddingLeft: 8 }}>
    €
  </span>
);

const Title: React.FC<CardTitleProps> = ({ title, open, onToggle }) => (
  <div className="o-card-title-container" onClick={onToggle}>
    <span className="o-card-title">{title}</span>
    <span>{open ? 'Hide' : 'Show'}</span>
  </div>
);

export default function Example() {
  return (
    <Card title="Price" TitleComponent={Title}>
      <Input placeholder="0.00" PrefixComponent={Euro} />
    </Card>
  );
}
```

`PrefixComponent` receives the props of the input and the class name `o-input-prefix`. Reusing the class names of
the default part (`o-card-title-container`, `o-card-title`) keeps its style.

## API

| Export | Description |
| ------ | ----------- |
| `<helper>(value, variants?)` | The 237 CSS helpers listed above. `variants` is an object `{ [pseudoOrBreakpoint]: value }`. |
| `cssProperty(property, formatter?)` | Creates a helper. `property` is `null` when the formatter writes the whole declaration (as `colorFormatter`). |
| `toCss(property, formatter, value, variants)` | Writes one declaration with its variants, without creating a helper. |
| `themeFormatter(path)` | A formatter that looks the value up in a scale of the theme (`'spacings'`, `'font.sizes'`, ...). |
| `colorFormatter(property, opacityVariable?)` | A formatter that resolves a color of the theme and writes `property: <color>`. |
| `pxFormatter` | A formatter that adds `px` to the numbers. |
| `addClassname(className, existing?)` | Concatenates class names, as the components do with their `className` prop. |
| `ComponentStyle<Props>` | The type of a style function: `(props & { theme }) => css`. |

## Related

- [Theming](./theming.md): the scales the helpers read (spacings, colors, fonts, ...).
- The [page of each component](../components/index.md) lists its theme tokens and its `XxxComponent` props.
