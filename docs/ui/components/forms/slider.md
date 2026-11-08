---
slug: /components/slider
title: Slider
description: A range input to pick a number between a minimum and a maximum, with marks and a formatted value, and FormSlider, its version bound to a form field.
sidebar_position: 4
---

# Slider

`Slider` picks a number in a range by moving a thumb along a track: a volume, a percentage, a price limit.
`FormSlider` is the same slider inside a [form of Oneki.js](/docs/guides/forms/overview).

```tsx
import { FormSlider, Slider } from 'onekijs-ui';
```

## Basic usage

Control the slider with `value` and `onChange`, which receives the new value as a number. `showValue` displays the
value next to the track.

```tsx live
import { useState } from 'react';
import { Slider } from 'onekijs-ui';

export default function Example() {
  const [volume, setVolume] = useState(30);
  return <Slider value={volume} onChange={setVolume} showValue />;
}
```

Without `value`, the slider is uncontrolled: it starts at `defaultValue` (or at `min`) and `onChange` is still
called.

## Range and step

The value goes from `min` (default `0`) to `max` (default `100`), by increments of `step` (default `1`).

```tsx live
import { useState } from 'react';
import { Slider } from 'onekijs-ui';

export default function Example() {
  const [temperature, setTemperature] = useState(20);
  return (
    <Slider
      min={15}
      max={28}
      step={0.5}
      value={temperature}
      onChange={setTemperature}
      showValue
      formatValue={(value) => `${value.toFixed(1)} °C`}
    />
  );
}
```

`formatValue` formats the displayed value. It returns a string or any React node.

## Marks

`marks` displays labels below the track. A mark is a number, or `{ value, label }` to display a text in place of the
number. The marks up to the current value are highlighted.

```tsx live
import { Slider } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <Slider defaultValue={50} step={25} marks={[0, 25, 50, 75, 100]} showValue />
      <Slider
        min={1}
        max={5}
        defaultValue={3}
        marks={[
          { value: 1, label: 'Very bad' },
          { value: 3, label: 'Neutral' },
          { value: 5, label: 'Excellent' },
        ]}
      />
    </div>
  );
}
```

## Sizes

`size` changes the height of the track and the size of the thumb: `xsmall`, `small`, `medium` (default), `large` or
`xlarge`.

```tsx live
import { Slider } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Slider size="xsmall" defaultValue={20} />
      <Slider size="small" defaultValue={35} />
      <Slider size="medium" defaultValue={50} />
      <Slider size="large" defaultValue={65} />
      <Slider size="xlarge" defaultValue={80} />
    </div>
  );
}
```

## Disabled

```tsx live
import { Slider } from 'onekijs-ui';

export default function Example() {
  return <Slider disabled defaultValue={40} showValue />;
}
```

## Colors and width

`fillColor` (the filled part of the track and the border of the thumb), `backgroundColor` (the rest of the track) and
`anchorColor` (the thumb) accept a color of the theme or a CSS color. `width` accepts a size of the theme or a CSS
length (the slider takes the full width by default).

```tsx live
import { Slider } from 'onekijs-ui';

export default function Example() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Slider defaultValue={70} fillColor="success" showValue />
      <Slider defaultValue={30} fillColor="danger" anchorColor="danger" backgroundColor="light" showValue />
      <Slider defaultValue={50} width="300px" showValue />
    </div>
  );
}
```

## In a form

`FormSlider` is bound to the field `name` of the form. The value is a number; when the initial values of the form do
not define it, it starts at `defaultValue` (or at `min`). `FormSlider` accepts the props of `Slider` (`min`, `max`,
`step`, `marks`, `showValue`, `formatValue`, ...) and the layout props of a field (`label`, `help`, `description`, ...).
`min` and `max` are also validators: a value set out of the range by the code or by the initial values is in error
(with the messages `minMessage` and `maxMessage`).

```tsx live
import { Form, useFormController } from 'onekijs';
import { FormInput, FormSlider, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ discount: 10 });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormInput name="code" label="Coupon code" required />
      <FormSlider
        name="discount"
        label="Discount"
        min={5}
        max={50}
        step={5}
        marks={[5, 20, 35, 50]}
        showValue
        formatValue={(value) => `${value} %`}
        description="From 5% to 50%"
      />
      <SubmitButton>Create</SubmitButton>
    </Form>
  );
}
```

## Customization

### Theme tokens

The style of the sliders is defined in `theme.slider`:

| Token | Default | Role |
| ----- | ------- | ---- |
| `width` | `'full'` | The width of the slider |
| `trackColor` | `'lighter'` | The unfilled part of the track |
| `fillColor` | `'primary'` | The filled part of the track |
| `thumbColor` | `'white'` | The background of the thumb |
| `thumbBorderColor`, `thumbBorderWidth` | `'primary'`, `2` | The border of the thumb |
| `thumbShadow` | `'sm'` | The shadow of the thumb |
| `trackRadius` | `'full'` | The radius of the track |
| `focusColor` | `'primary'` | The ring around the thumb when it has the focus (keyboard) |
| `disabledFillColor`, `disabledThumbColor` | `'light'`, `'lightest'` | The colors of a disabled slider |
| `xsTrackHeight` ... `xlTrackHeight` | `'2px'` ... `'8px'` | The height of the track, for each size |
| `xsThumbSize` ... `xlThumbSize` | `'10px'` ... `'24px'` | The size of the thumb, for each size |
| `valueColor`, `valueFontSize`, `valueMarginLeft` | `'darker'`, `'sm'`, `'md'` | The value displayed by `showValue` |
| `markColor`, `markActiveColor`, `markFontSize` | `'dark'`, `'darkest'`, `'xs'` | The marks |

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  slider: {
    fillColor: 'success',
    thumbBorderColor: 'success',
    mdThumbSize: '20px',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Styles

`Slider` is a styled component: extend it with styled-components. The native `<input type="range">` has the class
`o-slider-input`, the value `o-slider-value` and the marks `o-slider-mark`.

```tsx live
import styled from 'styled-components';
import { Slider } from 'onekijs-ui';

const BigValueSlider = styled(Slider)`
  .o-slider-value {
    font-size: 24px;
    font-weight: bold;
    min-width: 48px;
  }
`;

export default function Example() {
  return <BigValueSlider defaultValue={42} showValue />;
}
```

## Props

### Slider

<!-- props:start SliderProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `anchorColor` | `ColorPropertyTheme \| Property.BackgroundColor` |  | The color of the thumb (overrides theme.slider.thumbColor) |
| `backgroundColor` | `ColorPropertyTheme \| Property.BackgroundColor` |  | The color of the unfilled part of the track (overrides theme.slider.trackColor) |
| `defaultValue` | `number` | `min` | The initial value of an uncontrolled slider |
| `fillColor` | `ColorPropertyTheme \| Property.BackgroundColor` |  | The color of the filled part of the track (overrides theme.slider.fillColor) |
| `formatValue` | `(value: number) => ReactNode` |  | Formats the value displayed with `showValue` (and announced to screen readers when it returns a string or a number) |
| `marks` | `(number \| SliderMark)[]` |  | Marks displayed below the track. A number is a shortcut for { value: number } |
| `max` | `number` | `100` | The maximum value |
| `min` | `number` | `0` | The minimum value |
| `onChange` | `(value: number) => void` |  | Called with the new numeric value each time the user moves the thumb |
| `showValue` | `boolean` | `false` | Displays the current value next to the slider |
| `size` | `TshirtSize` | `'medium'` | The size of the slider |
| `status` | `ValidationStatus` |  | The validation status of the slider: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border of the thumb. In a `FormSlider`, the status comes from the validation of the field and this prop is ignored |
| `step` | `number` | `1` | The granularity of the slider |
| `value` | `number` |  | The value of a controlled slider |
| `width` | `SizePropertyTheme \| Property.Width<TLength>` |  | The width of the slider (overrides theme.slider.width) |

Also accepts the attributes of the native element (`InputHTMLAttributes`).
<!-- props:end -->

### FormSlider

<!-- props:start FormSliderProps only=name,defaultValue,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `defaultValue` | `number` | `min` | The initial value of an uncontrolled slider |
| `FieldComponent` | `React.FC<SliderProps>` | `Slider` | Replaces the component that renders the slider. It receives the props of `Slider` |
<!-- props:end -->

`FormSlider` also accepts the props of `Slider` (except `value` and `onChange`, controlled by the form) and the layout
props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Input](./input.md): `FormInput` of type `number`, to type a number.
- [Button](../feedback/button.md#submit-a-form): `SubmitButton`, to submit a form.
