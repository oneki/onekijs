import { Link, useTranslation } from 'onekijs';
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
  const [T] = useTranslation();
  return (
    <Nav>
      {/* activeClassName is used when the URL starts with the href of the link */}
      <Link href="/products" activeClassName="active">
        <T>Products</T>
      </Link>
      <Link href="/cart" activeClassName="active">
        <T>Cart</T>
      </Link>
    </Nav>
  );
}
