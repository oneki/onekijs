/* eslint-disable @typescript-eslint/no-unused-vars */
import { LinkProps, toI18nLocation, toRelativeUrl, toUrl, useI18n, useLocation, useSettings } from 'onekijs-framework';
import React, { ForwardRefExoticComponent, PropsWithoutRef, ReactNode, RefAttributes } from 'react';
import { Link as ReactRouterLink, NavLink } from 'react-router';

const Link: ForwardRefExoticComponent<PropsWithoutRef<LinkProps> & RefAttributes<HTMLAnchorElement>> = React.forwardRef<
  HTMLAnchorElement,
  LinkProps
>(
  (
    {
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
    },
    ref,
  ) => {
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
    if (nextLocation.baseurl !== location.baseurl) {
      return (
        <a {...anchorProps} href={toUrl(nextLocation)}>
          {children}
        </a>
      );
    }

    if (isActive || activeClassName || activeStyle) {
      // isActive replaces the default matching of NavLink
      const active = (props: { isActive: boolean }) => (isActive ? isActive(location) : props.isActive);
      const className = (props: { isActive: boolean }) =>
        active(props) ? [anchorProps.className, activeClassName].filter((c) => c).join(' ') : anchorProps.className;
      const style = (props: { isActive: boolean }) =>
        active(props) ? { ...anchorProps.style, ...activeStyle } : anchorProps.style || {};
      return (
        <NavLink
          {...anchorProps}
          className={className}
          style={style}
          to={toRelativeUrl(nextLocation)}
          replace={replace}
          end={exact}
          ref={ref}
        >
          {children as ReactNode}
        </NavLink>
      );
    } else {
      return (
        <ReactRouterLink {...anchorProps} to={toRelativeUrl(nextLocation)} replace={replace} ref={ref}>
          {children}
        </ReactRouterLink>
      );
    }
  },
);

Link.displayName = 'Link';

export default Link;

/*    activeClassName?: string;
    activeStyle?: React.CSSProperties;
    exact?: boolean;
    strict?: boolean;
    isActive?: (location: Location) => boolean;*/
