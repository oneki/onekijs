import { SyntheticEvent, useCallback, useEffect, useId, useState } from 'react';
import { ValidationStatus } from '../types/form';
import { AnonymousObject } from '../types/object';
import { FormSubmitListener, ValidationCode } from './typings';
import useForm from './useForm';
import useFormStatus from './useFormStatus';

/**
 * Returns what a submit button needs: `submit()`, `submitting` and the status of the enclosing `<Form>`
 * (`status`, `code`, `fields`, `message`).
 */
const useSubmit = (): {
  submit: (e?: SyntheticEvent<Element, Event>) => void;
  submitting: boolean;
  status: ValidationStatus;
  code: ValidationCode;
  fields: AnonymousObject<string>;
  message: string;
} => {
  const { status, code, fields, message } = useFormStatus();
  const form = useForm();
  const id = useId();
  const [submitting, setSubmitting] = useState(form.state.submitting || false);

  useEffect((): (() => void) => {
    const listener: FormSubmitListener = (submitting) => {
      setSubmitting(submitting);
    };
    form.onSubmittingChange(id, listener);

    return (): void => {
      form.offSubmittingChange(id);
    };
  }, [form, id]);

  const submit = useCallback(
    (e?: SyntheticEvent) => {
      if (e) {
        e.preventDefault();
      }
      form.submit();
    },
    [form],
  );

  return {
    submit,
    submitting,
    status,
    code,
    fields,
    message,
  };
};

export default useSubmit;
