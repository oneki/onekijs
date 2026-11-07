import ContainerValidation from './ContainerValidation';
import useValidation from './useValidation';

/**
 * Returns the validation of the whole enclosing `<Form>` (touched or not): the worst status and the messages
 * of the fields (`fields: { name: message }`).
 */
const useFormStatus = (): ContainerValidation => {
  const result = useValidation('', false) as ContainerValidation;
  return result;
};

export default useFormStatus;
