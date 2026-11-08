/* eslint-disable @typescript-eslint/no-unused-vars */
import NextLink from 'next/link';
import { LinkProps, toI18nLocation, toRouteUrl, toUrl, useI18n, useLocation, useSettings } from 'onekijs-framework';
import React, { FC } from 'react';

// same matching as the NavLink of React Router: the path of the link or one of its sub-paths (only the path with exact)
const matchPath = (pathname: string | undefined, linkPathname: string, exact?: boolean): boolean => {
  if (!pathname) return false;
  if (pathname === linkPathname) return true;
  if (exact || linkPathname === '/') return false;
  return pathname.startsWith(linkPathname.endsWith('/') ? linkPathname : `${linkPathname}/`);
};

const Link: FC<LinkProps> = ({
  href,
  replace,
  scroll,
  prefetch,
  locale,
  shallow,
  exact,
  strict,
  children,
  Component,
  isActive,
  activeClassName,
  activeStyle,
  state,
  ...anchorProps
}) => {
  const location = useLocation();
  const settings = useSettings();
  const i18n = useI18n();
  // the locations of the history are frozen: work on a copy
  const nextLocation = toI18nLocation(
    typeof href === 'string' ? href : { ...href, query: { ...href.query } },
    settings,
    i18n,
    locale,
  );
  if (state) {
    nextLocation.state = state;
  }
  if (location && nextLocation.baseurl !== location.baseurl) {
    return (
      <a {...anchorProps} href={toUrl(nextLocation)}>
        {children}
      </a>
    );
  }

  let { className, style } = anchorProps;
  if (isActive || activeClassName || activeStyle) {
    const active = isActive ? isActive(location) : matchPath(location?.pathname, nextLocation.pathname, exact);
    if (active) {
      className = [className, activeClassName].filter((c) => c).join(' ');
      style = { ...style, ...activeStyle };
    }
  }

  return (
    <NextLink
      {...anchorProps}
      className={className}
      style={style}
      // Next.js adds its basePath itself: keep the prefix of the locale but not the context path
      href={`${nextLocation.pathlocale || ''}${toRouteUrl(nextLocation)}`}
      replace={replace}
      scroll={scroll}
      prefetch={prefetch}
    >
      {children}
    </NextLink>
  );
};

Link.displayName = 'Link';

export default Link;
