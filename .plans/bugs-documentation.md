# Bugs trouvés pendant l'écriture de la documentation

Liste établie en novembre 2026 pendant la réécriture de la documentation (branche `feature/docs`). Chaque point a été
constaté dans le code ou reproduit dans le playground. Les pages de la doc qui contournent un bug ont une note
« In the current version … » à retirer une fois le bug corrigé.

Les chemins sont relatifs à `packages/`.

## Critiques : une fonctionnalité documentée ne marche pas

Les 20 bugs critiques de la première liste sont corrigés (voir la section `Unreleased` du CHANGELOG). Restent :

| # | Où | Problème |
| - | -- | -------- |
| 21 | champs des formulaires (`FormInput`, …) | Une saisie très rapide (sans délai entre les touches, comme un test automatisé) perd des caractères : `"Emma Martin"` devient `"maMrin"`. Correct avec 50 ms entre les touches. Probablement parce que la valeur ne revient au champ que via les listeners du formulaire, exécutés dans un effet. Antérieur aux corrections. |
| 22 | `onekijs-framework/src/auth/AuthService.ts` | Si l'`expires_in` d'un token est inférieur ou égal au `clockSkew` (60 s par défaut), le token est rafraîchi en boucle. |
| 23 | `onekijs-framework/src/form/FormService.ts` (`validateAsync`) | Une seule saga `Latest` pour tous les champs : une validation asynchrone sur un champ annule celle d'un autre champ, qui reste `Loading`. |
| 24 | `onekijs-framework/src/auth/useLogout.ts` / `LogoutService` | Ouvrir directement la page de logout (rechargement complet, ou lien externe) n'appelle jamais le `logoutEndpoint` : seul `userinfo` est appelé et la page reste sur « Logging out... ». Via un `Link` interne, le logout fonctionne. Constaté dans `getting-started/vite/step11-services`, déjà présent avant les corrections. |

## Importants

- **Nouveaux** (trouvés pendant les corrections) :
  - Les validateurs reçoivent `undefined` au montage, avant que la valeur par défaut du champ soit dans le formulaire (`setMetadata` → `validateAll`).
  - `onekijs` ne réexporte pas les hooks du data router de React Router (`useLoaderData`, `useActionData`, `useNavigation`, `useRouteError`, `useFetcher`) ; réexporter `Form` entrerait en conflit avec le `Form` d'Oneki.
  - Le `Link` d'`onekijs-next` n'ajoute pas le préfixe de locale à son `href` (contrairement au `Link` de Vite).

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
