# 011. Pay with Vaultwise: checkout paid from a vault, not a card gateway

**Status:** accepted; simulated on the phone only, the server's `/pay` routes aren't built · **Decided:** 9 October 2026; the phone simulation arrived on 27 October 2026 (`8f60a4d`, `mobile/src/lib/api/pay-sim.ts`)

## Context

Releasing vault money back to the person's bank, against a bill uploaded afterwards, is one way to spend it. The team wanted Vaultwise to pay for things directly. A merchant that sends its own structured invoice gives a better proof than a photo uploaded later.

## Decision

A **merchant checkout paid straight from a matching vault**: the merchant's invoice is the proof, checked at the moment of payment, and the money goes from the vault to the merchant. It is **not** a card or payment gateway like Stripe or Razorpay, which would need payment licences and card-security (PCI) compliance.

## Alternatives considered

| Option | Why not |
|---|---|
| A card gateway inside Vaultwise | Licences and PCI compliance a student project can't take on. |
| Only proof uploads after paying | Works today, but slower and a weaker proof than the merchant's own invoice. |

## Consequences

- **Good:** a stronger proof, checked before money moves, and a simpler experience for the person paying.
- **Cost:** needs merchants to integrate. Until the server routes exist, the phone shows clearly marked sample checkouts that charge nothing, and accepts only the Practice MPIN for them.

## Where it lives

`mobile/src/features/pay/`, `mobile/src/lib/api/pay-sim.ts`.

## Related

[features/pay-with-vaultwise.md](../features/pay-with-vaultwise.md).
