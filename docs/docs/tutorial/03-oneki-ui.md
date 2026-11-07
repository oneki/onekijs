---
title: 3. Oneki UI
description: Add Oneki UI and the Clarity theme, build the layout of the application with a dashboard, and display the products in cards.
sidebar_position: 3
---

# 3. Oneki UI

In this step, you add **[Oneki UI](/ui/introduction)**, the component library of Oneki.js, with the Clarity theme. You build the layout of
the application (a header and a navigation) and display the products with cards and buttons.

## What you will build

![The products with Oneki UI](/img/tutorial/step03.png)

- A header and a navigation on the left. The navigation highlights the current page.
- On a small screen, the navigation is hidden: the menu icon of the header opens it.
- The products are displayed in cards.

Get the code of this step:
[GitHub](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step03-oneki-ui) ·
[StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step03-oneki-ui)

## Concepts

- **Components**: Oneki UI provides the components of a business application: layout, cards, buttons, tables, form
  fields, notifications, ...
- **[Theme](/ui/foundations/theming)**: every component reads its colors, spacings and fonts from a theme. `ClarityTheme` is a theme inspired by
  the [Clarity Design System](https://clarity.design).
- **[Styles](/ui/foundations/styling)**: Oneki UI is built with [styled-components](https://styled-components.com). It exports CSS helpers
  (`padding('lg')`, `color('primary')`, ...) that read their value from the theme. Use them in your own styled
  components: your styles follow the theme.

## Install Oneki UI

```bash
npm install onekijs-ui onekijs-theme-clarity styled-components
```

## Add the theme

Wrap the routes in `<ClarityTheme>`, inside `<App>`. The theme also brings global styles (font, colors, reset): delete
`src/index.css` and its import.

```tsx title="src/main.tsx" {2,10-12}
import { App } from 'onekijs';
import { ClarityTheme } from 'onekijs-theme-clarity';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppRoutes from './routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App>
      <ClarityTheme>
        <AppRoutes />
      </ClarityTheme>
    </App>
  </StrictMode>,
);
```

Tell TypeScript that the theme received by styled-components is the theme of Oneki UI. Your styled components can then
use `props.theme` with autocompletion:

```ts title="src/styled.d.ts"
import 'styled-components';
import type { Theme } from 'onekijs-ui';

declare module 'styled-components' {
  // The theme received by your styled components is the theme of Oneki UI
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
```

## The layout: a dashboard

[`Dashboard`](/ui/components/dashboard) places panels around the content: a header (`DashboardHeader`), a navigation on the left
(`DashboardLeft`), the content (`DashboardBody`), and optionally a panel on the right and a footer. The panels can be
collapsed, resized, or float over the content on a small screen.

```tsx title="src/layouts/AppLayout.tsx" {2-4,7-9,13-27}
import { Outlet } from 'onekijs';
import { Dashboard, DashboardBody, DashboardHeader, DashboardLeft, padding } from 'onekijs-ui';
import styled from 'styled-components';
import SideNav from '../components/SideNav';
import TopBar from '../components/TopBar';

const Content = styled.main`
  ${padding('xl')}
`;

export default function AppLayout() {
  return (
    <Dashboard>
      {/* The header stays visible on every size of screen */}
      <DashboardHeader height="60px" collapse={false} floating={false}>
        <TopBar />
      </DashboardHeader>
      <DashboardLeft width="220px">
        <SideNav />
      </DashboardLeft>
      <DashboardBody>
        <Content>
          {/* The page that matches the URL is rendered here */}
          <Outlet />
        </Content>
      </DashboardBody>
    </Dashboard>
  );
}
```

- By default, the header and the left panel are collapsed on a small or medium screen (less than 992px wide).
  `collapse={false}` keeps the header visible everywhere. The left panel keeps its default: the menu icon of the header
  opens it.
- `Content` is a styled component: `padding('xl')` writes the `xl` spacing of the theme.

The header displays the menu icon (`DashboardToggler`) and the name of the shop:

```tsx title="src/components/TopBar.tsx" {2-3,5-13,15-19,23-29}
import { Link } from 'onekijs';
import { alignItems, backgroundColor, color, DashboardToggler, display, fontSize, gap, height, paddingX } from 'onekijs-ui';
import styled from 'styled-components';

// The values ('primary', 'xl', 'lg', ...) are keys of the theme
const Header = styled.header`
  ${display('flex')}
  ${alignItems('center')}
  ${gap('lg')}
  ${height('full')}
  ${paddingX('lg')}
  ${backgroundColor('primary')}
  ${color('white')}

  .brand {
    ${fontSize('xl')}
    ${color('white')}
  }
`;

export default function TopBar() {
  return (
    <Header>
      {/* Opens or closes the navigation (closed by default on a small screen) */}
      <DashboardToggler area="left" />
      <Link href="/" className="brand">
        My Store
      </Link>
    </Header>
  );
}
```

The navigation is a list of links. With `activeClassName`, a `Link` receives the class `active` when the URL starts
with its `href`: the current page is highlighted.

```tsx title="src/components/SideNav.tsx"
import { Link } from 'onekijs';
import { backgroundColor, borderLeftColor, borderLeftWidth, color, display, paddingX, paddingY } from 'onekijs-ui';
import styled from 'styled-components';

const Nav = styled.nav`
  ${paddingY('lg')}

  a {
    ${display('block')}
    ${paddingX('lg')}
    ${paddingY('sm')}
    ${color('dark')}
    ${borderLeftWidth(3)}
    border-left-style: solid;
    ${borderLeftColor('transparent')}
  }

  a.active {
    ${color('primary')}
    ${backgroundColor('lightest')}
    ${borderLeftColor('primary')}
  }
`;

export default function SideNav() {
  return (
    <Nav>
      {/* activeClassName is used when the URL starts with the href of the link */}
      <Link href="/products" activeClassName="active">
        Products
      </Link>
    </Nav>
  );
}
```

All the pages start with a title. Create a component for it:

```tsx title="src/components/PageTitle.tsx"
import { color, fontSize, fontWeight, marginBottom } from 'onekijs-ui';
import styled from 'styled-components';

const PageTitle = styled.h1`
  ${fontSize('2xl')}
  ${fontWeight('light')}
  ${color('darkest')}
  ${marginBottom('xl')}
`;

export default PageTitle;
```

## The products in cards

A [`Card`](/ui/components/card) has a title and a content. `collapsable={false}` removes the button that collapses it. The title of a card
is a string or any React element, here a link.

A [`Button`](/ui/components/button) has a `kind` (its color: `primary`, `success`, `danger`, ...) and a `pattern`: `solid` (default) for the
main action, `outline` for a secondary action, `flat` for a discreet one.

```tsx title="src/components/ProductCard.tsx" {2-3,13-15,17-21,25-26,28-38}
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
```

The page displays the cards in a [responsive grid](/ui/components/grid):

```tsx title="src/pages/ProductsPage.tsx" {1-2,6-10,15-16,25}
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
```

The details page uses a card too:

```tsx title="src/pages/ProductDetailsPage.tsx" {2-3,18-22,24}
import { Link, useParams } from 'onekijs';
import { Card } from 'onekijs-ui';
import PageTitle from '../components/PageTitle';
import { products } from '../data/products';
import { formatPrice } from '../utils/format';

export default function ProductDetailsPage() {
  // productId is the dynamic segment of the route "products/:productId"
  const { productId } = useParams();
  const product = products.find((p) => p.id === Number(productId));

  if (!product) {
    return <p>This product does not exist.</p>;
  }

  return (
    <>
      <PageTitle>Product details</PageTitle>
      <Card title={product.name} collapsable={false}>
        <p>
          <strong>{formatPrice(product.price)}</strong>
        </p>
        {product.description && <p>{product.description}</p>}
      </Card>
      <p>
        <Link href="/products">Back to the products</Link>
      </p>
    </>
  );
}
```

## Try it

Run `npm run dev`: the application has the look of the Clarity theme. Make the window narrower than 992px: the
navigation disappears, and the menu icon of the header opens it.

## What you learned

- Wrap the application in a theme (`ClarityTheme`) inside `<App>`, and declare the theme type in `styled.d.ts`.
- `Dashboard` builds the layout of the application: header, navigation, content.
- `Card` and `Button` are ready-made components, styled by the theme.
- The CSS helpers of Oneki UI (`padding`, `color`, `backgroundColor`, ...) give your own components the values of
  the theme.

The [documentation of Oneki UI](/ui/components) describes every component ([Dashboard](/ui/components/dashboard),
[Card](/ui/components/card), [Button](/ui/components/button), ...), the [theming](/ui/foundations/theming) and the
[CSS helpers](/ui/foundations/styling), with live examples.

## Next step

In **[step 4](./04-global-state.md)**, you add a cart, shared by the pages through the global state.
