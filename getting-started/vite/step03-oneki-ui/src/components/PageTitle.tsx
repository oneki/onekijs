import { color, fontSize, fontWeight, marginBottom } from 'onekijs-ui';
import styled from 'styled-components';

const PageTitle = styled.h1`
  ${fontSize('2xl')}
  ${fontWeight('light')}
  ${color('darkest')}
  ${marginBottom('xl')}
`;

export default PageTitle;
