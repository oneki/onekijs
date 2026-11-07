import type { CartItem } from './cart';

export interface ShippingAddress {
  name: string;
  email: string;
  address: string;
  city: string;
  country: string;
}

export interface Order {
  id: number;
  shipping: ShippingAddress;
  items: CartItem[];
  total: number;
}
