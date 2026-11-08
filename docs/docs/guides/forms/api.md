---
title: API
description: Reference of the forms - the props of <Form>, the options and the methods of the controller, the hooks, the fields and the validators.
sidebar_position: 7
---

# Forms API

## useFormController

```ts
function useFormController<T extends object = any>(
  initialValues?: Partial<T> | string | (() => Partial<T> | Promise<Partial<T>>), // FormInitialValues<T>
  options?: FormOptions,
): FormService<T>;
```

`initialValues` is an object, a URL or a function returning the values (or a promise), see
[Values and submit](./values.md#initial-values). Both arguments are read once.

### FormOptions

<!-- props:start FormOptions -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `delayLoading` | `number` | `0` | When the initial values are loaded asynchronously: number of milliseconds before the `LoadingComponent` of `<Form>` is displayed (nothing is displayed before) |
| `initialContext` | `AnonymousObject` | `{}` | An object stored next to the values (read with `form.getContext()`, changed with `form.setContext()`). The rules can use it in their conditions under the `$context` key. |
<!-- props:end -->

## Form

`<Form controller={form} onSubmit={...}>` renders a `<form>` element (with the class `o-form`) and accepts its HTML
attributes. The props below configure the form; the layout props are used by the fields of Oneki UI.

<!-- props:start FormConfig -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `fieldSize` | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` |  | The size of the Oneki UI fields |
| `labelWidth` | `FormLabelWidth` |  | Width of the labels (1 to 12 columns) for a horizontal layout (Oneki UI fields) |
| `layout` | `FormLayout` |  | Position of the labels of the Oneki UI fields: `vertical` (above), `horizontal` (left) or `table` |
| `lgLabelWidth` | `FormLabelWidth` |  | Width of the labels on large screens |
| `LoadingComponent` | `React.FC` |  | Rendered instead of the form while the initial values are loading |
| `mdLabelWidth` | `FormLabelWidth` |  | Width of the labels on medium screens |
| `onError` | `FormErrorCallback` |  | Called instead of `onSubmit` when the user submits a form with errors. Receives the fields in error (`{ name: message }`) and the values. |
| `onSubmit` | `FormSubmitCallback` |  | **Required.** Called with the values when the user submits a valid form. If it returns a promise, the form stays in the `submitting` state until the promise is settled. |
| `onWarning` | `FormWarningCallback` |  | Called instead of `onSubmit` when the user submits a form with warnings (and no error). Receives the fields in warning (`{ name: message }`) and the values. Without it, `onSubmit` is called. |
| `reconfigure` | `boolean` |  | Edits an existing object: only the fields with `editable` are enabled |
| `smLabelWidth` | `FormLabelWidth` |  | Width of the labels on small screens |
| `touchOn` | `TouchOnType` | `'blur'` | When the errors of the fields become visible (the default `touchOn` of every field): `blur`, `load`, `focus`, `change` or `submit` |
| `xlLabelWidth` | `FormLabelWidth` |  | Width of the labels on extra large screens |
| `xsLabelWidth` | `FormLabelWidth` |  | Width of the labels on extra small screens |
<!-- props:end -->

## The controller

The object returned by `useFormController` (and by `useForm()` inside the form).

### Values

| Method / property | Description |
| ----------------- | ----------- |
| `getValue(name?, defaultValue?)` | A value (all the values without name). |
| `setValue(name, value)` | Changes a value. |
| `setValues({ name: value })` | Changes several values. |
| `add(name, value?)`, `insert(name, index, value?)`, `remove(name, index)` | Change a list of values. |
| `state.values`, `state.initialValues` | The values, the initial values. |
| `getContext(key?)`, `setContext(key, value)` | The context of the form. |
| `reset()` | Restores the initial values (or loads them again) and the untouched state of the fields (see [Values and submit](./values.md#change-the-values)). |

### Submit

| Method / property | Description |
| ----------------- | ----------- |
| `submit()` | Submits the form. |
| `state.submitting` | `true` while `onSubmit` runs. |

### Validations

| Method | Description |
| ------ | ----------- |
| `getValidation(name?, touchedOnly = true)` | The validation of a field, of the fields under a prefix, or of the form. |
| `setError(name, validatorName, message?, match = true)` | Sets (or, with `match: false`, clears) an error. `name` `undefined`: an error of the whole form. |
| `setWarning(name, validatorName, message?, match = true)` | Same for a warning. |
| `setOK(name, validatorName)` | Marks the field as validated by this validator. |
| `setPendingValidation(name, validatorName, pending = true)` | Marks a validation as in progress. |
| `clearError(name, validatorName?)`, `clearWarning(name, validatorName?)` | Remove an error or a warning. |
| `addValidator(name, validatorName, validator)`, `removeValidator(name, validatorName)` | Add or remove a validator. |
| `enableValidator(name, validatorName)`, `disableValidator(name, validatorName)` | Enable or disable a validator. |
| `touch(name)`, `touchAll()`, `isTouched(name)` | Touch the fields (their errors become visible). |
| `state.validations` | The validation of every field. |

### Metadata

| Method | Description |
| ------ | ----------- |
| `show(name, match = true)`, `hide(name, match = true)` | Change the visibility of a field or a container. |
| `enable(name, match = true)`, `disable(name, match = true)` | Change the disabled state. |
| `getMetadata(name, key)`, `setMetadata(name, key, value)` | Read or write one metadata. |
| `state.metadata` | The metadata of every field. |

## Hooks

| Hook | Description |
| ---- | ----------- |
| `useFormController(initialValues?, options?)` | Creates a controller. |
| `useForm()` | The controller of the enclosing `<Form>` (the React context `FormContext`). |
| `useField(name, validators?, options?)` | Binds a custom field. See [Custom fields](./custom-field.md). |
| `useValue(name?)` | A value (or all the values), updated at each change. |
| `useValidation(name?, touchedOnly = true)` | The validation of a field (or of the form). |
| `useFormStatus()` | The validation of the whole form, touched or not. |
| `useFormMetadata(name)` | The metadata of a field or a container. |
| `useSubmit()` | `submit`, `submitting`, `status`, `code`, `fields`, `message`. |
| `useFormWatcher(form, watch, listener)` | Calls the listener when the watched values change. See [Rules and watchers](./rules.md). |
| `useRule(form, rules)` | Declares rules. |
| `useFormInit(form, listener)` | Calls the listener once, when the fields are initialized. |

## Fields

`Input`, `Select` and `Textarea` accept the attributes of their HTML element, `name`, `defaultValue`, `touchOn`
(`Input` only) and the validation props below. `SubmitButton` accepts the attributes of a `<button>` and `showErrors`.

### Validators

The validation props of every field (framework and Oneki UI):

<!-- props:start ValidatorsType -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `email` | `boolean` |  | Validates that the field value is a valid email |
| `emailMessage` | `string` | `Invalid email` | The error message when the field value is not an email |
| `integer` | `boolean` |  | Validates that the field value is an integer |
| `integerMessage` | `string` | `Invalid value. Must be an integer` | The error message when the field value is not an integer |
| `max` | `number` |  | If it's a single-value field, validate that the value is lesser than or equals to x. If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case). |
| `maxLength` | `number` |  | If it's a single-value field, validate that the value contains at most x characters. If it's a multi-value field, validate that at most x items have been selected. |
| `maxLengthMessage` | `string` | `Invalid value. Must contain at most ${maxLength} characters (or elements for a multi-value field)` | The error message when the field value does not contain at most x characters (for a single-value field) or x items (for a multi-value field) |
| `maxMessage` | `string` | `Invalid value. Must be lesser than or equal to ${max} (or: Must contain at most ${max} elements)` | The error message when the field value is greater than x (for a single-value field) or does not contain at most x items (for a multi-value field) |
| `min` | `number` |  | If it's a single-value field, validate that the value is greater than or equals to x. If it's a multi-value field, validate that at least x items have been selected (minLength and min are equivalent in this case). |
| `minLength` | `number` |  | If it's a single-value field, validate that the value contains at least x characters. If it's a multi-value field, validate that at least x items have been selected. |
| `minLengthMessage` | `string` | `Invalid value. Must contain at least ${minLength} characters (or elements for a multi-value field)` | The error message when the field value does not contain at least x characters (for a single-value field) or x items (for a multi-value field) |
| `minMessage` | `string` | `Invalid value. Must be greater than or equal to ${min} (or: Must contain at least ${min} elements)` | The error message when the field value is lesser than x (for a single-value field) or does not contain at least x items (for a multi-value field) |
| `regex` | `string \| RegExp` |  | A regular expression that validates the field value |
| `regexMessage` | `string` | `Invalid value. Should match the regular expression ${regex}` | The error message when the field value doesn't match the regular expression |
| `required` | `boolean` |  | Indicates if the field is mandatory If a field is mandatory, a small red star will be visible next to the label. If a field is disabled, the required property is automatically removed |
| `requiredMessage` | `string` | `This field is required` | The error message when a required field is empty |
| `validators` | `AnonymousObject<Validator>` |  | A dictionary of custom validators The dictionary key is the validator identifier and can be used later to activate/deactivate the validator. |
<!-- props:end -->

A validator is a function `(value) => { valid, message }`, or an object `{ validator, disabled }`.
The validator functions are exported: `required`, `email`, `regex`, `minLength`, `maxLength`, `min`, `max`, `integer`.
