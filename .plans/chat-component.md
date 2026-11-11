# Plan — composant `Chat` dans onekijs-ui

Un composant de chat d'assistant prêt à l'emploi, entièrement configurable, réutilisable dans tout projet onekijs.
Premier consommateur prévu : l'assistant de la Fuzz Console (intégration hors de ce plan).

Maquette de référence (fil d'activité, pastilles, contrat d'événements) :
https://claude.ai/artifact/XXedR5yfgxjLbCErpnU14G

Branche : `release/1.1.0`, nouveauté de la 1.1.0.

## Décisions validées

- **Le composant ne parle à aucun LLM.** Il affiche une conversation à partir d'événements normalisés, reçus par un
  *adapter*. Le backend (harness, appels d'outils, fournisseur LLM) est hors du composant.
- **Prêt à l'emploi, tout configurable.** Chaque prop a une valeur par défaut utilisable. Minimum :
  `<Chat url="/api/chat" />`. Seul le backend est obligatoire (`url`, `adapter` ou `controller`).
- **Icônes par défaut fournies par onekijs-ui**, en SVG intégré comme les icônes existantes. L'application peut les
  remplacer (`ReactNode` ou `FC<IconProps>`).
- **Rendu Markdown de base intégré** (composant `Markdown` exporté), remplaçable par le slot `MarkdownComponent`
  (par exemple `react-markdown`). Pas de dépendance Markdown dans onekijs-ui.
- **Conventions onekijs-ui** : dossier `components/chat/`, état dans un `ChatService` (`DefaultService`, `@reducer`,
  `@saga`), contrôleur optionnel `useChatController`, composants contrôlé et non contrôlé, slots `XxxComponent`,
  style dans `style.ts` lié au thème, typings commentés en TSDoc (la doc des props est générée par `gen-props`).
- **Libellés par la prop `labels`** (anglais par défaut, remplacement partiel). onekijs-ui n'utilise pas l'i18n du
  framework.
- **Pas de layout imposé** : `Chat` remplit son conteneur. Panneau latéral, modale ou page restent à l'application.
- **Historique côté application** : le modèle de données est sérialisable, `load()` recharge une conversation.

- **Tests unitaires avec vitest** (validé le 2026-11-10) : `vitest` en devDependency d'onekijs-ui avec un script
  `test`, limité au départ aux modules purs du chat (parseur Markdown, parseur SSE, application des événements,
  résolution des icônes et libellés). Aucun package n'avait de lanceur de tests jusqu'ici.

## Contrat

### Événements (`ChatEvent`)

| Type | Champs | Effet |
|---|---|---|
| `start` | `conversationId?`, `messageId?` | Retient `conversationId` (le message assistant et l'étape de préparation sont créés dès l'envoi, pour que l'activité s'affiche aussi avec un backend sans flux) |
| `reasoning` | `content` | Ajoute au raisonnement en cours (nouvelle étape après un outil) |
| `tool-start` | `toolCallId`, `tool`, `args?`, `subject?` | Nouvelle étape d'outil active (plusieurs peuvent être actives) |
| `tool-result` | `toolCallId`, `status: 'ok' \| 'error'`, `summary?`, `data?`, `durationMs?` | Termine l'étape ; `data` sert aux rendus riches, `durationMs` remplace la durée mesurée par le navigateur |
| `tool-request` | `toolCallId`, `tool`, `args?`, `subject?` | Outil demandé par le modèle mais exécuté par personne (`openAIAdapter`) : étape « requested » |
| `delta` | `content` | Texte de la réponse (Markdown) |
| `done` | `usage?` | Termine le message |
| `error` | `code?`, `message` | Termine le message en erreur, message lisible |
| `custom` | `name`, `payload` | Extension, transmise à `onEvent` sans effet sur l'état |

### Adapter

```ts
interface ChatAdapter {
  send(request: ChatRequest, emit: (event: ChatEvent) => void, signal: AbortSignal): Promise<void>;
}
type ChatRequest = {
  content: string;
  context?: Record<string, unknown>;
  suggestionId?: string;
  conversationId?: string;
  history: { role: 'user' | 'assistant'; content: string }[];
};
```

- `sseAdapter({ url, method?, headers?, credentials?, body?, mapEvent? })` : SSE lu en POST avec `fetch` et
  `ReadableStream` (`EventSource` ne fait que du GET). `body(request)` construit le corps (défaut : `content`,
  `context`, `suggestionId`, `conversationId`). `mapEvent(name, data)` traduit un autre format d'événements.
  `headers` peut être une fonction (jeton d'authentification).
- Sans `adapter` ni `controller`, `url` crée un `sseAdapter` avec le format REST par défaut (section suivante).
- `scriptAdapter(events)` : rejoue des événements horodatés (`{ at: ms, event }`), avec un facteur de vitesse.
  Sert à la doc, aux tests et aux démos.
- `openAIAdapter({ url, model?, system?, headers?, credentials?, stream?, extraBody?, fetch? })` : parle à un endpoint
  compatible OpenAI `/chat/completions` (LiteLLM, Ollama, vLLM, OpenRouter, un proxy vers OpenCode Zen…). Ce n'est
  pas le format par défaut : il est sans état et n'a pas d'événements d'exécution d'outil.
  - Requête : `messages` construit depuis l'historique (`system` en tête s'il est fourni), `model`, `stream: true`.
  - Réponse en flux : `choices[0].delta.content` → `delta` ; `delta.reasoning_content` ou `delta.reasoning` →
    `reasoning` ; `usage` repris s'il est présent ; `data: [DONE]` → `done`. Réponse sans flux acceptée aussi
    (`choices[0].message.content`).
  - `delta.tool_calls` : affichés comme étapes « requested », sans exécution (l'exécution d'outils côté navigateur
    est hors périmètre).
  - Jamais de clé d'API dans le navigateur : l'URL vise un proxy serveur (la doc le dit).
- Stop : `signal.abort()`. Les étapes en cours passent à `stopped`, le texte reçu est gardé.

### Format REST par défaut (prop `url` seule)

Requête :

```
POST <url>
Content-Type: application/json
Accept: text/event-stream, application/json
(credentials: same-origin, donc les cookies de session partent)

{ "content": "...", "conversationId": "c_7Hq2", "context": { ... }, "suggestionId": "..." }
```

- `conversationId` est absent au premier message, puis repris de l'événement `start` (ou de la réponse JSON).
- `context` et `suggestionId` ne sont envoyés que s'ils existent.
- L'historique n'est pas envoyé par défaut (le serveur garde la conversation). `sendHistory` ajoute
  `history: [{ role, content }]` pour un backend sans état.

Réponse en flux (`Content-Type: text/event-stream`) :

```
event: start
data: {"conversationId":"c_7Hq2","messageId":"m_41"}

event: tool-start
data: {"toolCallId":"call_1","tool":"get_site_health","subject":"Dépôt Wavre"}

event: tool-result
data: {"toolCallId":"call_1","status":"ok","summary":"14 assets · 1 offline (CP-07)"}

event: delta
data: {"content":"CP-07 a perdu sa connexion"}

event: done
data: {"usage":{"inputTokens":9120,"outputTokens":214}}
```

- Le nom d'événement SSE est le `type` ; `data` porte les autres champs en JSON. Sans ligne `event:`, le `type` est
  lu dans `data`. Les commentaires (`: ping`) sont ignorés.
- Un flux qui se termine sans `done` ni `error` passe le message en erreur (« connexion fermée avant la fin de la
  réponse »), en gardant le texte reçu.

Réponse sans flux (`Content-Type: application/json`), pour les backends simples :

```json
{ "conversationId": "c_7Hq2", "content": "réponse en Markdown",
  "steps": [{ "tool": "get_site_health", "subject": "Dépôt Wavre", "status": "ok", "summary": "...", "durationMs": 2400 }],
  "usage": { "inputTokens": 9120, "outputTokens": 214 } }
```

Seul `content` est obligatoire. L'adapter traduit la réponse en événements (`start`, étapes, `delta`, `done`).

Erreurs et authentification :
- Statut HTTP hors 2xx : message en erreur, avec le `message` du corps JSON s'il existe, sinon un libellé par défaut.
  `onError` reçoit le statut (par exemple pour rediriger vers la connexion sur 401).
- `secure` (et `identity`) ajoute `Authorization: Bearer <token>` lu dans l'état global, comme les hooks
  `useSecure*` du framework. `headers` (objet ou fonction) pour tout le reste.
- Stop annule la requête (`AbortController`) ; le serveur voit la connexion se fermer.

### Modèle de données

- `ChatState` : `messages`, `status: 'idle' | 'streaming'`, `conversationId?`, `context?`.
- `UserMessage` : `id`, `role: 'user'`, `content`, `createdAt`, `suggestionId?`.
- `AssistantMessage` : `id`, `role: 'assistant'`, `status: 'streaming' | 'done' | 'stopped' | 'error'`, `content`,
  `steps`, `startedAt`, `endedAt?`, `usage?`, `error?`.
- `ChatStep` : `id`, `kind: 'prep' | 'reasoning' | 'tool'`, `status: 'running' | 'ok' | 'error' | 'stopped'`,
  `startedAt`, `endedAt?`, plus `tool`, `args`, `subject`, `summary`, `data` (outil) ou `text` (raisonnement).

### Contrôleur

`useChatController({ adapter | url, initialMessages?, context? })` renvoie le `ChatService` :
`send(content, { suggestionId?, context? })`, `stop()`, `reset()`, `load(messages, conversationId?)`,
`setContext(context)`.

### Props de `Chat` (valeur par défaut entre parenthèses)

- Backend : `url`, `adapter`, `controller`, `initialMessages`.
- Fil d'activité : `reasoning` (`'preview'` ; aussi `'hidden'`, `'duration'`, `'live'`), `activity` :
  `shimmer` (true), `timers` (true), `onDone` (`'collapse'` ; aussi `'keep'`, `'remove'`), `prepStep`
  (« Understanding your question », `false` pour le masquer), `reassure` (15 s puis 32 s, messages génériques ;
  `false` pour désactiver).
- `smoothText` (true ; ou `{ minRate, catchUp }`).
- `tools` : `{ [nom]: { icon?, label?, noun? } }` (vide). `toolIcon(name)` et `toolLabel(name)` remplacent la
  résolution par défaut.
- Réponse : `MarkdownComponent` (le `Markdown` intégré), `toolResultComponents` (`{ [nom]: FC }`, aucun).
- État vide : `emptyState` (`{ title: 'How can I help?' }`), `suggestions` (aucune ; `id`, `label`, `prompt`,
  `icon?`, `tone?: 'danger' | 'warning' | 'info'`, `mode: 'send' | 'fill'`), `maxSuggestions` (5).
- Contexte et en-tête : `context`, `contextLabel`, `header` (true ; `false` ou `ReactNode`).
- `labels` (anglais) : placeholder, send, stop, new conversation, steps (`(n) => ...`), stopped, failed, thinking,
  thought, waiting, etc.
- Callbacks : `onSend`, `onSuggestionClick`, `onEvent`, `onDone`, `onError`, `onStop`, `onNewConversation`,
  `onClose` (le bouton de fermeture n'apparaît que si `onClose` est fourni).
- Slots : `MessageComponent`, `StepComponent`, `SuggestionComponent`, `ComposerComponent`, `EmptyStateComponent`.
- Style : `className`, couleurs du thème, `prefers-reduced-motion` respecté.

### Résolution par défaut d'une étape d'outil

1. Icône : `tools[nom].icon`, sinon `toolIcon(nom)`, sinon table par mot-clé (`search` → `SearchIcon` ; `doc`,
   `page`, `file`, `log` → `FileIcon` ; `alert`, `warn` → `WarningIcon`), sinon `ToolIcon`.
2. Libellé : `tools[nom].label`, sinon `toolLabel(nom)`, sinon le nom rendu lisible (`get_site_health` → « Get site
   health »). Le `subject` de l'événement s'affiche après le libellé.

### Markdown intégré

Couvert : paragraphes, retours à la ligne, titres `#` à `###`, gras, italique, code en ligne, blocs de code
(sans coloration), listes à puces et numérotées sur deux niveaux, citations, liens `http(s)` et `mailto` (nouvel
onglet, `rel="noopener noreferrer"`), tableaux GFM.

Non couvert : HTML intégré (affiché comme texte), images, notes de bas de page, formules.

Contraintes :
- Construit des éléments React, jamais `dangerouslySetInnerHTML`.
- Supporte le streaming : un bloc de code non fermé s'affiche ouvert, une emphase non fermée reste en texte.
- Lecture ligne par ligne, expressions régulières sans backtracking coûteux.

### Points techniques

- La saga de `send` relie l'adapter par un `eventChannel` (redux-saga) et regroupe les `delta` (et `reasoning`)
  toutes les 50 ms environ avant de les appliquer, pour éviter un dispatch par token.
- L'application d'un événement à l'état est une fonction pure (`applyChatEvent(state, event, now)`), appelée par le
  reducer : elle est testable seule.
- Les chronomètres, le lissage du texte et les messages rassurants sont calculés à l'affichage (horodatages du
  modèle + `requestAnimationFrame`), pas dans le service.

## Étapes

### Passe 1 — Opus 5.5 : contrat, état, transport, Markdown

1. **Typings et contrat** — `components/chat/typings.ts` : événements, adapter, requête, modèle de données, état,
   options, props et labels, avec TSDoc complet.
2. **Application des événements** — `components/chat/util.ts` : `applyChatEvent` (pure), résolution des icônes et
   libellés par défaut, `humanizeToolName`.
3. **Service et contrôleur** — `ChatService.ts` (send, stop, reset, load, setContext, regroupement des delta,
   annulation) et `hooks/useChatController.ts`.
4. **Adapters** — `adapters/sseAdapter.ts` (format REST par défaut : parseur SSE en flux, réponse JSON sans flux,
   `mapEvent`, `sendHistory`, erreurs HTTP, fin de flux sans `done` ; `secure`/`identity` sont traduits en `headers`
   par `useChatController`),
   `adapters/scriptAdapter.ts` et `adapters/openAIAdapter.ts`.
5. **Markdown** — `components/markdown/` : parseur en blocs et en ligne, composant `Markdown`, style.
6. **Tests vitest** — installation et script `test` dans onekijs-ui ; tests unitaires de `applyChatEvent`, du
   parseur SSE (morceaux coupés au milieu d'un événement, fin sans `done`, réponse JSON), de l'`openAIAdapter` (morceaux OpenAI, `[DONE]`, les deux variantes du
   raisonnement, `tool_calls`), du Markdown (dont le
   streaming et l'échappement) et de la résolution par défaut.

Les étapes 1 et 2 d'abord ; ensuite 3-4 et 5 en parallèle (sous-agents sur des fichiers disjoints).

### Passe 2 — Sonnet 5.5 : icônes, composants, doc

7. **Icônes** — dans `components/icon/` : `AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon`,
   `NewConversationIcon`, sur le modèle des icônes existantes. Mise à jour de la page `feedback/icons.md`.
8. **Composants et style** — `ChatComponent` (contrôlé et non contrôlé), fil d'activité (étapes, badges, spinner,
   shimmer, repli en pastille, attente, messages rassurants), réponse lissée avec curseur, état vide et pastilles,
   zone de saisie (Entrée envoie, Maj+Entrée va à la ligne, Stop pendant le flux), en-tête, slots. Reprendre le
   comportement de la maquette.
9. **Exports** — `src/index.ts` : `Chat`, composants, `chatStyle`, `ChatService`, `useChatController`,
   `sseAdapter`, `scriptAdapter`, `openAIAdapter`, `Markdown`, icônes, types.
10. **Documentation** — `docs/ui/components/data-display/chat.md` et `markdown.md` (exemples live avec
    `scriptAdapter`), une route SSE simulée dans `docs/playground/mockApi.ts` pour l'exemple `<Chat url="/api/chat" />`,
    ligne dans `ui/components/index.md`, `npm run gen-props`, entrée « Features » dans la section `Unreleased` du
    CHANGELOG.

Les étapes 7 et 9 d'abord ; ensuite 8 et 10 en parallèle.

### Passe 3 — Opus 5.5 : vérification et revue

11. **Contrôle en navigateur** — doc lancée en local, Chromium headless : rejouer les scénarios de la maquette
    (outils en parallèle, outil en erreur, stop, `load()`, état vide, pastilles), les quatre modes de raisonnement,
    `prefers-reduced-motion`, largeur 400 px, sans erreur dans la console.
12. **Revue** — `/code-review` sur le diff, corrections, puis vérifications finales.

## Modèle par étape

| Passe | Étapes | Modèle | Raison |
|---|---|---|---|
| 1 | 1 à 6 | Opus 5.5 | Contrat public difficile à changer ensuite, flux annulable dans une saga, parseurs Markdown et SSE où la sécurité et la robustesse comptent |
| 2 | 7 à 10 | Sonnet 5.5 | Travail guidé par le contrat et la maquette : icônes, composants, styles, doc |
| 3 | 11 et 12 | Opus 5.5 | Vérification de bout en bout et revue critique |

Dans chaque passe, l'orchestrateur lance des sous-agents sans changement de modèle sur des fichiers disjoints ; seul
l'orchestrateur lance les builds.

## Vérification

1. `npm run typecheck` à la racine.
2. `npx lerna run build --scope onekijs-ui` : build ESM et CJS sans erreur.
3. `npm test` dans onekijs-ui (vitest).
4. Dans `docs/` : `npm run typecheck`, `npm run check-examples`, `npm run build`.
5. Contrôle headless de l'étape 11.

## Hors périmètre

- Intégration dans la Fuzz Console (panneau, registre des pastilles, table des outils Fuzz, `react-markdown`).
- Harness côté Cloud Controller et émission du contrat SSE.
- Persistance des conversations (côté application).
- Saisie de pièces jointes, édition ou régénération d'un message, branches de conversation.

## Avancement

- **Passe 1 terminée le 2026-11-10** (Opus 5.5), non commitée. Fichiers : `components/chat/` (`typings.ts`, `util.ts`,
  `ChatService.ts`, `hooks/useChatController.ts`, `adapters/` : `sse.ts`, `http.ts`, `sseAdapter.ts`,
  `scriptAdapter.ts`, `openAIAdapter.ts`) et `components/markdown/` (`typings.ts`, `parser.ts`,
  `components/MarkdownComponent.tsx`, `style.ts`, `index.tsx`), avec leurs tests ; `vitest` 5.0.5, script `test`,
  `vitest.config.ts`, tests exclus du `tsconfig.json` du package.
  - 204 tests vitest passent (état 34, adapters 63, Markdown 107). Typecheck du package et de la racine sans erreur,
    build d'onekijs-ui OK, Prettier OK.
  - ESLint était cassé sur tout le dépôt (l'`overrides` `brace-expansion: 5.0.8` du `package.json` racine cassait le
    `minimatch` 3 d'`@eslint/config-array`). Corrigé le 2026-11-10 : `brace-expansion` 5.0.12 (5.0.8 était vulnérable,
    4 avis de déni de service) et `minimatch@^3` → `brace-expansion` 1.1.21. Les fichiers du chat et du Markdown
    passent ESLint sans remarque ; le reste d'onekijs-ui a 255 remarques anciennes (dont 131 Prettier), non traitées.
  - Choix faits pendant la passe : message assistant et étape `prep` créés à l'envoi ; `load()` et `reset()` arrêtent
    la réponse en cours ; `stream-closed` et `stopped` sont posés par le service (pas d'événement), donc `onError` et
    `onDone` se construisent à partir du message terminé, pas des écouteurs ; `secure` lit le jeton avec
    `useTrySetting`/`useTryStore` (le chat marche aussi hors d'une App onekijs) ; les adapters se résolvent sur abort,
    une erreur réseau rejette (le service affiche `request-failed`) ; `resolveToolIcon` renvoie `{ icon }` ou `{ key }`
    (`search`, `file`, `warning`, `tool`) que l'affichage traduit en icône.
  - Markdown : liens relatifs `/`, `#`, `./`, `../` autorisés (même onglet), images rendues en lien, titres 4-6 au
    style du niveau 3, une ligne qui ne contient que le début d'une marque de bloc est masquée pendant le streaming.
  - À exporter à l'étape 9 : `Markdown`, `markdownStyle`, `parseMarkdown` et les types, en plus de la liste de
    l'étape 9.
- **Passe 2 terminée le 2026-11-10** (Sonnet 5.5), non commitée : icônes, composants, exports, documentation.
  - Icônes (`components/icon/`) : `AssistantIcon`, `ThinkingIcon`, `ToolIcon`, `SendIcon`, `StopIcon`,
    `NewConversationIcon`. Ajouts hors liste du plan : `chat/ChatContext.ts` (`ChatConfig`, `resolveChatConfig`,
    `useChatConfig` : un composant donné dans un slot lit les libellés, les outils et les options d'activité),
    `chat/components/renderChatIcon.tsx`, et le libellé `title` (« Assistant ») dans `ChatLabels`.
  - Composants (`chat/`) : `Chat` (`index.tsx`, `style.ts`), `components/` : `ChatComponent` (contrôlé ou non),
    `ControlledChatComponent`, `UncontrolledChatComponent`, `ChatHeaderComponent`, `ChatMessageComponent`,
    `ChatAnswerComponent`, `ChatEmptyStateComponent`, `ChatSuggestionComponent`, `ChatComposerComponent`,
    `ActivityComponent`, `ChatStepComponent` ; `activity.tsx`, `activityStyle.ts`, `activityUtil.ts` ;
    `hooks/useSmoothText.ts`, `hooks/useNow.ts`.
  - Tous les exports sont dans `src/index.ts` (87 lignes ajoutées, aucune retirée). `ChatActivity`, `ChatActivityComponent`
    et `useChatNow` sont les noms publics du rail d'activité (`Activity`, `ActivityComponent`, `useNow` en interne).
  - Choix : le slot `SuggestionComponent` passe par un petit contexte (`ChatSuggestionSlotContext`) car
    `ChatEmptyStateProps` n'a pas de champ pour lui ; `onDone` et `onError` ne se déclenchent pas pour un message chargé
    déjà terminé (`load()`) ; le curseur est en CSS pur ; chaque étape en cours rafraîchit sa durée toutes les 100 ms
    elle-même, le rail ne se redessine pas pendant le texte ; une étape de raisonnement n'est dépliable que si elle a du
    texte ; les couleurs viennent de `theme.palette`, donc le thème de l'application doit la remplir (`tailwindTheme()`).
  - Documentation : `docs/ui/components/data-display/chat.md` et `markdown.md` (19 exemples live), routes `POST /api/chat`
    (SSE) et `POST /api/chat-json` dans `docs/playground/mockApi.ts`, lignes dans `ui/components/index.md` et
    `feedback/icons.md`, entrées du CHANGELOG, TSDoc complété dans `typings.ts` (tables générées par `gen-props`).
  - Vérifié : 230 tests vitest, typecheck racine et docs, build d'onekijs-ui, ESLint sur les nouveaux fichiers,
    `check-examples` (0 échec, les 19 exemples du chat et du Markdown rendent).
  - Non vérifié : le rendu dans un vrai navigateur (animations, repli, ancrage du défilement, thème). C'est la passe 3.
- **Passe 3 terminée le 2026-11-10** (Opus 5.5), non commitée.
  - Contrôle dans Chromium headless (banc `scriptAdapter` + thème Tailwind, et page de doc servie avec la route SSE
    simulée et le thème Clarity) : état vide et pastilles, étapes et badges, aperçu du raisonnement, modes `hidden`,
    `duration` et `live`, deux outils actifs en parallèle, messages rassurants à 15 s et 32 s, outil en erreur
    (« 1 failed »), Stop, `load()` sans animation ni nouveau `onDone`, erreur serveur, flux coupé, `onDone` `keep` et
    `remove`, ouverture de la pastille, suggestion `fill` avec focus, Maj+Entrée puis Entrée, `prefers-reduced-motion`,
    400 px sans débordement horizontal. Aucune erreur dans la console.
  - Corrigé après le contrôle : le message rassurant nomme l'outil quand l'application ne donne pas de `noun`
    (`defaultChatToolNoun`) ; le sujet d'une étape est grisé pour se distinguer du libellé.
  - Corrigé après `/code-review` : le tour se termine dès `done` ou `error` (un adapter qui garde la connexion ouverte
    ne bloquait plus l'envoi suivant) ; `canSend()` sur le service, et le texte saisi n'est plus perdu ni compté par
    `onSend` quand le message est refusé ; `onDone` (statut `stopped`) pour une réponse interrompue par une nouvelle
    conversation ou `load()` ; les erreurs produites par onekijs passent par `labels.streamClosed` et
    `labels.requestFailed` (`resolveChatErrorText`) ; `secure` n'utilise qu'un jeton texte (plus de
    `Bearer [object Object]`) ; le texte lissé se redessine au plus toutes les 40 ms au lieu de chaque image ; l'horloge
    de la réponse est un petit composant à part ; la route simulée lit le corps d'une `Request`.
  - Non corrigé (choix) : la copie de `history` dans les adapters (sans effet).
  - Vérifié : 235 tests vitest, typecheck racine et docs, build d'onekijs-ui, ESLint sur les nouveaux fichiers,
    `gen-props --check`, `check-examples` (0 échec), build de la doc.
- **Reste** : commit (non fait), puis l'intégration dans la Fuzz Console (hors de ce plan).

**2026-11-11 — ajouts pour la Fuzz Console** (plan `~/.claude/plans/fuzz-assistant-console.md`, étape 1), non
commités :
- `headerActions` et `autoFocus` sur `Chat` ;
- `LinkComponent` sur `Markdown` et `Chat` (`MarkdownLinkProps`, `DefaultMarkdownLink`) ;
- `retryAfter` sur les erreurs HTTP (`parseRetryAfter`, `labels.retryAfter`, type `ChatError`) ;
- `draft` et `setDraft` dans l'état du contrôleur, pour partager le brouillon entre deux `Chat` ;
- `chatIconButtonStyle` exporté.

253 tests vitest, typecheck, build et `check-examples` OK.
