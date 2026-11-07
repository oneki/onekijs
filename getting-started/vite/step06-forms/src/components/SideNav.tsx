import { Link } from 'onekijs';
import { backgroundColor, borderLeftColor, borderLeftWidth, color, display, paddingX, paddingY } from 'onekijs-ui';
import styled from 'styled-components';

const Nav = styled.nav`
  ${paddingY('lg')}

  a {
    ${display('block')}
    ${paddingX('lg')}
    ${paddingY('sm')}
    ${color('dark')}
    ${borderLeftWidth(3)}
    border-left-style: solid;
    ${borderLeftColor('transparent')}
  }

  a.active {
    ${color('primary')}
    ${backgroundColor('lightest')}
    ${borderLeftColor('primary')}
  }
`;

export default function SideNav() {
  return (
    <Nav>
      {/* activeClassName is used when the URL starts with the href of the link */}
      <Link href="/products" activeClassName="active">
        Products
      </Link>
      <Link href="/cart" activeClassName="active">
        Cart
      </Link>
    </Nav>
  );
}
