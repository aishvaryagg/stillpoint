# Stillpoint

**An awe-based perspective tool that reads what you're carrying emotionally, reflects it back, and grounds you in real science and visuals designed to create a perspective shift.**

Built for the Agents League Hackathon (AI Skills Fest 2026) — Creative Apps track.

---

## What it does

People carry weights that feel enormous and permanent: exhaustion, resentment, numbness, the sense of being trapped. Stillpoint uses the documented psychology of *awe* — the emotion that makes you feel small and alive at the same time — to loosen the grip of those feelings, without pretending they aren't real.

You type what won't leave you alone. Stillpoint reads it, reflects it back so you feel heard, then routes you to one of four specialist agents, each grounded in real scientific findings. The experience ends with an immersive, full-screen video retrieved live based on the content of your specific prescription, with the written prescription itself revealed through a smooth side-panel transition.

## How it works: multi-agent architecture

Stillpoint runs a five-agent pipeline:

1. **Triage Agent** — Reads the user's raw input, classifies the dominant emotional state (exhaustion, resentment, numbness, or trapped), writes a warm 2–3 sentence reflection, and routes to the correct specialist. The emotional classification is never shown to the user; misclassification should never become a credibility risk, so routing happens invisibly.

2. **Four Specialist Agents**, each with a distinct scientific domain and voice:
   - **Anchor** (exhaustion) → the deep ocean: hydrothermal vents, life thriving in darkness without effort
   - **Mirror** (resentment) → Earth from orbit: the overview effect, the Pale Blue Dot, the invisibility of borders
   - **Compass** (numbness) → stellar nucleosynthesis: the atoms in your body forged in dying stars
   - **River** (trapped) → deep time: continental drift, the impermanence of everything that feels fixed

   Each specialist writes a personalized "prescription" connecting real science to the user's specific situation.

3. **Director (video retrieval) step** — After a prescription is written, a lightweight agent generates a short visual search query capturing the imagery and feeling of that specific text (and the user's literal request, if one was made). That query is sent live to a stock-footage API, which retrieves matching footage in real time. This is retrieval-augmented video selection: the visual is never hardcoded to the emotional category, it's generated dynamically from what was actually written.

## Grounded intelligence: Microsoft Foundry IQ

Every specialist agent is **grounded in a curated knowledge base via Microsoft Foundry IQ** (Azure AI Search agentic retrieval). Before writing a prescription, each agent retrieves relevant findings from a knowledge base of five research documents covering awe psychology, the overview effect, deep ocean ecosystems, stellar nucleosynthesis, and deep time. This ensures the science woven into each response is grounded rather than hallucinated.

- **Knowledge base:** `stillpoint-knowledge-base` (Foundry IQ, agentic retrieval, minimal/extractive mode)
- **Knowledge source:** 5 curated research markdown documents
- **Retrieval:** Azure AI Search `2025-11-01-preview` knowledge base retrieve API, semantic intents

## Tech stack

- **Frontend:** React + Vite, animated canvas (deep-space gradients, particle starfield), full-screen immersive video prescription experience with a sliding glass-panel reveal for the written prescription
- **Backend:** Node.js + Express, agent endpoints for triage and four specialists
- **AI:** Anthropic Claude (Sonnet) for all agent reasoning, generation, and video-query generation
- **Grounding:** Microsoft Foundry IQ / Azure AI Search agentic retrieval (text)
- **Visual retrieval:** Pixabay Video API, queried live based on agent-generated search terms (video)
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

PIXABAY_API_KEY=...
## Agents at a glance

| Agent | Role | Scientific domain | Grounded via Foundry IQ |
|-------|------|--------------------|--------------------------|
| Triage | Emotional classification + routing | — | — |
| Anchor | Specialist (exhaustion) | Deep ocean ecosystems | ✓ |
| Mirror | Specialist (resentment) | Overview effect | ✓ |
| Compass | Specialist (numbness) | Stellar nucleosynthesis | ✓ |
| River | Specialist (trapped) | Deep time / continental drift | ✓ |
| Director | Visual retrieval | Live stock-footage search based on prescription content | — |

## Known limitations / future work

- Visual retrieval and prescription text are generated independently and may occasionally diverge in theme for highly literal, non-emotional inputs (e.g. direct content requests). A future version could generate the visual query first and pass it as context to the specialist agent.
- Each of the four specialist agents currently has its own local fallback video used if live retrieval returns nothing.


How it works:
![Stillpoint architecture diagram](./stillpoint_architecture.png)
