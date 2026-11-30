# 001. Every money move is a double-entry journal, with a tamper-evident audit log

**Status:** accepted · **Decided:** with the first prototype, 3 October 2026 (commit `351d2e5`); the audit log's outside copies added 24 November 2026 (`074dcbe`)

## Context

Vaultwise holds money for people and releases it under rules. If a bug or an edit could make a balance wrong, or make money appear or disappear, nothing else in the product would be trustworthy. A reviewer, or a customer, also needs to see afterwards exactly what happened and why.

## Decision

- Money is never just "set". Every move is a **journal**: two or more **entries** that add up to zero (vault −₹20,000, bank +₹20,000). Amounts are whole numbers of minor units (paise), so nothing is rounded.
- Entries are never edited or deleted; database triggers block plain `UPDATE` and `DELETE`. A balance table is updated in the same transaction, and a **reconcile** check replays every entry to prove the two still agree.
- Important actions go into an **audit log** where each row carries the hash of the row before it, so an edited row breaks every row after it.
- Because someone with the database file could rebuild the whole chain, its latest hash is also written **outside the database**, at start-up and once a day, and `npm run audit:verify` compares the two.

## Alternatives considered

| Option | Why not |
|---|---|
| A balance column updated in place | Simpler, but a bug or an edit leaves no trace and can't be proven wrong. |
| An event log without double entry | Records what happened, but can't prove that money balanced. |
| An audit log without outside copies | Detects an edited row, but not a rebuilt chain (security gap 15 in [security.md](../security.md)). |

## Consequences

- **Good:** balances can be proven, an edit shows, and every money move has a reason attached.
- **Cost:** every feature must post proper journals, which is more code; mistakes are fixed with a new journal, never by editing one. A random test (`tests/fuzz.test.ts`) checks the ledger rules after hundreds of operations.

## Where it lives

`src/lib/ledger.ts` (`transfer()`, `reconcile()`), `src/lib/audit.ts`, `src/lib/audit-anchors/`, `scripts/audit-verify.mjs`. Tests: `tests/ledger.test.ts`, `tests/fuzz.test.ts`, `tests/audit-anchors.test.ts`.

## Related

[features/vaults.md](../features/vaults.md) ("The double-entry ledger"), [features/fraud-and-audit.md](../features/fraud-and-audit.md), [004](004-sqlite-on-one-server.md) (the transactions this relies on).
