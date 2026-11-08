import React, { SyntheticEvent } from 'react';
import { FCC } from '../types/core';
import { FormLayout } from '../types/form';
import { AnonymousObject, NestedKeyOf } from '../types/object';
import { State } from '../types/state';
import ContainerValidation from './ContainerValidation';
import FieldValidation from './FieldValidation';
import FormService from './FormService';

export type AsyncBinder<T> = (...args: any[]) => Promise<T>;

export interface AsyncBindState extends State {
  loading?: boolean;
  error?: Error;
  result?: any;
}

export type Binder<T> = (...args: any[]) => T;

export interface Field<T extends object = any> extends FieldOptions<T> {
  touched: boolean;
  name: string;
  validations: AnonymousObject<string>[];
  touchOn: TouchOnType;
  validators: AnonymousObject<Validator>;
  context: FieldProps<T>;
  initialized: boolean;
}

export interface FieldContainer {
  context: FormService;
  value: AnonymousObject<any>;
  touchedValidation: ContainerValidation;
  allValidation: ContainerValidation;
  touchAllFields: () => void;
  hide: () => void;
  show: () => void;
  enable: () => void;
  disable: () => void;
}

export interface FieldProps<T extends object = any> {
  name: NestedKeyOf<T>;
  onChange: (value: any) => void;
  onFocus: () => void;
  onBlur: () => void;
  value?: any;
}

export type FieldOptions<T = any> = FormMetadata & {
  /**
   * The label of the field, displayed in front of the field (horizontal layout) or above it (vertical layout) by the
   * Oneki UI fields, and used in the error messages of the form.
   *
   * @example First Name
   * @remarks #important#
   */
  label?: string;

  /**
   * The value of the field when the initial values of the form don't contain one.
   *
   * @remarks #important#
   */
  defaultValue?: T;

  /**
   * When the errors of the field become visible (the field is always validated): `blur` (when the user leaves the
   * field), `change` (at the first change), `focus` (when the user enters the field), `load` (immediately) or
   * `submit`. A submit always shows all the errors. By default, the `touchOn` of the form.
   *
   * @defaultValue 'blur'
   */
  touchOn?: TouchOnType;

  /**
   * The value is sensitive: it is masked in the summary of the form (Oneki UI). The password inputs set it
   * automatically.
   *
   * @defaultValue false
   */
  protected?: boolean;

  /**
   * Method for detecting whether the transmitted value should be considered undefined
   * For example, a FormInput automatically converts undefined values into an empty string and considers a NULL value as undefined.
   *
   * This method doesn't usually need to be redefined, as every form component in this library already has a default implementation.
   */
  isUndefined?: (value: any) => boolean;

  /**
   * A component used to display the field in the summary page
   *
   * This method doesn't usually need to be redefined, as every form component in this library already has a default implementation.
   * If customization is required, the ValueDisplayer property should generally sbe sufficient.
   *
   * @example
   * ```tsx
   * (displayerProps: FormDisplayerProps) => {
   *     const form = useForm();
   *     let value = form.getValue(displayerProps.name) ?? '';
   *     if (props.type === 'password' && value !== '') {
   *       value = <Password value={value} />;
   *     }
   *     const ValueDisplayer = props.ValueDisplayer ?? FormInputValueDisplayer;
   *     return (
   *       <FieldDisplayer
   *         label={displayerProps.label ?? titlelize(displayerProps.name)}
   *         help={props.help}
   *         first={displayerProps.first}
   *         last={displayerProps.last}
   *         value={<ValueDisplayer value={value} />}
   *         format={displayerProps.format}
   *       />
   *     );
   *   }
   * ```
   */
  Displayer?: React.FC<FormFieldDisplayerProps>;

  /**
   * A component used to display the value of the field in the summary page
   *
   * This method doesn't usually need to be redefined, as every form component in this library already has a default implementation.
   *
   * @example
   * ```tsx
   * const FormInputValueDisplayer: React.FC<FormFieldValueDisplayerProps> = ({ value }) => {
   *   return <span className="o-input-displayer-value">{value ?? ''}</span>;
   * };
   * ```
   */
  ValueDisplayer?: React.FC<FormFieldValueDisplayerProps<T>>;

  /**
   * A list of all the field's container names.
   * For example, a container can be a FormBlock or a FormStep
   *
   * This property generally doesn't need to be redefined, as each container component injects itself as a container for any nested field.
   *
   */
  containers?: string[];
};

export type FormFieldValueDisplayerProps<T = any> = {
  value: T;
};

/**
 * The configuration of a form, passed as props of `<Form>`.
 */
export type FormConfig = {
  /**
   * When the errors of the fields become visible (the default `touchOn` of every field): `blur`, `load`,
   * `focus`, `change` or `submit`
   *
   * @defaultValue 'blur'
   */
  touchOn?: TouchOnType;
  /**
   * Called instead of `onSubmit` when the user submits a form with errors. Receives the fields in error
   * (`{ name: message }`) and the values.
   */
  onError?: FormErrorCallback;
  /**
   * Called with the values when the user submits a valid form. If it returns a promise, the form stays in the
   * `submitting` state until the promise is settled.
   */
  onSubmit: FormSubmitCallback;
  /**
   * Called instead of `onSubmit` when the user submits a form with warnings (and no error). Receives the fields in
   * warning (`{ name: message }`) and the values. Without it, `onSubmit` is called.
   */
  onWarning?: FormWarningCallback;
  /** Width of the labels (1 to 12 columns) for a horizontal layout (Oneki UI fields) */
  labelWidth?: FormLabelWidth;
  /** Width of the labels on extra small screens */
  xsLabelWidth?: FormLabelWidth;
  /** Width of the labels on small screens */
  smLabelWidth?: FormLabelWidth;
  /** Width of the labels on medium screens */
  mdLabelWidth?: FormLabelWidth;
  /** Width of the labels on large screens */
  lgLabelWidth?: FormLabelWidth;
  /** Width of the labels on extra large screens */
  xlLabelWidth?: FormLabelWidth;
  /** Position of the labels of the Oneki UI fields: `vertical` (above), `horizontal` (left) or `table` */
  layout?: FormLayout;
  /** Rendered instead of the form while the initial values are loading */
  LoadingComponent?: React.FC;
  /** The size of the Oneki UI fields */
  fieldSize?: 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';
  /** Edits an existing object: only the fields with `editable` are enabled */
  reconfigure?: boolean;
};

export type FormDecorator = {
  name: string;
  Displayer?: React.FC<FormFieldDisplayerProps>;
};

export type FormDecoratorOptions = FormMetadata & {
  Displayer?: React.FC<FormFieldDisplayerProps>;
  label?: string;
};

export type FormDisplayerField = {
  name: string;
  label?: string;
  Displayer?: React.FC<FormFieldDisplayerProps>;
  children: AnonymousObject<FormDisplayerField>;
};

export type FormFieldDisplayerProps = FormDisplayerField & {
  index: number;
  first: boolean;
  last: boolean;
  className?: string;
  format: 'form_summary' | 'form_summary_table' | 'csv';
};

// the fields in error: { name: message }
export type FormErrorCallback = (fields: AnonymousObject<string>, values?: AnonymousObject) => void;

export type FormFieldProps<T = any> = FieldOptions<T> &
  ValidatorsType & {
    /**
     * The name of the field. Must be unique within the form
     * The name should be the path of the field inside the object that is built by the form
     *
     * @example address.street
     * @remarks #important#
     */
    name: string;

    /**
     * The id of the field. Must be unique within the app
     * This id is attached to the HTML object and can be used to manipulate the field via standard JS methods
     *
     */
    id?: string;
  };

export type FormLabelWidth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface FormListenerProps {
  id: string;
  listener: FormValueListener | FormValidationListener | FormSubmitListener | FormMetadataListener;
  watchs: string[];
  once?: boolean;
}

export type FormListenerType = 'valueChange' | 'validationChange' | 'submittingChange' | 'metadataChange';

export type FormMetadata = {
  /**
   * The initial visibility of the field. Afterwards, use `form.show()` / `form.hide()`: a change of this prop has no
   * effect. A hidden field is not checked by its `required` validator.
   *
   * @defaultValue true
   * @remarks #important#
   */
  visible?: boolean;
  /**
   * The initial disabled state of the field. Afterwards, use `form.enable()` / `form.disable()`: a change of this
   * prop has no effect. Disabling a container disables the fields inside it.
   *
   * @defaultValue false
   * @remarks #important#
   */
  disabled?: boolean;
  /**
   * The field stays enabled when the form is a reconfiguration (`<Form reconfigure>`), where the other fields are
   * disabled.
   *
   * @defaultValue false
   */
  editable?: boolean;
  /**
   * The field is disabled and can never be enabled (`form.enable()` has no effect).
   *
   * @defaultValue false
   */
  readOnly?: boolean;
};

export type FormMetadataListener = (
  metadata: FormMetadata,
  previousMetadata: FormMetadata | undefined,
  watch: string,
) => any;

/**
 * Options of `useFormController`, read once, when the controller is created.
 */
export interface FormOptions {
  /**
   * When the initial values are loaded asynchronously: number of milliseconds before the `LoadingComponent`
   * of `<Form>` is displayed (nothing is displayed before)
   *
   * @defaultValue 0
   */
  delayLoading?: number;
  /**
   * An object stored next to the values (read with `form.getContext()`, changed with `form.setContext()`).
   * The rules can use it in their conditions under the `$context` key.
   *
   * @defaultValue {}
   */
  initialContext?: AnonymousObject;
}

export type FormProps = Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> &
  FormConfig & {
    controller: FormService;
  };

export type FormSubmitCallback = (values: AnonymousObject) => void;

/**
 * The initial values of a form: an object, a URL (fetched with `asyncGet`) or a function that returns the values or a
 * promise
 */
export type FormInitialValues<T> = Partial<T> | string | (() => Partial<T> | Promise<Partial<T>>);

export interface FormState<T> extends State, FormOptions {
  validations: AnonymousObject<FieldValidation>;
  metadata: AnonymousObject<FormMetadata>;
  values?: T;
  initialValues?: FormInitialValues<T>;
  context: AnonymousObject;
  initialContext: AnonymousObject;
  submitting?: boolean;
  loading?: boolean;
  fetching?: boolean;
}

export type FormSubmitListener = (submitting: boolean, previousSubmitting: boolean | undefined) => any;

export type FormValidationListener = (
  validation: FieldValidation | ContainerValidation,
  previousValidation: FieldValidation | ContainerValidation | undefined,
  watch: string,
) => any;

export type FormValueListener<T = any, W = string> = (value: T, previousValue: T, watch: W) => any;

// the fields in warning: { name: message }
export type FormWarningCallback = (fields: AnonymousObject<string>, values?: AnonymousObject) => void;

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** The name of the field: its path in the values of the form (`address.street`) */
  name: string;
  /**
   * When the errors of the field become visible. By default, the `touchOn` of the form.
   *
   * @defaultValue 'blur'
   */
  touchOn?: TouchOnType;
} & ValidatorsType;

export type LengthValidator = ValidatorObject & {
  length: number;
};

export type PlaceholderField<T extends object = any> = Partial<
  Omit<Field<T>, 'validators'> & { validators?: AnonymousObject<PlaceholderValidator> }
>;
export type PlaceholderValidator = ValidatorFunction | Partial<ValidatorObject>;

export type Ruler = (...args: any[]) => void;

export type SelectProps = React.InputHTMLAttributes<HTMLInputElement> & ValidatorsType;

export type SubmitButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Lists the fields in error in the `title` (tooltip) of the button */
  showErrors?: boolean;
};

export type TextareaProps = React.InputHTMLAttributes<HTMLInputElement> & ValidatorsType;

export enum TouchOn {
  Blur = 'blur',
  Load = 'load',
  Focus = 'focus',
  Change = 'change',
  Submit = 'submit',
}

export type TouchOnType = 'blur' | 'load' | 'focus' | 'change' | 'submit';

export interface UseForm {
  add: (fieldArrayName: string, initialValue?: any) => void;
  clearValidation: (fieldName: string, validatorName: string, code: ValidationCode) => void;
  fetching: boolean;
  field: (name: string, validators?: AnonymousObject<Validator>, options?: FieldOptions) => FieldProps;
  Form: FCC<FormProps>;
  getValue<T = any>(fieldName: string): T | undefined;
  getValue<T = any>(fieldName: string, defaultValue: undefined): T | undefined;
  getValue<T = any>(fieldName: string, defaultValue: null): T | null;
  getValue<T = any>(fieldName: string, defaultValue: T): T;
  getValue(fieldName?: string, defaultValue?: any): any;
  getValidation: (fieldName?: string, touchedOnly?: boolean) => FieldValidation | ContainerValidation;
  loading: boolean;
  initialized: boolean;
  remove: (fieldArrayName: string, index: number) => void;
  reset: () => void;
  setError: (fieldName: string, validatorName: string, message?: string, match?: boolean) => boolean;
  setValidation: (fieldName: string, validatorName: string, code: ValidationCode, message?: string) => void;
  setValue: (fieldName: string, value: any) => void;
  setValues: (values: AnonymousObject<any>) => void;
  setOK: (fieldName: string, validatorName: string) => boolean;
  setWarning: (fieldName: string, validatorName: string, message?: string, match?: boolean) => boolean;
  setPendingValidation: (fieldName: string, validatorName: string, pending?: any) => boolean;
  submit: (e?: SyntheticEvent<Element, Event>) => void;
  submitting: boolean;
  validations: AnonymousObject<FieldValidation>;
  values: any;
}

export enum ValidationCode {
  Loading = 0,
  Error = 1,
  Warning = 2,
  Ok = 3,
  None = 4,
}

export type ValidationResult = { valid: boolean; message?: string };

export type ValidatorsType = {
  /**
   * Indicates if the field is mandatory
   * If a field is mandatory, a small red star will be visible next to the label.
   * If a field is disabled, the required property is automatically removed
   *
   * @remarks #important#
   */
  required?: boolean;
  /**
   * The error message when a required field is empty
   *
   * @defaultValue This field is required
   */
  requiredMessage?: string;
  /**
   * A regular expression that validates the field value
   *
   * @example
   * ```tsx
   * <FormInput regex="^[a-z0-9]{1,12}$" />
   * ```
   * @remarks #important#
   */
  regex?: string | RegExp;
  /**
   * The error message when the field value doesn't match the regular expression
   *
   * @defaultValue Invalid value. Should match the regular expression ${regex}
   */
  regexMessage?: string;
  /**
   * Validates that the field value is a valid email
   *
   * @remarks #important#
   */
  email?: boolean;
  /**
   * The error message when the field value is not an email
   *
   * @defaultValue Invalid email
   */
  emailMessage?: string;
  /**
   * If it's a single-value field, validate that the value contains at least x characters.
   * If it's a multi-value field, validate that at least x items have been selected.
   *
   * @remarks #important#
   */
  minLength?: number;
  /**
   * The error message when the field value does not contain at least x characters (for a single-value field) or x items (for a multi-value field)
   *
   * @defaultValue Invalid value. Must contain at least ${minLength} characters (or elements for a multi-value field)
   */
  minLengthMessage?: string;
  /**
   * If it's a single-value field, validate that the value contains at most x characters.
   * If it's a multi-value field, validate that at most x items have been selected.
   *
   * @remarks #important#
   */
  maxLength?: number;
  /**
   * The error message when the field value does not contain at most x characters (for a single-value field) or x items (for a multi-value field)
   *
   * @defaultValue Invalid value. Must contain at most ${maxLength} characters (or elements for a multi-value field)
   */
  maxLengthMessage?: string;
  /**
   * If it's a single-value field, validate that the value is greater than or equals to x.
   * If it's a multi-value field, validate that at least x items have been selected (minLength and min are equivalent in this case).
   *
   * @remarks #important#
   */
  min?: number;
  /**
   * The error message when the field value is lesser than x (for a single-value field) or does not contain at least x items (for a multi-value field)
   *
   * @defaultValue Invalid value. Must be greater than or equal to ${min} (or: Must contain at least ${min} elements)
   */
  minMessage?: string;
  /**
   * If it's a single-value field, validate that the value is lesser than or equals to x.
   * If it's a multi-value field, validate that at most x items have been selected (maxLength and max are equivalent in this case).
   *
   * @remarks #important#
   */
  max?: number;
  /**
   * The error message when the field value is greater than x (for a single-value field) or does not contain at most x items (for a multi-value field)
   *
   * @defaultValue Invalid value. Must be lesser than or equal to ${max} (or: Must contain at most ${max} elements)
   */
  maxMessage?: string;
  /**
   * Validates that the field value is an integer
   *
   * @remarks #important#
   */
  integer?: boolean;
  /**
   * The error message when the field value is not an integer
   *
   * @defaultValue Invalid value. Must be an integer
   */
  integerMessage?: string;
  /**
   * A dictionary of custom validators
   * The dictionary key is the validator identifier and can be used later to activate/deactivate the validator.
   *
   * @remarks #important#
   * @example
   * ```tsx
   * const customValidators: AnonymousObject<Validator> = {
   *   inRange: (value) => ({
   *     valid: isNullOrEmpty(value) || (value >= 2 && value <= 5),
   *     message: 'Invalid value. Must be between 2 and 5',
   *   }),
   * }
   *
   * return <FormInput validators={customValidators} />
   *
   * ```
   */
  validators?: AnonymousObject<Validator>;
};

export type ValidatorFunction = ValidatorSyncFunction | ValidatorAsyncFunction;
export type ValidatorSyncFunction = (value: any) => ValidationResult;
export type ValidatorAsyncFunction = (value: any) => Promise<ValidationResult>;
export type ValidatorObject = {
  /** The validator returns a promise */
  async?: boolean;
  /** The validator is ignored (changed by `form.disableValidator` / `form.enableValidator`) */
  disabled?: boolean;
  /** Returns `{ valid, message }` for a value */
  validator: ValidatorFunction;
};

export type Validator = ValidatorFunction | ValidatorObject;
