# Week 1 — Day 5 (Frontend routes)

## Route groups (URLs unchanged)

| Group | Paths | Layout |
|-------|--------|--------|
| `(marketing)` | `/`, `/pricing`, `/login`, `/register` | `MarketingNav` + footer |
| `(app)` | `/dashboard`, `/planner`, `/settings`, `/trips/[id]` | `AuthGate` + `AppNav` per page |

## Files

- `components/MarketingNav.tsx`, `MarketingFooter.tsx`
- `components/SettingsPanel.tsx`
- `app/(marketing)/*`, `app/(app)/*`