import { useEffect, useRef } from 'react';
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
  const value = useValue(fieldName);
  const isUndefined = options.isUndefined ?? defaultIsUndefined;
  field.value = isUndefined(value) ? (options.defaultValue === undefined ? '' : options.defaultValue) : value;
  const optionsRef = useRef<FieldOptions>(options);
  const nameRef = useRef<string>(fieldName);
  const initialized = form.fields[fieldName]?.initialized ?? false;

  useEffect(() => {
    if (!initialized) {
      field.onChange(field.value);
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

  return field;
};

export default useField;
