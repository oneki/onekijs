---
slug: /components/tree-select
title: TreeSelect
description: A select whose options are a tree of folders and leaves, with search and multiple selection, and FormTreeSelect, its version bound to a form field.
sidebar_position: 7
---

# TreeSelect

`TreeSelect` is a [Select](./select.md) whose options are displayed as a tree: categories, folders, an organization
chart, ... The user expands the folders and chooses a node. `FormTreeSelect` is the same select inside a
[form of Oneki.js](/docs/guides/forms/overview).

```tsx
import { FormTreeSelect, TreeSelect, useTreeSelectController } from 'onekijs-ui';
```

## Basic usage

The `dataSource` is an array of nodes. The children of a node are in its `children` property. The value is the node
chosen by the user.

```tsx live height=380
import { useState } from 'react';
import { TreeSelect } from 'onekijs-ui';

type Place = { id: string; text: string; children: Place[] };

const places: Place[] = [
  {
    id: 'eu',
    text: 'Europe',
    children: [
      { id: 'be', text: 'Belgium', children: [] },
      { id: 'fr', text: 'France', children: [] },
      { id: 'nl', text: 'Netherlands', children: [] },
    ],
  },
  {
    id: 'am',
    text: 'America',
    children: [
      { id: 'ca', text: 'Canada', children: [] },
      { id: 'us', text: 'United States', children: [] },
    ],
  },
];

export default function Example() {
  const [place, setPlace] = useState<Place | null>(null);
  return (
    <div>
      <TreeSelect
        dataSource={places}
        value={place}
        onChange={(next) => setPlace(next as Place | null)}
        placeholder="Choose a country"
      />
      <p>Selected: {place ? `${place.text} (${place.id})` : 'nothing'}</p>
    </div>
  );
}
```

A node is a folder when it has children. A leaf must have an empty `children` array: a node without `children` is
displayed as a folder. When your nodes have another shape, the `adapter` converts them (see [Nodes](#nodes)).

By default, only the leaves can be chosen: a click on a folder expands or collapses it. Type in the input to search the
nodes: the tree displays the nodes whose text contains the search, with their parents.

## Nodes

Each node is converted into an item of the tree. The `adapter` receives a node and returns the properties of its item;
a property that the adapter does not return is read on the node itself.

| Property | Description |
| -------- | ----------- |
| `id` | The identifier of the node. By default, the `id` property of the node. |
| `text` | The text displayed. By default, the `text` property of the node. |
| `children` | The child nodes. By default, the `children` property of the node. |
| `type` | `'folder'` or `'leaf'`. By default, `folder` when `children` is missing or not empty. A node with `folder: false` is a leaf. |
| `selectable` | `true` to let the user choose a folder, `false` to prevent the choice of a leaf. By default, only the leaves are selectable. |
| `expanded` | `true` to display the folder expanded. |
| `disabled` | `true` to display the node as disabled. |
| `icon` | An icon displayed in place of the folder or file icon. |

In this example, the nodes are categories with `name` and `items`. The categories can also be chosen, and the first one
is expanded.

```tsx live height=380
import { useState } from 'react';
import { TreeSelect } from 'onekijs-ui';

type Category = { code: string; name: string; items?: Category[] };

const categories: Category[] = [
  {
    code: 'computers',
    name: 'Computers',
    items: [
      { code: 'laptops', name: 'Laptops' },
      { code: 'desktops', name: 'Desktops' },
    ],
  },
  {
    code: 'phones',
    name: 'Phones',
    items: [
      { code: 'smartphones', name: 'Smartphones' },
      { code: 'accessories', name: 'Accessories' },
    ],
  },
];

export default function Example() {
  const [category, setCategory] = useState<Category | null>(null);
  return (
    <div>
      <TreeSelect
        dataSource={categories}
        adapter={(c: Category) => ({
          id: c.code,
          text: c.name,
          children: c.items ?? [],
          selectable: true,
          expanded: c.code === 'computers',
        })}
        value={category}
        onChange={(next) => setCategory(next as Category | null)}
        placeholder="Category"
      />
      <p>Selected: {category?.name ?? 'nothing'}</p>
    </div>
  );
}
```

## Multiple selection

With `multiple`, the value is an array of nodes and the chosen nodes are displayed as tokens in the input. Each node
has a checkbox.

```tsx live height=380
import { useState } from 'react';
import { TreeSelect } from 'onekijs-ui';

type Skill = { id: string; text: string; children: Skill[] };

const skills: Skill[] = [
  {
    id: 'front',
    text: 'Front-end',
    children: [
      { id: 'react', text: 'React', children: [] },
      { id: 'css', text: 'CSS', children: [] },
    ],
  },
  {
    id: 'back',
    text: 'Back-end',
    children: [
      { id: 'java', text: 'Java', children: [] },
      { id: 'node', text: 'Node.js', children: [] },
      { id: 'sql', text: 'SQL', children: [] },
    ],
  },
];

export default function Example() {
  const [selected, setSelected] = useState<Skill[]>([skills[0].children[0]]);
  return (
    <div>
      <TreeSelect multiple dataSource={skills} value={selected} onChange={(next) => setSelected(next as Skill[])} />
      <p>Skills: {selected.map((skill) => skill.text).join(', ') || 'none'}</p>
    </div>
  );
}
```

## In a form

`FormTreeSelect` is bound to the field `name` of the form: the form gives it its value and receives the changes. It
must be inside a `<Form>`. Its initial value comes from the initial values of the form, or from `defaultValue`
(`null`, or `[]` with `multiple`).

```tsx live height=420
import { Form, useFormController } from 'onekijs';
import { FormTreeSelect, SubmitButton } from 'onekijs-ui';

type Team = { id: string; text: string; children: Team[] };

const teams: Team[] = [
  {
    id: 'it',
    text: 'IT',
    children: [
      { id: 'dev', text: 'Development', children: [] },
      { id: 'ops', text: 'Operations', children: [] },
    ],
  },
  {
    id: 'sales',
    text: 'Sales',
    children: [
      { id: 'emea', text: 'EMEA', children: [] },
      { id: 'apac', text: 'APAC', children: [] },
    ],
  },
];

export default function Example() {
  const form = useFormController();
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormTreeSelect name="team" label="Team" required dataSource={teams} placeholder="Choose a team" />
      <FormTreeSelect name="watchers" label="Watchers" multiple dataSource={teams} />
      <SubmitButton showErrors>Save</SubmitButton>
    </Form>
  );
}
```

The validators of the form fields work on a tree select: `required` and, with `multiple`, `max` (the maximal number of
chosen nodes). The layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...) are the same for
all the form components: they are described in the [Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Controlling the tree

`useTreeSelectController` creates the tree outside of the select. It takes the `dataSource` and the options of a tree
(`adapter`, `initialFilter`, `searcher`, ...) and returns a controller to give to the select with `controller`. The
controller can expand or collapse the nodes, filter them, or replace the data.

```tsx live height=380
import { useState } from 'react';
import { Button, TreeSelect, useTreeSelectController } from 'onekijs-ui';

type Folder = { id: string; text: string; children: Folder[] };

const folders: Folder[] = [
  {
    id: 'docs',
    text: 'Documents',
    children: [
      { id: 'invoices', text: 'Invoices', children: [] },
      { id: 'contracts', text: 'Contracts', children: [] },
    ],
  },
  { id: 'photos', text: 'Photos', children: [] },
];

export default function Example() {
  const [folder, setFolder] = useState<Folder | null>(null);
  const controller = useTreeSelectController(folders);

  const addArchives = () => {
    controller.setData([...folders, { id: 'archives', text: 'Archives', children: [] }]);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Button onClick={addArchives}>Add an "Archives" folder</Button>
      <TreeSelect
        controller={controller}
        value={folder}
        onChange={(next) => setFolder(next as Folder | null)}
        placeholder="Destination"
      />
      <p>Destination: {folder?.text ?? 'none'}</p>
    </div>
  );
}
```

## Customization

`TreeSelect` accepts the props of `Select` to replace the parts of the select (`NotFoundComponent`, `IconComponent`,
`InputComponent`, ...): see [Select](./select.md#customization). The nodes are rendered by the Tree component and
accept its display props: `gap` (the indentation of a level), `paddingLeft`, `paddingRight`, `TreeIconComponent`,
`TreeItemContentComponent` and `TreeTogglerComponent` (see [Props](#props)).

`TreeSelect` is a styled component: extend it with styled-components. It has the class names of the select
(`o-select-input-container`, `o-select-options`, ...) and of the tree (`o-tree-item`, `o-tree-item-text`, ...).

## Props

### TreeSelect

| Prop | Type | Description |
| ---- | ---- | ----------- |
| `dataSource` | `T[]` | The root nodes. Their children are in their `children` property (or given by the `adapter`). |
| `adapter` | `(node: T) => TreeItemAdaptee<T>` | Converts a node into an item of the tree: `id`, `text`, `children`, `type`, `selectable`, `expanded`, ... (see [Nodes](#nodes)). |
| `controller` | `CollectionProxy` | A controller created by `useTreeSelectController`. Replaces `dataSource` and `adapter`. |

<!-- props:start TreeSelectProps only=value,onChange,multiple,gap,paddingLeft,paddingRight,TreeIconComponent,TreeItemContentComponent,TreeTogglerComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `value` | `T \| T[] \| null` |  | The selected value (the entry of the `dataSource`, or the first element of a `[value, label]` tuple), or an array of values when `multiple` is set |
| `onChange` | `ChangeHandler<T \| T[] \| null>` |  | Called with the new value when the user selects or removes an option (`null` when the select is cleared) |
| `multiple` | `boolean` | `false` | Allows several options: the value is an array, the selected options are displayed as tokens in the input |
| `gap` | `number` | `20` | The indentation of a level, in pixels |
| `paddingLeft` | `number` | `0` | A space before each item, in pixels (added to the indentation) |
| `paddingRight` | `number` | `0` | A space after each item, in pixels |
| `TreeIconComponent` | `React.FC<TreeItemProps<T, I>>` |  | Renders the icon of an item. By default, the `icon` of the item, or a folder / file icon |
| `TreeItemContentComponent` | `React.FC<TreeItemProps<T, I>>` |  | Replaces the content of an item (icon and text). Receives the item and must call `onClick` to keep the selection working |
| `TreeTogglerComponent` | `React.FC<TreeItemToggleProps<T, I>>` |  | Replaces the arrow that expands or collapses a folder |
<!-- props:end -->

`TreeSelect` also accepts all the props of [Select](./select.md#props).

### FormTreeSelect

<!-- props:start FormTreeSelectProps only=name,max,validators,touchOn,FieldComponent -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `max` | `number` |  | If it's a single-value field, validate that the value is lesser than or equals to x. If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case). |
| `validators` | `AnonymousObject<Validator>` |  | A dictionary of custom validators The dictionary key is the validator identifier and can be used later to activate/deactivate the validator. |
| `touchOn` | `TouchOnType` | `blur` | Controls when the field becomes active for **visual** validations The field is always validated (to prevent a submit with invalid data) but to avoid overwhelming the user, it's possible to delay the visual effect of an error Valid values are * blur: a possible error or warning is only displayed when the user leaves the field (if he never enters the field, the error is shown when he clicks on the submit button) * load: a possible error or warning is immediately displayed when the field is rendered in the form * focus: a possible error or warning is displayed when the user enters the field (if he never enters the field, the error is shown when he clicks on the submit button) * change: a possible error or warning is displayed when the user makes a modification in the field (if he never enters the field, the error is shown when he clicks on the submit button) * submit: a possible error or warning is only displayed when the user clicks on the submit button |
| `FieldComponent` | `React.FC<TreeSelectProps<T, I>>` | `TreeSelect` | Replaces the component rendered by the field. It receives the props of `TreeSelect` |
<!-- props:end -->

`defaultValue` is the value of the field when the initial values of the form do not define it (default: `null`, or
`[]` with `multiple`). `required` marks the field as mandatory and makes the select not nullable. Each validator has a
`<validator>Message` prop to replace its error message (`requiredMessage`, `maxMessage`, ...).

`FormTreeSelect` also accepts the props of `TreeSelect` (except `value` and `onChange`, controlled by the form) and the
layout props of a field (`label`, `help`, `description`, `layout`, `size`, ...), described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Select](./select.md): the same select with a flat list of options.
- [AutoComplete](./autocomplete.md): a text input that suggests values.
- [Tree](../data-display/tree.md): the tree component, to display a hierarchy outside of a select.
