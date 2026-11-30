# 012. Each feature is a module with an off switch

**Status:** accepted · **Decided:** October 2026, as features beyond the first prototype were added (the wallet, custom vault rules and identity modules arrived on 27 October 2026, `8f60a4d`)

## Context

Features were added quickly, often by several pieces of work running at the same time. Each needed to be built, reviewed and, if it didn't work out, switched off or removed without breaking the rest.

## Decision

- **One folder per feature**, owning its own logic, with a few small, named connection points to the rest of the app.
- **An off switch per removable feature** (for example `WALLET_ENABLED`, `CUSTOM_RULES_ENABLED`, the identity and KYC switches).
- Lines a module adds to shared files are **marked with its name** (`// wallet`, `// mpin`, `// devices`), so every touch point can be found, reviewed and removed.

## Alternatives considered

| Option | Why not |
|---|---|
| Features spread across shared files | Faster at first, but hard to review, switch off or remove, and parallel work collides. |

## Consequences

- **Good:** a feature can be reviewed on its own, switched off with one flag, or removed by deleting its folder and the marked lines; parallel work rarely collides.
- **Cost:** a little more structure per feature (a config file, an index, a README listing the touch points).

## Where it lives

`src/lib/<feature>/` and `mobile/src/features/<feature>/`, each with a `README.md` and, where removable, a `config.ts`.

## Related

[process/module-guide.md](../process/module-guide.md) (the checklist for building a module this way), [process/development-process.md](../process/development-process.md).
