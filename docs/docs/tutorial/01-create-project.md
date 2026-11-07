---
title: 1. Create the project
description: Create a React application with Vite that displays the products of the shop, without Oneki.js yet.
sidebar_position: 1
---

# 1. Create the project

In this step, you create a plain React application with [Vite](https://vite.dev): the list of products of the shop.
There is no Oneki.js yet: you add it in the next step.

## What you will build

![The list of products](/img/tutorial/step01.png)

- A top bar with the name of the shop.
- A list of three phones. Each one has a **Share** button, and the expensive ones have a **Notify me** button. The
  buttons display an alert.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step01-create-project) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step01-create-project)

## Create the application

Create a React + TypeScript application with Vite:

```bash
npm create vite@latest my-store -- --template react-ts
cd my-store
```

Then replace the React plugin of Vite by its [SWC](https://swc.rs) version. Oneki.js declares its services with
TypeScript decorators (you will write one in [step 11](./11-services.md)), and this plugin compiles them:

```bash
npm uninstall @vitejs/plugin-react
npm install -D @vitejs/plugin-react-swc
```

```ts title="vite.config.ts"
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});
```

The template contains a sample page: delete `src/App.css` and the folder `src/assets`. You replace the other files of
`src` below. The template also configures a linter (Oxlint): the tutorial does not use it, keep it or remove it.

## Organize the code

Even if the application is small, split it in folders. You will add files to them at each step:

```text
src/
├─ components/    reusable components: the top bar, a product card
├─ data/          the types and the data of the application
├─ pages/         one component per page
├─ utils/         small helpers
├─ App.tsx        the root component
├─ index.css      the styles
└─ main.tsx       the entry point
```

## The products

The products are hard-coded for now. In [step 5](./05-data.md), they will come from a REST API.

```ts title="src/data/products.ts"
export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
}

export const products: Product[] = [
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
```

A small helper formats the prices:

```ts title="src/utils/format.ts"
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(price: number): string {
  return currency.format(price);
}
```

## The components

`ProductCard` displays a product. It doesn't decide what the buttons do: it receives the callbacks `onShare` and
`onNotify` from its parent.

```tsx title="src/components/ProductCard.tsx"
import type { Product } from '../data/products';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onShare: () => void;
  onNotify: () => void;
}

export default function ProductCard({ product, onShare, onNotify }: ProductCardProps) {
  return (
    <article className="product">
      <h3>
        <a href="/">{product.name}</a>
      </h3>
      <p className="price">{formatPrice(product.price)}</p>
      {product.description && <p>{product.description}</p>}
      <div className="actions">
        <button onClick={onShare}>Share</button>
        {product.price > 700 && <button onClick={onNotify}>Notify me</button>}
      </div>
    </article>
  );
}
```

The link on the name of the product goes nowhere yet: in the next step, it opens the details of the product.

`TopBar` displays the name of the shop:

```tsx title="src/components/TopBar.tsx"
export default function TopBar() {
  return (
    <header className="top-bar">
      <a href="/">My Store</a>
    </header>
  );
}
```

## The page

`ProductsPage` displays a card per product, and decides what the buttons do: an alert, for now.

```tsx title="src/pages/ProductsPage.tsx"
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
```

## The root component

`App` puts the top bar above the page, and `main.tsx` renders it in the `<div id="root">` of `index.html`:

```tsx title="src/App.tsx"
import TopBar from './components/TopBar';
import ProductsPage from './pages/ProductsPage';

export default function App() {
  return (
    <>
      <TopBar />
      <main className="container">
        <ProductsPage />
      </main>
    </>
  );
}
```

```tsx title="src/main.tsx"
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

The styles are plain CSS for now. In [step 3](./03-oneki-ui.md), Oneki UI and its theme replace them.

```css title="src/index.css"
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, Arial, sans-serif;
  color: #333;
  background-color: #fafafa;
}

a {
  color: #1976d2;
  text-decoration: none;
}

button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  color: white;
  background-color: #1976d2;
}

.top-bar {
  padding: 16px;
  background-color: #1976d2;
}

.top-bar a {
  font-size: 24px;
  color: white;
}

.container {
  padding: 0 16px;
}

.products {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.product {
  padding: 16px;
  border-radius: 4px;
  background-color: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.product h3 {
  margin-top: 0;
}

.product .price {
  font-weight: bold;
}

.product .actions {
  display: flex;
  gap: 8px;
}
```

## Run the application

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173): the products are displayed. Click on **Share** to see the
alert. Every change to the code is reflected immediately in the browser.

## What you learned

- `npm create vite@latest` creates a React + TypeScript application, `npm run dev` starts it.
- Oneki.js needs the SWC plugin of Vite (`@vitejs/plugin-react-swc`) for the
  [decorators of its services](../guides/services/introduction.md#enable-the-decorators).
- A component receives data and callbacks through its props: `ProductCard` displays a product, `ProductsPage`
  decides what happens on a click.

## Next step

In **[step 2](./02-navigation.md)**, you turn this application into an Oneki.js application and add a page for the
details of a product.
