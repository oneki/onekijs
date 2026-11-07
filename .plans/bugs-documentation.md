# Bugs trouvés pendant l'écriture de la documentation

Liste établie en novembre 2026 pendant la réécriture de la documentation (branche `feature/docs`). Chaque point a été
constaté dans le code ou reproduit dans le playground. **Aucun n'est corrigé.** Les pages de la doc qui contournent un
bug ont une note « In the current version … » à retirer une fois le bug corrigé.

Les chemins sont relatifs à `packages/`.

## Critiques : une fonctionnalité documentée ne marche pas

| # | Où | Problème |
| - | -- | -------- |
| 1 | `onekijs/src/App.tsx:45-46` | `<App><DataRouterProvider/></App>` plante (« cannot render a `<Router>` inside another `<Router>` ») : `AppRouter` cherche `DataRouterProvider` dans ses enfants, mais l'enfant est le `<Suspense>`. C'est pourtant le pattern recommandé par MIGRATION.md. |
| 2 | `onekijs-framework/src/core/Service.ts:255` | `callSaga` appelle `fn(args)` au lieu de `fn(...args)` : les validateurs asynchrones (`{ async: true }`) échouent toujours (« validator is not a function »), et `FormService.reset()` avec des valeurs initiales asynchrones aussi. |
| 3 | prop `validators` des champs | Plante en mode dev de React (« Cannot perform 'has' on a proxy that has been revoked »), même avec un validateur synchrone : un brouillon immer révoqué est atteignable depuis les props. Cause exacte non trouvée. |
| 4 | `onekijs-framework/src/form/useFieldContainer.ts:~68` | `initField` appelle `forceRender()` pendant le rendu du champ enfant : warning React « Cannot update a component (FormCard/FormStep/FormTable) while rendering FormInput » dès qu'un champ est dans un `FormCard`, `FormBlock`, `FormStep` ou `FormTable`. |
| 5 | `onekijs-ui/src/components/table/components/TableBodyRowComponent.tsx` | Les événements de ligne ne sont jamais branchés : `onRowClick`, `onRowEnter`, `onRowLeave` ne se déclenchent pas (et `onRowOver`/`onRowOut` ne sont utilisés nulle part). |
| 6 | `onekijs-ui/src/components/datetime/components/PickerComponent.tsx:~37,~52` | Pour un `TimePicker`/`TimeRangePicker`, `"10:00:00"` est pris pour une date et `new Date("10:00:00")` est invalide : `onChange` n'est jamais appelé. `FormTimePicker`/`FormTimeRangePicker` sont inutilisables. |
| 7 | `onekijs-framework/src/form/utils.ts:46-51` | `extractValidators` consomme `min`/`max` comme validateurs : `<FormSlider min max>` affiche toujours 0–100. |
| 8 | `onekijs-ui/src/components/wizard/components/WizardContainer.tsx:126` | Un `Wizard` hors d'un `<Form>` plante dès que son bouton Submit est rendu (`useSubmit` sans formulaire). |
| 9 | `onekijs-framework/src/core/xhr.ts:79` | L'option `headers` remplace les en-têtes calculés au lieu de les fusionner : `Accept`, `Content-Type` et `Authorization` sont perdus. |
| 10 | `onekijs-framework/src/core/BasicError.ts:16-18` (via `FetchService.ts:67`) | Le `onError` de `useGet`/`usePost`/… reçoit `code: 'Error'` et la stack : le statut HTTP et le corps de la réponse sont perdus. |
| 11 | `onekijs-framework/src/auth/LoginService.ts:291`, `AuthService.ts:436` | `headers.auth = { basic }` est mis dans les en-têtes du fetch : avec `clientAuth: 'basic'` (le défaut), le `clientSecret` n'est jamais envoyé dans `Authorization`. |
| 12 | `onekijs-framework/src/auth/AuthService.ts:455,459` | Le refresh token est écrasé par l'ancien (casse la rotation) et l'`expires_in` de l'ancien token est réutilisé. |
| 13 | `onekijs-framework/src/fetch/useFetchOptions.ts:17` | `useLazyRef` capture le token au premier rendu : les `useSecure*` n'utilisent pas un token chargé ou rafraîchi plus tard. |
| 14 | `onekijs-next/src/router/NextRouter.tsx:130-147` | `goto` ignore les options de `push` (state, locale) et retire le préfixe de locale : `changeLocale`, les redirections de `secure()` et après login vont vers des pages inexistantes en mode « path ». |
| 15 | `onekijs-next/src/router/NextRouter.tsx:126` | `useParams` renvoie les paramètres de la query string, pas les segments dynamiques de la route. |
| 16 | `onekijs-framework/src/utils/storage.ts:19,112` | Il manque `;` avant `expires=`, et `removeCookie` ajoute deux fois le préfixe `onekijs.` : les cookies ne sont jamais supprimés. |
| 17 | `onekijs-ui/src/utils/style.ts:~127` | Les variantes de pseudo-classes dont le nom contient un tiret (`focusWithin`, `firstChild`, `focusVisible`…) génèrent une règle vide. |
| 18 | helpers CSS d'onekijs-ui | Mauvaise propriété écrite : `flexBasis` → `flex-basic`, `gridColumnEnd` → `grid-column-start`, `outlineWidth` → `outline`, `fontStretch` → `font-stetch`, `textIdent` → `text-ident`, `textEmphasisColor` → `text-emphasis`, `borderBottomOpacity` → `-border-bottom-opacity`, `container` (guillemet en trop). |
| 19 | `onekijs-ui/src/components/input/components/InputComponent.tsx:65`, `TextareaComponent.tsx:58` | Un `Input`/`Textarea` non contrôlé n'appelle jamais `onChange`. |
| 20 | `onekijs-framework/src/core/Service.ts:200` | `@saga(SagaEffect.Debounce\|Throttle)` sans délai (ou `debounce(fn)`) ne démarre pas correctement la saga. |

## Importants

- **Formulaires** :
  - `form.disable(name)` sur un `FormBlock` laisse les champs actifs (seul `required` est désactivé).
  - `FormService.ts:1071-1119` : `reset()` efface les listeners des champs montés.
  - `FormService.ts:1283` : `touchOn: 'change'` marque les champs comme touchés dès l'initialisation.
  - `FormService.ts:684` : `<Input type="date">` stocke un timestamp, puis affiche un champ vide.
  - `validators/min.ts`, `max.ts` : `isNaN('')` et `isNaN([])` valent `false`, donc un champ vide échoue à `min`. Le message est mémorisé au premier appel.
  - `useRule.ts:107` : `add_filter`/`remove_filter` sont appliqués quand la condition est **fausse**.
  - `FormStep` ignore `disabled`/`visible`.
  - Les options du Wizard (`onNext`, `onPrevious`, `forwardOnly`, `animate`) sont lues une seule fois : closures périmées.
- **Collections** :
  - `noCache`/`noLoading` sont envoyés à l'API.
  - `has_more: false` est ignoré sans `total`.
  - Les options `selected`/`active`/`disabled` ne sont jamais appliquées.
  - Un `%` dans une recherche provoque une URIError.
  - Les `params` sont encodés deux fois.
  - `parseQuery` attend le format base64 alors que les collections envoient le format texte.
  - Le prop `serializer` de `Table` est ignoré.
  - `useNumberColumn` est une copie de `useInputColumn`.
  - `maxWidth` des colonnes n'est jamais appliqué.
  - Tree avec une URL : les enfants chargés à la demande ne s'affichent pas.
- **Dashboard** :
  - L'overlay n'est jamais rendu, donc un clic à côté ne ferme pas un panneau flottant.
  - Un `DashboardFooter` déclaré avant `Left`/`Right` casse la mise en page.
  - `backgroundColor`, `min/maxWidth/Height` et `resizerGap` sont ignorés.
  - `toggle()` avec une taille `auto` fait déborder le contenu.
  - `className` est ignoré.
- **Tabs** :
  - `closable`, `visible=false` et `onAdd` sans effet.
  - `remove()` ne réindexe pas les onglets, et un uid inconnu supprime le premier.
  - Le contenu porte la classe `o-tab`.
- **Grid** :
  - `offset` est sans effet.
  - Pas de CSS pour `xs`.
  - Avec un `gap`, la dernière colonne s'arrête trop tôt.
  - `Col` est en `content-box` dans le thème Tailwind, ce qui casse la mise en page du Wizard.
- **Thèmes** :
  - Les tokens dérivés (hover des boutons, etc.) ignorent les couleurs surchargées.
  - `ThemeProps.theme` est un `Partial` superficiel : il faut un `DeepPartial`.
  - `simpleMergeDeep` modifie le thème passé.
  - Les `GlobalStyles` d'un thème imbriqué s'appliquent à toute la page.
  - Le titre de `Modal` est énorme dans Tailwind (`lineHeight '4xl': 4`).
- **Overlays** :
  - `Modal` appelle `onClose` alors qu'il est fermé (`closeOnClickOutside`).
  - Un `Dropdown` monté avec `open` reste invisible.
  - `ContextMenu` n'attache son listener qu'une fois.
- **Auth et i18n** :
  - Le résultat de `idp.mfa(...)` est ignoré.
  - `getIdp` modifie les settings.
  - HS512 utilise SHA-384.
  - Les paramètres de login ne sont pas encodés dans l'URL.
  - `routes.loginCallback` n'est jamais lu.
  - Il n'y a pas d'option `credentials`.
  - Un namespace i18n en échec est rechargé à l'infini.
  - `changeLocale` en mode domaine ne change rien.
  - La locale choisie n'est jamais persistée, alors que `onekijs.locale` est lu au démarrage.
  - `t`/`<T>` renvoient `null` quand une clé manque (pas de repli sur le texte source).
- **Routing** :
  - `onekijs/src/App.tsx:39` : `LoadingComponent` n'est pas passé à `AppState`.
  - `Link` : `replace` ignoré, `isActive` toujours vrai, `activeClassName` remplace `className` au lieu de s'y ajouter.
  - `Router.previousLocation` pointe sur la mauvaise entrée.
  - `useRouterSync` (Next) duplique l'historique.
- **Cache** :
  - `CacheEntryService.ts:23` : `for…in` sur un tableau, donc `Cache-Control` n'est jamais lu.
  - La clé du cache ignore `params` et `query`.
- **Timer** : `TimerService` et `useTimerController` ne sont pas exportés.

## Mineurs

- Classes de statut : `o-*-status-ok` est générée, mais les styles ciblent `o-*-status-success` (input, textarea, checkbox, slider, select).
- `PickerComponent` ignore `status` et `size`.
- `CardTitle` ignore `icon`.
- `HelpComponent` est sans effet et fuit vers l'input.
- Icônes :
  - `CrossIcon` applique `marginRight` en `margin-top`.
  - `FileIcon` et `FolderIcon` ont une taille fixe.
  - Plusieurs icônes n'ont pas de taille par défaut.
- Dates : `useDateAdapter` décale la date d'un jour à l'ouest d'UTC. Ces adapters ne sont pas exportés.
- `ControlledSelectComponent` ignore `OptionGroupComponent`, `overscan`, `name` et `style`.
- `DropdownList` style `.list-item-highlighted` au lieu de `.o-list-item-highlighted`.
- Typages :
  - `FormErrorCallback`
  - `UseGetOptions` sans `onSuccess`
  - `useFormController(initialValues)` qui refuse une URL
  - `usePost<T>` qui type à la fois le corps et la réponse
  - `<T>{{ count }}</T>` qui ne compile pas
  - `I18nSettings.translationEndpoint` jamais lu
- Le CJS d'onekijs-ui et de clarity/next n'est pas importable en ESM Node pur. Le `.d.ts` utilise des imports sans extension, ce qui casse `moduleResolution: nodenext`. Le champ `unpkg` pointe vers un fichier UMD qui n'existe pas.
- Exemples : `getting-started/next/step04…11` (logout en `POST` alors que le défaut est `GET`), `examples/cra-examples/src/auth/SecurePage.tsx`.
- Questions de conception :
  - `settings.server.baseUrl` n'est pas appliqué par les hooks fetch ni par les collections.
  - `DashboardHeader` est replié par défaut sous 992px.
  - `SagaEffect.Serial` se comporte comme `Leading`.
  - L'injection par constructeur dépend de `design:paramtypes`, que ni SWC ni Babel n'émettent.
