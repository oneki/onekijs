# Oneki.js documentation

The website [oneki.github.io](https://oneki.github.io), built with [Docusaurus](https://docusaurus.io).

## Run it locally

The live examples run the packages of this repository: build them first.

```bash
# at the root of the repository
npm ci
npm run build

# in docs/
npm ci
npm start          # http://localhost:3000, with live reload
npm run build      # production build in docs/build
npm run serve      # serves docs/build
```

## Where is what

| Path | Content | URL |
| ---- | ------- | --- |
| `docs/` | Get started and guides of the framework | `/docs/...` |
| `ui/` | Oneki UI: introduction, theming, one page per component | `/ui/...` |
| `src/pages/` | The home page | `/` |
| `src/components/Playground/` | The live example (editor + preview) | |
| `playground/` | The code that runs inside the preview (bundled by esbuild into `static/playground/`) | |
| `plugins/` | The Docusaurus plugins of the site | |

## Writing a live example

A code fence with the `live` option is rendered as an editable example:

````md
```tsx live
import { Button } from 'onekijs-ui';

export default function Example() {
  return <Button kind="primary">Click me</Button>;
}
```
````

- Write a complete module: the imports and a default export. The reader can copy it in an application as is, and
  the LLMs read the same code.
- Available imports: `react`, `react-dom`, `styled-components`, `onekijs` (the framework, without React Router),
  `onekijs-ui`, `onekijs-theme-clarity`.
- The preview runs in an iframe, inside an `<App>` of Oneki.js with an in-memory router and the theme chosen by the
  reader.
- A fake REST API answers under `/api`: `/api/users` (250 users), `/api/products`, `/api/countries`. The collections
  are filtered, sorted and paged like a real API (see `playground/mockApi.ts`).
- Options, after `live`: `height=400` (minimal height of the preview), `theme=tailwind` (forces the theme),
  `collapsed` (hides the code by default).

## For the LLMs

The build generates `llms.txt` (an index of the pages), `llms-full.txt` (all the pages in one file) and a Markdown copy
of every page (`/ui/components/table.md`). Write pages that can be read alone: complete imports in the examples, no
information hidden in a JSX component.

## Deploy

`npm run deploy` builds the site and pushes it to the `master` branch of
[oneki/oneki.github.io](https://github.com/oneki/oneki.github.io), served by GitHub Pages:

```bash
GIT_USER=<your GitHub user> npm run deploy
# or, with an SSH key
USE_SSH=true npm run deploy
```
