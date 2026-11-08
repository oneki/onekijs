import React, { ElementType, ReactNode } from 'react';

/**
 * Attaches a `getLayout(page)` function to `Layout`, for the `_app` of the Pages Router of Next.js.
 * Inspired by this excellent article:
 * https://adamwathan.me/2019/10/17/persistent-layout-patterns-in-nextjs/
 *
 * @deprecated Neither React Router nor the App Router of Next.js call `getLayout`: use a layout route
 * (`<Route element={<Layout />}>` with an `<Outlet />`) or a `layout.tsx` file instead.
 */
export const layout = (Layout: ElementType, ParentLayout?: ElementType): React.ElementType<any> => {
  const getLayout = (page: ReactNode) => {
    if (ParentLayout) {
      return (ParentLayout as any).getLayout(<Layout>{page}</Layout>);
    } else {
      return <Layout>{page}</Layout>;
    }
  };
  (Layout as any).getLayout = getLayout;
  return Layout;
};

/**
 * Copies the `getLayout` function of a `Layout` created with `layout()` to `Page`.
 *
 * @deprecated Neither React Router nor the App Router of Next.js call `getLayout`: use a layout route
 * (`<Route element={<Layout />}>` with an `<Outlet />`) or a `layout.tsx` file instead.
 */
export const withLayout = (Page: ElementType, Layout?: ElementType): React.ElementType<any> => {
  if (Page && Layout) {
    (Page as any).getLayout = (Layout as any).getLayout;
  }
  return Page;
};
