---
slug: /components/autocomplete
title: AutoComplete
description: A text input that suggests values while the user types, with local or remote suggestions, and FormAutoComplete, its version bound to a form field.
sidebar_position: 6
---

# AutoComplete

`AutoComplete` is a text input that suggests values while the user types. Unlike a [Select](./select.md), the user is
free to enter a value that is not in the suggestions. `FormAutoComplete` is the same input inside a [form of Oneki.js](/docs/guides/forms/overview).

```tsx
import { AutoComplete, FormAutoComplete } from 'onekijs-ui';
```

## Basic usage

The suggestions come from `dataSource`. The value is the text of the input: it changes at each key stroke, and when
the user chooses a suggestion. An empty input gives `null`.

```tsx live height=380
import { useState } from 'react';
import { AutoComplete } from 'onekijs-ui';

const cities = ['Amsterdam', 'Antwerp', 'Barcelona', 'Berlin', 'Brussels', 'Lisbon', 'London', 'Madrid', 'Paris'];

export default function Example() {
  const [city, setCity] = useState<string | null>(null);
  return (
    <div>
      <AutoComplete
        dataSource={cities}
        value={city}
        onChange={(next) => setCity(next as string | null)}
        placeholder="Type a city"
      />
      <p>Value: {city ?? 'null'}</p>
    </div>
  );
}
```

`AutoComplete` is a `Select` with other defaults:

| | `Select` | `AutoComplete` |
| - | -------- | -------------- |
| Value | An option of the `dataSource` | The text of the input, or the suggestion chosen by the user |
| Value that is not an option | Replaced by the default value (`validateValue`) | Accepted |
| Dropdown | Opens on a click or with the arrow keys | Opens when the input gets the focus (`openOnFocus`) |
| Arrow on the right | Yes | No (`IconComponent={null}`) |
| "No data" message | Yes | No: the dropdown closes (`NotFoundComponent={null}`) |

The suggestions are filtered by the text of the input: a local suggestion matches when it contains the text typed,
ignoring the case. The suggestions must be strings or numbers: the chosen suggestion becomes the value of the input.

## Numbers

With `type="number"`, the value is the number typed by the user, or `null` when the text is not a number.

```tsx live height=380
import { useState } from 'react';
import { AutoComplete } from 'onekijs-ui';

export default function Example() {
  const [quantity, setQuantity] = useState<number | null>(10);
  return (
    <div>
      <AutoComplete
        type="number"
        dataSource={[1, 5, 10, 25, 50, 100]}
        value={quantity}
        onChange={(next) => setQuantity(next as number | null)}
      />
      <p>Value: {quantity === null ? 'null' : `${quantity} (${typeof quantity})`}</p>
    </div>
  );
}
```

## Converting the text

`autoCompleteAdapter` converts the text typed by the user into the value (and replaces the conversion of `type`). It
receives the text (`null` when the input is cleared) and returns the value, or a promise of the value.

```tsx live height=380
import { useState } from 'react';
import { AutoComplete } from 'onekijs-ui';

export default function Example() {
  const [code, setCode] = useState<string | null>(null);
  return (
    <div>
      <AutoComplete
        dataSource={['BE', 'DE', 'FR', 'LU', 'NL']}
        autoCompleteAdapter={(text) => (text ? text.toUpperCase() : null)}
        value={code}
        onChange={(next) => setCode(next as string | null)}
        placeholder="Country code"
      />
      <p>Value: {code ?? 'null'}</p>
    </div>
  );
}
```

## Remote suggestions

When `dataSource` is a URL, the text typed by the user is sent to the API as the `search` query parameter, and the
API must answer `{ data: [...], total: 30 }` (or a plain array). The suggestions must be strings or numbers: when your
API returns objects, create the suggestions with [`useSelectController`](./select.md#controlling-the-options) and
convert the response with `onFetchSuccess`.

The API of this example (`/api/countries`) is simulated in your browser. It returns `{ id, name }` objects.

```tsx live height=380
import { useState } from 'react';
import { AutoComplete, useSelectController } from 'onekijs-ui';

type Country = { id: number; name: string };

export default function Example() {
  const [country, setCountry] = useState<string | null>(null);
  const controller = useSelectController<string>('/api/countries', {
    onFetchSuccess: (result: { data: Country[]; total: number }) => ({
      ...result,
      data: result.data.map((c) => c.name),
    }),
  });
  return (
    <div>
      <AutoComplete
        controller={controller}
        value={country}
        onChange={(next) => setCountry(next as string | null)}
        placeholder="Type a country"
      />
      <p>Value: {country ?? 'null'}</p>
    </div>
  );
}
```

`minChars` waits until the user has typed this number of characters before calling the API.

## In a form

`FormAutoComplete` is bound to the field `name` of the form: the form gives it its value and receives the changes. It
must be inside a `<Form>`. The validators of the form fields apply to the value: `required`, `minLength`,
`maxLength`, `regex`, and `min` / `max` with `type="number"`.

```tsx live height=420
import { Form, useFormController } from 'onekijs';
import { FormAutoComplete, SubmitButton } from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ city: 'Brussels' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormAutoComplete
        name="city"
        label="City"
        required
        dataSource={['Amsterdam', 'Brussels', 'Luxembourg', 'Paris']}
      />
      <FormAutoComplete
        name="guests"
        label="Guests"
        type="number"
        min={1}
        max={10}
        dataSource={[1, 2, 4, 6]}
        description="Between 1 and 10"
      />
      <SubmitButton showErrors>Book</SubmitButton>
    </Form>
  );
}
```

The layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...) are the same for all the form
components: they are described in the [Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Customization

`AutoComplete` accepts the same components as `Select` to replace the parts of the dropdown
(`OptionContentComponent`, `OptionComponent`, `NotFoundComponent`, ...): see
[Select](./select.md#customization). It is a styled component: extend it with styled-components. Its elements have
the class names of the select (`o-select-input-container`, `o-select-option`, ...).

```tsx live height=380
import { useState } from 'react';
import styled from 'styled-components';
import { AutoComplete } from 'onekijs-ui';

const SearchBox = styled(AutoComplete)`
  .o-select-input-container {
    border-radius: 9999px;
    padding-left: 8px;
  }
`;

const NoResult = () => <div style={{ padding: 12 }}>No suggestion: your text is kept</div>;

export default function Example() {
  const [query, setQuery] = useState<string | null>(null);
  return (
    <div>
      <SearchBox
        dataSource={['react', 'redux', 'styled-components', 'typescript', 'vite']}
        NotFoundComponent={NoResult}
        value={query}
        onChange={(next) => setQuery(next as string | null)}
        placeholder="Search a package"
      />
      <p>Value: {query ?? 'null'}</p>
    </div>
  );
}
```

## Props

### AutoComplete

<!-- props:start AutoCompleteProps exclude=autoRefresh,defaultValue,defaultValueLoading,maxDisplayTokens,MultiOptionsComponent,multiple,follow,ItemContentComponent,ItemLoadingComponent,itemHeight,keyboardNavigable,LoadingComponent,multiSelect,name,onItemActivate,onItemDeactivate,onItemHighlight,onItemSelect,onItemUnhighlight,onItemUnselect,OptionGroupComponent,overscan,paddingEnd,paddingStart,parentRef,style,tail,virtual -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `SelectItemAdapter<T>` |  | Converts an entry of the `dataSource` into an option: `{ id, text, group, disabled, ... }`. By default, the `id` and the `text` are the entry itself (string or number) or its `id` and `text` properties (object) |
| `animationMs` | `number` | `100` | The duration of the animation of the dropdown, in milliseconds |
| `attachDropdownToBody` | `boolean` | `false` | Renders the dropdown in `document.body` instead of under the select (useful in a container that hides its overflow) |
| `autoCompleteAdapter` | `AutoCompleteAdapter<T>` |  | Converts the text typed in an `AutoComplete` into its value |
| `autoFocus` | `boolean` |  | Gives the focus to the select when it is mounted |
| `className` | `string` |  | A class name added to the root element of the select |
| `controller` | `CollectionProxy<T, I, S, C>` |  | A controller created by `useSelectController`. Replaces `dataSource`, `adapter` and `fetchOnce` |
| `dataSource` | `T[] \| [T, string][] \| string` |  | The options: an array of values (strings, numbers, objects), an array of `[value, label]` tuples, or the URL of an API that returns them (`{ data: [...], total: n }` or an array) |
| `disabled` | `boolean` |  | Disables the select |
| `dropdownWidthModifier` | `DropdownWidthModifier` | `'min'` | The width of the dropdown compared to the input: `min` (at least the width of the input), `same` or `max` (at most the width of the input) |
| `fetchOnce` | `boolean` | `false` | With a URL: loads all the options in one request, then filters them in the browser |
| `height` | `string \| number` |  | The maximal height of the list (`'300px'`, `300`). The items scroll inside and, by default, only the visible items are rendered (virtual scrolling) |
| `IconComponent` | `FC<SelectIconProps> \| null` | `SelectIconComponent` | Replaces the arrow on the right of the input. `null` removes it |
| `increment` | `number` | `50` | Virtual scrolling: the number of items loaded each time the user scrolls to items that are not loaded yet |
| `InputComponent` | `React.ForwardRefExoticComponent< React.PropsWithoutRef<SelectInputProps<T, I>> & React.RefAttributes<HTMLDivElement> >` | `SelectInputComponent` | Replaces the input of the select (the field that displays the value, the tokens and the icon). It receives `SelectInputProps` |
| `ListComponent` | `React.FC<SelectListComponentProps<T, I>>` |  | Replaces the list of options displayed in the dropdown |
| `minChars` | `number` | `0` | The number of characters to type before the options are searched and displayed |
| `NotFoundComponent` | `FC<ListNotFoundProps> \| null` |  | Displayed when there is no item |
| `nullable` | `boolean` | `true` | Displays a cross that clears the value. When `false` and the value is empty, the select selects the default value, or the first option. `false` by default when `required` is set |
| `onBlur` | `() => void` |  | Called when the select loses the focus |
| `onChange` | `ChangeHandler<T \| T[] \| null>` |  | Called with the new value when the user selects or removes an option (`null` when the select is cleared) |
| `onFocus` | `() => void` |  | Called when the select gets the focus |
| `open` | `boolean` |  | Forces the dropdown open (`true`) or closed (`false`) |
| `openOnFocus` | `boolean` | `false` | Opens the dropdown when the select gets the focus |
| `OptionComponent` | `FC<SelectOptionProps<T, I>>` | `SelectOptionComponent` | Replaces the component that renders an option (single select) |
| `OptionContentComponent` | `FC<SelectOptionProps<T, I>>` | `SelectOptionContent` | Replaces the content of an option (by default, its text) |
| `OptionLoadingComponent` | `FC` | `LoadingItem` | Displayed in place of an option that is loading |
| `placeholder` | `string` |  | The text displayed when the select is empty |
| `preload` | `number` | `50` | Virtual scrolling: the number of items loaded by the first request |
| `required` | `boolean` | `false` | Marks the select as mandatory. A required select is not `nullable` by default |
| `sameWidth` | `boolean` | `true` | Widens the dropdown when an option is wider than the dropdown |
| `size` | `TshirtSize` | `'medium'` | The size of the select |
| `status` | `ValidationStatus` |  | The validation status: `ValidationStatus.Error` and `ValidationStatus.Warning` color the border. In a `FormSelect`, the status comes from the validation of the field |
| `type` | `'text' \| 'number'` | `'text'` | The type of the value: `text` (the typed text, `null` when it is empty) or `number` (the typed text converted to a number, `null` when it is not a number) |
| `value` | `T \| T[] \| null` |  | The selected value (the entry of the `dataSource`, or the first element of a `[value, label]` tuple), or an array of values when `multiple` is set |
<!-- props:end -->

`AutoComplete` changes the default of these props: `openOnFocus` (`true`), `IconComponent` and `NotFoundComponent`
(`null`).

### FormAutoComplete

<!-- props:start FormAutoCompleteProps only=name,minLength,maxLength,regex,min,max,validators,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `minLength` | `number` |  | If it's a single-value field, validate that the value contains at least x characters. If it's a multi-value field, validate that at least x items have been selected. |
| `maxLength` | `number` |  | If it's a single-value field, validate that the value contains at most x characters. If it's a multi-value field, validate that at most x items have been selected. |
| `regex` | `string \| RegExp` |  | A regular expression that validates the field value |
| `min` | `number` |  | If it's a single-value field, validate that the value is greater than or equals to x. If it's a multi-value field, validate that at least x items have been selected (minLength and min are equivalent in this case). |
| `max` | `number` |  | If it's a single-value field, validate that the value is lesser than or equals to x. If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case). |
| `validators` | `AnonymousObject<Validator>` |  | A dictionary of custom validators The dictionary key is the validator identifier and can be used later to activate/deactivate the validator. |
| `touchOn` | `TouchOnType` | `blur` | Controls when the field becomes active for **visual** validations The field is always validated (to prevent a submit with invalid data) but to avoid overwhelming the user, it's possible to delay the visual effect of an error Valid values are * blur: a possible error or warning is only displayed when the user leaves the field (if he never enters the field, the error is shown when he clicks on the submit button) * load: a possible error or warning is immediately displayed when the field is rendered in the form * focus: a possible error or warning is displayed when the user enters the field (if he never enters the field, the error is shown when he clicks on the submit button) * change: a possible error or warning is displayed when the user makes a modification in the field (if he never enters the field, the error is shown when he clicks on the submit button) * submit: a possible error or warning is only displayed when the user clicks on the submit button |
| `FieldComponent` | `React.FC<AutoCompleteProps<T, I>>` | `AutoComplete` | Replaces the component rendered by the field. It receives the props of `AutoComplete` |
<!-- props:end -->

`defaultValue` is the value of the field when the initial values of the form do not define it (default: `null`).
`required` marks the field as mandatory. Each validator has a `<validator>Message` prop to replace its error message
(`requiredMessage`, `maxMessage`, ...).

`FormAutoComplete` also accepts the props of `AutoComplete` (except `value` and `onChange`, controlled by the form)
and the layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Select](./select.md): choose a value in a list of options.
- [Input](./input.md): a single-line text field, without suggestions.
- [TreeSelect](./tree-select.md): a select whose options are a tree.
