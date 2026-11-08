# Bugs trouvés pendant l'écriture de la documentation

Liste établie en novembre 2026 pendant la réécriture de la documentation (branche `feature/docs`).

## Bilan

Les quelque 110 bugs trouvés pendant l'écriture de la documentation sont corrigés : les 20 critiques, puis les 4
critiques trouvés pendant leur correction, puis tous les importants et les mineurs. Le détail se trouve dans la section
`Unreleased` du CHANGELOG, avec la liste des changements de comportement à vérifier lors d'une mise à jour. Chaque
correction a son commit (`git log --grep "^fix"`).

## Décisions de conception (prises par le mainteneur)

- `settings.server.baseUrl` reste réservé aux endpoints d'authentification : les hooks fetch et les collections ne
  l'appliquent pas (la doc le dit).
- `DashboardHeader` et `DashboardFooter` ne se replient plus par défaut sur petit écran.
- `SagaEffect.Serial` est une file d'attente.
- L'injection par constructeur fonctionne sans métadonnées grâce à `static inject = [...]`.

## Limites connues (non corrigées)

- **Build** :
  - `next build --webpack` échoue sur `getting-started/next/step11-theming` (« 'useTranslation' is not exported from
    'onekijs-next' », plus une erreur de type sur la page du panier). C'était déjà le cas avant les corrections.
    Turbopack, le bundler par défaut de Next 16, fonctionne.
  - La racine d'`onekijs-theme-clarity` n'est pas importable en Node pur : elle importe la police `@clr/city` en CSS.
    Choix délibéré, pour que les bundlers chargent la police automatiquement. `onekijs-theme-clarity/next` est
    importable.
  - Les sous-chemins `redux-saga/effects`, `@redux-saga/*`, `@reach/observe-rect` et `regenerator-runtime/runtime`
    restent inclus dans les bundles (onekijs-ui ne déclare pas `redux-saga` comme dépendance).
- **Formulaires** : l'helper `form.field()` (sans hook) ne bénéficie pas de la correction de la saisie rapide, faute
  d'état React.
- **Collections** :
  - `noCache`/`noLoading` restent dans `state.params` en interne : ils ne sont plus envoyés à l'API, mais `getParams()`
    les montre.
  - Un `Tree` virtuel distant (avec `height` et une URL) n'affiche pas les enfants chargés à la demande.
  - `parseQuery` découpe les valeurs de tableau qui contiennent une virgule, et les filtres `in` ne gardent pas ces
    valeurs intactes.
  - `urlSerializer` utilise `btoa`, qui échoue sur les caractères hors Latin-1 (concerne `mutateUrl`).
  - Les types des controllers de List, Select et Tree n'acceptent pas une fonction comme `dataSource`, alors que le code
    la gère.
  - Un `Tree` local dont la recherche ne trouve rien n'affiche rien et reste `not_initialized`.
  - Un `FormTreeSelect` requis ne sélectionne pas son premier élément, contrairement à `FormSelect`. C'est voulu : le
    premier nœud est souvent un dossier. C'est documenté.
- **Pickers** :
  - `minDate`/`maxDate` limitent le calendrier, mais pas une date tapée en mode `combo`.
  - Le résumé des `FormDatePicker`/`FormDateRangePicker` affiche le `00:00:00` de l'adapter.
  - Une plage vide `{ from: null, to: null }` affiche `" to "`.
  - Dans `PickerComponent`, le test `/\s*/.test(fromString)` est toujours vrai.
- **ContextMenu** : avec un `useRef` dont l'élément apparaît après le montage du menu, l'élément n'est pas détecté
  (changer un ref ne provoque pas de rendu). La doc recommande un état et un ref callback.
- **Thème Tailwind** : dans le Wizard, les champs s'arrêtent environ 16px avant le bord droit du bouton Next.
- **Routing** :
  - La prop `strict` de `Link` est ignorée.
  - Les liens `mailto:` ne sont pas gérés par `Link`.
  - En mode domaine avec Next, le lien rendu côté serveur peut différer de celui du navigateur (le serveur voit le nom
    d'hôte `localhost`). Non testé.
