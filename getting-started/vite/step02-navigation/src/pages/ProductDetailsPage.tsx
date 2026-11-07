import { Link, useParams } from 'onekijs';
import { products } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  const product = products.find((p) => p.id === Number(productId));

  if (!product) {
    return <p>This product does not exist.</p>;
  }

  return (
    <>
      <h2>Product details</h2>
      <article className="product">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)}</p>
        {product.description && <p>{product.description}</p>}
      </article>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
