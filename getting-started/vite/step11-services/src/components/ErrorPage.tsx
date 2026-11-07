import { useTranslation, type ErrorBoundaryComponentProps } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { Alert, padding } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from './PageTitle';

const Wrapper = styled.div`
  ${padding('xl')}
  max-width: 640px;

  .o-alert {
    margin-bottom: 16px;
  }
`;

// Displayed by <App> in place of the application when a component throws an error during its rendering
export default function ErrorPage({ error }: ErrorBoundaryComponentProps) {
  const [T] = useTranslation();
  return (
    // The error page replaces everything inside <App>, the theme included: it brings its own theme
    <ClarityTheme>
      <Wrapper>
        <PageTitle>
          <T>Oops, something went wrong</T>
        </PageTitle>
        <Alert kind="error">{error?.message}</Alert>
        {/* A full reload of the page restarts the application */}
        <a href="/">
          <T>Back to the home page</T>
        </a>
      </Wrapper>
    </ClarityTheme>
  );
}
