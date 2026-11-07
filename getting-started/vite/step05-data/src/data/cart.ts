import type { Product } from './products';

// The key of the cart in the global state
export const CART_KEY = 'cart';

export interface CartItem {
  id: number; // the id of the product
  name: string;
  price: number;
  quantity: number;
}

// The global state is immutable: this function returns a new cart and never modifies the current one
export function addToCart(cart: CartItem[], product: Product): CartItem[] {
  if (cart.some((item) => item.id === product.id)) {
    return cart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
  }
  return [...cart, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
}
