import useAppContext from '../app/useAppContext';
import { get } from '../utils/object';

/**
 * Returns the current locale (`en` if no locale is detected).
 */
const useLocale = (): string => {
  return get(useAppContext(), 'i18n.locale') || 'en';
};

export default useLocale;
