import { asyncGet, asyncPut, DefaultGlobalService, reducer, saga, SagaEffect, service } from 'onekijs';
import type { CartItem } from '../data/cart';
import type { Product } from '../data/products';

// The part of the global state managed by the service
interface CartState {
  cart: CartItem[];
}

@service
export default class CartService extends DefaultGlobalService<CartState> {
  // A reducer is the only kind of method that can change the state. It is synchronous.
  @reducer
  setItems(items: CartItem[]): void {
    this.state.cart = items;
  }

  @reducer
  addItem(product: Product): void {
    // this.state is a draft: modify it like a mutable object, Oneki.js builds the new immutable state
    const item = this.state.cart.find((i) => i.id === product.id);
    if (item) {
      item.quantity += 1;
    } else {
      this.state.cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }
  }

  // A saga is an asynchronous method: it calls the server and the reducers.
  // SagaEffect.Latest: a new call cancels the call in progress
  @saga(SagaEffect.Latest)
  *load() {
    const items: CartItem[] = yield asyncGet('/api/cart');
    yield this.setItems(items);
  }

  // SagaEffect.Every: every call is executed, even if a previous call is in progress
  @saga(SagaEffect.Every)
  *add(product: Product) {
    yield this.addItem(product);
    // The state is up to date: the reducer has been executed
    yield asyncPut('/api/cart', this.state.cart);
  }

  @saga(SagaEffect.Latest)
  *empty() {
    yield this.setItems([]);
    yield asyncPut('/api/cart', []);
  }
}
