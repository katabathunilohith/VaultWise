# 003. The AI reads bills only with consent and can't release money on its own

**Status:** accepted · **Decided:** with the first prototype's bill check, 3 October 2026 (`351d2e5`); consent became "no unless yes" with [plan 05](../plans/05-server-online.md); image forensics alone stopped refusing bills with `vw-proof@1.5`, 24 November 2026 ([evaluation](../evaluation/README.md#what-changed-vw-proof15))

## Context

Money leaves a vault only against a bill for its purpose. Reading a photo of a bill by hand is slow; a vision model can do it in seconds. But a model can be wrong, a wrong refusal locks someone out of their own money, a wrong approval releases money on a bad bill, and a bill photo is personal data.

## Decision

- The AI **reads** the bill (issuer, date, total, purpose) only if the person says yes (the `x-ai-consent` header; a missing header means no). If they say no, or the AI is off or fails, a person reads it.
- The AI **can't approve on its own**: an approval needs its reading and fixed checks it doesn't control to agree (totals, the date window, the amount, reuse of the bill, image forensics). Anything uncertain goes to a person. Bills for a custom vault that doesn't borrow a built-in purpose's rules always go to a person.
- The AI's reading **can refuse** a clearly wrong bill (not a bill, the wrong purpose, a future date). A refusal moves no money and can be appealed once, to a person.
- **Image forensics alone can't refuse a bill**: a tamper refusal needs a second kind of evidence. The evaluation showed error level analysis refusing genuine bills with coloured letterheads.

## Alternatives considered

| Option | Why not |
|---|---|
| Let the model approve or refuse on its own | Fewer people needed, but no control over the model's mistakes, and money could be released on its word alone. |
| No AI, people read every bill | Safe but slow; every withdrawal would wait for a reviewer. |
| AI always on, no consent | Faster, but sends personal documents to an outside service without asking. |

## Consequences

- **Good:** clean bills are approved in seconds; mistakes go to a person; people who say no are still served; every decision records which rules decided it (`PIPELINE_VERSION`).
- **Cost:** more bills go to a person (32% in the offline evaluation), and careful edits in a bill's own font can still get through.

## Where it lives

`src/lib/verification/` (`pipeline.ts`, `stages/decision.ts`, `stages/tamper.ts`), `src/lib/ai-consent.ts`, `src/lib/verification/review.ts` (the review queue). Evaluation: `eval/verification/`, [docs/evaluation](../evaluation/README.md).

## Related

[features/proof-verification.md](../features/proof-verification.md), [features/ai.md](../features/ai.md), [009](009-groq-behind-a-seam.md).
