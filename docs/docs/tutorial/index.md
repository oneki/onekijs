---
title: Tutorial
description: Build a small online shop with Oneki.js and Oneki UI, one concept at a time.
sidebar_position: 0
---

# Tutorial

In this tutorial, you build **My Store**, a small online shop, with Oneki.js and Oneki UI. You start from a plain React
application and add one feature of the framework at each step: routes, components, global state, data, forms,
login, notifications, error handling, translations and services.

![My Store, the application of the tutorial](/img/tutorial/step10.png)

The application is inspired by the [former getting started of Angular](https://v17.angular.io/start): if you
know Angular, you can compare the two frameworks.

## What you will build

The shop has:

- a list of products, and a page with the details of each product,
- a cart, with the number of items in the header,
- a checkout form, with validations, and a confirmation page,
- a login page: the cart and the checkout are reserved to the logged-in users,
- notifications, translations in English and French, and a fake REST API that runs in the browser.

## The steps

Each step is a complete application that builds on the previous one. Each step introduces **one** concept.

| Step | What you add | Concept |
| ---- | ------------ | ------- |
| [1. Create the project](./01-create-project.md) | A React application with Vite: the list of products | Vite, React |
| [2. Navigation](./02-navigation.md) | The product details page | `<App>`, routes, `Link` |
| [3. Oneki UI](./03-oneki-ui.md) | A layout with a header and a navigation, cards and buttons | Theme, components |
| [4. Global state](./04-global-state.md) | The cart | `useGlobalState`, `useGlobalProp` |
| [5. Data](./05-data.md) | Products loaded from a REST API | `useGet`, fake backend |
| [6. Forms](./06-forms.md) | The checkout form and the order confirmation | `useFormController`, `FormInput`, `usePost` |
| [7. Authentication](./07-authentication.md) | Login, logout, secured pages | `useLogin`, `secure` |
| [8. Notifications](./08-notifications.md) | Notifications in place of the alerts | `useNotificationService`, `Notifications` |
| [9. Error handling](./09-error-handling.md) | Error messages and an error page | `onError`, error boundary |
| [10. Internationalization](./10-i18n.md) | English and French | `useTranslation` |
| [11. Services](./11-services.md) | A cart saved on the server | `@service`, `@reducer`, `@saga` |
| [Build and deploy](./12-build-and-deploy.md) | | `vite build`, settings per environment |

## Prerequisites

- **Node.js** 22.22 or later, and npm.
- **React**: you should know components, props and hooks. The [React documentation](https://react.dev/learn) is the
  best place to learn them.
- **TypeScript**: the code is written in TypeScript, but you only need the basics (types of the props, interfaces).

You don't need to know Redux, Redux Saga, Immer or styled-components: Oneki.js and Oneki UI use them under the hood.

## Get the code of a step

The code of each step is in the folder
[getting-started/vite](https://github.com/oneki/onekijs/tree/master/getting-started/vite) of the repository. Every
page of the tutorial gives two links:

- **GitHub**: `https://github.com/oneki/onekijs/tree/master/getting-started/vite/<step>`, for example
  [step01-create-project](https://github.com/oneki/onekijs/tree/master/getting-started/vite/step01-create-project).
- **StackBlitz**: `https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/<step>` opens the
  step in an online editor, nothing to install. For example
  [step01-create-project on StackBlitz](https://stackblitz.com/github/oneki/onekijs/tree/master/getting-started/vite/step01-create-project).

To run a step on your computer, copy its folder, then:

```bash
npm install
npm run dev
```

The application is available at [http://localhost:5173](http://localhost:5173).

:::tip Follow along or jump in
You can type the code of each step yourself, starting from step 1, or open any step and read its page: the pages show
the complete code of every file that changes, with the changed lines highlighted.
:::

## Next step

Start with **[step 1: create the project](./01-create-project.md)**.
