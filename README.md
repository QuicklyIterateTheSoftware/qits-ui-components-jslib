# qits-ui-components-jslib

The shared Angular component library for qits frontends, published as **`@qits/ui-components`**.

Standalone components with typed inputs, `OnPush` change detection and self-contained styles.
Nothing here fetches or stores: a component that needed data would belong to the app that has it.

**One exception, and only one: `QitsMainLayout` asks the platform what the platform contains.** The
rule holds because it is about _ownership_ — a component must not go looking for data some
application already has. The chrome is the case where no application has it. What the platform
serves is known to the edge and to nothing else; what a project holds is known to qits-projects; and
each SPA knows only itself. So the chrome makes three reads, and everything else in this package
still takes what it renders as an input.

A fourth read hangs off the same rule and is opt-in: the pending-builds bolt asks qits-ci what it is
building, and keeps that count current off the platform's event stream whether or not anybody has
opened the panel over it.

| Component            | Selector                 | What it is                                                                                                                                                                                                                                                                                |
| -------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QitsButton`         | `<qits-button>`          | The button. `variant` (`primary`/`secondary`/`ghost`), `size` (`sm`/`md`/`lg`), `type`, `disabled`, `busy`; emits `pressed`.                                                                                                                                                              |
| `QitsBadge`          | `<qits-badge>`           | A short status word. Required `label`, semantic `tone` (`neutral`/`info`/`success`/`warning`/`danger`/`highlight`).                                                                                                                                                                       |
| `QitsCard`           | `<qits-card>`            | A titled surface. `heading`, `subheading`, `elevated`; projects into the body, and `[qitsCardActions]` into the header.                                                                                                                                                                   |
| `QitsPicker`         | `<qits-picker>`          | Pick one of a list. Required `options` (`{ value: T, label: string }[]`), two-way `value` of `T \| undefined`; `compareWith`, `placeholder`, `disabled`.                                                                                                                                  |
| `QitsMainLayout`     | `<qits-main-layout>`     | The application skeleton: the project picker, the pending-builds bolt beside it, the nested sidebar, and the `<router-outlet />` the app's child routes render into. `brand` is the top-left fallback; `links` an override in the flat shape.                                             |
| `QitsNavSubmenu`     | `[qitsNavSubmenu]`       | Marks an `<ng-template>` as the sub-menu under the current navigation row. The layout gives it a box; the app styles what goes in it.                                                                                                                                                     |
| `QitsDiffViewer`     | `<qits-diff-viewer>`     | A file's unified diff, coloured by line. `patch` is git's own text and `path` the file it is of; it renders, it never fetches.                                                                                                                                                            |
| `QitsChangeTree`     | `<qits-change-tree>`     | The files a change set touches, as a tree. `entries` (`{ path, previousPath, changeType }[]`), two-way `selected`, `label`. Single-child directory chains fold into one row.                                                                                                              |
| `QitsStepProgress`   | `<qits-step-progress>`   | A pipeline's steps as a segmented track: one bubble per planned step, each filling against **its own** expected duration with its actual/expected beside it. Required `steps` (`{ expectedMillis, startedAt?, finishedAt? }[]`), `label`.                                                 |
| `QitsRunReports`     | `<qits-run-reports>`     | A CI run's release reports: every highlight in one strip, then one collapsible section per report drawn by the view its kind registered. Required `runId`; `reload()` when the run finishes. Reads qits-ci itself — see _Release reports_.                                                |
| `QitsMermaidDiagram` | `<qits-mermaid-diagram>` | A Mermaid definition, drawn — if the app added `provideQitsMermaid()` from `@qits/ui-components/mermaid` to its providers. In `securityLevel: 'strict'`, loaded lazily, only when one renders; without that provider, or on any other load failure, the definition stays legible as text. |
| `QitsCommitMessage`  | `<qits-commit-message>`  | A commit message with the project's work ids (`qits-1897`) drawn as `<qits-work-ref>`. `message`, `project` (the slug); inline, plain text without a project. Asks qits-projects for briefs itself — see _Work references_.                                                               |
| `QitsWorkRef`        | `<qits-work-ref>`        | A work item's qualified id; with a known brief a reference whose popover shows the id (linked), the status, the age and the title. `project`, required `qualifiedId`, optional `brief`.                                                                                                   |
| `QitsWorkRefs`       | `[qitsWorkRefs]`         | The work ids in HTML rendered into the element (`[innerHTML]` markdown) drawn as `<qits-work-ref>`. `qitsWorkRefs` (the slug), `qitsWorkRefsHtml` (bind the same HTML, to re-link). `qitsLinkWorkIds` is the function under it.                                                           |

## Theme

`@qits/ui-components/theme.css` is the one look of every qits frontend: the palette, the semantic
colour tokens with their light and dark values, and a `dark:` variant, as Tailwind v4 CSS. A
Tailwind app imports it right after Tailwind:

```css
@import 'tailwindcss';
@import '@qits/ui-components/theme.css';
```

and paints with the tokens as utilities — `bg-surface`, `text-fg-muted`, `border-line` — or as
`var(--color-surface)` in its own styles. The file also points Tailwind at this package's compiled
templates (`@source`), so a utility a component uses is generated in the app's build.

**An app without Tailwind keeps today's light look and imports nothing.** Every component registers
its tokens with `@property` (`QITS_THEME_DEFAULTS`), each at its light value, which is exactly the
colour the component painted before it had tokens. The theme, where it is loaded, overrides those
on `:root`.

**Light or dark is decided by `data-theme` on `<html>`:**

- absent — follow the OS (`prefers-color-scheme`);
- `data-theme="light"` — light, whatever the OS says;
- `data-theme="dark"` — dark, whatever the OS says.

The `dark:` variant follows the same rule (Tailwind's own reads only the media query), and so does
`--qits-color-scheme` on `:root`: `light` or `dark`, for code that needs the answer rather than the
colours — `<qits-mermaid-diagram>` draws mermaid's `dark` theme exactly when it is `dark`, and
`neutral` otherwise, so always `neutral` in an app without the theme. `color-scheme` is set with
it, so native controls and scrollbars follow.

**The token names are a contract.** Every frontend paints with them, so renaming or removing one is
a breaking change for all of them. A frontend adds no colours of its own — no palette step, no
literal, no app-local token; `@qits/angular`'s `qits/theme-colors` lint rule reports each. A colour
a frontend needs and no token names is added **here**, with its light and dark value and a role,
and released. In dark, `fg`, `fg-soft`, `fg-muted`, `accent`, `danger`, `warning` and `success`
reach WCAG AA (4.5:1) on `surface`, `surface-subtle` and `surface-muted`; `theme.spec.ts` computes
it from theme.css.

A dark value named as a step (`charcoal-brown-950`) is that palette colour; the others are written
out — the translucent shadows and tint, and the violet and pink that the palette lacks.

| Token                   | Light                    | Dark                              | Role                                                                                  |
| ----------------------- | ------------------------ | --------------------------------- | ------------------------------------------------------------------------------------- |
| `surface`               | `#ffffff`                | `charcoal-brown-950`              | Page, card, panel, input and button backgrounds                                       |
| `surface-subtle`        | `#f9fafb`                | `charcoal-brown-900`              | Code blocks, table heads, the layout bar and sidebar, a running build row             |
| `surface-muted`         | `#f3f4f6`                | `charcoal-brown-800`              | Hover rows, the neutral badge, the secondary button                                   |
| `surface-active`        | `#e5e7eb`                | `charcoal-brown-700`              | Pressed and current: the current nav link, an open toggle, a hovered secondary button |
| `surface-inverse`       | `#1f2937`                | `charcoal-brown-100`              | The primary button: a fill in the opposite scheme                                     |
| `surface-inverse-hover` | `#374151`                | `charcoal-brown-200`              | The primary button under the pointer                                                  |
| `surface-tint`          | `rgba(31, 41, 55, 0.08)` | `oklch(96.36% 0.003 106.45 / 8%)` | A translucent wash over whatever is below: the ghost button under the pointer         |
| `fg`                    | `#111827`                | `charcoal-brown-50`               | Body text, headings                                                                   |
| `fg-soft`               | `#374151`                | `charcoal-brown-200`              | Secondary text, neutral badge text, table heads, captions of a figure                 |
| `fg-muted`              | `#6b7280`                | `charcoal-brown-300`              | Captions, meta, notes, carets                                                         |
| `fg-faint`              | `#9ca3af`                | `charcoal-brown-400`              | Placeholders, disabled text, section headings of the sidebar                          |
| `fg-control`            | `#1f2937`                | `charcoal-brown-100`              | A control's own ink: the ghost button's text, the picker's caret and focus outline    |
| `fg-on-accent`          | `#ffffff`                | `charcoal-brown-950`              | Text on an accent or danger fill                                                      |
| `fg-on-inverse`         | `#f9fafb`                | `charcoal-brown-950`              | Text on surface-inverse                                                               |
| `line`                  | `#e5e7eb`                | `charcoal-brown-800`              | Borders, dividers, an unfilled progress track                                         |
| `line-subtle`           | `#f3f4f6`                | `charcoal-brown-900`              | The quietest divider: under a card header, between list rows                          |
| `line-strong`           | `#d1d5db`                | `charcoal-brown-700`              | Input, button and segmented-switch borders                                            |
| `accent`                | `#1d4ed8`                | `ocean-deep-300`                  | Links, the info tone, selection, a run under way, a filled progress step              |
| `accent-soft`           | `#eff6ff`                | `ocean-deep-950`                  | Info badge and selected-row background, a diff hunk line                              |
| `accent-line`           | `#bfdbfe`                | `ocean-deep-800`                  | Info badge border                                                                     |
| `accent-muted`          | `#93a3c8`                | `ocean-deep-600`                  | A progress step past its expected duration: quieter than accent                       |
| `focus-ring`            | `#3b82f6`                | `ocean-deep-400`                  | Focus outline                                                                         |
| `danger`                | `#b91c1c`                | `cinnabar-300`                    | Failure text and marks, the danger tone, the queued-builds count                      |
| `danger-soft`           | `#fef2f2`                | `cinnabar-950`                    | Danger badge background, a removed diff line                                          |
| `danger-line`           | `#fecaca`                | `cinnabar-800`                    | Danger badge border                                                                   |
| `danger-strong`         | `#991b1b`                | `cinnabar-200`                    | Text of a removed diff line, on danger-soft                                           |
| `warning`               | `#b45309`                | `sunflower-gold-400`              | Warning text and marks, the warning tone                                              |
| `warning-soft`          | `#fffbeb`                | `sunflower-gold-950`              | Warning badge and notice background                                                   |
| `warning-line`          | `#fde68a`                | `sunflower-gold-800`              | Warning badge and notice border                                                       |
| `warning-strong`        | `#92400e`                | `sunflower-gold-200`              | Text of a warning notice, on warning-soft                                             |
| `warning-fill`          | `#d97706`                | `sunflower-gold-500`              | A shape filled with the warning colour: the busy builds bolt                          |
| `success`               | `#047857`                | `mint-leaf-400`                   | Success text and marks, the success tone                                              |
| `success-soft`          | `#ecfdf5`                | `mint-leaf-950`                   | Success badge background, an added diff line                                          |
| `success-line`          | `#a7f3d0`                | `mint-leaf-800`                   | Success badge border                                                                  |
| `success-strong`        | `#065f46`                | `mint-leaf-200`                   | Text of an added diff line, on success-soft                                           |
| `special`               | `#6d28d9`                | `oklch(81.1% 0.111 293.571)`      | The highlight tone: a thing singled out as ready or planned                           |
| `special-soft`          | `#f5f3ff`                | `oklch(28.3% 0.141 291.089)`      | Highlight badge background                                                            |
| `special-line`          | `#ddd6fe`                | `oklch(43.2% 0.232 292.759)`      | Highlight badge border                                                                |
| `code-keyword`          | `#7c3aed`                | `oklch(81.1% 0.111 293.571)`      | Code excerpts: keywords                                                               |
| `code-string`           | `#047857`                | `mint-leaf-300`                   | Code excerpts: string literals                                                        |
| `code-number`           | `#b45309`                | `sunflower-gold-300`              | Code excerpts: number literals                                                        |
| `code-annotation`       | `#be185d`                | `oklch(82.3% 0.12 346.018)`       | Code excerpts: annotations and decorators                                             |
| `code-type`             | `#1d4ed8`                | `ocean-deep-300`                  | Code excerpts: type names                                                             |
| `code-punctuation`      | `#4b5563`                | `charcoal-brown-300`              | Code excerpts: punctuation                                                            |
| `shadow`                | `rgb(17 24 39 / 12%)`    | `oklch(0% 0 0 / 50%)`             | Popover and panel shadows                                                             |
| `shadow-near`           | `rgba(0, 0, 0, 0.12)`    | `oklch(0% 0 0 / 50%)`             | An elevated card's tight shadow                                                       |
| `shadow-far`            | `rgba(0, 0, 0, 0.08)`    | `oklch(0% 0 0 / 35%)`             | An elevated card's wide shadow                                                        |

## Release reports

A release request's QA run submits structured **reports** to qits-ci — `test-results`,
`coverage`, `contracts`, `entity-changes` and `screenshots` today, more kinds later — and `<qits-run-reports>` is the one area both pages draw them
in. It is the second component here that reads for itself, on the bolt's terms: qits-ci's own origin
(`QitsAppLinks.apiOrigin('qits-ci')`), after the navigation has said where that is, signed in with
the bearer the app's `qitsBearerInterceptor` adds. `QitsReportsClient` is the whole of that door — the summaries, one report, the
baseline, and the baseline's reports of a kind — and a story or a spec replaces it with a literal.

```ts
providers: [provideQitsStandardReportKinds()]; // test-results, coverage, contracts, entity-changes, screenshots v1
```

```html
<qits-run-reports [runId]="qaRunId()" />
```

**A kind is a registration, not a change here.** `QITS_REPORT_KINDS` is a multi token;
`provideQitsReportKind({ kind, versions, title, component })` adds one, and the area renders that
component through `NgComponentOutlet` with three inputs — `report`, `baseline` (the baseline run's
report of the same kind, or null) and `context` (`runId`, `commitSha`, `baseline`, `ciOrigin`). The
last registration listing the payload's version wins, so an application can override a standard
view.

- The summaries are read when `runId` changes and only then: a host re-binding the same id every
  poll costs nothing. The host calls `reload()` when the run finishes.
- A section's payload and baseline are read when it opens, never before.
- A kind or version with no view shows its highlights and says so; no reports is "Not reported."; a
  failed read is one muted line. A report never breaks the page it is on.

The test-results view leaves qits-755 its seam twice: the `failureOpened` output (the failure's
`coordinates`) for a host drawing the view itself, and `QITS_TEST_FAILURE_PREVIEW`, a component
drawn inside every opened failure with `coordinates` and `context`, for inside the area, where no
host can bind an output.

The contracts view (qits-759) computes what is new in the browser: `contractChanges(report,
baseline)` is a pure function with the CLI's identity rules — a state by name, a pair by role,
consumer and provider, an interaction by pair, description and sorted state names, "changed" by
`contentHash` — and a side either report did not read is never compared. Its spec asserts the CLI's
own shared fixture (`src/lib/fixtures/contracts/diff/`, copied verbatim), so the two cannot drift.

The entity-changes view (qits-760) draws the CLI's semantic diff of `docs/database/*.md` as it
arrives — per unit a status chip, the tables, columns and relations added, removed and changed,
and the diagrams through `QitsMermaidDiagram`: a Before / After switch for a CHANGED unit, After
only for ADDED and CURRENT (no baseline: the first diagram), Before only for REMOVED, and an
UNCHANGED unit collapsed. A consumer that wants those diagrams drawn adds `provideQitsMermaid()`
from `@qits/ui-components/mermaid` to its app config — see _The mermaid loader:
`@qits/ui-components/mermaid`_; without it, and on any other load failure, a diagram shows its
definition as text instead.

The screenshots view (qits-762) is where a reviewer accepts a visual change: the committed
screenshot baselines the fold adds, changes and removes against the baseline tag, grouped by spec,
with a banner when the renderer fingerprint moved. Rows are collapsed and **no image is read until
one is opened** — a real change lists a hundred. An open row reads its bytes through
`QitsRepositoryRawClient`, qits-githost's raw door on its own origin (found by its host, `appAt('githost')`,
the bearer, the last 40 answers kept), at the baseline's commit and at the fold. A changed
screenshot is shown side by side, as a Diff (the after image dimmed, differing pixels in a solid
accent) or as an Onion with an opacity slider; `diffScreenshots(before, after)` is the pure pixel
comparison behind the count, exact RGBA over the union of both sizes, and decoding goes through
`QITS_IMAGE_DECODER` so a spec replaces it. Object URLs are revoked when a row closes and when the
view goes. `provideQitsScreenshotsReportKind()` registers it alone.

## A diff is rendered, never fetched

`QitsDiffViewer` takes the patch text as an input. It is a port of qits-githost-frontend's own
viewer, which injected the API client and read `…/commits/{sha}/diff` for itself — and that is
exactly the one thing the extraction had to invert. Two callers want these rows now: a commit page,
and a release request's Changes tab whose patch comes from `…/release-requests/{id}/changes/diff`
and is cached per fold. A self-fetching child could serve neither without knowing about both, so
each caller keeps its own read and hands the text down.

```html
<qits-diff-viewer [path]="path()" [patch]="patch()" />
```

An **empty patch is an answer, not a failure**, and has three causes: git emits none for a binary
change, none for a pure rename, and the service declines to send one too large to be worth
rendering. All three land on the same sentence rather than a blank pane.

`QitsChangeTree` beside it draws the change set. **Single-child directory chains fold into one
row**: `components/qits-projects/qits-projects-service/pom.xml` is two rows, not four, which is
what makes a wrapper release request — where every path has that shape — readable at a glance. The
fold lives in `change-tree-model.ts` as pure functions over the entries, so it is tested as
arithmetic rather than through a DOM. A directory click folds a row shut and **never** moves the
selection: that is navigation, not a choice of file. The list stays flat with `aria-level`, because
a recursive component would nest one host element per level and make `aria-level` a lie about the
DOM.

`busy` is separate from `disabled` on purpose: both stop a press, but only `busy` sets
`aria-busy`, so a host can say "working…" without also claiming the action is unavailable. Tones
are semantic names rather than colours, which keeps a restyle of the whole system inside this
repository.

In `QitsPicker` the list **is** the empty state: with nothing chosen the options stand open in the
flow of the page, and choosing one collapses them into the bar above beside a clear button that
puts them back. There is no closed-and-empty state, so nobody has to open anything to see what
they can pick. A rail down the left of the bar and the rows carries a caret: half opacity where
the pointer or the arrow keys are resting, full opacity once the choice is locked into the bar.

```ts
type Env = { id: string };
const environments: QitsPickerOption<Env>[] = [
  { value: { id: 'dev' }, label: 'Development' },
  { value: { id: 'prod' }, label: 'Production' },
];
```

```html
<qits-picker [options]="environments" [(value)]="env" [compareWith]="sameId" />
```

`value` is a `model`, so `[(value)]` binds both ways and `(valueChange)` alone is the output —
`T | undefined`, the second half meaning cleared. Values are matched with `Object.is` unless
`compareWith` says otherwise, which is what objects that crossed a serialisation boundary need. A
`value` matching no option shows the list, because the component cannot render a label it was not
given. The rows follow the ARIA listbox pattern: the list is one tab stop, arrows and `Home`/`End`
move the caret, `Enter` picks.

## The URL is the single source of truth

Every service on this platform is its own host, and every SPA under it shares one grammar:

    https://<app>.<env>.<domain>/<projectSlug>/<component>/<repoName>/…  a repository
    https://<app>.<env>.<domain>/<projectSlug>/<category>/<repoName>/…   the same, before components
    https://<app>.<env>.<domain>/<projectSlug>/…                         a project
    https://<app>.<env>.<domain>/…                                       the platform

The middle segment is the repository's **component** — the technical unit `qits-ci`, which its
service, its frontend and its daemon all belong to. A repository the platform has not given one
keeps spelling its archetype category there; the seven are `services daemons libs apps frontends
cli images`. Both forms resolve, and `QitsScope` carries the segment as `group` either way, with
`category` set as well where it spells one of the seven. `apps` and `frontends` are neighbours and
are not the same thing: an **app** is a standalone web application — its own server, its own image,
its own deployment — where a **frontend** is a microfrontend a service carries inside its image.

```ts
parseScope('/qits/services/qits-ci-service/runs/1'); // { project, group: 'services', category: 'services', repository: 'qits-ci-service' }
parseScope('/traces'); //                           {} — an application's own page
parseScope('/qits/epics/1', knownSlugs); //         { project: 'qits' } — the platform has that slug
parseScope('/qits/qits-ci/qits-ci-service', knownSlugs, knownComponents);
//                                                  { project: 'qits', group: 'qits-ci', repository: 'qits-ci-service' }
```

**Nothing is a project or a group until the URL proves it.** The seven categories are compiled in, so
the archetype form reads before any list has answered. Everything else takes a list: `knownSlugs` —
the project list the chrome loaded — proves segment one, and `knownComponents` — the components of
that project's repositories — proves segment two, because component names are an **open** set only
the platform knows. So a component address _settles_, exactly as the project form always has: until
the repository list answers, `/qits/qits-ci/qits-ci-service` is the project alone, and the project
it names never changes. That rule is what lets every SPA keep its own top-level routes, and what
keeps `/qits/epics/1` an application's page inside a project rather than a repository `1` in a
component `epics`. A project is never a category either, so `/services` stays this app's own page —
and qits-projects refuses a slug that spells a category or a routed segment, so the two vocabularies
cannot collide from the other side.

`scopePath(scope)` gives the directory form (`/`, `/qits/`, `/qits/qits-ci/qits-ci-service/`) and
`scopeCommands(scope)` the same prefix as router commands, for an in-app absolute link:

```ts
router.navigate([...scopeCommands(scope()), 'runs', id]);
```

Both are pure functions of a `QitsScope`, so a route guard, a spec and the chrome answer the same
question the same way. Both read `group` first and `category` after it — `scopeGroup(scope)` is
that rule in one place — so a link built from `{ project, category, repository }` before components
existed still spells the address it always did.

## The three reads

```ts
bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    provideQitsNavigation(), //   GET /main-navigation        — what the platform serves
    provideQitsProjects(), //     GET /projects/api/projects  — and its repositories, per project
    provideQitsScope('repository'), // the address, as this application routes it
  ],
});
```

None of the three is relative to the SPA's base href, deliberately unlike the platform's
`api/config.json` convention of a SPA reading from its own backend: a SPA asking its own backend
would be asking a service that knows what it does and nothing about what is deployed beside it.
`/main-navigation` is asked of the SPA's own host, which the edge answers on every vhost. The
projects reads go to **qits-projects' own origin** — the edge routes an application's paths on its
own host only — which the navigation states as `applications.qits-projects.origin`
(`QitsAppLinks.apiOrigin`, below). They wait for the navigation to answer, and go through the app's
`HttpClient`, whose `qitsBearerInterceptor` signs them with the bearer; where the navigation names no origin they fall back to the bare
same-origin path, which is what an edge that predates the field still routes.

**`provideQitsNavigation()`** issues one `GET /main-navigation` for the life of the application. The
edge answers with slots — one entry per application, filed under where it belongs in the chrome:

```json
{
  "environment": "dev",
  "origin": "https://dev.example.com",
  "projectOrigin": "https://dev.example.com",
  "slots": {
    "system": [
      {
        "app": "qits-projects",
        "label": "Overview",
        "host": "projects",
        "path": "/projects",
        "origin": "https://projects.dev.example.com",
        "position": 1
      }
    ],
    "platform": [
      {
        "app": "qits-platform-events",
        "label": "Events",
        "host": "events",
        "path": "/events",
        "origin": "https://events.dev.example.com",
        "position": 1
      }
    ],
    "project.detail": [
      {
        "app": "qits-workspaces",
        "label": "Workspaces",
        "host": "workspaces",
        "path": "/workspaces",
        "origin": "https://workspaces.dev.example.com",
        "position": 1
      }
    ],
    "services.details": [
      {
        "app": "qits-ci",
        "label": "CI",
        "host": null,
        "path": "/ci",
        "origin": "https://dev.example.com",
        "position": 2
      }
    ]
  },
  "applications": {
    "qits-projects": {
      "apiDocs": "/projects/q/swagger-ui",
      "origin": "https://projects.dev.example.com"
    }
  }
}
```

Every entry carries both `host` and `path`, and the last one above is an application the platform
does not serve on a host of its own yet: `host: null`, the environment origin, and `/ci` as the
segment it answers on there. `HttpNavigationSource` normalises the payload into a `QitsNavTree`:
every slot flattened into one list sorted by position then label, each entry carrying its slot and
its path prefix, plus the environment origin. `projectOrigin` rides beside `origin` and is carried
through untouched as `tree.projectOrigin`: the same origin with the environment label **always**
spelled out, where `origin` on the default environment is the bare apex. An application that builds
a per-project host prefixes its own name onto it; nothing here composes anything from it, and an
edge that does not serve it leaves the field `undefined` rather than having a frontend work the
label out from the apex. An edge that predates slots answers the flat `{"links":[…]}` shape instead,
and the tree carries it as `legacy` — set **only** when no slots were served, because the two are
exclusive: `legacy` means "this platform cannot tell me its shape", and the sidebar then draws the
flat list it always drew.

`applications` carries facts about an application rather than placements of it: `apiDocs`, the path
of its browsable API document, `origin`, where it answers, and `exposure` — normalised into
`tree.apiDocs`, `tree.origins` (no trailing slash) and `tree.exposures`. `exposure` is present only
as `"private"`, on an application served solely through the network-access tunnel: the public edge
lists such an application, with its origin, only to a signed-in caller, and every public entry
carries no key (qits-2061). A private entry's origin lands in `tree.origins` like any other.

`provideQitsNavigationTree(payload)` and `provideQitsNavigationLinks([…])` answer the same contract
from a literal — specs, stories, an `ng serve` with no platform in front of it. Nothing is fetched,
so there is no request to flush and no pending task to wait on.

**`provideQitsProjects()`** issues one `GET /projects/api/projects` and installs
`QITS_REPOSITORIES` beside it: the repositories of whatever project is in scope, one `GET
/projects/api/projects/{id}/repositories` per project and none at all while none is open. Leaving a
project cancels a read still in flight. Each row carries its `component` where qits-projects records
one — that is what the sidebar groups by and what the address spells — and its archetype, mapped
through a table copied here rather than imported: `SERVICE`→`services`, `DAEMON`→`daemons`,
`LIBRARY`→`libs`, `APP`→`apps`, `FRONTEND`→`frontends`, `CLI`→`cli`, `IMAGE`→`images`. This library
depends on no
qits module, so an archetype it does not know maps to nothing, and a repository with **neither** a
component nor a known archetype is left out of the groups rather than filed under a guess.
`provideQitsProjectList([…])` and `provideQitsRepositoryList([…], wrapperId)` are the literal forms.

**`provideQitsScope(routing)`** installs `UrlScope`, which reads the address and nothing else — no
storage, deliberately. A remembered pick would make the same URL render differently for two people
and would silently re-scope a page opened from a bookmark. `routing` says how deep this
application's own addresses go:

| `routing`      | the applications                                | what a pick does                 |
| -------------- | ----------------------------------------------- | -------------------------------- |
| `'repository'` | ci, docs, artifacts, configuration, workspaces  | goes to `/<slug>` on this host   |
| `'project'`    | events, deployments, observability, maintenance | goes to `/<slug>` on this host   |
| `'system'`     | mirror, orchestrator, system, githost           | **leaves** for the projects host |

A system app is about the platform rather than about a project, so `/<slug>/` is not an address it
serves; leaving is the honest answer to a pick it cannot act on itself. The router's form carries
**no trailing slash**: `DefaultUrlSerializer` reads `/qits/` as `qits` plus an empty segment, which
matches no `:project` route and lands every pick on the application's `**`. A full-document href
keeps its slash — there the browser asks for the path and `Location` normalises it away before
anything is matched — so `scopePath` and `href` are unaffected. There is deliberately no
setter that only remembers: `select` navigates, so the URL stays the single statement of what is on
screen and the back button cannot disagree with the pill.

The scope also resolves what the API needs: `projectId()` maps the slug through the project list,
`repositoryId()` maps the repository name through the repository list. URLs name slugs, services
resolve ids, and this is where the two meet.

## Linking to another application

```ts
const appLinks = inject(QitsAppLinks); // providedIn: 'root'

appLinks.href('qits-ci', '', scope()); //            https://ci.dev.example.com/qits/qits-ci/qits-ci-service/
appLinks.href('qits-ci', 'runs/7', { project }); //  https://ci.dev.example.com/qits/runs/7
appLinks.href('qits-artifacts', 'images', scope()); // https://dev.example.com/artifacts/images
appLinks.origin('qits-artifacts'); //                undefined — no host of its own yet
appLinks.environmentOrigin(); //                     https://dev.example.com — clone URLs live here
```

### Calling another application's API

The edge routes an application's paths on **its own host only**, so a call to another application's
API goes to that application's origin, as `applications.<app>.origin` of the navigation states it.
No SPA composes a hostname.

```ts
appLinks.apiOrigin('qits-projects'); //  'https://projects.dev.example.com', '' or undefined
appLinks.apiUrl('qits-projects', '/projects/api/projects'); // the same, joined to a path
await appLinks.whenApiUrl('qits-projects', '/projects/api/projects'); // waits for the navigation
```

| `apiOrigin(app)` | means                                                                 | the caller                       |
| ---------------- | --------------------------------------------------------------------- | -------------------------------- |
| `undefined`      | the navigation has not answered yet                                   | **waits**                        |
| an origin        | the application's own, no trailing slash                              | calls it, with the bearer        |
| `''`             | answered (or failed) with no origin for it, or no navigation provided | calls the bare path, same-origin |

`apiOrigin`/`apiUrl` read a signal, so inside a `computed` or `effect` they re-run when the answer
lands; `whenApiOrigin(app)`/`whenApiUrl(app, path)` are the promise forms, resolving at once when the
navigation has already answered and never rejecting. A cross-origin call is signed in with the
bearer, never the session cookie, which the edge no longer turns into an identity (qits-1373):
`HttpClient` through `qitsBearerInterceptor`, `QitsBearerFetch.fetch(url)` for a raw `fetch`, and
`QITS_EVENT_SOURCE` for a stream, all from `@qits/angular`'s `provideQitsBearerSignIn`. The hosted entry's origin is deliberately **not**
a fallback: an edge too old to serve `applications.<app>.origin` is also too old to answer the CORS
request such a call would be. `origin(app)` and `apiDocsUrl(app)` prefer the declared origin too,
so an application with no navigation entry still has its own address.

### Private applications

An application with `"exposure": "private"` answers only through the network-access tunnel, so its
origin is real but a browser off the tunnel cannot reach it — the public edge answers it with a 404.

```ts
appLinks.exposure('qits-stt'); // 'private', 'public' or undefined
await appLinks.reachable('qits-stt', '/stt/q/health/ready'); // true or false, never rejects
QITS_PRIVATE_APP_HINT; // the sentence to show when it is false
```

| `exposure(app)` | means                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `undefined`     | the navigation has not answered yet (the moment `apiOrigin` says `undefined`)                   |
| `'private'`     | listed with `exposure: "private"`                                                               |
| `'public'`      | anything else: listed without the key, not listed at all, a failed navigation, or none provided |

`reachable(app, probePath)` waits for the navigation like `whenApiUrl`, then resolves `true` at once
for an application that is not private — no request. For a private one it issues one `GET
<origin><probePath>` through `HttpClient` with `withCredentials: true` (the session cookie rides
cross-origin; the app's bearer interceptor adds its bearer as for any platform call) and resolves
`true` only for a 2xx inside 5 seconds: a network error, a CORS refusal, the public edge's 404, any
other status, a private application with no origin, or no answer in time are all `false`. It never
rejects, and the promise is kept per application and path for the life of the page, so every caller
shares one probe. Pick a probe path that answers 2xx without side effects — a health endpoint.

`QITS_PRIVATE_APP_HINT` is the one sentence every SPA shows where `reachable` said `false`: it names
`qits network-access up` and the proxy auto-config URL `http://127.0.0.1:47813/proxy.pac`.

The probe is not a library pact block: `QitsAppLinks` is no calling symbol of
`@qits/ui-components/testing`, so the pact guard neither requires nor writes a row for it, and the
signed-in navigation that carries `exposure` has no golden-master row either.

`href` is the origin from the navigation, the scope path, then the path. An application the platform
does **not** serve on a host of its own is reached at its own segment — the `path` every entry
carries — under the environment origin, and the **scope is dropped** there: such an application has
no scoped address, and spelling one would produce a URL that 404s. Only an application the platform
names in no entry at all has no address here, and `href` says so with `undefined` rather than
inventing one; `legacyFallback` is a caller's segment for exactly that case, and an entry's own path
wins over it, being the platform's live statement rather than a guess frozen at release time.

`entries(slot)` reads one slot, and `isCurrent(entry, scope)` says whether an entry is the page on
screen — **host and path together**. The host alone would mark every entry of an application current
wherever the reader is inside it; the path alone would mark the ci entry current on the docs host,
because both spell the same repository path. An application with no host of its own is asked the
same question in its own terms: current where the reader is on the environment origin, under its
segment. `QITS_BROWSER_ORIGIN` is the seam a spec replaces to
say "we are on the ci host"; its factory reads the document, so a server render has an answer too.

## The layout

`QitsMainLayout` is the one component with a peer beyond `@angular/core` and `@angular/common`: it
renders a `<router-outlet />`, so `@angular/router` is a peer too. Mount it as the root _route_
component, never as a tag around your content —

```ts
export const routes: Routes = [{ path: '', component: QitsMainLayout, children: [/* the app */] }];
```

— and the chrome survives navigation while only the outlet changes. Its breakpoint is CSS, not a
media query in TypeScript: a persistent sidebar from 768px up, a burger in the top bar below it,
and the burger is the only state the component keeps.

The sidebar, top to bottom, is what the three reads make possible:

- **the project picker** in the top-left slot, its value the project slug;
- **Project**, when a project is in scope — the project's own page on qits-projects, with "Project
  setup" and the `project.detail` entries under it;
- **one group per component that has repositories** — `qits-ci`, `qits-projects` — in name order,
  and after them the archetype categories that still hold something — SERVICES, DAEMONS, LIBS,
  APPS, FRONTENDS, CLI, IMAGES, in that order. One row per repository, ordered by name and blind to
  case,
  and under the repository **in scope** the `<category>.details` entries of that repository's own
  archetype: the slots say which _kinds_ of repository an application has something to say about,
  which is a different question from which component it is part of. Only the repository in scope
  opens: a tree that opened every repository would be as long as the project is big and would say
  nothing about where the reader is;
- **PLATFORM**, the `platform` entries, hidden while no project is in scope, because the group is
  about one;
- **SYSTEM**, the `system` entries, which are about the platform itself.

At most one row is marked current, and it is the most specific: the rows are built deepest-first and
the first current one wins. Two rows claiming the page would be two answers to "where am I", and the
sub-menu would have two places to go.

**One application may hold several entries in one slot** — `Workspaces` and `Editor` under the
Project node, the second one opening the same app's `editor` view. The platform files an entry under
its slot and its label, so that is what names a row here as well: keying a row by the application
alone would give two rows one `@for … track` key (NG0955) and one place for the sub-menu. Between
two such rows the **longest matching subpath** is the page — `isCurrent` asks whether the reader is
_inside_ an entry's view, which is a prefix test, so on `/qits/editor` the subpath-less sibling
answers yes as well and would otherwise take the highlight by sitting first.

The links leave the SPA on purpose. Each destination is its own Angular application on its own host,
so they are plain `<a href>` full-document navigations — `routerLink` would look right and go
nowhere. That holds for the repository rows too: they address qits-projects, not this app.

Four states, and no compiled-in list behind any of them:

- **waiting** — no rows, and `aria-busy` on the `<nav>`;
- **answered** — the tree above, or the flat list for a legacy answer;
- **stranded** (empty answer, request failed, or no provider at all) — one link to `/` under a
  "Navigation unavailable" line. `/` is the platform's own root rather than a registry entry, so it
  is the one destination that cannot go stale;
- **repositories still coming** — "Loading repositories…" where the groups will be, and a spoken
  alert where that read failed.

A fallback list compiled in here would put back the drift this replaced _and hide it_: the chrome
would sometimes show what the platform serves and sometimes a guess frozen at release time, with
nothing on screen telling them apart. Nothing is guessed for an application without a host of its
own either — the platform states its segment as the entry's `path`, so it is drawn in its slot at
`<environment origin><path>/`. Under a repository such a row is drawn but never marked current: the
link goes to that application's front page, which says nothing about the repository on screen.

`[links]` is an explicit override in the flat shape. A **non-empty** list wins outright and the
source is not consulted, which is what lets a story or a spec render the real chrome with no
provider anywhere. Empty — the default — means "ask".

Both halves of the picker are required. With a list but no scope the slot keeps the wordmark: a
control that can neither say what is open nor act on a pick is worse in the most prominent place in
the chrome than the name it would have replaced. An app that provides neither is unchanged.

### The sub-menu

An application can hang its own menu under its own row: a documentation tree, a version picker.
Declare it **in the app shell, beside the `<router-outlet />`** —

```html
<ng-template qitsNavSubmenu><app-doc-tree /></ng-template> <router-outlet />
```

— and never inside a page. Getting that wrong is silent: a page's declaration is destroyed and
rebuilt on every navigation, so the panel would lose its scroll position and every open group on
each hop, in a menu that did not itself change. The layout renders it in a bare block and styles
nothing inside it, and the content keeps the shell's style scope, because view encapsulation
follows where a node is declared rather than where it is inserted. Where no row is this application
— the platform does not serve it yet, a bare `ng serve` — the sub-menu goes to the foot of the
navigation instead of nowhere.

### The pending-builds bolt

Beside the picker, a lightning bolt: what qits-ci has in hand right now, from any page of any
application. `provideQitsBuilds()` is what puts it there — no provider, no bolt, exactly as no
project source means no picker.

```ts
bootstrapApplication(App, {
  providers: [provideHttpClient(), provideRouter(routes), provideQitsBuilds()],
});
```

```json
{
  "runs": [
    {
      "id": "…",
      "repoName": "qits-ci-service",
      "branch": "release/7f3c2a",
      "status": "RUNNING",
      "configPath": ".config/qits/ci-event-release-request.yml",
      "commitSha": "18f7422",
      "createdAt": "2026-09-07T11:58:00Z",
      "startedAt": "2026-09-07T11:59:00Z",
      "expectedStepDurationsMillis": [12000, 95000, 60000, 25000]
    }
  ]
}
```

`GET /ci/api/runs/active` on **qits-ci's own origin** (`apiOrigin('qits-ci')`), signed in with the
bearer by the app's `qitsBearerInterceptor`; nothing is read, opened or timed before the navigation has answered,
and no origin is compiled in here. **That listing is the single
source of truth** and the only thing ever drawn; everything below is about when to read it again.

**The count stays current while the panel is shut**, because the bolt says something on a page
nobody has clicked. It is not a closed-state poll: the listing is read once as the chrome is built,
and after that whenever the platform says something happened —

    GET /events/api/stream?names=BuildStatusChanged,BuildSuccessful,BuildFailed

a stream on **qits-events' own origin** (`apiOrigin('qits-events')`), opened through
`QITS_EVENT_SOURCE`, which defaults to `@qits/angular`'s: under `provideQitsBearerSignIn` a
`FetchEventSource` with the bearer, otherwise the browser's `EventSource`. `@qits/angular` is
imported by the main entry (for this and for `<qits-work-ref>`'s `QitsExit`) but declared nowhere in this package's manifest — every consuming app
depends on it directly, and a declared peer is what broke their bumps once (qits-1284). `BuildStatusChanged` fires on every transition of a run's status — queued, started, and
each terminal state — so both edges of the active listing are announced. A frame carries **nothing
this library reads**: it means only "go and look", and a burst of them is coalesced into one read
(250ms). Every connect re-reads, **reconnects included** — the stream is live-only, with no replay,
no offset and no catch-up, so a stream that dropped and came back has missed everything in between
and the listing is the only road back.

**Where the stream cannot be held, degrade rather than disappear.** An edge that will not pass it, a
browser that keeps failing, a session without the roles (`qits:admin`/`qits:system`, the same wall
`/ci/api/runs/active` already stands behind), or no `EventSource` at all on a server render: after
two consecutive failures the stream is given up for good and a slow interval takes over
(`QITS_BUILDS_FALLBACK_INTERVAL_MS`, 30s). Same listing, same drawing, later answers.
`provideQitsBuilds({ eventSource: null })` opts out of the stream up front and lands on the same
path; `streamUrl`, `fallbackIntervalMs` and a fake `eventSource` are all overridable.

**The open panel keeps its own cadence on top of that**: opening reads at once and again every five
seconds, because a reader watching a run move wants it moving. Closing drops back to keeping the
count current quietly — it does **not** stop, and it does not forget, since forgetting would blank
the bolt at the moment the reader stopped looking at the panel and started relying on the bolt.
Nothing ticks behind a shut panel. It closes on Escape — handing the focus back to the bolt — and on
a click outside itself.

**The bolt itself says four things, in colour, in a number and in words.**

| state              | the bolt                              | the badge | `aria-label`                          |
| ------------------ | ------------------------------------- | --------- | ------------------------------------- |
| something building | amber `#d97706`                       | the queue | `Pending builds: 3 running, 2 queued` |
| nothing building   | the button's grey `#6b7280`           | none      | `Pending builds: none`                |
| the read failed    | hollow — `fill: none`, stroked, faded | none      | `Pending builds: unavailable`         |
| nothing yet        | the resting grey, quietly             | none      | `Pending builds: checking`            |

_Pending_ is the active listing being non-empty — there is no threshold and no status to consult.
The amber is the **bolt's own** fill rather than a fourth colour on the button, because hovering a
busy bolt would otherwise repaint it and quietly un-say the thing it exists to say. A failed read is
drawn as visibly _unanswered_ rather than grey, so that grey keeps meaning "we asked, and nothing is
building"; and "checking" is allowed to look like rest but is never reported as idle, since the
label is the only channel a screen reader has — neither the fill nor the badge is announced.

**The badge is the queue**, a small red dot at the bolt's bottom-left (the wrapper is already
`position: relative`, so it needs no structure of its own; it is `aria-hidden` and click-through).
It counts the runs that have **not started** — `status !== 'RUNNING'`, never `status === 'QUEUED'`,
because the status is carried through as qits-ci said it and a word this library has not heard of is
still a build nobody is building yet. Zero draws **nothing at all**, rather than a dot reading `0`;
past nine it reads `9+`, because a wider dot would move the bolt and everything beside it in the bar.

Each row is four facts: the repository, the status, the branch, and the pipeline file's **name**
(`ci-event-release-request.yml`), since every run on this platform shares the directories in front of
it. A
`RUNNING` run carries the info tone and a rail down its left; anything else is neutral, so the two
are told apart by more than a colour. The status word is whatever qits-ci said, upper-cased and
never narrowed: a state this library does not know is still a pending build.

**The row is the way into the run.** It links to `runs/<id>` on the ci host, at the scope path the
reader came in through — `QitsAppLinks.href('qits-ci', …)`, a full-document navigation, because
qits-ci is another application on a host of its own. A platform that names no ci host gives no
honest address, and the row is then the same four facts as text rather than a link to nowhere.

**And, where qits-ci predicted one, the run's shape — per step, and boundary-true.** Under the facts
sits `QitsStepProgress`, this library's own segmented track, with `expectedStepDurationsMillis` for
the widths and the run's real step timings for the fills:

    [---____] 90s / 250s   [____] 200s

One bubble per **planned** step of the pipeline. A bubble's width is that step's share of the
expected total, with a small seam at every boundary — two steps of 10s and 90s are 9%, a 1% seam,
90%, the seam carved out of the step _before_ it so the last step keeps its whole share. A bubble's
**fill is that step's own elapsed against that step's own expected**, and **a bubble does not begin
to fill until its step has actually started**: a step that overruns fills its own bubble, shifts to
a quieter tone and stops there, never consuming the next one's. Beside each bubble, `<actual> /
<expected>` for a step that has started and just `<expected>` for one that has not.

That per-step rule is the change. The bar used to draw the seams at each step's predicted share and
then fill the _whole track_ from wall-clock elapsed against the predicted _total_, which is exactly
backwards from what a segmented bar appears to promise: a step that overran eclipsed the following
seams, and a step that finished early left the next segment filling before that step had started.
The seams were real boundaries of a prediction, drawn as if they were boundaries of the build.
Nothing new is measured to fix it — every number comes from the p95 array and step timestamps that
already exist — and the same component is what qits-ci-frontend draws, so there is one copy of this
arithmetic rather than two.

The track ticks off a **local** clock, once a second, and **only while a step is in flight**:
`now - startedAt` is a subtraction, and polling qits-ci to learn what a subtraction knows would turn
a panel somebody left open into traffic. A run that is entirely finished or entirely unstarted does
not tick at all.

Beside the track, what the run as a whole has **actually** taken — since `startedAt` for one under
way, since `createdAt` for one still waiting, rendered `41s` / `4m 12s` / `1h 04m` exactly as
qits-ci's own run page renders it. That is a different fact from the per-step numbers and is the
layout's own, on the panel's clock, while the panel is open and never otherwise.

The listing carries `steps` (each with its `stepIndex` and its two instants, the step's **output
omitted**) and `live` (the step in flight, which is in no persisted entry yet) for this. A timing is
matched to its predicted step **by `stepIndex`, never by array position**: qits-ci persists a step
as it ends, so mid-run the array is shorter than the pipeline and its indices are not list
positions.

Every one of these fields is optional on the wire and stays so. A run that carries no prediction —
an older qits-ci, a pipeline nobody has measured yet — is drawn exactly as every row was before
there was a bar to draw, and a prediction with one unusable entry is dropped whole, because the
widths are proportions of one another and a wrong shape is worse than no shape. A run that carries
a prediction but **no step timings** — an older qits-ci answering the widened listing's shape
without its new fields — draws a track of empty bubbles showing only the expectations. That is the
honest reading of "we know the shape and nothing about where it has got to", and it is strictly
better than the old bar, which filled against a total it could not place on any particular step.

An empty queue says "Nothing building.", a read still in flight "Checking…", and a `/ci` that could
not be reached one quiet line — "Builds unavailable." — inside the panel. That last one is the
ordinary case on a host where the edge routes no `/ci` at all, and it is why the failure is a hollow
bolt and a sentence in a popover rather than anything the layout around it notices.
`provideQitsBuildList([…])` answers the same contract from a literal, with nothing fetched, nothing
polled and no stream opened.

## Work references

```html
<span class="message truncate"
  ><qits-commit-message [message]="commit.subject" [project]="slug()"
/></span>
```

Every commit view draws subjects that name work items — `feat(qits-1897): …` — and
`<qits-commit-message>` turns each id of `project` in one into a `<qits-work-ref>`. An id is
`<slug>-<digits>` for **that slug only** (escaped, case-sensitive) and a whole word: nothing of
`[A-Za-z0-9_-]` before the slug, nothing of `[A-Za-z0-9_]` after the digits, so `fooqits-1`,
`qits-1897x` and `qits-ci-service` stay text and `qits-1897-followup` names `qits-1897`.
`qitsCommitMessageRuns(message, project)` is the tokeniser, as a pure function. Text is
interpolated, never `innerHTML`, and the host is `display: inline` with no wrapper around a run, so
it drops into an existing message span.

**HTML already rendered** — markdown bound to `[innerHTML]` — gets the same references from the
`[qitsWorkRefs]` directive:

```html
<div [innerHTML]="html()" [qitsWorkRefs]="slug()" [qitsWorkRefsHtml]="html()"></div>
```

After each render it walks the element's text nodes and splits every one naming an id (the same
tokeniser) into text nodes and `<qits-work-ref>` hosts — DOM, never markup. Text in `<code>` and
`<pre>` is linked and keeps the code font; text in an `<a>` is not, so a markdown link stays that
link, and a reference already drawn is never drawn twice. Every id of one render is registered in
the same tick, so a page of rendered comments asks once per project. `qitsWorkRefsHtml` takes the
same value as `[innerHTML]`: a new subtree is linked afresh, the old references destroyed first.
Without a project, and on the server, the HTML is left byte for byte as rendered.
`qitsLinkWorkIds(root, project, injector)` is the function under it, for a subtree drawn some other
way; it answers a disposer that destroys every reference and puts its text back.

**This is the fifth read, and the same rule as the other four**: the brief of an id in a commit
subject is something no application rendering the commit has. `QitsWorkBriefs` (root) asks
qits-projects for it — `GET /projects/api/projects/{project}/work/briefs?id=qits-1,qits-2`, the ids
comma-separated in one `id`, on qits-projects' own origin through `QitsAppLinks.whenApiUrl` and the
app's `HttpClient` — and:

- coalesces every `request(project, qualifiedId)` of one tick (a microtask, so zoneless works) into
  **one call per project**, split at `QITS_WORK_BRIEFS_MAX_IDS` (200);
- keeps every answer for the life of the application, a missing or failed id included, and never
  asks for one twice;
- asks **nothing on the server**: every id renders as plain text there, which is also the browser's
  first paint, so hydration agrees.

`request` answers a signal of `QitsWorkBriefState`: the brief, `'pending'`, or `undefined` (none to
show). `provideQitsWorkBriefs(source)` replaces the read — `(project, ids) => Promise<QitsWorkBrief[]>`
behind `QITS_WORK_BRIEF_SOURCE` — for a story, a spec, or an app that has the briefs already.

**Without a brief, a reference is the id as plain text and nothing else** — unknown, pending,
failed, server-rendered: no underline, no panel. With one it is a dotted-underlined id whose popover
(`role="tooltip"`, the id's `aria-describedby`) reads `qits-1897 · ready for dev · 3h ago` (the
`<time>` carries the instant in `datetime` and `title`) over the title.

- **Fine pointer**: hover or keyboard focus opens it, and the pointer can move onto the panel. A
  click on the id is left to the row or link around it.
- **Coarse pointer** (a `touch`/`pen` press, else `matchMedia('(pointer: coarse)')`): a tap opens it
  and is consumed — `preventDefault()` and `stopPropagation()` — so the commit link around it is not
  followed. A second tap, or a press anywhere outside, closes it; the link in the panel navigates.
- Escape closes it until the pointer or the focus comes back.

**The panel cannot be clipped by a truncating subject.** It is `position: fixed`, placed from the
id's `getBoundingClientRect()` when it opens (below, flipped above where below does not fit, kept
8px inside the window, following scroll and resize while open), and shown in the **top layer**
(`popover="manual"`) where the browser has the Popover API. `fixed` alone escapes `overflow:
hidden`; the top layer also escapes a transformed ancestor and every `z-index`. Anchor positioning
would do the placement in CSS, but is not in every browser the platform serves yet.

**The link** is `QITS_WORK_LINK`, `(project, qualifiedId) => QitsWorkLink`, one of two:

- `{ href }` — a full-document link, to another application. The default is the item's page on the
  **landing app**, the apex host that serves `/projects/<slug>/work/detail/<qualifiedId>`: the
  navigation's `applications.qits-landing.origin` (`QitsAppLinks.origin('qits-landing')`), else the
  environment origin (the apex itself on the platform), else the bare path.
- `{ exit, params }` (`QitsWorkExitLink`) — a page of the application rendering the reference: an
  exit the app declares with `@qits/angular`'s `outcomes()`, and its path params. The panel renders
  it through `QitsExit` (`@qits/angular` `>= 2026.1109.234938`): a real `href`, `data-qits-outcome`
  on the link, and a plain click that records the outcome and navigates through the router — so the
  app's outcomes check and lint see where the reference leads. `outcomes()` needs an injection
  context, so provide it with a factory; `qitsWorkExit(exit, params)` checks the params against the
  exit's path:

  ```ts
  {
    provide: QITS_WORK_LINK,
    useFactory: (): QitsWorkLinkFactory => {
      const refs = outcomes('open-work-ref', { opened: exit('projects/:slug/work/detail/:id') });
      return (slug, id) => qitsWorkExit(refs.opened, { slug, id });
    },
  }
  ```

## The mermaid loader: `@qits/ui-components/mermaid`

`QITS_MERMAID_LOADER` (used by `QitsMermaidDiagram`, and so by `QitsEntityChangesReport`'s
diagrams) names a lazy loader for mermaid, but the main entry point never imports mermaid itself
(ticket qits-1910): esbuild emits a dynamic import's whole chunk — mermaid is roughly 3.4 MB — for
every module it reaches, even one tree-shaken out of the running app, so a bare `import('mermaid')`
there put that chunk in every consumer, whether or not it ever drew a diagram. The real loader is
this secondary entry point's one export:

```ts
import { provideQitsMermaid } from '@qits/ui-components/mermaid';

providers: [provideQitsMermaid()];
```

Add it once, in the app's providers, and diagrams draw as before. Skip it and a diagram still
renders — its definition, legible as text in a `<pre>` — the same fallback as any other mermaid
load failure. A spec or story that needs a real drawn diagram provides it the same way; one that
does not can leave `QITS_MERMAID_LOADER` alone or replace it with a stub.

## Pacts of the library's calls: `@qits/ui-components/testing`

Every read above is a REST call this library makes on behalf of whichever SPA embeds it — to
qits-edge, qits-projects, qits-ci and qits-githost. The library cannot pact them itself (ticket
qits-1284): each SPA turns on a different set of features and pins its own version, and a pact
naming the library as the consumer would claim every call for every SPA. So **each consuming
frontend records them**, in one spec, through this package's secondary entry point:

```ts
// src/app/ui-components.pact.spec.ts
import { uiComponentsPact } from '@qits/ui-components/testing';
import { appConfig } from './app.config';

describe('@qits/ui-components pacts', () =>
  uiComponentsPact({ consumer: 'qits-ci-frontend', appConfig, sources: 'src/app' }));
```

`consumer` is the frontend's **repository** name. The helper boots `appConfig.providers`, counts a
feature when its token resolves or when `src/app` uses a root-provided client, runs each feature's
block through the library's real client against the provider's pact mock server, and writes one
file per provider, `pacts/<consumer>_qits-ui-components-jslib_<provider>.json`, compared with the
committed one (`QITS_GOLDEN_UPDATE=true npm test` rewrites it). Every interaction carries
`qits-via` with the `@qits/ui-components` version the frontend resolves; a bump that changes only
that label rewrites the file instead of failing. The guard fails the spec when a source uses a
calling symbol (`provideQits*`, `QitsReportsClient`, `<qits-run-reports`, …) whose calls the pacts
do not hold — a provider moved into a route, out of `appConfig`'s sight, cannot ship unpacted.

| Feature        | Turned on by                                                                                              | Provider / operations                                                      | `qits-trigger.interaction`            |
| -------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------- |
| `NAVIGATION`   | `QITS_NAVIGATION` (`provideQitsNavigation`)                                                               | qits-edge-service `getMainNavigation`                                      | `show-main-navigation`                |
| `PROJECTS`     | `QITS_PROJECTS` (`provideQitsProjects`)                                                                   | qits-projects-service `listProjects`                                       | `show-project-picker`                 |
| `REPOSITORIES` | `QITS_PROJECTS`/`QITS_REPOSITORIES`, `QitsProjectRepositoryLookup`                                        | qits-projects-service `listProjectRepositories`                            | `show-project-repositories`           |
| `ACTIVE_RUNS`  | `QITS_BUILDS` (`provideQitsBuilds`)                                                                       | qits-ci-service `listActiveRuns`                                           | `show-active-builds`                  |
| `RUN_REPORTS`  | `<qits-run-reports`, `QitsRunReports`, `QitsReportsClient` in sources                                     | qits-ci-service `listRunReports`, `getRunReport`, `listRunBaselineReports` | `show-run-reports`, `open-run-report` |
| `SOURCE_FILE`  | the code-preview failure insight (`provideQitsStandardReportKinds`)                                       | qits-githost-service `getRepositoryFile` (the file and its three 404s)     | `preview-failure-source`              |
| `RAW_FILE`     | the screenshots report kind (`provideQitsStandardReportKinds`)                                            | qits-githost-service `getRaw` (`image/png` bytes)                          | `show-screenshot`                     |
| `WORK_BRIEFS`  | `QitsWorkBriefs`, `QitsWorkRef`, `QitsCommitMessage`, `<qits-work-ref`, `<qits-commit-message` in sources | qits-projects-service `listProjectWorkBriefs`                              | `show-work-brief`                     |

A consumer adds, as devDependencies, `@pact-foundation/pact` (17.1.4) and `@qits/angular` — which
this package deliberately does not declare, not even as optional peers — and the golden-master
package of each provider it calls:
`@qits/edge-golden-masters`, `@qits/projects-golden-masters`, `@qits/ci-golden-masters`,
`@qits/githost-golden-masters`. Each block is exported on its own too (`UI_COMPONENTS_BLOCKS`), and
this repository's own spec runs every one of them against a mock server, so the rows stay checked
here; it commits no pact of its own.

## Install

`@qits/ui-components` lives in the platform's own npm repository, not on npmjs. A consumer needs
one `.npmrc` next to its `package.json` — the scope routing, nothing else:

    registry=https://mirror.qits.wohlben.eu/npm/npmjs/        # everything, through the npmjs cache
    @qits:registry=https://registry.qits.wohlben.eu/artifacts/npm/npm/ # ours

    pnpm add @qits/ui-components

Those two hosts are code under the platform's public domain (qits-731) — `wohlben.eu` is the live
platform's — rather than an address that differs by environment, so the same `.npmrc` works from a
workstation, from `qits-net`, from anywhere. Both answer 401 anonymously: put a credential in
`~/.npmrc`, keyed by the scheme-less URL —

    //mirror.qits.wohlben.eu/npm/npmjs/:_authToken=...
    //registry.qits.wohlben.eu/artifacts/npm/npm/:_authToken=...

— a bearer, or the commissioned client pair as Basic. CI derives the same pair from `QITS_DOMAIN`
and mints its own token; see `.config/qits/release-archetypes/npm-library.yml`.

The published package is the **prebuilt ng-packagr output** — FESM bundles and type definitions, in
Angular's partial compilation format. There is nothing to compile on install and no `prepare` hook;
consumers install a tarball like any other dependency.

### `main` is the latest released main

**`@qits/ui-components@main` names the newest released version**, and the release pipeline puts it
there with `npm dist-tag add` immediately after its publish. It is a separate call rather than a
publish flag because `npm publish` can claim exactly one dist-tag and a published version is
immutable — no single publish is under both `latest` and `main`.

The tag used to mean something else: prereleases named `<last released version>-main.g<sha7>`, cut on
every push to `main`. There are no pushes to `main` to hang that leg off now that a commit is proved
on the fold of a release request, so the leg went — and with it the only thing that ever wrote this
tag, which is why `main` sat on `2026.902.204627-main.geec9f2c` while releases kept moving `latest`.
Main only advances at a release under this flow, so the tag was repointed at releases rather than
left frozen.

**Pinning `^<version>` is still the ordinary thing to do.** `@main` says "follow this repository's
released mains" and `latest` says "follow whatever the registry's ordering rule allows"; today they
name the same version, and the difference is what each one promises to keep meaning.

Getting ahead of a release is not a pin at all: name your branch in a release request, let the fold
gate it, and install the CalVer that comes out. If you do reach for an old prerelease that is still
in the registry, spell it **exactly** — the caret is a trap:

    "@qits/ui-components": "2026.806.184725-main.gc03ad30"     # yes
    "@qits/ui-components": "^2026.806.184725-main.gc03ad30"    # no

The caret range admits `2026.806.184725` as well — a prerelease sorts _below_ the release it is
named after, so npm resolves the release and never mentions the prerelease again. What arrives is
the build the caller was trying to get ahead of, and the failure lands somewhere else entirely:
`error TS2305: Module '@qits/ui-components' has no exported member 'QitsPicker'`.

The trap was quiet because the caret usually worked. It did for the first client to pin a `main`
build — but only because no stable release of that version existed yet for the range to prefer.
The moment one did, every caret pin silently moved backwards.

Then, in a standalone component:

```ts
import { QitsBadge, QitsButton, QitsCard } from '@qits/ui-components';

@Component({
  imports: [QitsButton, QitsBadge, QitsCard],
  template: `
    <qits-card heading="Latest run" subheading="main @ 18f7422" elevated>
      <qits-button qitsCardActions size="sm" variant="secondary" (pressed)="rerun()">
        Re-run
      </qits-button>
      <qits-badge label="SUCCESS" tone="success" />
    </qits-card>
  `,
})
export class RunSummary {
  /* … */
}
```

## Development

    pnpm install
    pnpm lint            # eslint + angular-eslint, the qits- selector prefix enforced
    pnpm test            # vitest under jsdom
    pnpm build           # ng-packagr → dist/qits-spa-ui-components, then check-exports
    pnpm storybook       # the component workbench on :6006
    pnpm build-storybook # the same, static, into storybook-static/

`pnpm build` runs `scripts/check-exports.mjs` over the output: it is the manifest ng-packagr
_writes_ that gets published, so the check reads that one — the package name, the version against
`projects/qits-spa-ui-components/package.json`, the absence of a `private` flag, the peer ranges,
that every path in `exports` exists on disk, and that both the `./testing` and `./mermaid` entry
points built, the manifest names neither pact nor `@qits/angular` and the main bundle imports
nothing of the testing side (pact, `@qits/angular/testing`, `./testing`). The main bundle does
import `@qits/angular` itself, for its `QITS_EVENT_SOURCE` (epic qits-543), still undeclared. It
also has to import no `mermaid` at all (ticket qits-1910): that loader lives only behind
`./mermaid`, so the check greps the built main FESM for `import('mermaid')` and fails the build if
it finds one. A publish that would have failed after a green pipeline fails at build time instead.

The workspace root is a harness: its `package.json` is `private: true` and carries only tooling.
The publishable unit is `dist/qits-spa-ui-components`, and
`projects/qits-spa-ui-components/package.json` is the single source of truth for the package's
name, version and dependencies.

Tests run browserless, in jsdom, which is enough for rendering, inputs, projection and emitted
events. A component that genuinely needs a layout engine gets a `.browser.spec.ts` — the `test`
target already excludes that suffix — and a `test-browser` target running vitest browser mode;
until a build image ships a browser, that target is a local-only affair and CI stays on `pnpm test`.

### Storybook

Storybook is the place to _look_ at a component, which is the one thing a jsdom spec cannot do.
Both targets live in `angular.json` and run through **`@storybook/angular-vite`**: this workspace
builds on Vite under Angular 21, and the webpack-era `@storybook/angular` would mean a second
toolchain disagreeing with the first. The config is `projects/qits-spa-ui-components/.storybook`.

Stories sit next to the component they document, as `src/lib/<component>.stories.ts` — the same
place the specs sit. `tsconfig.lib.json` excludes both `*.spec.ts` and `*.stories.ts`, so neither
reaches the published package; `pnpm build` output stays the five files it always was.

Property tables come from **compodoc**, which the framework runs before either target and which
reads the components' own JSDoc and `input()` signatures into a gitignored `documentation.json`.
That is why the doc comments in `src/lib` are worth keeping accurate: they are the docs.

`pnpm build-storybook` runs in the pipeline too. It ships nothing — `storybook-static/` is
gitignored and dies with the container — but it compiles every story, the `.storybook` config and
the compodoc pass, so a broken workbench surfaces at the QA gate rather than the next time someone
opens it. Like the build it is Vite compiling, not a browser rendering, so the browserless CI image is
enough.

## Releasing

The version in `projects/qits-spa-ui-components/package.json` is stamped by Auto Release — the
CalVer that names the release commit and the tag — and never edited by hand. The release pipeline
below stops when the built manifest and the tag disagree, so a hand-picked number is a red release
rather than a version. A breaking change is therefore not a different kind of number: it is the next
CalVer, and what consumers need is the note in _Pinning_ above.

**A release starts as a release REQUEST**, opened against this repository in qits-projects:

```
POST /projects/api/repositories/<repoId>/release-requests
{ "branch": "<your branch>", "summary": "<the release's subject>" }
```

qits-projects folds `main`, that branch and any released tags still in flight onto a backing branch
`release/<id>`, re-folding whenever the set changes. Nothing merges and nothing is released at that
call.

Two pipelines run here, and they run at different moments.

`.config/qits/ci-event-release-request.yml` is the **QA** pipeline. It reacts to the fold — install,
lint, `pnpm test`, `pnpm build`, `pnpm build-storybook` — and every step is gating, because a fold
publishes nothing. Its verdict is the quality gate: Auto Release stamps the CalVer, bumps the
manifest, tags and publishes `SCMRelease` only over a green one, and `main` is finalized only after
the release has deployed. There is no push pipeline any more; a commit is proved on the fold it is
released from rather than on the branch it landed on.

`.config/qits/ci-event-release.yml` is the release pipeline. It reacts to `SCMRelease`, checks the
release tag out, builds it and publishes the real version under `latest`, then points `main` at that
same version with `npm dist-tag add`. It publishes **if absent** — published versions are immutable
and an event can be redelivered, so a second run of one release goes green rather than fighting the
registry — while the tag move is unconditional, so a redelivery repairs a tag the first run did not
manage to set.

**An edit to this file takes effect on the release that merges it**, not the one after. qits-ci
selects the recipe at `main`, and Auto Release merges the fold before it publishes the `SCMRelease`
that triggers the run, so `main` already carries the edit. The QA pipeline above is the one read at
the pre-merge `main`; do not carry that intuition across.

The tag is still the durable stamp, but it no longer triggers: qits-githost's tag primitive
announces nothing, so a bootstrap replay restores this release by pushing the tag quietly and
re-presenting the `SCMRelease` through qits-ci's manual trigger door, which runs the same pipeline
and re-derives the tarball from the tag.

The release train runs through this library. A real release also publishes `SCMRelease`, which says
only that source control has the version; `SoftwareRelease` is what qits-ci publishes where a green
release run and an `SCMRelease` meet, and it means the tarball is in the registry. Consumers trigger
on the last one, so a bump pipeline can install what it was told about — and a replay, which has no
`SCMRelease`, republishes silently and wakes no train (scm-release-split-plan.md,
bootstrap-replay-plan.md).

The layout no longer carries a list of the platform's doors. It asks the gateway, which derives the
answer from the routes it actually serves — so a component appearing, moving or being retired is one
deployment of one process, not a release here and a bump in nine SPAs.
