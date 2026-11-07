import useGlobalService from '../app/useGlobalService';
import I18nService from './I18nService';

/**
 * Returns the global `I18nService`. `changeLocale(locale)` changes the locale of the application.
 */
const useI18nService = (): I18nService => {
  const result = useGlobalService(I18nService);
  return result;
};

export default useI18nService;
