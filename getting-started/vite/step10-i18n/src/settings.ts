import type { AppSettings } from 'onekijs';

const settings: AppSettings = {
  routes: {
    login: '/login', // secure() redirects an anonymous user to this route
    home: '/', // the route displayed after a logout
  },
  idp: {
    // The identity provider used by useLogin() and useLogout()
    default: {
      type: 'form', // a login form that sends the username and the password
      loginEndpoint: '/api/auth/login',
      logoutEndpoint: '/api/auth/logout',
      userinfoEndpoint: '/api/auth/userinfo', // returns the logged-in user (the security context)
    },
  },
  i18n: {
    locales: ['en', 'fr'], // the supported locales
    defaultLocale: 'en', // used when the language of the browser is not supported
    url: '/locales', // the translations are loaded from /locales/<locale>/<namespace>.json
  },
};

export default settings;
