import { Link } from 'onekijs';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onShare: () => void;
  onNotify: () => void;
}

export default function ProductCard({ product, onShare, onNotify }: ProductCardProps) {
  return (
    <article className="product">
      <h3>
        <Link href={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="price">{formatPrice(product.price)}</p>
      {product.description && <p>{product.description}</p>}
      <div className="actions">
        <button onClick={onShare}>Share</button>
        {product.price > 700 && <button onClick={onNotify}>Notify me</button>}
      </div>
    </article>
  );
}
