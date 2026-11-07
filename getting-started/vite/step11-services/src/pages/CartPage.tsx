import { Link, secure, useGlobalProp, useGlobalService, useRouter, useTranslation } from 'onekijs';
import { Button, Table } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import CartService from '../services/CartService';
import { formatPrice } from '../utils/format';

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
`;

function CartPage() {
  // The cart is still in the global state: CartService only changes it
  const cart = useGlobalProp<CartItem[]>(CART_KEY, []);
  const cartService = useGlobalService(CartService);
  const router = useRouter();
  const [T, t, locale] = useTranslation();

  if (cart.length === 0) {
    return (
      <>
        <PageTitle>
          <T>Cart</T>
        </PageTitle>
        <p>
          <T>Your cart is empty.</T>{' '}
          <Link href="/products">
            <T>Browse the products</T>
          </Link>
        </p>
      </>
    );
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // The rows of the table, with the prices formatted
  const rows = cart.map((item) => ({
    ...item,
    price: formatPrice(item.price, locale),
    total: formatPrice(item.price * item.quantity, locale),
  }));

  return (
    <>
      <PageTitle>
        <T>Cart</T>
      </PageTitle>
      <Table
        dataSource={rows}
        filterable={false}
        sortable={false}
        columns={[
          { id: 'name', title: t('Product') },
          { id: 'price', title: t('Price') },
          { id: 'quantity', title: t('Quantity') },
          { id: 'total', title: t('Total') },
        ]}
      />
      <Summary>
        <Button kind="danger" pattern="outline" onClick={() => cartService.empty()}>
          <T>Empty the cart</T>
        </Button>
        <strong>
          {/* count chooses the singular or the plural form. The fragment holds the variable {{ count }} */}
          <T count={count}>
            <>{{ count }}</> item
          </T>
          , <T>Total</T>: {formatPrice(total, locale)}
        </strong>
        <Button onClick={() => router.push('/checkout')}>
          <T>Checkout</T>
        </Button>
      </Summary>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CartPage);
