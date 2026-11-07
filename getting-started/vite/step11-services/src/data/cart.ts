// The key of the cart in the global state
export const CART_KEY = 'cart';

export interface CartItem {
  id: number; // the id of the product
  name: string;
  price: number;
  quantity: number;
}
