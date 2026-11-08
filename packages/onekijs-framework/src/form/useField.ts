import { useCallback, useEffect, useReducer, useRef } from 'react';
import { AnonymousObject, NestedKeyOf } from '../types/object';
import { FieldOptions, FieldProps, Validator } from './typings';
import useForm from './useForm';
import useValue from './useValue';

const defaultIsUndefined = (value: any) => value === undefined;

/**
 * Registers a field in the enclosing `<Form>` and returns the props to bind to an input: `name`, `value`,
 * `onChange` (accepts a value or a change event), `onFocus` and `onBlur`. The component is re-rendered when the
 * value changes. The validators and options are read at the first render.
 */
const useField = <T extends object = any>(
  fieldName: NestedKeyOf<T>,
  validators: AnonymousObject<Validator> = {},
  options: FieldOptions = {},
): FieldProps => {
  const form = useForm<T>();
  const field = form.initField(fieldName, validators, options);
  // re-renders the component when the value is changed elsewhere (another component, a rule, setValue, ...)
  useValue(fieldName);
  // the listeners of the form are notified in an effect, after the event: a controlled input would show its previous
  // value until then and the next keystroke would be lost. The field is rendered again in the same event instead,
  // with the value of the form (always up to date)
  const [, refresh] = useReducer((x: number) => x + 1, 0);
  const onChange = useCallback(
    (value: any) => {
      field.onChange(value);
      refresh();
    },
    [field],
  );
  const value = form.getValue(fieldName);
  const isUndefined = options.isUndefined ?? defaultIsUndefined;
  field.value = isUndefined(value) ? (options.defaultValue === undefined ? '' : options.defaultValue) : value;
  const optionsRef = useRef<FieldOptions>(options);
  const nameRef = useRef<NestedKeyOf<T>>(fieldName);
  const initialized = form.fields[fieldName]?.initialized ?? false;

  useEffect(() => {
    if (!initialized) {
      // the initial value (not a change of the user: the field is not touched)
      form.setValue(nameRef.current, field.value);
      const disabled = form.config.reconfigure && !optionsRef.current.editable ? true : optionsRef.current.disabled;
      if (disabled) {
        form.setMetadata(nameRef.current, 'disabled', disabled, false);
      }
      if (optionsRef.current.visible === false) {
        form.setMetadata(nameRef.current, 'visible', optionsRef.current.visible, false);
      }
      form.setMetadata(nameRef.current, 'readOnly', optionsRef.current.readOnly);
      form.setMetadata(nameRef.current, 'editable', optionsRef.current.editable);
      (form.fields as any)[nameRef.current].initialized = true;
    }
  }, [form, initialized]);

  return Object.assign({}, field, { onChange });
};

export default useField;
