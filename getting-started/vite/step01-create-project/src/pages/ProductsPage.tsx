import ProductCard from '../components/ProductCard';
import { products } from '../data/products';

export default function ProductsPage() {
  return (
    <>
      <h2>Products</h2>
      <div className="products">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onShare={() => window.alert('The product has been shared!')}
            onNotify={() => window.alert('You will be notified when the product goes on sale')}
          />
        ))}
      </div>
    </>
  );
}
