import { Link, secure, useGet, useParams, useTranslation } from 'onekijs';
import { Card } from 'onekijs-ui';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import type { Order } from '../data/orders';
import { formatPrice } from '../utils/format';

function OrderPage() {
  const { orderId } = useParams();
  const [order] = useGet<Order>(`/api/orders/${orderId}`);
  const [T, t, locale] = useTranslation();

  if (!order) {
    return (
      <Loading>
        <T>Loading the order...</T>
      </Loading>
    );
  }

  const { name, address, city, country } = order.shipping;
  return (
    <>
      <PageTitle>
        <T>Thank you for your order!</T>
      </PageTitle>
      <Card title={t(<>Order {{ id: order.id }}</>)} collapsable={false}>
        <p>
          <T>Total</T>: <strong>{formatPrice(order.total, locale)}</strong>
        </p>
        <p>
          <T>Shipped to</T> {name}, {address}, {city}, {country}.
        </p>
      </Card>
      <p>
        <Link href="/products">
          <T>Continue shopping</T>
        </Link>
      </p>
    </>
  );
}

// Only a logged-in user can display the page: the other users are redirected to the login page
export default secure(OrderPage);
