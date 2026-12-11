# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## Unreleased

### Bug Fixes

- **onekijs-ui, onekijs-theme-clarity:** `ClarityTheme` and `TailwindTheme` no longer let the raw `theme` prop override the merged theme; `TailwindTheme` now honours the `theme` prop.
- **onekijs-ui:** `Button` no longer forwards all its props (`IconComponent`, `className`, `children`, event handlers...) to its `IconComponent`, which leaked them to the DOM ("React does not recognize the `IconComponent` prop on a DOM element") and applied the button classes to the icon. The `IconComponent` now only receives `kind`, `pattern` and `size`. `size` no longer reaches the `<button>` element.
- **onekijs-ui:** the `IconComponent` prop of `Button` is typed `React.ElementType`: the icons of Oneki UI (styled components) were rejected by TypeScript (`<Button IconComponent={SearchIcon}>` did not compile).
- **onekijs-ui:** icons no longer render custom props on their `<div>` (`ShowIcon` forwarded `color`/`marginLeft`/`marginRight`; `kind`/`pattern`/`size` are stripped by all icons), `Row` no longer forwards `reverse` to the DOM, and `DropdownButton` forwards `attachToBody`, `fallbackPlacements` and `width` to its dropdown instead of the `<button>`.
- **all packages:** the CommonJS builds can be `require`d again: they are now emitted as `dist/*.cjs` (`main` and the `require` export condition updated; the packages are `"type": "module"`, so Node loaded `dist/index.js` as an ES module and failed with "require is not defined in ES module scope"), and use Rollup's `interop: 'auto'` so default imports of CommonJS dependencies (`styled-components`, `redux-saga`, `next/link`...) resolve to their default export. The ES module builds are unchanged.
- **all packages:** the `"types"` condition now comes first in every `exports` entry (it came after `"import"` and `"require"`, so esbuild reported it as never used and TypeScript only found the declarations after failing to resolve the `"import"` target). `onekijs-theme-clarity` also declares `typesVersions` so `onekijs-theme-clarity/next` has types with `moduleResolution: "node"`.
- **onekijs-framework:** the ES module build can be imported by Node: `text-encoding-shim` (a UMD module) is now loaded through its default export instead of named imports that Node cannot detect ("does not provide an export named 'TextEncoder'").
- **onekijs-theme-clarity:** `onekijs-theme-clarity/font.css` now imports `@clr/city/css/index.css` with a standard path (the previous webpack-only `~` import could not be resolved by Vite or Next.js).

- **onekijs:** `<App><DataRouterProvider router={...} /></App>` works: the data router was not detected (the children of `<App>` were already wrapped in `<Suspense>`) and React Router failed with "You cannot render a <Router> inside another <Router>".
- **onekijs-next:** navigating (`router.push`, `changeLocale`, the redirects of `secure()` and after a login) keeps the locale prefix of the URL and the `state` and `locale` options.
- **onekijs-next:** `useParams()` returns the dynamic segments of the route (`{ locale, id }`), not the query string (use `useQuery()` for it).
- **onekijs-framework:** submitting a `Form` no longer submits the `Form` that renders it through a portal (a `Modal` with `attachToBody`, for example): React events cross portals, and the submit handler of `Form` only called `preventDefault()`. It now also stops the propagation of the submit event, so a `<SubmitButton type="submit">` in a modal submits the modal's form only.
- **onekijs-framework:** async validators (`{ async: true, validator }`) work: `callSaga` passed the arguments of the saga as a single array ("validator is not a function"). Resetting a form during the async load of its initial values works too.
- **onekijs-framework:** a reducer that throws no longer leaves a revoked immer draft as the state of the service (or of the global store): the real error is shown instead of "Cannot perform 'has' on a proxy that has been revoked", and the service keeps working.
- **onekijs-framework:** debounced and throttled sagas without a delay (`@saga(SagaEffect.Debounce)`, `debounce(fn)`) get a default delay of 200 ms instead of crashing.
- **onekijs-framework:** the fields of a `FormCard`, `FormBlock`, `FormStep` or `FormTable` no longer trigger "Cannot update a component while rendering a different component": the container re-renders only when a new field registers, after the render of the field.
- **onekijs-framework:** the `headers` option of the fetch hooks and of `xhr` is merged with the computed headers (`Accept`, `Content-Type`, `Authorization`) instead of replacing them; a header given by the caller wins (names compared case-insensitively).
- **onekijs-framework:** the `onError` of `useGet`, `usePost`, ... (and of the collections) receives the `HTTPError` with the HTTP status, the message and the body of the response, instead of a generic error with the stack.
- **onekijs-framework:** with `clientAuth: 'basic'` (the default), the client id and secret are sent in an `Authorization: Basic` header (form-urlencoded then base64, RFC 6749 §2.3.1) for the code exchange and the refresh; they were sent as an invalid `auth` header.
- **onekijs-framework:** after a refresh, the new refresh token and the new `expires_in` are kept (refresh token rotation, RFC 6749 §6); the old refresh token is reused only when the server returns none.
- **onekijs-framework:** the `useSecure*` hooks send the current token, also when it is loaded or refreshed after the first render.
- **onekijs-framework:** the cookies get their expiry (a `;` was missing before `expires=`) and are removed: `removeCookie` added the `onekijs.` prefix twice. `removeItem` takes the path of the cookie (the IDP's `cookiePath` is used), `getItem(key, 'any')` falls back to the next storage, the token cookies are decrypted only with `cookieCrypt`, and `cookieSecure` is applied (still `Secure` by default).
- **onekijs-ui:** the row events of `Table` fire (`onRowClick`, `onRowEnter`, `onRowLeave`, and `onRowOver`/`onRowOut` on mouseover/mouseout). Without `onRowClick`, a click selects or unselects the row; in a `FormTable` in selection mode, it checks or unchecks the row in the form.
- **onekijs-ui:** `TimePicker` and `TimeRangePicker` (and their Form versions) are usable: a time-only value was parsed as a date and `onChange` was never called. `TimeRangePicker` shows a From and a To selector.
- **onekijs-ui:** `FormSlider` gives `min` and `max` to its slider (they also still validate the value).
- **onekijs-ui:** a `Wizard` outside a `<Form>` no longer crashes on its last step: its done button calls `onDone`.
- **onekijs-ui:** an uncontrolled `Input` or `Textarea` calls `onChange`.
- **onekijs-ui:** the style variants whose name contains several words (`focusWithin`, `firstChild`, `focusVisible`, `mdFocusWithin`, ...) generate their CSS.
- **onekijs-ui:** the CSS helpers write the right property: `flexBasis`, `gridColumnEnd`, `outlineWidth`, `fontStretch`, `textEmphasisColor`, `borderBottomOpacity`, `container`; new `textIndent` (`textIdent` is kept as a deprecated alias).

- **onekijs-framework (forms):** fast typing (or a test typing without delay) no longer loses characters in the form fields (`useField` renders the field again in the same event); async validations of different fields no longer cancel each other; validators receive the initial or default value at mount instead of `undefined`; `form.disable(name)` on a `FormBlock` disables its fields (nested blocks included); `reset()` keeps the mounted fields, their listeners and metadata working; `touchOn: 'change'` no longer shows the errors at initialization; `<Input type="date">` (and the other date and time types) stores the string value; `min`/`max` skip empty values and show the message of arrays; the `add_filter`/`remove_filter` actions of `useRule` are applied when the condition is true; `FormErrorCallback`/`FormWarningCallback` receive `{ [name]: message }`; `useFormController` accepts a URL or a function as initial values (`FormInitialValues<T>`).
- **onekijs-ui (Wizard):** `FormStep` and `Step` follow `disabled`/`visible`; the options and callbacks of `useWizardController` (`onNext`, `onPrevious`, `forwardOnly`, `animate`) are no longer frozen at the first render; `useWizardController()` works without argument; the done button shows a loading state while `onDone` runs.
- **onekijs-framework (auth):** a token whose lifetime is shorter than `clockSkew` is no longer refreshed in a loop; opening the logout page directly (full page load) logs the user out; the result of an `mfa` function (sync or async) is used; `getIdp` no longer modifies the settings; HS512 uses SHA-512 and ES512 the P-521 curve; the parameters of the authorize, external login and logout URLs (and of a GET login) are URL-encoded; new `credentials` IDP setting for the login, TOTP, userinfo and logout requests; `routes.loginCallback` is read; the `useSecure*` hooks read `auth.key` from the settings.
- **onekijs-framework (i18n):** a missing translation shows the source text (with its variables) instead of nothing; a namespace that fails to load is no longer fetched in a loop; the locale chosen with `changeLocale` is saved and restored at the next visit; path mode works with paths other than `/<locale>` and falls back to the default locale; `changeLocale` works in domain mode; `I18nSettings` types the locales as strings, paths or domains, `url` and `modifiers` (`translationEndpoint` is deprecated); `<T>{{ count }} item</T>` compiles.
- **onekijs-framework (cache, fetch):** `useCache` reads `Cache-Control` (`max-age`, `no-cache`, `no-store`) and its key includes `params` and `query`; `UseGetOptions` declares `onSuccess`; `usePost`/`usePut`/`usePatch` (and their secure versions) take a second type parameter for the response (`<T = any, R = T>`).
- **onekijs-framework:** the inherited properties of a service (`constructor`, `hasOwnProperty`, ...) are reachable through its proxy.
- **onekijs-framework (collections):** the internal `noCache`/`noLoading` parameters are no longer sent to the API; `has_more: false` ends the paging without `total`; the `selected`/`active`/`highlighted`/`disabled` options are applied (also for remote collections, Table, List and Tree); parameters are encoded once and a `%` in a search works; `parseQuery` reads the text filter format sent by the collections; `useCollection` accepts a function as data source (`CollectionDataLoader`); the broker uses `initialOffset` and `setUrl` respects `subscriberId`; a custom fetcher no longer receives the query as body for a GET.
- **onekijs-ui (data):** `Table` uses its `serializer` prop and the `maxWidth` of the columns; `useNumberColumn` creates a number column; the "check all" checkbox of `FormTable` follows the selection and respects `format`; the bottom toolbar of `Table` is styled; `Tree` passes `treeItemClassName`, no longer selects folders on click, shows the lazily loaded children of a remote tree and hides the non-matching siblings of a search; `TimerService`, `useTimerController` and their types are exported and the timer stops exactly on `stop()`/`reset()`; the highlighted item of `DropdownList` is styled; `Select` uses `OptionGroupComponent`, `overscan`, `name` and `style` (`List` uses `overscan`).
- **onekijs-ui (layout):** `Col` supports `offset` and the `xs` breakpoint, the last column of a `Row` with a gap reaches the edge, and `Col` is `border-box` in every theme; `CardTitle` shows its `icon`; with `multiExpand`, a click on an expanded accordion panel collapses it, and `mode="pushToBottom"` works; tabs: `closable` shows a close button (`controller.close(uid)`), `visible={false}` hides the tab, disabled tabs are styled, `onAdd` shows a "+" button, `remove()` keeps the other tabs reachable, the first enabled tab is active, and the content no longer has the `o-tab` class (now `o-tab-content`); `Dashboard`: the layout no longer depends on the order of the panels, the overlay of a floating panel is rendered (a click outside closes it), `className`, `backgroundColor`, `minWidth`/`maxWidth`/`minHeight`/`maxHeight` and `resizerGap` are applied, `toggle()` and `float()` work with an auto size.
- **onekijs-ui:** a collapsed floating `DashboardRight` no longer adds a horizontal scrollbar to the dashboard: the layer that holds the body clips the panel waiting past its right edge instead of scrolling to it (the body keeps its own scrollbars).
- **onekijs-ui, onekijs-theme-clarity (themes):** the derived tokens (hover colors, ...) follow the overridden colors; the `theme` prop is a `DeepPartial<Theme>`; `mergeTheme` no longer modifies the overrides; new `globalStyles` prop to disable the global styles of a nested theme; the `4xl` line height of the base theme is `3.5rem` (the Tailwind modal title is no longer huge).
- **onekijs-ui (overlays, fields):** `Modal` no longer calls `onClose` while closed; a `Dropdown` mounted open is visible; `ContextMenu` follows its element (element, `null` or ref); the `ok` validation status is styled (input, textarea, checkbox, slider, select); the pickers accept `size`, `status`, `minDate`/`maxDate` and hide the clear button when empty; the date adapters parse dates in the local time zone (no more day off by one west of UTC) and are exported (`useDateAdapter`, `useTimestampAdapter`, ...); the previous/next arrows of the calendar use the displayed month; `HelpComponent` of the field layout is rendered; the icons have a default size and follow `width`, `height` and `color`; the width of `Checkbox` is formatted correctly.
- **onekijs, onekijs-next (routing):** `onekijs` re-exports the data router API of React Router (`useLoaderData`, `useActionData`, `useNavigation`, `useRouteError`, `useFetcher`, `Await`, `redirect`, ...; `Form` and `useSubmit` as `RouterForm` and `useRouterSubmit`); the `Link` of `onekijs-next` adds the locale prefix and supports `locale`, `state` and the active props; the `Link` of `onekijs` honours `replace` and `isActive`, adds `activeClassName` to `className` and merges `activeStyle`; `<App>` passes `LoadingComponent`; `previousLocation` returns the previous location; the Next router no longer records duplicate history entries; `layout()`/`withLayout()` are deprecated; the unused `router.type` setting and the dead `SecureRoute` / `Route` / `Routes` files are removed.
- **all packages (build):** the declarations are bundled in one file per entry (`.d.ts` for ESM, `.d.cts` for CommonJS), so `moduleResolution: "nodenext"`/`"node16"` get the types; the framework imports `JSX` from React (React 19 has no global `JSX`); `onekijs-ui`, `onekijs-theme-clarity/next` and `onekijs-next` can be imported by Node as ES modules; `react/jsx-runtime` is no longer bundled; the `unpkg` field (no UMD build) is removed.

### Behaviour changes to check when upgrading

- `onekijs-next`: `useParams()` no longer returns the query string parameters.
- `onError` of the fetch hooks: for an HTTP error, the argument is the `HTTPError` (`code` is the HTTP status).
- `removeCookie(name)` no longer adds the `onekijs.` prefix to `name`; `removeItem`, `addCookie` and `setItem` have new optional trailing parameters (`path`, `secure`).
- `Table`: a click on a row selects it when there is no `onRowClick`.
- `@saga(SagaEffect.Debounce | Throttle)` without a delay now waits 200 ms.

- Forms: `form.setValue` from code no longer touches a field with `touchOn: 'change'`; `reset()` keeps the metadata (visible, disabled); the done button of a `Wizard` calls `onDone` without argument.
- `SagaEffect.Serial` queues the calls instead of dropping them (`SelectService.check` runs every queued check).
- i18n: the locale chosen with `changeLocale` is restored at the next visit and wins over `initialLocale`; a missing translation shows the source text.
- `routes.loginCallback` has no default anymore (the callback route is `<login route>/callback` unless set).
- Tabs: the content of a tab has the class `o-tab-content` (was `o-tab`).
- Icons: `CrossIcon` follows the text color, is 16px and its svg class is `o-icon-cross-svg`; Calendar, CloseAll, Filter and Search icons default to 16px.
- A `Dropdown` mounted open runs its appear transition (`onDropStart`/`onDropDone` with `isAppearing`).
- Themes: the `4xl` line height of the base theme is `3.5rem` (large Tailwind buttons are smaller); the flat-button hover color of some kinds moves one shade in Clarity.
- `DashboardHeader`/`DashboardFooter` stay visible on small screens.
- The `exports` of the packages have nested `import`/`require` conditions with their own types.

### Features

- **onekijs-framework:** `SagaEffect.Serial` (and `@saga()` without effect, `serial()`) runs every call one after the other, in order, instead of dropping the calls made while one runs.
- **onekijs-framework:** constructor injection without decorator metadata: `static inject = [ServiceA, ServiceB]` lists the services of the constructor parameters (works with SWC and Babel, which emit no `design:paramtypes`).
- **onekijs-ui:** `DashboardHeader` and `DashboardFooter` are no longer collapsed (nor floating) by default on small and medium screens.
- **onekijs-ui:** implement `Slider` (native range input: controlled/uncontrolled `value`, `onChange(value)`, `min`, `max`, `step`, `disabled`, `size`, `showValue`, `formatValue`, `marks`) with a new `theme.slider` token block, and add `FormSlider`.
- **onekijs-ui:** add `FormTimePicker`, `FormTimeRangePicker` and `FormTreeSelect`.
- **onekijs-ui:** export `CalendarIcon`, `CloseIcon`, `DebugIcon`, `FilterIcon`, `HideIcon`, `InfoIcon`, `RemoveIcon`, `ShowIcon`, `WarningIcon`, `FormBlockDisplayer` and the `IconProps`, `TogglerIconProps`, `LabelProps`, `TooltipProps`, `FormBlockProps`, `SliderMark`, `FormSliderProps`, `FormTimePickerProps`, `FormTimeRangePickerProps`, `TimeRangePickerProps`, `FormTreeSelectProps` types.
- **onekijs-ui:** add the `Chat` component, a ready-to-use assistant chat: `<Chat url="/api/chat" />` displays the reasoning, the tool calls and the Markdown answer of a backend that sends server-sent events (or one JSON response), with suggestions, a context, labels, slots and callbacks. `useChatController` and `ChatService` drive the conversation from code (`send`, `stop`, `reset`, `load`, `setContext`), and `sseAdapter`, `openAIAdapter` (OpenAI-compatible `/chat/completions` endpoints) and `scriptAdapter` (replays timed events) connect the chat to a backend. Also exports `ChatContext`, `useChatConfig`, `defaultChatLabels` and the chat types.
  - `headerActions` (nodes before the header buttons; `o-chat-icon-button` and `chatIconButtonStyle` give them the look of the chat buttons), `autoFocus` (also given to `ComposerComponent`), `LinkComponent` (renders the links of the answers, also given to a custom `MarkdownComponent`), the draft in the controller (`state.draft`, `setDraft`: chats sharing a controller share the half-typed text; a message sent from code or by a suggestion keeps a draft with another text) and `retryAfter` on errors (read from the `Retry-After` header, else from the JSON body; `message.error.retryAt` keeps the time of the new try, and the remaining delay is shown with `labels.retryAfter` until that time, also after `load()`; `parseRetryAfter` is exported).
- **onekijs-ui:** add `Markdown`, a safe Markdown renderer without dependency (headings, emphasis, code, lists, quotes, links, GFM tables; never injects HTML; supports a text received token by token) and its parser `parseMarkdown`. `LinkComponent` renders the links (default `DefaultMarkdownLink`), with the class `o-markdown-link`.
- **onekijs-ui:** add `AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon` and `NewConversationIcon`.

### Chores

- **onekijs-ssr:** deprecated (Pages Router helpers only); removed from the Next.js getting-started steps.
- **onekijs-ui:** remove the unused `react-window`, `react-window-infinite-loader`, `react-virtualized-auto-sizer` and `@clr/city` dependencies.
- Fix copy-pasted package descriptions and remove the stale `onekijs-theme-clarity/next/package.json`.
- **onekijs-ui:** add vitest and the `npm test` script (unit tests of the chat and Markdown modules).
- Fix the `overrides` of the root `package.json`: `brace-expansion` 5.0.12 (5.0.8 has known denial-of-service advisories) and `minimatch@^3` resolves `brace-expansion` 1.1.21, which makes ESLint run again.

## [1.0.6](https://github.com/oneki/onekijs/compare/v1.0.5...v1.0.6) (2026-10-29)

**Note:** Version bump only for package root

## [1.0.5](https://github.com/oneki/onekijs/compare/v1.0.4...v1.0.5) (2026-10-04)

**Note:** Version bump only for package root

## [1.0.4](https://github.com/oneki/onekijs/compare/v1.0.3...v1.0.4) (2026-10-02)

**Note:** Version bump only for package root

## [1.0.3](https://github.com/oneki/onekijs/compare/v1.0.2...v1.0.3) (2026-07-25)

**Note:** Version bump only for package root

## [1.0.2](https://github.com/oneki/onekijs/compare/v1.0.1...v1.0.2) (2026-07-16)

**Note:** Version bump only for package root

## [1.0.1](https://github.com/oneki/onekijs/compare/v0.22.0...v1.0.1) (2026-07-16)

**Note:** Version bump only for package root

## Unreleased

### Breaking changes

- Upgrade the published packages to React 19, React Router 8, Next.js 16, and Node.js 22.22+.
- Replace `react-popper` with Floating UI and support Next.js App Router only in `onekijs-next`.
- Generate TypeScript declarations during every published-package build.

# 0.22.0 (2026-06-10)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.21.11](https://github.com/oneki/onekijs/compare/v0.21.10...v0.21.11) (2026-06-10)

**Note:** Version bump only for package root

## [0.21.10](https://github.com/oneki/onekijs/compare/v0.21.9...v0.21.10) (2026-04-23)

**Note:** Version bump only for package root

## [0.21.9](https://github.com/oneki/onekijs/compare/v0.21.8...v0.21.9) (2026-03-12)

**Note:** Version bump only for package root

## [0.21.8](https://github.com/oneki/onekijs/compare/v0.21.7...v0.21.8) (2026-03-12)

**Note:** Version bump only for package root

## [0.21.7](https://github.com/oneki/onekijs/compare/v0.21.6...v0.21.7) (2026-03-12)

**Note:** Version bump only for package root

## [0.21.6](https://github.com/oneki/onekijs/compare/v0.21.5...v0.21.6) (2026-03-12)

**Note:** Version bump only for package root

## [0.21.5](https://github.com/oneki/onekijs/compare/v0.21.4...v0.21.5) (2026-03-12)

**Note:** Version bump only for package root

## [0.21.4](https://github.com/oneki/onekijs/compare/v0.21.3...v0.21.4) (2025-10-21)

**Note:** Version bump only for package root

## [0.21.3](https://github.com/oneki/onekijs/compare/v0.21.2...v0.21.3) (2025-10-18)

**Note:** Version bump only for package root

## [0.21.2](https://github.com/oneki/onekijs/compare/v0.21.1...v0.21.2) (2025-09-17)

**Note:** Version bump only for package root

## [0.21.1](https://github.com/oneki/onekijs/compare/v0.20.9...v0.21.1) (2025-08-14)

**Note:** Version bump only for package root

# 0.21.0 (2025-08-02)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.20.9](https://github.com/oneki/onekijs/compare/v0.20.8...v0.20.9) (2025-06-16)

**Note:** Version bump only for package root

## [0.20.8](https://github.com/oneki/onekijs/compare/v0.20.7...v0.20.8) (2025-04-30)

**Note:** Version bump only for package root

## [0.20.7](https://github.com/oneki/onekijs/compare/v0.20.6...v0.20.7) (2025-03-28)

**Note:** Version bump only for package root

## [0.20.6](https://github.com/oneki/onekijs/compare/v0.20.5...v0.20.6) (2025-03-10)

**Note:** Version bump only for package root

## [0.20.5](https://github.com/oneki/onekijs/compare/v0.20.4...v0.20.5) (2025-02-20)

**Note:** Version bump only for package root

## [0.20.4](https://github.com/oneki/onekijs/compare/v0.20.3...v0.20.4) (2025-02-12)

**Note:** Version bump only for package root

## [0.20.3](https://github.com/oneki/onekijs/compare/v0.20.2...v0.20.3) (2025-02-04)

**Note:** Version bump only for package root

## [0.20.2](https://github.com/oneki/onekijs/compare/v0.20.1...v0.20.2) (2025-01-08)

**Note:** Version bump only for package root

## [0.20.1](https://github.com/oneki/onekijs/compare/v0.19.30...v0.20.1) (2024-12-18)

**Note:** Version bump only for package root

# 0.20.0 (2024-12-07)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.19.30](https://github.com/oneki/onekijs/compare/v0.19.29...v0.19.30) (2024-11-27)

**Note:** Version bump only for package root

## [0.19.29](https://github.com/oneki/onekijs/compare/v0.19.28...v0.19.29) (2024-11-04)

**Note:** Version bump only for package root

## [0.19.28](https://github.com/oneki/onekijs/compare/v0.19.27...v0.19.28) (2024-10-07)

**Note:** Version bump only for package root

## [0.19.27](https://github.com/oneki/onekijs/compare/v0.19.26...v0.19.27) (2024-08-09)

**Note:** Version bump only for package root

## [0.19.26](https://github.com/oneki/onekijs/compare/v0.19.25...v0.19.26) (2024-07-22)

**Note:** Version bump only for package root

## [0.19.25](https://github.com/oneki/onekijs/compare/v0.19.24...v0.19.25) (2024-06-21)

**Note:** Version bump only for package root

## [0.19.24](https://github.com/oneki/onekijs/compare/v0.19.23...v0.19.24) (2024-06-21)

**Note:** Version bump only for package root

## [0.19.23](https://github.com/oneki/onekijs/compare/v0.19.22...v0.19.23) (2024-05-24)

**Note:** Version bump only for package root

## [0.19.22](https://github.com/oneki/onekijs/compare/v0.19.21...v0.19.22) (2024-05-23)

**Note:** Version bump only for package root

## [0.19.21](https://github.com/oneki/onekijs/compare/v0.19.20...v0.19.21) (2024-05-22)

**Note:** Version bump only for package root

## [0.19.20](https://github.com/oneki/onekijs/compare/v0.19.12...v0.19.20) (2024-05-22)

**Note:** Version bump only for package root

## [0.19.19](https://github.com/oneki/onekijs/compare/v0.19.18...v0.19.19) (2024-05-21)

**Note:** Version bump only for package root

## [0.19.18](https://github.com/oneki/onekijs/compare/v0.19.17...v0.19.18) (2024-04-13)

**Note:** Version bump only for package root

## [0.19.17](https://github.com/oneki/onekijs/compare/v0.19.16...v0.19.17) (2024-03-31)

**Note:** Version bump only for package root

## [0.19.16](https://github.com/oneki/onekijs/compare/v0.19.15...v0.19.16) (2024-03-04)

**Note:** Version bump only for package root

## [0.19.15](https://github.com/oneki/onekijs/compare/v0.19.14...v0.19.15) (2024-02-17)

**Note:** Version bump only for package root

## [0.19.14](https://github.com/oneki/onekijs/compare/v0.19.13...v0.19.14) (2024-02-17)

**Note:** Version bump only for package root

## [0.19.13](https://github.com/oneki/onekijs/compare/v0.19.11...v0.19.13) (2024-02-12)

**Note:** Version bump only for package root

## [0.19.12](https://github.com/oneki/onekijs/compare/v0.19.7...v0.19.12) (2024-02-06)

**Note:** Version bump only for package root

## [0.19.11](https://github.com/oneki/onekijs/compare/v0.19.10...v0.19.11) (2024-01-28)

**Note:** Version bump only for package root

## [0.19.10](https://github.com/oneki/onekijs/compare/v0.19.9...v0.19.10) (2024-01-15)

**Note:** Version bump only for package root

## [0.19.9](https://github.com/oneki/onekijs/compare/v0.19.8...v0.19.9) (2024-01-06)

**Note:** Version bump only for package root

## [0.19.8](https://github.com/oneki/onekijs/compare/v0.19.5...v0.19.8) (2023-12-30)

**Note:** Version bump only for package root

## [0.19.7](https://github.com/oneki/onekijs/compare/v0.19.6...v0.19.7) (2023-12-15)

**Note:** Version bump only for package root

## [0.19.6](https://github.com/oneki/onekijs/compare/v0.19.4...v0.19.6) (2023-12-14)

**Note:** Version bump only for package root

## [0.19.5](https://github.com/oneki/onekijs/compare/v0.19.2...v0.19.5) (2023-12-10)

**Note:** Version bump only for package root

## [0.19.4](https://github.com/oneki/onekijs/compare/v0.19.3...v0.19.4) (2023-12-01)

**Note:** Version bump only for package root

## [0.19.3](https://github.com/oneki/onekijs/compare/v0.18.1...v0.19.3) (2023-10-15)

**Note:** Version bump only for package root

## [0.19.2](https://github.com/oneki/onekijs/compare/v0.19.1...v0.19.2) (2023-10-08)

**Note:** Version bump only for package root

## [0.19.1](https://github.com/oneki/onekijs/compare/v0.18.2...v0.19.1) (2023-10-08)

**Note:** Version bump only for package root

# 0.19.0 (2023-09-27)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.18.2](https://github.com/oneki/onekijs/compare/v0.17.1...v0.18.2) (2023-09-10)

**Note:** Version bump only for package root

## [0.18.1](https://github.com/oneki/onekijs/compare/v0.18.0...v0.18.1) (2023-08-22)

**Note:** Version bump only for package root

# 0.18.0 (2023-07-26)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.17.1](https://github.com/oneki/onekijs/compare/v0.15.8...v0.17.1) (2023-07-23)

**Note:** Version bump only for package root

# [0.17.0](https://github.com/oneki/onekijs/compare/v0.15.8...v0.17.0) (2023-07-23)

**Note:** Version bump only for package root

## [0.16.2](https://github.com/oneki/onekijs/compare/v0.16.1...v0.16.2) (2023-07-04)

**Note:** Version bump only for package root

## [0.16.1](https://github.com/oneki/onekijs/compare/v0.16.0...v0.16.1) (2023-06-28)

**Note:** Version bump only for package root

# 0.16.0 (2023-06-23)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.15.8](https://github.com/oneki/onekijs/compare/v0.15.7...v0.15.8) (2023-05-02)

**Note:** Version bump only for package root

## [0.15.7](https://github.com/oneki/onekijs/compare/v0.15.6...v0.15.7) (2023-01-10)

**Note:** Version bump only for package root

## [0.15.6](https://github.com/oneki/onekijs/compare/v0.15.5...v0.15.6) (2022-11-27)

**Note:** Version bump only for package root

## [0.15.5](https://github.com/oneki/onekijs/compare/v0.15.4...v0.15.5) (2022-11-17)

**Note:** Version bump only for package root

## [0.15.4](https://github.com/oneki/onekijs/compare/v0.15.3...v0.15.4) (2022-10-02)

**Note:** Version bump only for package root

## [0.15.3](https://github.com/oneki/onekijs/compare/v0.15.1...v0.15.3) (2022-10-02)

### Bug Fixes

- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))

## [0.15.2](https://github.com/oneki/onekijs/compare/v0.14.7...v0.15.2) (2022-09-07)

### Bug Fixes

- getting-started ([c6c19d6](https://github.com/oneki/onekijs/commit/c6c19d6fb6c53348a02a160f5eef747d0ee3b35f))

### Features

- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

## [0.15.1](https://github.com/oneki/onekijs/compare/v0.15.0...v0.15.1) (2022-09-05)

**Note:** Version bump only for package root

# 0.15.0 (2022-09-05)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))
- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))
- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))
- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))
- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))
- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))
- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))
- add onekijs-theme-clarity package ([ec1f556](https://github.com/oneki/onekijs/commit/ec1f556f3c06cd6068f47502f5c505a718050277))
- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))
- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))
- useForm supports loading initialValues asynchronously ([6c5a67d](https://github.com/oneki/onekijs/commit/6c5a67d44664f6dc26cb09de74df1ecfd384458d))

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

- **onekijs:** Rename some classes

## [0.14.7](https://github.com/oneki/onekijs/compare/v0.14.6...v0.14.7) (2021-10-17)

### Bug Fixes

- async validations and async set values ([903b52f](https://github.com/oneki/onekijs/commit/903b52f80fb53650cd0ef05e98e7a8e641158203))
- formService ([#29](https://github.com/oneki/onekijs/issues/29)) ([b493d56](https://github.com/oneki/onekijs/commit/b493d565a76c0c5e52a9df9a597874530ac636cb))

### Features

- add checkbox form grid component ([fd0c336](https://github.com/oneki/onekijs/commit/fd0c336d9135ab8aba9467487f01614cdc3617a0))
- add typings for theme ([52753cb](https://github.com/oneki/onekijs/commit/52753cbaddbb58d945d7513caff47d50a0ced7b9))

## [0.14.6](https://github.com/oneki/onekijs/compare/v0.14.5...v0.14.6) (2021-10-03)

**Note:** Version bump only for package root

## [0.14.5](https://github.com/oneki/onekijs/compare/v0.14.4...v0.14.5) (2021-10-03)

### Bug Fixes

- async validator ([a662f6b](https://github.com/oneki/onekijs/commit/a662f6bb42f15bc4649ef6289d6292f79fc19d46))

## [0.14.4](https://github.com/oneki/onekijs/compare/v0.14.3...v0.14.4) (2021-08-19)

### Bug Fixes

- react dispatch ([e1626b9](https://github.com/oneki/onekijs/commit/e1626b9424a1cd126d192c6c85f1c5ebf83750aa))

## [0.14.3](https://github.com/oneki/onekijs/compare/v0.14.1...v0.14.3) (2021-08-18)

### Bug Fixes

- useCollection ([13853b8](https://github.com/oneki/onekijs/commit/13853b83629d85c548727f325ac9a045d5ae8f71))

## [0.14.1](https://github.com/oneki/onekijs/compare/v0.14.0...v0.14.1) (2021-08-10)

### Bug Fixes

- GridController typing ([ec72ae5](https://github.com/oneki/onekijs/commit/ec72ae544326cd7802fb83682f376be3da2a18e8))

### Features

- add collection broker to proxy request to several collection at once ([1297a19](https://github.com/oneki/onekijs/commit/1297a1972cc8b715a9bc4a1a2b846314b7cc8b48))

# [0.14.0](https://github.com/oneki/onekijs/compare/v0.13.1...v0.14.0) (2021-08-10)

**Note:** Version bump only for package root

## [0.13.1](https://github.com/oneki/onekijs/compare/v0.13.0...v0.13.1) (2021-08-09)

**Note:** Version bump only for package root

# [0.13.0](https://github.com/oneki/onekijs/compare/v0.12.2...v0.13.0) (2021-08-09)

**Note:** Version bump only for package root

## [0.12.2](https://github.com/oneki/onekijs/compare/v0.12.1...v0.12.2) (2021-08-09)

### Features

- create oneki/next and oneki/cra packages ([962d6ed](https://github.com/oneki/onekijs/commit/962d6eddc05a880bb4c70109ef3c3d6741c44938))

## [0.12.1](https://github.com/oneki/onekijs/compare/v0.12.0...v0.12.1) (2021-08-09)

**Note:** Version bump only for package root

# [0.12.0](https://github.com/oneki/onekijs/compare/v0.11.0...v0.12.0) (2021-08-09)

- refactor!: merge onekijs/cra,onekijs/next and @oneki/xxx into onekijs (#20) ([7af6c32](https://github.com/oneki/onekijs/commit/7af6c322a52ccc9e28800baf699c34c050f05328)), closes [#20](https://github.com/oneki/onekijs/issues/20)

### BREAKING CHANGES

- the code specific to a CRA app is imported via

* import {xxx} from 'onekijs/cra'
  instead of
* import {xxx} from 'onekijs'

- chore: getting-started next: step01 and step02

- refactor: merge everything in onekijs package

- core: fix wrong import

- core: fix style component dependency

- chore: put next and cra into onekijs

- chore: add getting started next step04

- chore: add getting started next step05

- chore: add getting started next step06

- chore: add getting started next step07

- chore: add getting started next step08

- chore: add getting started next step09

- feat: support filtering and sorting for grid

- chore: add getting started next step10

Co-authored-by: Olivier Franki <olivier.franki@gmail.com>
Co-authored-by: Bruno Franki <bruno.franki@gmail.com>

# [0.11.0](https://github.com/oneki/onekijs/compare/v0.10.0...v0.11.0) (2021-07-26)

### Bug Fixes

- getting-started example ([44364f6](https://github.com/oneki/onekijs/commit/44364f611b6bbbbed507ab5efe069e6f7cb6e0fe))

### Features

- add pooling capability to useGet ([2ba17fe](https://github.com/oneki/onekijs/commit/2ba17feca2816f417b1643b764840743e82d37e3))
- add useCache and usePoll ([d98aaa7](https://github.com/oneki/onekijs/commit/d98aaa7e0be1017cdaf4f349c85f05eb60a85942))
- useCache ([82cd464](https://github.com/oneki/onekijs/commit/82cd464b2458a8ed5708c4d97711338b1d50c3e6))

# [0.10.0](https://github.com/oneki/onekijs/compare/v0.9.3...v0.10.0) (2021-06-19)

**Note:** Version bump only for package root

## [0.9.3](https://github.com/oneki/onekijs/compare/v0.9.2...v0.9.3) (2021-05-01)

### Features

- support parameter auth: true in useCollection Fetch options ([d34269e](https://github.com/oneki/onekijs/commit/d34269e112a76d4a5abed6796033531b3e592aae))

## [0.9.2](https://github.com/oneki/onekijs/compare/v0.9.1...v0.9.2) (2021-04-23)

### Bug Fixes

- correct error code in secure helper ([944368c](https://github.com/oneki/onekijs/commit/944368c9fc1ee23b8907aa30818cf22c736e8860))

## [0.9.1](https://github.com/oneki/onekijs/compare/v9.0.1...v0.9.1) (2021-04-19)

**Note:** Version bump only for package root

## [9.0.1](https://github.com/oneki/onekijs/compare/v0.9.0...v9.0.1) (2021-04-19)

**Note:** Version bump only for package root

# [0.9.0](https://github.com/oneki/onekijs/compare/v0.8.8...v0.9.0) (2020-11-21)

**Note:** Version bump only for package root

## [0.8.8](https://github.com/oneki/onekijs/compare/v0.8.7...v0.8.8) (2020-11-11)

**Note:** Version bump only for package root

## [0.8.7](https://github.com/oneki/onekijs/compare/v0.8.6...v0.8.7) (2020-10-13)

**Note:** Version bump only for package root

## [0.8.6](https://github.com/oneki/onekijs/compare/v0.8.5...v0.8.6) (2020-10-13)

**Note:** Version bump only for package root

## [0.8.5](https://github.com/oneki/onekijs/compare/v0.8.4...v0.8.5) (2020-09-26)

**Note:** Version bump only for package root

## [0.8.4](https://github.com/oneki/onekijs/compare/v0.8.3...v0.8.4) (2020-09-23)

**Note:** Version bump only for package root

## [0.8.3](https://github.com/oneki/onekijs/compare/v0.8.1...v0.8.3) (2020-09-23)

**Note:** Version bump only for package root

**Note:** Version bump only for package root

## [0.8.3](https://github.com/oneki/onekijs/compare/v0.8.1...v0.8.3) (2020-09-23)

**Note:** Version bump only for package root

## 0.8.2 (2020-09-02)

### Bug Fixes

- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

### Features

- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))

### BREAKING CHANGES

- **onekijs:** Rename some classes

## [0.8.1](https://github.com/oneki/onekijs/compare/v0.8.0...v0.8.1) (2020-09-01)

**Note:** Version bump only for package root

# [0.8.0](https://github.com/oneki/onekijs/compare/v0.5.0...v0.8.0) (2020-08-30)

### Bug Fixes

- fix package.json in cra-form-basic to reference onekijs ([b31ad89](https://github.com/oneki/onekijs/commit/b31ad891ba1de2afe20c21236fe9247348f339c9))
- fix package.json to reference onekijs ([14cf998](https://github.com/oneki/onekijs/commit/14cf9989839edc1f20005291f7c7d99b361a83c2))
- **onekijs-core:** fix binding when injecting a service ([b02ba56](https://github.com/oneki/onekijs/commit/b02ba56e34d5566dd2ff8dc0b96e5503c8c3b199))
- **onekijs-core:** fix crud methods not taking into account mutability of options ([284e3d1](https://github.com/oneki/onekijs/commit/284e3d1b08fb8e0518c12cf14c9f70fb3e21ea91))
- **onekijs-core:** force a payload when calling a saga ([62b9f41](https://github.com/oneki/onekijs/commit/62b9f4117b4ab48b275e4e33ba6a54f9fc72db3f))
- **onekijs-core:** use self instead of this after switching from an arrow function to a normal fct ([08012a0](https://github.com/oneki/onekijs/commit/08012a05da333ad1ccfaa60041aba64b12f6ee5d))

### Code Refactoring

- **onekijs:** convert project to Typescript ([a47fc98](https://github.com/oneki/onekijs/commit/a47fc9815fbb51271c12505a65cd8b38a1ab04e3))

### Features

- **onekijs-core:** support input type="checkbox" ([2bebdbe](https://github.com/oneki/onekijs/commit/2bebdbe94be9d4d32a4294450094347e7b04372d))
- form ([0221bfd](https://github.com/oneki/onekijs/commit/0221bfd3bc22c5cadfa5ac0cd8fbe070cc04cf50))

### BREAKING CHANGES

- **onekijs:** Rename some classes

# [0.5.0](https://github.com/oneki/onekijs/compare/v0.4.1...v0.5.0) (2020-06-14)

**Note:** Version bump only for package root
