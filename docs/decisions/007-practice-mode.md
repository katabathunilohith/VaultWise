# 007. Practice mode on the phone, and Practice-only public builds

**Status:** accepted · **Decided:** 27 October 2026 (`8f60a4d`, the Practice simulator in `mobile/src/lib/api/demo`); Practice saved on the phone with [plan 01](../plans/01-practice-data-saved.md)

## Context

App stores accept real-money finance apps only from licensed companies, and Vaultwise is a student project with no licence. Testers needed to try the app without an account or a server, and a demo must survive a lost internet connection.

## Decision

- The phone app carries **Practice mode**: a copy of the API that answers every call on the phone, from a snapshot of real server answers, and simulates the parts that move. The Practice MPIN is `246810` and texted codes are `123456`.
- **Public builds are Practice-only** (`EXPO_PUBLIC_PRACTICE_ONLY=1`, or the `apk` and `production` update channels, in `mobile/src/lib/build.ts`). Only the tester build talks to the live server, with test money.
- Where a rule exists on both the server and the phone, contract tests run the same cases against both ([002](002-server-decides-every-rule.md)).

## Alternatives considered

| Option | Why not |
|---|---|
| Only a live app | Needs an account and the server for every tester, and a demo fails when the internet does. |
| A separate demo app | Two apps to keep in step. |

## Consequences

- **Good:** anyone can try the whole app with no account; demos have an offline fallback (Settings → Data source → Demo data); public builds can't be mistaken for real money.
- **Cost:** some rules exist twice. Practice switches on by itself only at launch, so mid-session it has to be switched on by hand.

## Where it lives

`mobile/src/lib/api/demo/`, `mobile/src/lib/api/practice.ts`, `mobile/src/lib/api/client.ts` (the switch between live and Practice), `mobile/src/lib/build.ts`, `tests/contract/`.

## Related

[features/practice-mode.md](../features/practice-mode.md), [mobile/data-layer.md](../mobile/data-layer.md), [architecture.md](../architecture.md#live-mode-and-practice-mode).
