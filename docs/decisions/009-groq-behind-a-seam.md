# 009. Groq as the AI provider, behind a swappable seam

**Status:** accepted · **Decided:** 3 October 2026, with the first prototype (`src/lib/groq.ts` in `351d2e5`)

## Context

The bill check, the ID check, the emergency-limit assessment, the weekly tip and the assistant need a language model, two of them a vision model. The project had no budget for paid AI.

## Decision

- Use **Groq**'s OpenAI-compatible API: a vision model for images (`GROQ_VISION_MODEL`, default `qwen/qwen3.8-27b`) and a text model for the rest (`GROQ_TEXT_MODEL`, default `openai/gpt-oss-120b`), through one small client, `src/lib/groq.ts`.
- Keep it **behind seams**: the bill reader can be replaced with `setBillReader()`, which the tests and the evaluation use, so the provider can change without touching the pipeline.
- **No key means no AI anywhere**: a person or a fixed rule takes over. Personal data goes to Groq only with the person's consent ([003](003-ai-reads-but-cannot-release-money.md)).

## Alternatives considered

| Option | Why not |
|---|---|
| Other hosted model providers | **To confirm:** whether others were compared. Groq was chosen for its free tier and speed; the seam keeps switching possible. |
| A model run on our own server | Not feasible on a small server, and slower. |

## Consequences

- **Good:** no cost at our scale; fast answers; tests never call the provider.
- **Cost:** the free tier has daily limits. The live evaluation ran out after 38 bills on 24 November 2026, and the key is shared with the live server, so don't spend it on a demo day. Groq is based in the United States, which the privacy page says, and why consent is asked first. Provider error text is redacted before it's logged.

## Where it lives

`src/lib/groq.ts`, `src/lib/verification/stages/ai-read.ts` (`setBillReader()`), `src/lib/ai-consent.ts`, `scripts/test-ai.mjs` (`npm run test:ai`).

## Related

[features/ai.md](../features/ai.md), [evaluation](../evaluation/README.md).
