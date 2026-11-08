import {
  AnyFunction,
  ChangeHandler,
  Collection,
  CollectionBroker,
  CollectionProxy,
  FormFieldProps,
  Primitive,
  ValidationStatus,
} from 'onekijs-framework';
import React, { FC } from 'react';
import { TshirtSize } from '../../styles/typings';
import { DropdownWidthModifier } from '../dropdown/typings';
import { FieldLayoutProps } from '../field/typings';
import {
  CollectionListProps,
  ListConfig,
  ListItem,
  ListItemAdaptee,
  ListItemHandler,
  ListItemProps,
  ListNotFoundProps,
  ListState,
  UseListOptions,
} from '../list/typings';
import { TreeController, TreeItem, TreeProps, TreeState } from '../tree/typings';
import SelectService from './SelectService';

export type ArraySelectProps<T = any, I extends SelectItem<T> = SelectItem<T>> = SelectConfig<T, I> & {
  adapter?: SelectItemAdapter<T>;
  dataSource: T[] | [T, string][] | string;
  fetchOnce?: boolean;
};

export type ArrayTreeSelectProps<T = any, I extends TreeSelectItem<T> = TreeSelectItem<T>> = Omit<
  ArraySelectProps<T, I>,
  'dataSource'
> & {
  dataSource: T[] | string;
};

export type AutoCompleteAdapter<T = any> = (value: string | null) => T | null | Promise<T | null>;

export type AutoCompleteProps<
  T = Primitive,
  I extends SelectItem<T> = SelectItem<T>,
  S extends SelectState<T, I> = SelectState<T, I>,
  C extends SelectController<T, I, S> = SelectController<T, I, S>,
> = Omit<SelectProps<T, I, S, C>, 'mode' | 'autoCompleteSearch' | 'validateValue' | 'clickable' | 'searchable'> & {
  /**
   * The type of the value: `text` (the typed text, `null` when it is empty) or `number` (the typed text converted to a
   * number, `null` when it is not a number)
   *
   * @defaultValue 'text'
   */
  type?: 'text' | 'number';
};

export type ControllerSelectProps<
  T = any,
  I extends SelectItem<T> = SelectItem<T>,
  S extends SelectState<T, I> = SelectState<T, I>,
  C extends SelectController<T, I, S> = SelectController<T, I, S>,
> = SelectConfig<T, I> & {
  controller: CollectionProxy<T, I, S, C>;
};

export type ControllerTreeSelectProps<
  T = any,
  I extends TreeSelectItem<T> = TreeSelectItem<T>,
  S extends TreeSelectState<T, I> = TreeSelectState<T, I>,
  C extends TreeSelectController<T, I, S> = TreeSelectController<T, I, S>,
> = ControllerSelectProps<T, I, S, C> & TreeProps<T, I, S, C>;

export type FormAutoCompleteProps<T = Primitive, I extends SelectItem<T> = SelectItem<T>> = Omit<
  AutoCompleteProps<T, I>,
  'name'
> &
  FormFieldProps<T> &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it (`[]` by default when `multiple` is
     * set)
     *
     * @defaultValue null
     */
    defaultValue?: T | T[] | null;
    /**
     * Replaces the component rendered by the field. It receives the props of `AutoComplete`
     *
     * @defaultValue AutoComplete
     */
    FieldComponent?: React.FC<AutoCompleteProps<T, I>>;
  };

export type FormSelectProps<T = any, I extends SelectItem<T> = SelectItem<T>> = Omit<SelectProps<T, I>, 'name'> &
  FormFieldProps<T> &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it (`[]` by default when `multiple` is
     * set)
     *
     * @defaultValue null
     */
    defaultValue?: T | T[] | null;
    /**
     * Replaces the component rendered by the field. It receives the props of `Select`
     *
     * @defaultValue Select
     */
    FieldComponent?: React.FC<SelectProps<T, I>>;
  };

export type FormTreeSelectProps<T = any, I extends TreeSelectItem<T> = TreeSelectItem<T>> = Omit<
  TreeSelectProps<T, I>,
  'name'
> &
  FormFieldProps<T> &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it (`[]` by default when `multiple` is
     * set)
     *
     * @defaultValue null
     */
    defaultValue?: T | T[] | null;
    /**
     * Replaces the component rendered by the field. It receives the props of `TreeSelect`
     *
     * @defaultValue TreeSelect
     */
    FieldComponent?: React.FC<TreeSelectProps<T, I>>;
  };

export type SelectController<
  T = any,
  I extends SelectItem<T> = SelectItem<T>,
  S extends SelectState<T, I> = SelectState<T, I>,
> = Collection<T, I, S> & {
  config?: SelectConfig<T, I>;
  check: () => void;
  defaultValue: T | T[] | null | undefined;
  setDefaultValue: (defaultValue: T | T[] | null | undefined) => void;
  setDefaultValueLoading: (loading: boolean) => void;
  setItemWidth: (item: I, width: number) => void;
  setInputValue: (value: string | null) => void;
};

export interface SelectIconProps {
  open: boolean;
  loading: boolean;
  fetching: boolean;
  onClick: AnyFunction<void>;
}

export interface SelectInputProps<T = any, I extends SelectItem<T> = SelectItem<T>>
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  IconComponent?: FC<SelectIconProps> | null;
  focus: boolean;
  value?: string;
  tokens?: I[];
  open: boolean;
  loading: boolean;
  fetching: boolean;
  setOpen: (open: boolean) => void;
  onChange: (nextValue: string | null) => void;
  multiple: boolean;
  onRemove: SelectOptionHandler<T, I>;
  style?: React.CSSProperties;
  nullable?: boolean;
  searchable: boolean;
  clickable: boolean;
  minChars: number;
  autoCompleteSearch: boolean;
  maxDisplayTokens?: number;
}

export type SelectGroup =
  | string
  | {
      text: string;
      [k: string]: any;
    };

export type SelectItem<T = any> = ListItem<T> & {
  group?: SelectGroup;
};

export type SelectItemAdaptee = ListItemAdaptee & {
  group?: SelectGroup;
};

export type SelectItemAdapter<T = any> = (data: T) => SelectItemAdaptee;

// export type SelectInternalProps<T = any, M extends ItemMeta = SelectOptionMeta> = Omit<SelectProps, 'items'> & {
//   collection: Collection<T, M>;
// };

export type SelectNotFoundProps = ListNotFoundProps;

export type SelectOptionHandler<T = any, I extends SelectItem<T> = SelectItem<T>> = ListItemHandler<T, I>;
export type SelectOptionSelectionHandler<T = any, I extends SelectItem<T> = SelectItem<T>> = (
  item: I,
  index: number,
  close?: boolean,
) => void;

export type SelectOptionProps<T = any, I extends SelectItem<T> = SelectItem<T>> = ListItemProps<T, I> & {
  multiple?: boolean;
};

export type SelectProps<
  T = any,
  I extends SelectItem<T> = SelectItem<T>,
  S extends SelectState<T, I> = SelectState<T, I>,
  C extends SelectController<T, I, S> = SelectController<T, I, S>,
> = SelectConfig<T, I> & {
  /**
   * Converts an entry of the `dataSource` into an option: `{ id, text, group, disabled, ... }`. By default, the `id` and
   * the `text` are the entry itself (string or number) or its `id` and `text` properties (object)
   */
  adapter?: SelectItemAdapter<T>;
  autoCompleteAdapter?: AutoCompleteAdapter<T>;
  /**
   * A controller created by `useSelectController`. Replaces `dataSource`, `adapter` and `fetchOnce`
   */
  controller?: CollectionProxy<T, I, S, C>;
  /**
   * The options: an array of values (strings, numbers, objects), an array of `[value, label]` tuples, or the URL of an
   * API that returns them (`{ data: [...], total: n }` or an array)
   */
  dataSource?: T[] | [T, string][] | string;
  /**
   * With a URL: loads all the options in one request, then filters them in the browser
   *
   * @defaultValue false
   */
  fetchOnce?: boolean;
};

export type SelectBroker<
  T = any,
  I extends SelectItem<T> = SelectItem<T>,
  S extends SelectState<T, I> = SelectState<T, I>,
  C extends SelectController<T, I, S> = SelectController<T, I, S>,
> = CollectionBroker<T, I, S, C> & {
  setDefaultValue: (defaultValue: T | T[] | null | undefined, subscriberId?: string) => void;
};

export type SelectConfig<T = any, I extends SelectItem<T> = SelectItem<T>> = Omit<
  ListConfig<T, I>,
  'ItemComponent' | 'style'
> & {
  /**
   * Renders the dropdown in `document.body` instead of under the select (useful in a container that hides its overflow)
   *
   * @defaultValue false
   */
  attachDropdownToBody?: boolean;
  /**
   * Replaces the input of the select (the field that displays the value, the tokens and the icon). It receives `SelectInputProps`
   *
   * @defaultValue SelectInputComponent
   */
  InputComponent?: React.ForwardRefExoticComponent<
    React.PropsWithoutRef<SelectInputProps<T, I>> & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Replaces the arrow on the right of the input. `null` removes it
   *
   * @defaultValue SelectIconComponent
   */
  IconComponent?: FC<SelectIconProps> | null;
  /**
   * @defaultValue SelectNotFoundComponent
   */
  NotFoundComponent?: FC<SelectNotFoundProps> | null;
  /**
   * The text displayed when the select is empty
   */
  placeholder?: string;
  /**
   * The selected value (the entry of the `dataSource`, or the first element of a `[value, label]` tuple), or an array of values when `multiple` is set
   */
  value?: T | T[] | null;
  /**
   * Called with the new value when the user selects or removes an option (`null` when the select is cleared)
   */
  onChange?: ChangeHandler<T | T[] | null>;
  /**
   * Called when the select gets the focus
   */
  onFocus?: () => void;
  /**
   * Called when the select loses the focus
   */
  onBlur?: () => void;
  /**
   * Gives the focus to the select when it is mounted
   */
  autoFocus?: boolean;
  /**
   * A class name added to the root element of the select
   */
  className?: string;
  /**
   * Allows several options: the value is an array, the selected options are displayed as tokens in the input
   *
   * @defaultValue false
   */
  multiple?: boolean;
  /**
   * The validation status: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the
   * border. In a `FormSelect`, the status comes from the validation of the field
   */
  status?: ValidationStatus;
  /**
   * The `name` attribute of the input of the select. In a `FormSelect`, the name of the field
   */
  name?: string;
  /**
   * The inline style of the box of the select (the input with the tokens and the icon)
   */
  style?: React.CSSProperties;
  /**
   * The size of the select
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
  /**
   * Displays a cross that clears the value. When `false` and the value is empty, the select selects the default value,
   * or the first option. `false` by default when `required` is set
   *
   * @defaultValue true
   */
  nullable?: boolean;
  /**
   * The number of characters to type before the options are searched and displayed
   *
   * @defaultValue 0
   */
  minChars?: number;
  /**
   * Opens the dropdown when the select gets the focus
   *
   * @defaultValue false
   */
  openOnFocus?: boolean;
  /**
   * Opens the dropdown when the user clicks on the input
   *
   * @defaultValue true
   */
  clickable?: boolean;
  /**
   * Lets the user type in the input to search the options. When `false`, the input only displays the selected option
   *
   * @defaultValue true
   */
  searchable?: boolean;
  /**
   * The width of the dropdown compared to the input: `min` (at least the width of the input), `same` or `max` (at most the width of the input)
   *
   * @defaultValue 'min'
   */
  dropdownWidthModifier?: DropdownWidthModifier;
  /**
   * Forces the dropdown open (`true`) or closed (`false`)
   */
  open?: boolean;
  /**
   * Replaces the component that renders an option (single select)
   *
   * @defaultValue SelectOptionComponent
   */
  OptionComponent?: FC<SelectOptionProps<T, I>>;
  /**
   * Replaces the title displayed above the first option of a group (the options are grouped by their `group`). It
   * receives the first option of the group (`item`)
   */
  OptionGroupComponent?: FC<SelectOptionProps<T, I>>;
  /**
   * Replaces the content of an option (by default, its text)
   *
   * @defaultValue SelectOptionContent
   */
  OptionContentComponent?: FC<SelectOptionProps<T, I>>;
  /**
   * Displayed in place of an option that is loading
   *
   * @defaultValue LoadingItem
   */
  OptionLoadingComponent?: FC;
  /**
   * Replaces the component that renders an option when `multiple` is set (by default, a checkbox and the text)
   *
   * @defaultValue SelectOptionComponent
   */
  MultiOptionsComponent?: FC<SelectOptionProps<T, I>>;
  /**
   * The duration of the animation of the dropdown, in milliseconds
   *
   * @defaultValue 100
   */
  animationMs?: number;
  /**
   * Disables the select
   */
  disabled?: boolean;
  /**
   * The value selected when the current value is not one of the options, or when the value is empty and the select is not `nullable`
   */
  defaultValue?: T | T[] | null;
  defaultValueLoading?: boolean;
  /**
   * Marks the select as mandatory. A required select is not `nullable` by default
   *
   * @defaultValue false
   */
  required?: boolean;
  /**
   * Widens the dropdown when an option is wider than the dropdown
   *
   * @defaultValue true
   */
  sameWidth?: boolean;
  /**
   * Replaces the list of options displayed in the dropdown
   */
  ListComponent?: React.FC<SelectListComponentProps<T, I>>;
  /**
   * While the user types, activates the first option that starts with the text and completes the text in the input
   *
   * @defaultValue true
   */
  autoCompleteSearch?: boolean;
  /**
   * Converts the text typed in an `AutoComplete` into its value
   */
  autoCompleteAdapter?: AutoCompleteAdapter<T>;
  /**
   * When `multiple` is set and more options are selected, the input displays "_n_ selected" instead of one token per option
   */
  maxDisplayTokens?: number;
  /**
   * Checks that the value is one of the options (also after a change of the options, e.g. a filter). An invalid value is replaced by the default value, or `null`
   *
   * @defaultValue true
   */
  validateValue?: boolean;
  mode?: 'default' | 'autocomplete';
};

export type SelectListComponentProps<T = any, I extends SelectItem<T> = SelectItem<T>> = CollectionListProps<T, I> & {
  optionsRef: React.RefObject<HTMLDivElement | null>;
};

export type SelectState<T = any, I extends SelectItem<T> = SelectItem<T>> = ListState<T, I> & {
  invalidItems?: I[];
  validDefaultValue?: T | T[] | null;
  defaultValue?: T | T[] | null;
  defaultValueLoading?: boolean;
  width?: number;
};

export interface SelectTokensProps<T = any, I extends SelectItem<T> = SelectItem<T>> {
  tokens?: I[];
  onRemove: SelectOptionHandler<T, I>;
  maxDisplayTokens?: number;
}

export interface SelectTokenProps<T = any, I extends SelectItem<T> = SelectItem<T>> {
  token: I;
  onRemove: SelectOptionHandler<T, I>;
  index: number;
}

export type TreeSelectController<
  T,
  I extends TreeSelectItem<T> = TreeSelectItem<T>,
  S extends TreeSelectState<T, I> = TreeSelectState<T, I>,
> = SelectController<T, I, S> & TreeController<T, I, S>;

export type TreeSelectItem<T = any> = SelectItem<T> & TreeItem<T>;

export type TreeSelectProps<
  T = any,
  I extends TreeSelectItem<T> = TreeSelectItem<T>,
  S extends TreeSelectState<T, I> = TreeSelectState<T, I>,
  C extends TreeSelectController<T, I, S> = TreeSelectController<T, I, S>,
> = SelectProps<T, I, S, C> & TreeProps<T, I, S, C>;

export type TreeSelectState<T = any, I extends TreeSelectItem<T> = TreeSelectItem<T>> = SelectState<T, I> &
  TreeState<T, I>;

export type UseSelectOptions<T, I extends SelectItem<T> = SelectItem<T>> = UseListOptions<T, I>;

export type UseSelectController<T = any, I extends SelectItem<T> = SelectItem<T>> = (
  dataSource: T[] | [T, string][] | string | undefined,
  options?: UseSelectOptions<T, I>,
) => CollectionProxy<T, I, SelectState<T, I>, SelectService<T, I, SelectState<T, I>>>;
