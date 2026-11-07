import { Form, useFormController, useLogin } from 'onekijs';
import { Alert, Card, FormInput, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';

const Wrapper = styled.div`
  max-width: 480px;

  .o-alert {
    margin-bottom: 16px;
  }
`;

export default function LoginPage() {
  // submit(values) sends the username and the password to the loginEndpoint of the settings.
  // On success, the user is redirected to the page they wanted to display
  const [error, loading, submit] = useLogin();
  const form = useFormController();

  return (
    <Wrapper>
      <PageTitle>Log in</PageTitle>
      <Card title="Your account" collapsable={false}>
        {error && <Alert kind="error">{error.message}</Alert>}
        <Form controller={form} onSubmit={submit}>
          <FormInput name="username" label="Username" required />
          <FormInput
            name="password"
            label="Password"
            type="password"
            required
            description="Any username is accepted, the password is demo"
          />
          <SubmitButton loading={loading}>Log in</SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}
