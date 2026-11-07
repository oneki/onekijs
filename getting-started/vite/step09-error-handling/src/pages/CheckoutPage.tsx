import { Form, secure, useFormController, useGlobalState, useNotificationService, usePost, useRouter } from 'onekijs';
import { Card, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import type { ShippingAddress } from '../data/orders';
import { formatPrice } from '../utils/format';

const Wrapper = styled.div`
  max-width: 640px;
`;

function CheckoutPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const router = useRouter();
  const notificationService = useNotificationService();
  // The form controller holds the values, the validations and the state of the form
  const form = useFormController<ShippingAddress>({ country: 'Belgium' });
  // placeOrder(body) sends POST /api/orders
  const [placeOrder] = usePost('/api/orders', {
    // Called with the response: the order created by the server
    onSuccess: (order) => {
      setCart([]);
      router.push(`/orders/${order.id}`);
    },
    // Called with the error when the server rejects the order: the user can fix the form and try again
    onError: (error) => {
      notificationService.error(`Your order could not be placed: ${error.message}`);
    },
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Wrapper>
      <PageTitle>Checkout</PageTitle>
      <p>
        Total of your order: <strong>{formatPrice(total)}</strong>
      </p>
      <Card title="Shipping address" collapsable={false}>
        {/* onSubmit is called with the values, only when all the fields are valid */}
        <Form controller={form} onSubmit={(shipping) => placeOrder({ shipping, items: cart })}>
          <FormInput name="name" label="Full name" required />
          <FormInput name="email" label="Email" required email />
          <FormInput name="address" label="Address" required />
          <FormInput name="city" label="City" required />
          <FormSelect name="country" label="Country" required dataSource={['Belgium', 'France', 'Luxembourg', 'Netherlands']} />
          <SubmitButton disabled={cart.length === 0}>Place the order</SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CheckoutPage);
