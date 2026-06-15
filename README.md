# Stillpoint

**An awe-based perspective tool that reads what you're carrying emotionally, reflects it back, and grounds you in real science designed to create a perspective shift.**

Built for the Agents League Hackathon (AI Skills Fest 2026) — Creative Apps track.

---

## What it does

People carry weights that feel enormous and permanent: exhaustion, resentment, numbness, the sense of being trapped. Stillpoint uses the documented psychology of *awe* — the emotion that makes you feel small and alive at the same time — to loosen the grip of those feelings, without pretending they aren't real.

You type what won't leave you alone. Stillpoint reads it, reflects it back so you feel heard, then routes you to one of four specialist agents, each grounded in real scientific findings, each ending in an immersive video experience with synced narration.

## How it works: multi-agent architecture

Stillpoint runs a **triage-and-specialist multi-agent pipeline**:

1. **Triage Agent** — Reads the user's raw input, classifies the dominant emotional state (exhaustion, resentment, numbness, or trapped), writes a warm 2–3 sentence reflection, and routes to the correct specialist. The emotional classification is never shown to the user; misclassification should never become a credibility risk, so routing happens invisibly.

2. **Four Specialist Agents**, each with a distinct scientific domain and voice:
   - **Anchor** (exhaustion) → the deep ocean: hydrothermal vents, life thriving in darkness without effort
   - **Mirror** (resentment) → Earth from orbit: the overview effect, the Pale Blue Dot, the invisibility of borders
   - **Compass** (numbness) → stellar nucleosynthesis: the atoms in your body forged in dying stars
   - **River** (trapped) → deep time: continental drift, the impermanence of everything that feels fixed

Each specialist writes a personalized "prescription" that connects real science to the user's specific situation, then plays a matching immersive video with per-sentence synced captions.

## Grounded intelligence: Microsoft Foundry IQ

Every specialist agent is **grounded in a curated knowledge base via Microsoft Foundry IQ** (Azure AI Search agentic retrieval). Before writing a prescription, the agent retrieves relevant findings from a knowledge base of five research documents covering awe psychology, the overview effect, deep ocean ecosystems, stellar nucleosynthesis, and deep time. This ensures the science woven into each response is accurate and citation-backed rather than hallucinated.

- **Knowledge base:** `stillpoint-knowledge-base` (Foundry IQ, agentic retrieval, minimal/extractive mode)
- **Knowledge source:** 5 curated research markdown documents
- **Retrieval:** Azure AI Search `2025-11-01-preview` knowledge base retrieve API, semantic intents

## Tech stack

- **Frontend:** React + Vite, animated canvas (deep-space gradients, particle starfield), immersive video prescription screen with synced captions
- **Backend:** Node.js + Express, 5 agent endpoints
- **AI:** Anthropic Claude (Sonnet) for all agent reasoning and generation
- **Grounding:** Microsoft Foundry IQ / Azure AI Search agentic retrieval
- **Dev tooling:** GitHub Copilot (required track tool)

## Running locally

```bash
npm install
npm run server   # backend on port 3001
npm run dev      # frontend on localhost:5173
```

Requires a `.env` file (not committed) with:

ANTHROPIC_API_KEY=...

AZURE_SEARCH_ENDPOINT=...

AZURE_SEARCH_KEY=...

AZURE_KNOWLEDGE_BASE=stillpoint-knowledge-base

## Agents at a glance

| Agent | Trigger state | Scientific domain | Grounded via Foundry IQ |
|-------|---------------|-------------------|--------------------------|
| Triage | (all input) | emotional classification + routing | — |
| Anchor | exhaustion | deep ocean ecosystems | ✓ |
| Mirror | resentment | overview effect | ✓ |
| Compass | numbness | stellar nucleosynthesis | ✓ |
| River | trapped | deep time / continental drift | ✓ |