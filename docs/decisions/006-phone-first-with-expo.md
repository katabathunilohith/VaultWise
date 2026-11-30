# 006. Phone first, built with Expo (React Native)

**Status:** accepted · **Decided:** the phone app was started on 10 October 2026 (`24ee17d` "switch to mobile app", then `0be53a1` "Added Mobile UI/UX"), after mockups drawn from 4 October to App Store and Google Play rules (`design/vaultwise-mobile-mockups.pdf`)

## Context

Vaultwise began on 3 October 2026 as a website. The team wanted an app that could go to the App Store and Google Play, so the screens were first drawn as mockups to the stores' rules, then built. Saving, paying and approving money moves need a phone's secure storage, fingerprint unlock and the ability to block screenshots on money screens.

## Decision

Make the **phone app the main product**, built with **Expo** (React Native, SDK 58 since 2 November 2026): one TypeScript codebase for Android and iPhone, `expo-router` for screens, React Query for server data. Builds and over-the-air updates go through **EAS**. The website stays for the reviewer console, sign-in and the policy pages.

## Alternatives considered

| Option | Why not |
|---|---|
| Stay a website on phones | No secure storage for the sign-in, no fingerprint unlock, no screenshot blocking on money screens. |
| Native Kotlin and Swift | Two codebases in two languages, for two students. |
| Flutter | A second language (Dart), sharing nothing with the TypeScript server. |

## Consequences

- **Good:** one codebase for both phones, in the same language as the server; fixes reach testers over the air without a reinstall; builds run in the cloud, without a Mac.
- **Cost:** a little less control than fully native code; custom native parts (haptic patterns, Face ID) need a real build, not Expo Go. Only an Android build exists so far: installing on iPhones outside the store needs a paid Apple developer account.

## Where it lives

`mobile/` ([mobile/README.md](../../mobile/README.md)), `mobile/eas.json` (build profiles), `mobile/scripts/update.mjs` (over-the-air updates).

## Related

[architecture.md](../architecture.md#the-phone-app), [mobile/app-structure.md](../mobile/app-structure.md), [007](007-practice-mode.md).
