import { delay, http, HttpResponse } from 'msw';
import type { Product } from '../data/products';

// The "database" of the fake backend
const products: Product[] = [
  {
    id: 1,
    name: 'Phone XL',
    price: 799,
    description: 'A large phone with one of the best screens',
  },
  {
    id: 2,
    name: 'Phone Mini',
    price: 699,
    description: 'A great phone with one of the best cameras',
  },
  {
    id: 3,
    name: 'Phone Standard',
    price: 299,
  },
];

export const handlers = [
  http.get('/api/products', async () => {
    await delay(500); // a slow network, to see the loading indicator
    return HttpResponse.json(products);
  }),

  http.get('/api/products/:productId', async ({ params }) => {
    await delay(500);
    const product = products.find((p) => p.id === Number(params.productId));
    if (!product) {
      return HttpResponse.json({ message: `The product ${params.productId} does not exist` }, { status: 404 });
    }
    return HttpResponse.json(product);
  }),
];
