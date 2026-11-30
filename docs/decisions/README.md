# Decisions

> Why Vaultwise is built the way it is: one short record per major choice, with what was decided, what else was considered, and what it costs. The plans ([roadmap](../plans/roadmap.md)) record why each later feature was built; these records cover the choices underneath everything.

Each record gives the date and commit where the choice first shows in the repository. Where a reason was never written down, the record says **To confirm** instead of guessing.

| # | Decision | Decided |
|---|---|---|
| [001](001-double-entry-ledger.md) | Every money move is a double-entry journal, with a tamper-evident audit log | 3 Oct 2026 |
| [002](002-server-decides-every-rule.md) | The server decides every rule; one map says what each money action needs | 3 Oct 2026; map on 24 Nov 2026 |
| [003](003-ai-reads-but-cannot-release-money.md) | The AI reads bills only with consent and can't release money on its own | 3 Oct 2026; tightened 24 Nov 2026 |
| [004](004-sqlite-on-one-server.md) | SQLite on one server, PostgreSQL later | 3 Oct 2026 |
| [005](005-nextjs-for-server-and-web.md) | Next.js and TypeScript for the server, the API and the website | 3 Oct 2026 |
| [006](006-phone-first-with-expo.md) | Phone first, built with Expo (React Native) | 10 Oct 2026 |
| [007](007-practice-mode.md) | Practice mode on the phone, and Practice-only public builds | 27 Oct 2026 |
| [008](008-firebase-authentication.md) | Firebase Authentication for sign-in, checked by our own server | 27 Oct 2026 |
| [009](009-groq-behind-a-seam.md) | Groq as the AI provider, behind a swappable seam | 3 Oct 2026 |
| [010](010-hosting-on-ec2.md) | One AWS EC2 server in Mumbai, with Caddy and systemd | 25 Nov 2026 |
| [011](011-pay-from-vaults-not-a-card-gateway.md) | Pay with Vaultwise: checkout paid from a vault, not a card gateway | 9 Oct 2026 |
| [012](012-features-as-removable-modules.md) | Each feature is a module with an off switch | Oct 2026 |

## Adding a decision

Copy the shape of an existing record: status and date, context, decision, alternatives considered, consequences (good and bad), where it lives in the code, related docs. Number it next in line. A decision that replaces an older one marks the older one **Superseded by** the new number, and keeps it: the history is the point.
