import {
  Form,
  secure,
  useFormController,
  useGlobalProp,
  useGlobalService,
  useNotificationService,
  usePost,
  useRouter,
  useTranslation,
} from 'onekijs';
import { Card, FormInput, FormSelect, SubmitButton } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import type { ShippingAddress } from '../data/orders';
import CartService from '../services/CartService';
import { formatPrice } from '../utils/format';

const Wrapper = styled.div`
  max-width: 640px;
`;

function CheckoutPage() {
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const cartService = useGlobalService(CartService);
  const router = useRouter();
  const notificationService = useNotificationService();
  const [T, t, locale] = useTranslation();
  // The form controller holds the values, the validations and the state of the form
  const form = useFormController<ShippingAddress>({ country: 'Belgium' });
  // placeOrder(body) sends POST /api/orders
  const [placeOrder] = usePost('/api/orders', {
    // Called with the response: the order created by the server
    onSuccess: (order) => {
      // The server has emptied the cart: the local copy is emptied too
      cartService.setItems([]);
      router.push(`/orders/${order.id}`);
    },
    // Called with the error when the server rejects the order: the user can fix the form and try again
    onError: (error) => {
      notificationService.error(t(<>Your order could not be placed: {{ message: error.message }}</>));
    },
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Wrapper>
      <PageTitle>
        <T>Checkout</T>
      </PageTitle>
      <p>
        <T>Total of your order</T>: <strong>{formatPrice(total, locale)}</strong>
      </p>
      <Card title={t('Shipping address')} collapsable={false}>
        {/* onSubmit is called with the values, only when all the fields are valid */}
        <Form controller={form} onSubmit={(shipping) => placeOrder({ shipping, items: cart })}>
          <FormInput name="name" label={t('Full name')} required />
          <FormInput name="email" label={t('Email')} required email />
          <FormInput name="address" label={t('Address')} required />
          <FormInput name="city" label={t('City')} required />
          <FormSelect
            name="country"
            label={t('Country')}
            required
            dataSource={['Belgium', 'France', 'Luxembourg', 'Netherlands']}
          />
          <SubmitButton disabled={cart.length === 0}>
            <T>Place the order</T>
          </SubmitButton>
        </Form>
      </Card>
    </Wrapper>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CheckoutPage);
