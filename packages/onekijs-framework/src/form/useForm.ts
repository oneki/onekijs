import React, { useContext } from 'react';
import FormService from './FormService';

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
export const FormContext = React.createContext<FormService<any>>(null!);
/**
 * Returns the controller of the enclosing `<Form>` (from the React context). It does not create a form:
 * use `useFormController` for that.
 */
const useForm = <T extends object = any>(): FormService<T> => {
  return useContext(FormContext) as FormService<T>;
};

export default useForm;
