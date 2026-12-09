# Cupid's Algorithm

Privacy-first relationship intelligence platform. See the PRD for full scope.

## Status

Phase 0 complete: project setup, audit, environments, and migration strategy.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in browser-safe values
npm run dev
```

## Scripts

- `npm run dev`: local development server.
- `npm run build`: type-check and production build.
- `npm run lint`: ESLint.
- `npm run typecheck`: TypeScript only.
- `npm test`: Vitest.

## Documentation

- `docs/audit.md`: audit of the prototype and gaps against the PRD.
- `docs/environments.md`: environments and secret handling.
- `docs/migrations.md`: database and local storage migration rules.

## Open decisions

1. Adopt the PRD's 8 default dimensions, or keep the prototype's 15 parameters? (Blocks Phase 2 schema.)
2. Final price points (hypotheses only in the PRD).
3. Hosting provider for the production frontend.
