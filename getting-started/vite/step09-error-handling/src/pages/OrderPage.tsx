import { Link, secure, useGet, useParams } from 'onekijs';
import { Card } from 'onekijs-ui';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import type { Order } from '../data/orders';
import { formatPrice } from '../utils/format';

function OrderPage() {
  const { orderId } = useParams();
  const [order] = useGet<Order>(`/api/orders/${orderId}`);

  if (!order) {
    return <Loading>Loading the order...</Loading>;
  }

  const { name, address, city, country } = order.shipping;
  return (
    <>
      <PageTitle>Thank you for your order!</PageTitle>
      <Card title={`Order ${order.id}`} collapsable={false}>
        <p>
          Total: <strong>{formatPrice(order.total)}</strong>
        </p>
        <p>
          Shipped to {name}, {address}, {city}, {country}.
        </p>
      </Card>
      <p>
        <Link href="/products">Continue shopping</Link>
      </p>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(OrderPage);
