---
slug: /components/properties
title: Properties
description: A list of name / value pairs, for the read-only details of an object.
sidebar_position: 4
---

# Properties

`Properties` displays the details of an object as a list of names and values, aligned on a grid: the summary of a
user, the settings of a server, ...

```tsx
import { Properties, Property } from 'onekijs-ui';
```

## Basic usage

`properties` is an object: each key is the name of a property and each value its value.

```tsx live
import { Properties } from 'onekijs-ui';

export default function Example() {
  return (
    <Properties
      properties={{
        Firstname: 'Emma',
        Lastname: 'Martin',
        Role: 'Administrator',
        'Member since': 'March 2021',
      }}
    />
  );
}
```

## Rich values and help

A value is any React node: a link, a tag, a list, ... To add a help text next to the name, or to display a name that
differs from the key, give an object `{ name, value, help }` instead of a value.

```tsx live
import { Properties, Tag } from 'onekijs-ui';

export default function Example() {
  return (
    <Properties
      properties={{
        name: 'api-server-01',
        status: { name: 'Status', value: <Tag kind="success">Running</Tag> },
        ip: { name: 'IP address', value: '10.0.4.12', help: 'The address in the private network' },
        docs: { name: 'Documentation', value: <a href="https://oneki.github.io">oneki.github.io</a> },
      }}
    />
  );
}
```

The properties are displayed in the order of the keys. `order` sorts them by key.

## Width of the names

The names and the values share a grid of 12 columns. `size` is the width of the names (3 by default): the values take
the rest. `sm`, `md`, `lg` and `xl` change it from a breakpoint of the theme.

```tsx live
import { Properties } from 'onekijs-ui';

const server = {
  Hostname: 'api-server-01',
  'Operating system': 'Debian 12',
  Memory: '16 GB',
};

export default function Example() {
  return (
    <>
      <Properties size={6} properties={server} />
      <hr />
      <Properties size={12} md={4} properties={server} />
    </>
  );
}
```

In the second list, the name takes the full width (`size={12}`) and the value goes under it, until the `md`
breakpoint of the theme (992px by default): from there, the name takes 4 columns (`md={4}`) and the value the 8
others. This preview is narrower than `md`.

## A single property

`Property` displays one name and its value. Use it when the properties do not come from an object, for example to
mix them with other content.

```tsx live
import { Property } from 'onekijs-ui';

export default function Example() {
  return (
    <>
      <Property name="Version" value="1.4.2" />
      <Property name="License" value="MIT" help="Free to use, copy and modify" />
    </>
  );
}
```

Outside of `Properties`, a `Property` takes the default width (3 columns for the name) and not the style of the
properties (the bold name and the vertical spacing).

## Customization

### Theme tokens

`theme.properties` defines the `fontWeight` of the names and the vertical `paddingY` of each property.

```tsx
import { ClarityTheme } from 'onekijs-theme-clarity';

const theme = {
  properties: {
    fontWeight: 'normal',
    paddingY: 'sm',
  },
};

<ClarityTheme theme={theme}>{/* ... */}</ClarityTheme>;
```

### Slots and classes

`PropertyComponent` replaces the component that renders a property, and `ErrorBoundaryComponent` wraps each value
(to catch the errors of a value). The list has the class `o-properties`, each property `o-property`, its name
`o-property-key` / `o-property-name` and its value `o-property-value`. `Properties` is a styled component: extend it
with `styled(Properties)`.

## Props

### Properties

<!-- props:start PropertiesProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `className` | `string` |  |  |
| `ErrorBoundaryComponent` | `ComponentType<PropsWithChildren<PropertyProps>>` |  | Wraps the value of each property: an error boundary that catches the errors of a value |
| `lg` | `GridSize` |  | The width of the names from the `lg` breakpoint of the theme |
| `md` | `GridSize` |  | The width of the names from the `md` breakpoint of the theme |
| `order` | `boolean` | `false` | Sorts the properties by key (alphabetical order). By default, the order of the keys of `properties` |
| `properties` | `PropertiesList` |  | **Required.** The properties to display: an object whose keys are the names and whose values are the values (any React node), or objects `{ name, value, help }` |
| `PropertyComponent` | `React.FC<PropertyProps>` |  | Replaces the component that renders a property |
| `size` | `GridSize` | `3` | The width of the names, in columns of a grid of 12. The values take the rest of the row |
| `sm` | `GridSize` |  | The width of the names from the `sm` breakpoint of the theme |
| `xl` | `GridSize` |  | The width of the names from the `xl` breakpoint of the theme |
<!-- props:end -->

### Property

<!-- props:start PropertyProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `ErrorBoundaryComponent` | `ComponentType<PropsWithChildren<PropertyProps>>` |  | Wraps the value: an error boundary that catches the errors of the value |
| `help` | `ReactNode` |  | A help text displayed in a tooltip next to the name |
| `name` | `string` |  | **Required.** The name of the property |
| `value` | `ReactNode` |  | **Required.** The value of the property: a text or any React node |
<!-- props:end -->

## Related

- [`Table`](table.md): a list of objects, in columns.
- [`Tag`](tag.md): a status or a category next to a value.
