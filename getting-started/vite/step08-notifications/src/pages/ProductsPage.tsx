import { useGet, useNotificationService } from 'onekijs';
import styled from 'styled-components';
import Loading from '../components/Loading';
import PageTitle from '../components/PageTitle';
import ProductCard from '../components/ProductCard';
import type { Product } from '../data/products';

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
`;

export default function ProductsPage() {
  // Sends GET /api/products when the page is displayed. products is undefined until the response is received
  const [products, loading] = useGet<Product[]>('/api/products');
  const notificationService = useNotificationService();

  return (
    <>
      <PageTitle>Products</PageTitle>
      {loading && <Loading>Loading the products...</Loading>}
      <ProductGrid>
        {products?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onShare={() => notificationService.success('The product has been shared!')}
            onNotify={() => notificationService.info('You will be notified when the product goes on sale')}
          />
        ))}
      </ProductGrid>
    </>
  );
}
