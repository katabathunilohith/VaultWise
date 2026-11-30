# 010. One AWS EC2 server in Mumbai, with Caddy and systemd

**Status:** accepted; replaces plan 05's choice of AWS Lightsail · **Decided:** 25 November 2026, when the server went online at [vaultwise.online](https://vaultwise.online)

## Context

The live server keeps one SQLite database file ([004](004-sqlite-on-one-server.md)), runs long-lived background work (the lazy scheduler, daily audit anchors), and stores uploaded photos. [Plan 05](../plans/05-server-online.md) chose one AWS Lightsail server in Mumbai.

## Decision

- **One AWS EC2 server** (`t3.small`, Ubuntu) in **Mumbai** (`ap-south-1`), with an **Elastic IP** and a security group that opens only SSH, HTTP and HTTPS.
- **Caddy** in front, which gets and renews the HTTPS certificate; **systemd** runs the app as its own user and restarts it if it fails.
- Root runs only root-owned copies of the deploy scripts, never files from the app's folder; nightly backups with `deploy/backup.sh`.

## Alternatives considered

| Option | Why not |
|---|---|
| AWS Lightsail (plan 05's choice) | Planned first. **To confirm:** why the team moved to EC2 instead; the software on the server is the same either way. |
| A serverless host for Next.js | Can't keep one database file or long-lived work between requests. |
| A server outside India | Mumbai keeps the data in India and close to the users. |

## Consequences

- **Good:** full control of one machine; HTTPS handled automatically; data in India.
- **Cost:** the team runs the server: updates (`sudo vaultwise-update`), backups, snapshots and an uptime check are theirs to set up ([deploy/README.md](../../deploy/README.md), steps 16 to 19). AWS charges for the public IP address by the hour, and keeps charging for an Elastic IP that isn't released after the server is deleted.

## Where it lives

`deploy/` (`README.md`, `Caddyfile`, `vaultwise.service`, `update.sh`, `backup.sh`, `restore.md`).

## Related

[plan 05](../plans/05-server-online.md), [features/running-online.md](../features/running-online.md).
