# 002. The server decides every rule; one map says what each money action needs

**Status:** accepted · **Decided:** the server has owned the rules since the first prototype (3 October 2026, `351d2e5`); the single money map was added with the MPIN work, 24 November 2026 (`97436ec`, [plan 03](../plans/03-mpin.md))

## Context

Vaultwise has a website and a phone app. Any check that runs only on a device can be skipped by a modified app. Money rules also tend to drift when each screen re-implements them.

## Decision

- **Every rule runs on the server:** the MPIN, the ID check, limits, the bill check, the new-phone cap. The apps ask; the server decides.
- **One map**, `MONEY_ROUTES` in `src/lib/money-routes.ts`, says for each money action whether it needs the MPIN, a verified ID and the new-phone cap. A money route names its action (`customer({ money: "withdraw" })`) and calls the checks the map lists. Adding a money route means adding one line to the map.
- Money coming in from the bank needs a verified ID but no MPIN; money going out needs both.

## Alternatives considered

| Option | Why not |
|---|---|
| Checks in the apps | Faster to build, but a modified app skips them. |
| Each route deciding its own checks | Works, but the rules scatter and drift, and nobody can see them in one place. |

## Consequences

- **Good:** a changed app can't skip a check; the whole money policy is readable in one table.
- **Cost:** the phone's Practice mode needs its own copy of some rules to work offline ([007](007-practice-mode.md)). Contract tests (`tests/contract/`, from 24 November 2026) run the same cases against both copies so they can't drift apart unnoticed.

## Where it lives

`src/lib/money-routes.ts`, `src/lib/api.ts` (`customer()`), `src/lib/mpin/`, `src/lib/devices/`, `src/lib/auth/session.ts` (the ID gate). Contracts: [plans/contracts.md](../plans/contracts.md).

## Related

[architecture.md](../architecture.md#server-layers), [features/mpin.md](../features/mpin.md), [features/devices-alerts-otp.md](../features/devices-alerts-otp.md).
