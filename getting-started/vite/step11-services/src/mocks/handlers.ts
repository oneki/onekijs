import { delay, http, HttpResponse } from 'msw';
import type { CartItem } from '../data/cart';
import type { Order, ShippingAddress } from '../data/orders';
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

// The orders are kept in the session storage of the browser: they survive a reload of the page
const loadOrders = (): Order[] => JSON.parse(sessionStorage.getItem('orders') ?? '[]');
const saveOrders = (orders: Order[]) => sessionStorage.setItem('orders', JSON.stringify(orders));

// The cart is kept in the session storage too
const loadCart = (): CartItem[] => JSON.parse(sessionStorage.getItem('cart') ?? '[]');
const saveCart = (cart: CartItem[]) => sessionStorage.setItem('cart', JSON.stringify(cart));

// The logged-in user is kept in the session storage, like a session on a real server
const getUser = () => sessionStorage.getItem('user');

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    await delay(500);
    const { username, password } = (await request.json()) as { username: string; password: string };
    if (password !== 'demo') {
      return HttpResponse.json({ message: 'Invalid username or password' }, { status: 401 });
    }
    sessionStorage.setItem('user', username);
    return HttpResponse.json({ username });
  }),

  http.get('/api/auth/logout', () => {
    sessionStorage.removeItem('user');
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/auth/userinfo', () => {
    const username = getUser();
    if (!username) {
      return new HttpResponse(null, { status: 401 });
    }
    return HttpResponse.json({ username });
  }),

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

  http.post('/api/orders', async ({ request }) => {
    await delay(500);
    if (!getUser()) {
      return HttpResponse.json({ message: 'You must be logged in to place an order' }, { status: 401 });
    }
    const { shipping, items } = (await request.json()) as { shipping: ShippingAddress; items: CartItem[] };
    if (shipping.country === 'Luxembourg') {
      return HttpResponse.json({ message: 'We do not deliver to Luxembourg yet' }, { status: 400 });
    }
    const orders = loadOrders();
    const order: Order = {
      id: orders.length + 1,
      shipping,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    };
    saveOrders([...orders, order]);
    saveCart([]); // the cart is empty once the order is placed
    return HttpResponse.json(order, { status: 201 });
  }),

  http.get('/api/orders/:orderId', ({ params }) => {
    const order = loadOrders().find((o) => o.id === Number(params.orderId));
    if (!order) {
      return HttpResponse.json({ message: `The order ${params.orderId} does not exist` }, { status: 404 });
    }
    return HttpResponse.json(order);
  }),

  http.get('/api/cart', () => {
    return HttpResponse.json(loadCart());
  }),

  http.put('/api/cart', async ({ request }) => {
    const cart = (await request.json()) as CartItem[];
    saveCart(cart);
    return HttpResponse.json(cart);
  }),
];
