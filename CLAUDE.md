# CLAUDE.md: ToolSnap admin panel

Entry point for AI assistants. Everything needed to work here is in this repository.

## What this is

The web panel of ToolSnap, a system that keeps track of a construction company's tools and vehicles. Company owners, administrators and
the application developer use it. React 19, react-admin 5, MUI 7, Vite, plain JavaScript. The API is in `ToolSnap.Server`, the
workers' app in `ToolSnap.Flutter`. The server is released first; the panel must match its contract.

| Question | Where |
|---|---|
| Structure, session, data, lists, translations | `docs/architecture.md` |
| What each section does and for whom | `docs/site/` (published), `docs/user-guide.md` |
| Process, review, release | `CONTRIBUTING.md` |
| Threats and secrets | `SECURITY.md` |

## Commands

```bash
npm ci
npm run dev                 # API address: API_PROXY_TARGET, see README
npm run format:check
npm run lint
npm test
npm run test:a11y           # needs Chrome
npm run build && npm run test:e2e
npm run api:update          # after an API change: refreshes src/test/api-schema.json
mkdocs serve                # public documentation, docs/site
```

## Team rules

These are the rules of the whole ToolSnap team, for people and AI assistants alike. `CONTRIBUTING.md` has the full process.

- **Order of work:** issue with yes/no acceptance criteria → short branch `type/topic` → pull request → green CI → squash merge.
  Nobody pushes to the default branch; it is protected.
- **Ready to start:** the goal, the acceptance criteria and the affected parts (server, panel, app) are clear. If not, clarify first
  and do not guess.
- **One change per pull request.** Aim for up to 400 changed lines without generated code. A refactoring, a dependency update, mass
  formatting and a workflow change each go in their own pull request.
- **Conventional Commits** in Ukrainian: `feat: …`, `fix: …`, `docs: …`. The pull request title becomes the commit.
- **Undo with `revert`,** never with `reset` and a force push. A published tag is never moved.
- **Every code change comes with its documentation.** In the same pull request update whatever the change made untrue: `README.md`,
  `docs/`, the public site `docs/site/` with its screenshots, `CHANGELOG.md` (`Unreleased`), these instructions. If nothing needs
  updating, say so in the pull request.
- **Refactoring keeps behaviour:** tests pass before and after without being edited.
- **A test must be able to fail:** run it against the code without your change. Never skip, delete or weaken a test or a CI check to get
  a green result, and never add `continue-on-error`.
- **Secrets** live in environment variables, User Secrets or GitHub Secrets. A secret that reached git is compromised: replace the key,
  deleting the line is not enough. Do not pass secrets or real personal data to AI tools.
- **Only invented data** in tests, screenshots, issues and documentation. No personal files or local machine paths in the repository.
- **Significant decision → ADR** in the server repository (`docs/adr/`): status, context, decision, consequences.
- **Known shortcut → issue** that says what was left out, why, what it costs and when it is to be repaid.
- **Incident:** restore the service first (roll back), then look for the cause, then write a blameless postmortem with owned actions.
- **The person who merges answers for the change,** whoever or whatever wrote it. Read the whole diff; check every function, number and
  claim an AI produced against the code. State plainly what was not verified.

## Rules of this repository

- **New page:** screen in `src/features/`, line in `src/admin/panelRoutes.jsx`, item in `src/admin/layout/menuTree.js`, texts in both
  languages, a page or section in `docs/site/`. `menuTree.test.jsx` checks that every page has exactly one menu item.
- **Rights** in `src/utils/roles.js` only shape the view. The server decides; never rely on a hidden button.
- **Requests** go through `src/admin/dataProvider.jsx` or its `sendJson` and `postJson`, which return `{ ok, status, data, message }` and
  do not throw. Long lists are listed in `CHUNKED` and are searched, filtered and sorted by the server.
- **Page state** goes through `QueryState`: a failure has a text and a retry button, "nothing here" appears only after a real empty answer.
- **Session:** the access token stays in memory (`src/utils/tokenManager.js`), the refresh token in an httpOnly cookie. Never put tokens in
  browser storage.
- **Texts** are keys in `src/i18n/uk.json` and `en.json`, Ukrainian and English together. Server refusals are translated by code
  (`src/i18n/errorCodes.json`).
- **Photos** need a token: use `AuthImage`, `Thumb` or `fileQueries.js`, not a plain `<img src>`.
- **Appearance** comes from `src/theme/`. Check light and dark themes and a phone width. Icon buttons need an accessible name.
- **Tests:** fake answers are checked against `src/test/api-schema.json`. Do not edit that file by hand.
- **External services:** OpenStreetMap tiles, Nominatim and the built-in react-admin telemetry (it sends the site's host name in production
  builds). Do not add others without an agreed decision.
- Follow the neighbouring code; do not add a state library, TypeScript or another UI kit on the way.
