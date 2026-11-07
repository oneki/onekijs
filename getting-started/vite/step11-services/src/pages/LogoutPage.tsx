import { useLogout, useTranslation } from 'onekijs';
import Loading from '../components/Loading';

export default function LogoutPage() {
  // Calls the logoutEndpoint of the settings, clears the security context and redirects to settings.routes.home
  useLogout();
  const [T] = useTranslation();
  return (
    <Loading>
      <T>Logging out...</T>
    </Loading>
  );
}
