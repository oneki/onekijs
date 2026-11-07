import { Link } from 'onekijs';
import { Button, Card } from 'onekijs-ui';
import styled from 'styled-components';
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onShare: () => void;
  onNotify: () => void;
}

const Price = styled.p`
  font-weight: bold;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
`;

export default function ProductCard({ product, onShare, onNotify }: ProductCardProps) {
  return (
    <Card title={<Link href={`/products/${product.id}`}>{product.name}</Link>} collapsable={false}>
      <Price>{formatPrice(product.price)}</Price>
      {product.description && <p>{product.description}</p>}
      <Actions>
        <Button kind="primary" onClick={onShare}>
          Share
        </Button>
        {product.price > 700 && (
          <Button kind="primary" pattern="outline" onClick={onNotify}>
            Notify me
          </Button>
        )}
      </Actions>
    </Card>
  );
}
