import { Link, useGet, useGlobalState, useNotificationService, useParams } from 'onekijs';
import { Button, Card } from 'onekijs-ui';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import { addToCart, CART_KEY, type CartItem } from '../data/cart';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  // A new request is sent every time the URL changes
  const [product] = useGet<Product>(`/api/products/${productId}`);
  // The cart is read from the global state (an empty cart if it is not there yet)
  const [cart, setCart] = useGlobalState<CartItem[]>(CART_KEY, []);
  const notificationService = useNotificationService();

  if (!product) {
    return <Loading>Loading the product...</Loading>;
  }

  const buy = () => {
    setCart(addToCart(cart, product));
    notificationService.success(`${product.name} has been added to the cart`);
  };

  return (
    <>
      <PageTitle>Product details</PageTitle>
      <Card title={product.name} collapsable={false}>
        <p>
          <strong>{formatPrice(product.price)}</strong>
        </p>
        {product.description && <p>{product.description}</p>}
        <p>
          <Button onClick={buy}>Buy</Button>
        </p>
      </Card>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
