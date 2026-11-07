import { Link, useGlobalProp } from 'onekijs';
import {
  alignItems,
  backgroundColor,
  color,
  DashboardToggler,
  display,
  fontSize,
  gap,
  height,
  marginLeft,
  paddingX,
} from 'onekijs-ui';
import styled from 'styled-components';
import { CART_KEY, type CartItem } from '../data/cart';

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
`;

export default function TopBar() {
  // useGlobalProp only reads the global state: the component is rendered again when the cart changes
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Header>
      {/* Opens or closes the navigation (closed by default on a small screen) */}
      <DashboardToggler area="left" />
      <Link href="/" className="brand">
        My Store
      </Link>
      <Link href="/cart" className="cart">
        Cart ({count})
      </Link>
    </Header>
  );
}
