import { useEffect } from 'react';
import useService from '../core/useService';
import FormService from './FormService';
import { FormInitialValues, FormOptions, FormState } from './typings';
/**
 * Creates the controller of a form (a `FormService`), to pass to `<Form controller={...}>`.
 * The component that calls this hook is re-rendered every time the state of the form changes.
 *
 * @param initialValues - the initial values: an object, a URL (fetched with `asyncGet`) or a function that
 * returns the values or a promise. Read once.
 * @param formOptions - see `FormOptions`. Read once.
 * @returns the controller: `getValue`, `setValue`, `setValues`, `submit`, `reset`, `setError`, `hide`,
 * `disable`, ...
 */

const useFormController = <T extends object = any>(
  initialValues?: FormInitialValues<T>,
  formOptions: FormOptions = {},
): FormService<T> => {
  // formOptions cannot be changed afterwards. Used as initialState for the service
  // we copy initialValues to values to be able to reset the form to its initial state
  // immer will not kept a reference between to two objects. So changing values will not change initialValues
  const initialContext = formOptions.initialContext ?? {};
  const [, service] = useService(FormService, (): FormState<T> => {
    const initialState: FormState<T> = Object.assign({}, formOptions, {
      initialContext,
      context: initialContext,
      validations: {},
      metadata: {},
      submitting: false,
      initialValues,
    });

    if (initialValues === undefined || typeof initialValues === 'object') {
      initialState.values = (initialValues || {}) as T;
      initialState.fetching = false;
    } else {
      initialState.values = {} as T;
      initialState.fetching = true;
    }
    return initialState;
  });

  useEffect(() => {
    if (initialValues && typeof initialValues !== 'object') {
      service.loadInitialValues(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return service;
};
export default useFormController;
