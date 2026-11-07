import useGlobalService from '../app/useGlobalService';
import AuthService from './AuthService';

/**
 * Returns the global `AuthService`: it saves, loads, refreshes and clears the token and the security context.
 */
const useAuthService = (): AuthService => {
  return useGlobalService(AuthService);
};

export default useAuthService;
