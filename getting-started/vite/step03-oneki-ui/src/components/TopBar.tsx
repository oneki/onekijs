import { Link } from 'onekijs';
import { alignItems, backgroundColor, color, DashboardToggler, display, fontSize, gap, height, paddingX } from 'onekijs-ui';
import styled from 'styled-components';

// The values ('primary', 'xl', 'lg', ...) are keys of the theme
const Header = styled.header`
  ${display('flex')}
  ${alignItems('center')}
  ${gap('lg')}
  ${height('full')}
  ${paddingX('lg')}
  ${backgroundColor('primary')}
  ${color('white')}

  .brand {
    ${fontSize('xl')}
    ${color('white')}
  }
`;

export default function TopBar() {
  return (
    <Header>
      {/* Opens or closes the navigation (closed by default on a small screen) */}
      <DashboardToggler area="left" />
      <Link href="/" className="brand">
        My Store
      </Link>
    </Header>
  );
}
