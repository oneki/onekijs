import 'styled-components';
import type { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // The theme received by your styled components is the theme of Oneki UI
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
