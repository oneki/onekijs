import { Link, secure, useGlobalState, useRouter } from 'onekijs';
import { Button, Table } from 'onekijs-ui';
import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import { CART_KEY, type CartItem } from '../data/cart';
import { formatPrice } from '../utils/format';

const Summary = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
`;

function CartPage() {
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const router = useRouter();

  if (cart.length === 0) {
    return (
      <>
        <PageTitle>Cart</PageTitle>
        <p>
          Your cart is empty. <Link href="/products">Browse the products</Link>
        </p>
      </>
    );
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  // The rows of the table, with the prices formatted
  const rows = cart.map((item) => ({
    ...item,
    price: formatPrice(item.price),
    total: formatPrice(item.price * item.quantity),
  }));

  return (
    <>
      <PageTitle>Cart</PageTitle>
      <Table
        dataSource={rows}
        filterable={false}
        sortable={false}
        columns={[
          { id: 'name', title: 'Product' },
          { id: 'price', title: 'Price' },
          { id: 'quantity', title: 'Quantity' },
          { id: 'total', title: 'Total' },
        ]}
      />
      <Summary>
        <Button kind="danger" pattern="outline" onClick={() => setCart([])}>
          Empty the cart
        </Button>
        <strong>Total: {formatPrice(total)}</strong>
        <Button onClick={() => router.push('/checkout')}>Checkout</Button>
      </Summary>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(CartPage);
