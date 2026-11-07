import { Link, useGlobalProp, useSecurityContext, useTranslation } from 'onekijs';
import {
  alignItems,
  backgroundColor,
  color,
  DashboardToggler,
  display,
  fontSize,
  fontWeight,
  gap,
  height,
  marginLeft,
  paddingX,
} from 'onekijs-ui';
import styled from 'styled-components';
import { CART_KEY, type CartItem } from '../data/cart';
import LocaleSwitcher from './LocaleSwitcher';

// The values ('primary', 'xl', 'lg', ...) are keys of the theme
const Header = styled.header`
  ${display('flex')}
  ${alignItems('center')}
  ${gap('lg')}
  ${height('full')}
  ${paddingX('lg')}
  ${backgroundColor('primary')}
  ${color('white')}

  a {
    ${color('white')}
  }

  .brand {
    ${fontSize('xl')}
  }

  .cart {
    ${marginLeft('auto')}
  }

  .user {
    ${fontWeight('bold')}
  }
`;

export default function TopBar() {
  // T translates its content with the translations of the current locale
  const [T] = useTranslation();
  // useGlobalProp only reads the global state: the component is rendered again when the cart changes
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  // The security context is the response of the userinfoEndpoint: { username: '...' }
  const [username] = useSecurityContext<string>('username');

  return (
    <Header>
      {/* Opens or closes the navigation (closed by default on a small screen) */}
      <DashboardToggler area="left" />
      <Link href="/" className="brand">
        <T>My Store</T>
      </Link>
      <Link href="/cart" className="cart">
        <T>Cart</T> ({count})
      </Link>
      {username ? (
        <>
          <span className="user">{username}</span>
          <Link href="/logout">
            <T>Log out</T>
          </Link>
        </>
      ) : (
        <Link href="/login">
          <T>Log in</T>
        </Link>
      )}
      <LocaleSwitcher />
    </Header>
  );
}
