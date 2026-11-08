---
slug: /components/select
title: Select
description: A dropdown list with search, single or multiple selection, local or remote options, and FormSelect, its version bound to a form field.
sidebar_position: 5
---

# Select

`Select` lets the user choose one or several values in a list of options. The user can type to search the options,
which come from an array or from your API. `FormSelect` is the same select inside a [form of Oneki.js](/docs/guides/forms/overview).

```tsx
import { FormSelect, Select, useSelectController } from 'onekijs-ui';
```

## Basic usage

Give the options to `dataSource` and control the value with `value` and `onChange`. The user can open the dropdown
with a click or the arrow keys, type to search an option and validate with `Enter`.

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

export default function Example() {
  const [fruit, setFruit] = useState<string | null>(null);
  return (
    <div>
      <Select
        dataSource={['Apple', 'Apricot', 'Banana', 'Cherry', 'Kiwi', 'Mango', 'Orange', 'Peach', 'Pear']}
        value={fruit}
        onChange={(next) => setFruit(next as string | null)}
        placeholder="Choose a fruit"
      />
      <p>Selected: {fruit ?? 'nothing'}</p>
    </div>
  );
}
```

While the user types, the select activates the first option that starts with the text and completes the text in the
input. Set `autoCompleteSearch={false}` to only filter the options. `searchable={false}` turns the select into a
simple dropdown: the user cannot type, only choose.

## Options

The value of the select is the entry of the `dataSource` chosen by the user. Each entry is converted into an option
with an id and a text:

| Entry | Id and text of the option | Value |
| ----- | ------------------------- | ----- |
| A string or a number: `'Apple'` | The entry itself | `'Apple'` |
| An object with `id` and `text`: `{ id: 1, text: 'Apple' }` | Its `id` and `text` properties | The object |
| A tuple `[value, label]`: `['be', 'Belgium']` | The value, the label | `'be'` |
| Any other object: `{ id: 1, name: 'Apple' }` | Given by the `adapter` | The object |

The `adapter` receives an entry and returns the option: its `text`, `id`, `disabled`, `group`, ... A missing `id` or
`text` is taken from the entry as described above.

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

type User = { id: number; firstname: string; lastname: string; active: boolean };

const users: User[] = [
  { id: 1, firstname: 'Emma', lastname: 'Martin', active: true },
  { id: 2, firstname: 'Liam', lastname: 'Dubois', active: false },
  { id: 3, firstname: 'Olivia', lastname: 'Smith', active: true },
  { id: 4, firstname: 'Noah', lastname: 'Janssens', active: true },
];

export default function Example() {
  const [country, setCountry] = useState<string | null>('be');
  const [user, setUser] = useState<User | null>(null);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Select
        dataSource={[
          ['be', 'Belgium'],
          ['fr', 'France'],
          ['lu', 'Luxembourg'],
          ['nl', 'Netherlands'],
        ]}
        value={country}
        onChange={(next) => setCountry(next as string | null)}
      />
      <Select
        dataSource={users}
        adapter={(u) => ({ text: `${u.firstname} ${u.lastname}`, disabled: !u.active })}
        value={user}
        onChange={(next) => setUser(next as User | null)}
        placeholder="Choose an active user"
      />
      <p>
        Country: {country ?? 'none'} - User: {user ? `#${user.id}` : 'none'}
      </p>
    </div>
  );
}
```

The select compares the values by their id: the `value` can be another object than the entry of the `dataSource`, as
long as the adapter gives it the same id.

### Groups

An option with a `group` (a property of the entry, or returned by the adapter) is displayed under a title. The options
of a group must follow each other in the `dataSource`. `OptionGroupComponent` replaces the title: it receives the first
option of the group (`item`).

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

const cities = [
  { id: 'bru', text: 'Brussels', group: 'Belgium' },
  { id: 'ghe', text: 'Ghent', group: 'Belgium' },
  { id: 'par', text: 'Paris', group: 'France' },
  { id: 'lyo', text: 'Lyon', group: 'France' },
  { id: 'ams', text: 'Amsterdam', group: 'Netherlands' },
];

export default function Example() {
  const [city, setCity] = useState<(typeof cities)[number] | null>(null);
  return (
    <div>
      <Select dataSource={cities} value={city} onChange={(next) => setCity(next as typeof city)} placeholder="City" />
      <p>Selected: {city?.text ?? 'nothing'}</p>
    </div>
  );
}
```

## Multiple selection

With `multiple`, the value is an array and the selected options are displayed as tokens in the input. The user removes
a token with its cross or with `Backspace`. When more than `maxDisplayTokens` options are selected, the input displays
"_n_ selected" instead.

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

const colors = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet'];

export default function Example() {
  const [tags, setTags] = useState<string[]>(['Red', 'Blue']);
  const [many, setMany] = useState<string[]>(['Red', 'Green', 'Blue']);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Select multiple dataSource={colors} value={tags} onChange={(next) => setTags(next as string[])} />
      <Select
        multiple
        maxDisplayTokens={2}
        dataSource={colors}
        value={many}
        onChange={(next) => setMany(next as string[])}
      />
      <p>{many.join(', ')}</p>
    </div>
  );
}
```

## Empty value

A select is `nullable` by default: a cross clears the value (`onChange(null)`). A `required` select is not nullable,
and a select that is not nullable is never empty: when its value is empty, it selects its `defaultValue`, or else the
first option.

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

const sizes = ['Small', 'Medium', 'Large'];

export default function Example() {
  const [optional, setOptional] = useState<string | null>('Medium');
  const [mandatory, setMandatory] = useState<string | null>(null);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Select dataSource={sizes} value={optional} onChange={(next) => setOptional(next as string | null)} />
      <Select
        dataSource={sizes}
        nullable={false}
        value={mandatory}
        onChange={(next) => setMandatory(next as string | null)}
      />
      <p>
        Optional: {optional ?? 'null'} - Mandatory: {mandatory ?? 'null'}
      </p>
    </div>
  );
}
```

The select also checks that its value is one of the options (`validateValue`, enabled by default). When the value
is not an option, for example after a change of the options, the select calls `onChange` with its default value, or
`null`.

## Remote data

When `dataSource` is a URL, the select loads the first options from the API, and the next ones as the user scrolls. The text typed by the user is sent as the `search` query parameter, and the API must answer
`{ data: [...], total: 30 }` (or a plain array). See the [Table](../data-display/table.md#remote-data) for the other
parameters (`offset`, `limit`, `filter`, `sortBy`).

The API of this example (`/api/countries`) is simulated in your browser.

```tsx live height=380
import { useState } from 'react';
import { Select } from 'onekijs-ui';

type Country = { id: number; name: string };

export default function Example() {
  const [country, setCountry] = useState<Country | null>(null);
  return (
    <div>
      <Select
        dataSource="/api/countries"
        adapter={(c: Country) => ({ text: c.name })}
        value={country}
        onChange={(next) => setCountry(next as Country | null)}
        placeholder="Search a country"
      />
      <p>Selected: {country ? `${country.name} (#${country.id})` : 'nothing'}</p>
    </div>
  );
}
```

- `fetchOnce` loads all the options in one request, then searches them in the browser. Use it for a small list.
- `minChars` waits until the user has typed this number of characters before searching the options: useful for a large
  collection.

## In a form

`FormSelect` is bound to the field `name` of the form: the form gives it its value and receives the changes. It must be
inside a `<Form>`. Its initial value comes from the initial values of the form, or from `defaultValue` (`null`, or
`[]` with `multiple`).

```tsx live height=420
import { Form, useFormController } from 'onekijs';
import { FormSelect, SubmitButton } from 'onekijs-ui';

type Country = { id: number; name: string };

export default function Example() {
  const form = useFormController({ language: 'fr' });
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormSelect
        name="language"
        label="Language"
        dataSource={[
          ['en', 'English'],
          ['fr', 'French'],
          ['nl', 'Dutch'],
        ]}
      />
      <FormSelect<Country>
        name="countries"
        label="Countries"
        description="Up to three countries"
        multiple
        required
        max={3}
        dataSource="/api/countries"
        adapter={(c) => ({ text: c.name })}
      />
      <SubmitButton showErrors>Save</SubmitButton>
    </Form>
  );
}
```

The validators of the form fields work on a select: `required` (at least one option with `multiple`) and, with
`multiple`, `max` (the maximal number of selected options). The layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...) are the same for
all the form components: they are described in the [Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Controlling the options

`useSelectController` creates the options outside of the select. It takes the same `dataSource` and the options of a
collection (`adapter`, `fetchOnce`, `initialFilter`, `initialSortBy`, `searcher`, ...). Give the controller to the
select with `controller`: you can then filter, sort, search or reload the options from your code.

In this example, the continent filters the countries. The selected country is cleared when it is no longer an option.

```tsx live height=380
import { useState } from 'react';
import { Select, useSelectController } from 'onekijs-ui';

type Country = { id: number; name: string; continent: string };

const countries: Country[] = [
  { id: 1, name: 'Belgium', continent: 'Europe' },
  { id: 2, name: 'Brazil', continent: 'America' },
  { id: 3, name: 'Canada', continent: 'America' },
  { id: 4, name: 'France', continent: 'Europe' },
  { id: 5, name: 'Japan', continent: 'Asia' },
  { id: 6, name: 'India', continent: 'Asia' },
];

export default function Example() {
  const [continent, setContinent] = useState<string | null>(null);
  const [country, setCountry] = useState<Country | null>(null);
  const controller = useSelectController(countries, { adapter: (c) => ({ text: c.name }) });

  const changeContinent = (next: string | null) => {
    setContinent(next);
    controller.filter(next ? { field: 'continent', operator: 'eq', value: next } : null);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Select
        dataSource={['Europe', 'America', 'Asia']}
        value={continent}
        onChange={(next) => changeContinent(next as string | null)}
        placeholder="Continent"
      />
      <Select
        controller={controller}
        value={country}
        onChange={(next) => setCountry(next as Country | null)}
        placeholder="Country"
      />
      <p>Country: {country?.name ?? 'none'}</p>
    </div>
  );
}
```

The controller is a [collection of Oneki.js](/docs/guides/collections/overview): it has the same methods as the controller of a
[Table](../data-display/table.md#controlling-the-table) (`filter`, `addFilter`, `removeFilter`, `search`, `sortBy`,
`setData`, `setUrl`, `refresh`, ...).

## Sharing options between selects

A broker drives several selects at once: a filter, a search or new data given to the broker is applied to all its
selects. The selects of a `selectColumn` in an editable table use a broker. Create a `DefaultSelectBroker` with the
options, then subscribe the controller of each select with a unique id.

```tsx live height=380
import { useEffect, useState } from 'react';
import { Button, DefaultSelectBroker, Select, useSelectController } from 'onekijs-ui';

type Airport = { id: string; text: string; country: string };

const airports: Airport[] = [
  { id: 'BRU', text: 'Brussels', country: 'BE' },
  { id: 'CDG', text: 'Paris', country: 'FR' },
  { id: 'NCE', text: 'Nice', country: 'FR' },
  { id: 'AMS', text: 'Amsterdam', country: 'NL' },
];

const AirportSelect = ({ id, broker }: { id: string; broker: DefaultSelectBroker<Airport> }) => {
  // brokerable: the select waits for its broker to receive its options
  const controller = useSelectController<Airport>(undefined, { brokerable: true });
  const service = controller.asService();
  const [airport, setAirport] = useState<Airport | null>(null);

  useEffect(() => {
    broker.addSubscriber(id, service);
    return () => broker.removeSubscriber(id);
  }, [broker, service, id]);

  return (
    <Select
      controller={controller}
      value={airport}
      onChange={(next) => setAirport(next as Airport | null)}
      placeholder={id}
    />
  );
};

export default function Example() {
  const [broker] = useState(() => new DefaultSelectBroker<Airport>(airports, {}));
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => broker.filter({ field: 'country', operator: 'eq', value: 'FR' })}>Only France</Button>
        <Button pattern="outline" onClick={() => broker.filter(null)}>
          All the airports
        </Button>
      </div>
      <AirportSelect id="Departure" broker={broker} />
      <AirportSelect id="Arrival" broker={broker} />
    </div>
  );
}
```

## Customization

### Components

Each part of the select can be replaced by your own component:

| Prop | Part | Receives |
| ---- | ---- | -------- |
| `OptionContentComponent` | The content of an option (by default, its text) | `item`, `data`, `index` |
| `OptionComponent` | A whole option (single select) | `item`, `data`, `index`, `onClick`, ... |
| `MultiOptionsComponent` | A whole option when `multiple` is set (by default, a checkbox and the text) | `item`, `data`, `index`, `onClick`, ... |
| `OptionLoadingComponent` | An option that is loading | |
| `NotFoundComponent` | The content of the dropdown when there is no option. `null` displays nothing | `text` |
| `IconComponent` | The arrow on the right of the input. `null` removes it | `open`, `loading`, `fetching`, `onClick` |
| `InputComponent` | The input (value, tokens, icon) | `SelectInputProps` |
| `ListComponent` | The list of options in the dropdown | `controller`, `height`, `onItemSelect`, ... |

Some of them are read once, at the first render of the select: declare them outside of your component, not inline.

```tsx live height=380
import { useState } from 'react';
import { ListItemProps, Select } from 'onekijs-ui';

type User = { id: number; name: string; role: string };

const users: User[] = [
  { id: 1, name: 'Emma Martin', role: 'admin' },
  { id: 2, name: 'Liam Dubois', role: 'developer' },
  { id: 3, name: 'Olivia Smith', role: 'designer' },
];

const UserOption = ({ data }: ListItemProps<User>) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
    <span>{data.name}</span>
    <small style={{ opacity: 0.6 }}>{data.role}</small>
  </div>
);

const NotFound = () => <div style={{ padding: 12 }}>Nobody matches your search</div>;

export default function Example() {
  const [user, setUser] = useState<User | null>(null);
  return (
    <div>
      <Select
        dataSource={users}
        adapter={(u) => ({ text: u.name })}
        value={user}
        onChange={(next) => setUser(next as User | null)}
        OptionContentComponent={UserOption}
        NotFoundComponent={NotFound}
        placeholder="Assign to"
      />
      <p>Assigned to: {user?.name ?? 'nobody'}</p>
    </div>
  );
}
```

### Styles

`Select` is a styled component: extend it with styled-components. Its elements have stable class names:
`o-select-input-container`, `o-select-token`, `o-select-options`, `o-select-option`, `o-select-option-selected`,
`o-select-option-active`, `o-select-option-group`, ... The colors come from the theme (`primary`, `danger`, ...).

```tsx live height=380
import { useState } from 'react';
import styled from 'styled-components';
import { Select } from 'onekijs-ui';

const RoundSelect = styled(Select)`
  .o-select-input-container {
    border-radius: 9999px;
    padding-left: 8px;
  }
`;

export default function Example() {
  const [fruit, setFruit] = useState<string | null>('Kiwi');
  return (
    <RoundSelect
      dataSource={['Apple', 'Banana', 'Kiwi', 'Mango']}
      value={fruit}
      onChange={(next) => setFruit(next as string | null)}
    />
  );
}
```

## Props

### Select

<!-- props:start SelectProps exclude=autoCompleteAdapter,autoRefresh,defaultValueLoading,follow,ItemContentComponent,ItemLoadingComponent,itemHeight,keyboardNavigable,LoadingComponent,mode,multiSelect,onItemActivate,onItemDeactivate,onItemHighlight,onItemSelect,onItemUnhighlight,onItemUnselect,paddingEnd,paddingStart,parentRef,tail,virtual -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `SelectItemAdapter<T>` |  | Converts an entry of the `dataSource` into an option: `{ id, text, group, disabled, ... }`. By default, the `id` and the `text` are the entry itself (string or number) or its `id` and `text` properties (object) |
| `animationMs` | `number` | `100` | The duration of the animation of the dropdown, in milliseconds |
| `attachDropdownToBody` | `boolean` | `false` | Renders the dropdown in `document.body` instead of under the select (useful in a container that hides its overflow) |
| `autoCompleteSearch` | `boolean` | `true` | While the user types, activates the first option that starts with the text and completes the text in the input |
| `autoFocus` | `boolean` |  | Gives the focus to the select when it is mounted |
| `className` | `string` |  | A class name added to the root element of the select |
| `clickable` | `boolean` | `true` | Opens the dropdown when the user clicks on the input |
| `controller` | `CollectionProxy<T, I, S, C>` |  | A controller created by `useSelectController`. Replaces `dataSource`, `adapter` and `fetchOnce` |
| `dataSource` | `T[] \| [T, string][] \| string` |  | The options: an array of values (strings, numbers, objects), an array of `[value, label]` tuples, or the URL of an API that returns them (`{ data: [...], total: n }` or an array) |
| `defaultValue` | `T \| T[] \| null` |  | The value selected when the current value is not one of the options, or when the value is empty and the select is not `nullable` |
| `disabled` | `boolean` |  | Disables the select |
| `dropdownWidthModifier` | `DropdownWidthModifier` | `'min'` | The width of the dropdown compared to the input: `min` (at least the width of the input), `same` or `max` (at most the width of the input) |
| `fetchOnce` | `boolean` | `false` | With a URL: loads all the options in one request, then filters them in the browser |
| `height` | `string \| number` |  | The maximal height of the list (`'300px'`, `300`). The items scroll inside and, by default, only the visible items are rendered (virtual scrolling) |
| `IconComponent` | `FC<SelectIconProps> \| null` | `SelectIconComponent` | Replaces the arrow on the right of the input. `null` removes it |
| `increment` | `number` | `50` | Virtual scrolling: the number of items loaded each time the user scrolls to items that are not loaded yet |
| `InputComponent` | `React.ForwardRefExoticComponent< React.PropsWithoutRef<SelectInputProps<T, I>> & React.RefAttributes<HTMLDivElement> >` | `SelectInputComponent` | Replaces the input of the select (the field that displays the value, the tokens and the icon). It receives `SelectInputProps` |
| `ListComponent` | `React.FC<SelectListComponentProps<T, I>>` |  | Replaces the list of options displayed in the dropdown |
| `maxDisplayTokens` | `number` |  | When `multiple` is set and more options are selected, the input displays "_n_ selected" instead of one token per option |
| `minChars` | `number` | `0` | The number of characters to type before the options are searched and displayed |
| `MultiOptionsComponent` | `FC<SelectOptionProps<T, I>>` | `SelectOptionComponent` | Replaces the component that renders an option when `multiple` is set (by default, a checkbox and the text) |
| `multiple` | `boolean` | `false` | Allows several options: the value is an array, the selected options are displayed as tokens in the input |
| `name` | `string` |  | The `name` attribute of the input of the select. In a `FormSelect`, the name of the field |
| `NotFoundComponent` | `FC<ListNotFoundProps> \| null` |  | Displayed when there is no item |
| `nullable` | `boolean` | `true` | Displays a cross that clears the value. When `false` and the value is empty, the select selects the default value, or the first option. `false` by default when `required` is set |
| `onBlur` | `() => void` |  | Called when the select loses the focus |
| `onChange` | `ChangeHandler<T \| T[] \| null>` |  | Called with the new value when the user selects or removes an option (`null` when the select is cleared) |
| `onFocus` | `() => void` |  | Called when the select gets the focus |
| `open` | `boolean` |  | Forces the dropdown open (`true`) or closed (`false`) |
| `openOnFocus` | `boolean` | `false` | Opens the dropdown when the select gets the focus |
| `OptionComponent` | `FC<SelectOptionProps<T, I>>` | `SelectOptionComponent` | Replaces the component that renders an option (single select) |
| `OptionContentComponent` | `FC<SelectOptionProps<T, I>>` | `SelectOptionContent` | Replaces the content of an option (by default, its text) |
| `OptionGroupComponent` | `FC<SelectOptionProps<T, I>>` |  | Replaces the title displayed above the first option of a group (the options are grouped by their `group`). It receives the first option of the group (`item`) |
| `OptionLoadingComponent` | `FC` | `LoadingItem` | Displayed in place of an option that is loading |
| `overscan` | `number` | `1` | Virtual scrolling: the number of items rendered (but not visible) above and below the visible items |
| `placeholder` | `string` |  | The text displayed when the select is empty |
| `preload` | `number` | `50` | Virtual scrolling: the number of items loaded by the first request |
| `required` | `boolean` | `false` | Marks the select as mandatory. A required select is not `nullable` by default |
| `sameWidth` | `boolean` | `true` | Widens the dropdown when an option is wider than the dropdown |
| `searchable` | `boolean` | `true` | Lets the user type in the input to search the options. When `false`, the input only displays the selected option |
| `size` | `TshirtSize` | `'medium'` | The size of the select |
| `status` | `ValidationStatus` |  | The validation status: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border. In a `FormSelect`, the status comes from the validation of the field |
| `style` | `React.CSSProperties` |  | The inline style of the box of the select (the input with the tokens and the icon) |
| `validateValue` | `boolean` | `true` | Checks that the value is one of the options (also after a change of the options, e.g. a filter). An invalid value is replaced by the default value, or `null` |
| `value` | `T \| T[] \| null` |  | The selected value (the entry of the `dataSource`, or the first element of a `[value, label]` tuple), or an array of values when `multiple` is set |
<!-- props:end -->

### FormSelect

<!-- props:start FormSelectProps only=name,max,validators,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `max` | `number` |  | If it's a single-value field, validate that the value is lesser than or equals to x. If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case). |
| `validators` | `AnonymousObject<Validator>` |  | A dictionary of custom validators The dictionary key is the validator identifier and can be used later to activate/deactivate the validator. |
| `touchOn` | `TouchOnType` | `'blur'` | When the errors of the field become visible (the field is always validated): `blur` (when the user leaves the field), `change` (at the first change), `focus` (when the user enters the field), `load` (immediately) or `submit`. A submit always shows all the errors. By default, the `touchOn` of the form. |
| `FieldComponent` | `React.FC<SelectProps<T, I>>` | `Select` | Replaces the component rendered by the field. It receives the props of `Select` |
<!-- props:end -->

`defaultValue` is the value of the field when the initial values of the form do not define it (default: `null`, or
`[]` with `multiple`). `required` marks the field as mandatory and makes the select not nullable. Each validator has a
`<validator>Message` prop to replace its error message (`requiredMessage`, `maxMessage`, ...).

`FormSelect` also accepts the props of `Select` (except `value` and `onChange`, controlled by the form) and the layout
props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

### useSelectController

```ts
const controller = useSelectController(dataSource, options);
```

| Argument | Type | Description |
| -------- | ---- | ----------- |
| `dataSource` | `T[] \| [T, string][] \| string \| undefined` | The options, or the URL of the API. |
| `options.adapter` | `(data: T) => SelectItemAdaptee` | Converts an entry into an option. |
| `options.fetchOnce` | `boolean` | With a URL, loads all the options in one request. |
| `options.initialFilter`, `options.initialSortBy`, `options.initialSearch` | | The initial query. |
| `options.initialLimit` | `number` | The number of options loaded by the first request. Default: `20`. |
| `options.searcher` | `string \| (data: T, search) => boolean` | The search of a local list: an operator (default: `i_like` on the text of the option) or a function. |
| `options.brokerable` | `boolean` | The options are given by a broker. |
| `options.onFetchSuccess` | `(result) => result` | Transforms the response of the API. |

It returns a controller to give to `Select`, `FormSelect` or `AutoComplete` (`controller` prop).

## Related

- [AutoComplete](./autocomplete.md): a text input that suggests values.
- [TreeSelect](./tree-select.md): a select whose options are a tree.
- [Input](./input.md): a single-line text field.
- [Table](../data-display/table.md): the same collections (remote data, filters, controller) in a table.
