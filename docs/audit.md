# Phase 0 Audit: Existing Prototype

Scope: the single-file prototype (`cupids-algorithm.html`, v2 storage key) built in this conversation.
Purpose: decide what carries into the React build and what gets rewritten.

## 1. What exists today

- One HTML file, inline CSS and JavaScript, no build step.
- Storage: `localStorage` under key `cupids-algorithm:v2`. Data is a JSON array of people.
- Each person: `id`, `name`, `values` (15 numeric slider values, 1 to 10), `green`, `red`.
- Scoring: group averages, combined with hardcoded weights (heart 0.35, trust 0.35, life 0.30).
- Cap of 12 people, hardcoded.
- Removal uses a two-tap pattern because published pages cannot show `confirm()`.
- Dark mode via CSS variables and `prefers-color-scheme`.
- The v1 key (`cupids-algorithm:v1`) is still in browser storage and is never read.

## 2. Reusable as-is or with small changes

| Item | Decision | Notes |
|---|---|---|
| Colour tokens (blush, rose, rose-deep, cream, ink, muted) | Keep | Maps to the PRD's ivory, dusty rose and burgundy direction. Check contrast (WCAG 2.2 AA) before Phase 1 sign-off. |
| Dark-mode token pattern | Keep | Re-implement with the design token system in Phase 1. |
| Parameter table idea (one list drives sliders and scoring) | Keep the idea | Becomes `compatibility_criteria` rows in the database. |
| Group weights | Keep the idea, make them user-editable | PRD section 3.3 requires customisable weights. |
| Typography (Cormorant Garamond + Quicksand) | Keep | Confirm with the design system before locking. |
| Two-tap remove | Replace | Use a proper confirm dialog in React. |
| Manual `escapeHtml` | Drop | React escapes output by default. |
| Inline styles and HTML string templates | Drop | Rewrite as components. |

## 3. Gaps against the PRD (not fixed in Phase 0)

1. **Missing values become 5, not "unknown".** PRD section 3.3 says unknown must never become zero. Fix in Phase 3 with an explicit unknown state per criterion.
2. **Dimension mismatch.** The prototype uses 15 parameters in 3 groups. The PRD defines 8 default dimensions (physical attraction, intellectual connection, emotional connection, values and beliefs, lifestyle, communication, long-term potential, reciprocity). This needs a product decision before the schema is locked. Recommendation: adopt the PRD's 8 as defaults and keep the prototype's finer parameters as optional sub-criteria.
3. **Weights are fixed.** PRD requires customisation.
4. **No export or deletion.** Both are P0 and required for launch.
5. **No consent model.** Required before any AI feature.
6. **No assessment engine, journal, or AI layer.** Not in the prototype.
7. **Storage is not versioned or migratable.** The IndexedDB layer needs a migration path from day one.

## 4. Data structures documented

Prototype person record (current):

```json
{
  "id": "string",
  "name": "string",
  "values": { "home": 5, "excite": 5, "attract": 5, "closeness": 5, "trust": 5, "honesty": 5, "kindness": 5, "respect": 5, "conflict": 5, "future": 5, "values": 5, "goals": 5, "circle": 5, "consistency": 5, "confidence": 5 },
  "green": "string",
  "red": "string"
}
```

Maps to PRD tables: `candidates` (id, alias, description), `candidate_evaluations` (criterion score, confidence), `compatibility_criteria` (name, weight). Note the PRD uses `alias` where the prototype uses `name`. Decide before migrating: the PRD wants anonymous identifiers, so `name` should probably become an optional, local-only field.

## 5. Recommendations for Phase 1 onward

- Keep the prototype in the repo as `legacy/` for reference only, then delete it once Phase 3 is complete.
- Write the IndexedDB schema (version 1) before any screen that stores data.
- Resolve the 8-versus-15 dimension question before the database migration in Phase 2.
