# 008. Firebase Authentication for sign-in, checked by our own server

**Status:** accepted · **Decided:** 27 October 2026 (`8f60a4d`, `src/lib/auth`); required in production since [plan 05](../plans/05-server-online.md)

## Context

Real accounts need sign-in, email verification and password resets. Storing passwords safely, sending reset emails and handling all the edge cases is a lot to build and easy to get wrong.

## Decision

- Use **Firebase Authentication** (email and password) on the website and the phone. Firebase stores the passwords and sends the emails.
- **Our server checks every sign-in token itself**, against Google's public keys (cached), and finds the matching Vaultwise account. Reviewers must be listed in `ADMIN_EMAILS` and have a verified email.
- Without Firebase settings the server runs in **prototype mode** (one customer, no sign-in), for local development. A production server **refuses to start** without sign-in configured (`src/instrumentation.ts`).

## Alternatives considered

| Option | Why not |
|---|---|
| Our own password storage and sessions | More to build and secure, and reset emails need a mail provider. |
| Other hosted sign-in services | Would work too; Firebase has a free tier and SDKs for both the website and React Native. **To confirm:** whether others were compared at the time. |

## Consequences

- **Good:** no passwords stored by us; verified emails; resets work.
- **Cost:** a dependency on Google's service, and sign-in needs the internet even for a local demo. Money moves add our own checks on top: the MPIN, devices and the ID check ([002](002-server-decides-every-rule.md)).

## Where it lives

`src/lib/auth/` (`verify.ts`, `session.ts`, `account.ts`), `src/components/identity/`, `mobile/src/lib/auth/`, `src/instrumentation.ts`.

## Related

[features/identity.md](../features/identity.md), [features/running-online.md](../features/running-online.md).
