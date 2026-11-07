import styled from 'styled-components';
import PageTitle from '../components/PageTitle';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
`;

export default function ProductsPage() {
  return (
    <>
      <PageTitle>Products</PageTitle>
      <ProductGrid>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onShare={() => window.alert('The product has been shared!')}
            onNotify={() => window.alert('You will be notified when the product goes on sale')}
          />
        ))}
      </ProductGrid>
    </>
  );
}
