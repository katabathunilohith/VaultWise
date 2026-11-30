# 004. SQLite on one server, PostgreSQL later

**Status:** accepted · **Decided:** 3 October 2026, with the first prototype (`351d2e5`); PostgreSQL deliberately left for the end ([plan 09](../plans/09-postgres.md))

## Context

Vaultwise runs on one server. The ledger needs real transactions: a group of changes that happens completely or not at all. The project had no budget or time for running a separate database server.

## Decision

Use **SQLite**, the database built into Node 24 (`node:sqlite`): one file on the server's disk (`/var/lib/vaultwise`), reached through four functions in `src/lib/db.ts` (`get`, `all`, `run`, `tx`). Modules create their own tables on first use. Move to PostgreSQL when Vaultwise needs more than one server.

## Alternatives considered

| Option | Why not, for now |
|---|---|
| PostgreSQL or MySQL | A separate database server to run, secure and back up, for no gain on one server. Planned for later. |
| MongoDB | Suits loosely structured documents; money needs strict, relational records with transactions. |
| A hosted database (Firebase Firestore and similar) | Would split the money rules between our server and someone else's; sign-in already uses Firebase, the ledger stays ours. |

## Consequences

- **Good:** nothing extra to install, run or pay for; real transactions; a backup is a safe copy of one file (`sqlite3 .backup`, `deploy/backup.sh`); tests get a fresh throwaway database each.
- **Cost:** one server only, and one writer at a time. The rate limiter relies on one process ([features/running-online.md](../features/running-online.md)). A serverless host can't keep one database file, which shaped the hosting choice ([010](010-hosting-on-ec2.md)). Moving later will mean rewriting some queries, though most of the work sits behind `db.ts`.

## Where it lives

`src/lib/db.ts`, `deploy/backup.sh`, `deploy/restore.md`.

## Related

[plan 09](../plans/09-postgres.md), [reference/data-model.md](../reference/data-model.md), [001](001-double-entry-ledger.md).
