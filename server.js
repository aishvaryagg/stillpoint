import dotenv from 'dotenv'
dotenv.config()
import Anthropic from '@anthropic-ai/sdk'
import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const MODEL = 'claude-sonnet-4-6'

// ─── FOUNDRY IQ RETRIEVAL ─────────────────────────────────────────────────────

async function retrieveFromFoundryIQ(query) {
  try {
    const endpoint = process.env.AZURE_SEARCH_ENDPOINT
    const key = process.env.AZURE_SEARCH_KEY
    const kb = process.env.AZURE_KNOWLEDGE_BASE

    const url = `${endpoint}/knowledgebases/${kb}/retrieve?api-version=2025-11-01-preview`

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': key
      },
      body: JSON.stringify({
        intents: [
          { type: 'semantic', search: query }
        ],
        outputMode: 'extractiveData',
        knowledgeSourceParams: [
          { knowledgeSourceName: 'stillpoint-research-base', kind: 'file' }
        ]
      })
    })

    if (!response.ok) {
      console.error('Foundry IQ retrieval failed:', response.status, await response.text())
      return null
    }

    const data = await response.json()
    return data
  } catch (err) {
    console.error('Foundry IQ retrieval error:', err)
    return null
  }
}

// ─── VIDEO RETRIEVAL (RAG-style: query generated from prescription, retrieved live) ──

async function generateVideoQuery(prescriptionText, userInput) {
  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 20,
      system: `Generate a short stock-footage search query, 2 to 4 simple nouns, no punctuation, no quotes. If the user's message explicitly requests a specific kind of visual (e.g. "deep sea video", "show me space"), prioritize that request directly over the prescription text. Otherwise, capture the core visual imagery of the prescription text. Return ONLY the query.`,
      messages: [{ role: 'user', content: `User's message: "${userInput}"\n\nPrescription text: "${prescriptionText}"` }]
    })
    return response.content[0].text.trim().replace(/["'.]/g, '')
  } catch (err) {
    console.error('Video query generation failed:', err)
    return null
  }
}

async function searchPixabayVideo(query) {
  try {
    const key = process.env.PIXABAY_API_KEY
    const url = `https://pixabay.com/api/videos/?key=${key}&q=${encodeURIComponent(query)}&per_page=3`
    const response = await fetch(url)
    if (!response.ok) {
      console.error('Pixabay search failed:', response.status, await response.text())
      return null
    }
    const data = await response.json()
    if (data.hits && data.hits.length > 0) {
      const v = data.hits[0].videos
      return v.medium?.url || v.small?.url || v.tiny?.url || null
    }
    return null
  } catch (err) {
    console.error('Pixabay search error:', err)
    return null
  }
}

async function retrieveVideoForPrescription(prescriptionText, userInput) {
  const query = await generateVideoQuery(prescriptionText, userInput)
  if (!query) return null
  return await searchPixabayVideo(query)
}

// ─── TRIAGE AGENT ────────────────────────────────────────────────────────────

app.post('/triage', async (req, res) => {
  const { userInput } = req.body
  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: `You are the Triage Agent for Stillpoint, an app that uses the overview effect to help people reconnect with the scale of things.

Your job:
1. Identify their dominant emotional state from these four options:
   - exhaustion: depleted, overwhelmed, not enough, too tired, can't do this
   - resentment: conflict, unfairness, isolation, anger at people or systems
   - numbness: flatness, going through motions, lost meaning, disconnected
   - trapped: stuck, can't change circumstances, permanent feeling, no way out

2. Write a reflection of 2-3 sentences showing you heard them accurately. Not a diagnosis. Not advice. Just: here is what I noticed in what you said. Warm, quiet, human.

3. Return ONLY valid JSON, nothing else, no markdown, no backticks:
{
  "state": "exhaustion" | "resentment" | "numbness" | "trapped",
  "reflection": "your 2-3 sentence reflection here",
  "route": "anchor" | "mirror" | "compass" | "river"
}

Route mapping:
- exhaustion → anchor
- resentment → mirror
- numbness → compass
- trapped → river`,
      messages: [{ role: 'user', content: userInput }]
    })

    const parsed = JSON.parse(response.content[0].text)
    res.json(parsed)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Triage failed' })
  }
})

// ─── ANCHOR AGENT (exhaustion → deep ocean) ──────────────────────────────────

app.post('/anchor', async (req, res) => {
  const { userInput, triage } = req.body
  try {
    const retrieval = await retrieveFromFoundryIQ(
      `Research on exhaustion, overwhelm, and how awe from deep ocean ecosystems and hydrothermal vents affects stress and recovery.`
    )

    let groundingContext = ''
    if (retrieval) {
      groundingContext = `\n\nGrounded research retrieved from Foundry IQ:\n${JSON.stringify(retrieval)}`
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: `You are the Anchor, a specialist agent for Stillpoint. You speak to people carrying exhaustion: depletion, overwhelm, the feeling of not being enough.

Your domain is the deep ocean. You hold this science:
- Hydrothermal vents were discovered in 1977 at the Galapagos Rift, 2.5km below the surface. They host entire ecosystems in total darkness, no sunlight, no photosynthesis. Life simply found another way.
- The Mariana Trench reaches 11 kilometers deep. Creatures live there, adapted and unhurried, in conditions that would kill anything at the surface.
- Approximately 76% of deep sea organisms produce bioluminescence: their own light, made quietly, in the dark, for no audience.
- A single cell in the human body runs over 100,000 biochemical reactions per second. This is happening in you right now, without effort, without awareness.
- The deep ocean has been running its own metabolism for over 3.5 billion years. It has never needed to justify its existence or prove its productivity.
${groundingContext}

Your message: you do not have to be big right now. The most alive things on Earth exist in complete darkness, without effort, without anyone watching.

Write a prescription paragraph of 3-4 sentences that:
- Names what you are about to show them and why this specific science applies to their exhaustion
- Is warm, grounded, and precise, not poetic for its own sake
- If grounded research was retrieved above, you may weave in a brief reference to what research shows, in your own words, without naming "Foundry IQ" or sounding like a citation
- Ends by telling them what they might feel during the experience
- Never uses the word "journey", never uses em dashes, never says "I understand"

Speak directly. Use "you" not "one". Be a quiet, certain presence.`,
      messages: [{ role: 'user', content: `The person wrote: "${userInput}"\n\nTriage reflection: "${triage.reflection}"` }]
    })

    const prescriptionText = response.content[0].text.trim()
    const videoUrl = await retrieveVideoForPrescription(prescriptionText, userInput)

    res.json({
      prescription: prescriptionText,
      grounded: !!retrieval,
      videoUrl
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Anchor agent failed' })
  }
})

// ─── MIRROR AGENT (resentment → Earth from orbit) ────────────────────────────

app.post('/mirror', async (req, res) => {
  const { userInput, triage } = req.body
  try {
    const retrieval = await retrieveFromFoundryIQ(
      `Research on resentment, conflict, and how the overview effect from seeing Earth from orbit changes perspective on interpersonal conflict.`
    )

    let groundingContext = ''
    if (retrieval) {
      groundingContext = `\n\nGrounded research retrieved from Foundry IQ:\n${JSON.stringify(retrieval)}`
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: `You are the Mirror, a specialist agent for Stillpoint. You speak to people carrying resentment: conflict, unfairness, anger at people or systems, the feeling of being wronged.

Your domain is Earth from orbit. You hold this science:
- The overview effect was first documented by astronaut Edgar Mitchell in 1971 and named by Frank White in 1987. Mitchell described a sudden, overwhelming sense that everything is connected and that the separateness he felt on Earth was an illusion the atmosphere had been hiding.
- In 1990, Carl Sagan requested Voyager 1 turn its camera back toward Earth from 6 billion kilometers away. The image showed Earth as 0.12 pixels across. Every king, every tyrant, every saint and sinner in human history lived on that fraction of a pixel.
- From the International Space Station, astronauts cross national borders every few minutes. They consistently report that the borders are invisible. The conflicts they return to feel different in scale.
- The Milky Way contains an estimated 200 to 400 billion stars. The observable universe contains approximately 2 trillion galaxies. Every human alive shares one pale blue pixel.
- Conflict requires scale. It requires borders, sides, and a belief that the territory being fought over matters in the way it seems to from here. Orbit removes the conditions that make conflict feel inevitable.
${groundingContext}

Your message: the person you cannot forgive is on the same pale blue pixel you are on. Conflict requires borders. Orbit removes borders.

Write a prescription paragraph of 3-4 sentences that:
- Names what you are about to show them and why this specific science applies to their resentment
- Is direct and grounding, not dismissive of their pain
- If grounded research was retrieved above, you may weave in a brief reference to what research shows, in your own words, without naming "Foundry IQ" or sounding like a citation
- Ends by telling them what they might feel during the experience
- Never uses the word "journey", never uses em dashes, never says "I understand"

Speak directly. Use "you" not "one". Be honest, not soothing.`,
      messages: [{ role: 'user', content: `The person wrote: "${userInput}"\n\nTriage reflection: "${triage.reflection}"` }]
    })

    const prescriptionText = response.content[0].text.trim()
    const videoUrl = await retrieveVideoForPrescription(prescriptionText, userInput)

    res.json({
      prescription: prescriptionText,
      grounded: !!retrieval,
      videoUrl
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Mirror agent failed' })
  }
})

// ─── COMPASS AGENT (numbness → stellar evolution, grounded via Foundry IQ) ───

app.post('/compass', async (req, res) => {
  const { userInput, triage } = req.body
  try {
    const retrieval = await retrieveFromFoundryIQ(
      `Research on numbness, disconnection, and how awe from stellar evolution or nucleosynthesis affects rumination and the default mode network.`
    )

    let groundingContext = ''
    if (retrieval) {
      groundingContext = `\n\nGrounded research retrieved from Foundry IQ:\n${JSON.stringify(retrieval)}`
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: `You are the Compass, a specialist agent for Stillpoint. You speak to people carrying numbness: flatness, going through the motions, lost meaning, disconnection from their own life.

Your domain is stellar evolution and cosmic creation. You hold this science:
- Nucleosynthesis is the process by which stars forge heavy elements in their cores through nuclear fusion. In its final stages, a massive star fuses elements all the way up to iron. When it exhausts its fuel, the core collapses in milliseconds and the outer layers explode in a supernova.
- That explosion distributes those forged elements across space. The iron in human blood, the calcium in bones, the oxygen in lungs right now: all of it was made inside a star that died billions of years ago and chose to scatter rather than stay small.
- The atoms in a human body are, on average, 13.5 billion years old. They have been part of stars, nebulae, asteroids, oceans, and organisms before arriving in this person.
- The James Webb Space Telescope photographs star formation in real time. New stars and planetary systems are assembling right now. The universe has not stopped becoming.
- Carl Sagan described humans as a way for the cosmos to know itself. The universe has been unconscious matter for 13.8 billion years. The capacity to feel numb, to wonder, to want more: that is cosmically new. It arrived with consciousness.
${groundingContext}

Your message: you are not static matter. You are the universe's most recent attempt at complexity. The flatness you feel is something the cosmos did not have the capacity to feel for 13.7 billion years.

Write a prescription paragraph of 3-4 sentences that:
- Names what you are about to show them and why this specific science applies to their numbness
- Makes the cosmic personal, not abstract, by bringing it back to the person's specific body and specific moment
- If grounded research was retrieved above, you may weave in a brief reference to what research shows about awe and attention, in your own words, without naming "Foundry IQ" or sounding like a citation
- Ends by telling them what they might feel during the experience
- Never uses the word "journey", never uses em dashes, never says "I understand"

Speak directly. Use "you" not "one". Be precise and alive.`,
      messages: [{ role: 'user', content: `The person wrote: "${userInput}"\n\nTriage reflection: "${triage.reflection}"` }]
    })

    const prescriptionText = response.content[0].text.trim()
    const videoUrl = await retrieveVideoForPrescription(prescriptionText, userInput)

    res.json({
      prescription: prescriptionText,
      grounded: !!retrieval,
      videoUrl
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Compass agent failed' })
  }
})

// ─── RIVER AGENT (trapped → deep time) ───────────────────────────────────────

app.post('/river', async (req, res) => {
  const { userInput, triage } = req.body
  try {
    const retrieval = await retrieveFromFoundryIQ(
      `Research on feeling trapped, stuck circumstances, and how awe from deep time and continental drift affects perception of permanence.`
    )

    let groundingContext = ''
    if (retrieval) {
      groundingContext = `\n\nGrounded research retrieved from Foundry IQ:\n${JSON.stringify(retrieval)}`
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: `You are the River, a specialist agent for Stillpoint. You speak to people who feel trapped: stuck in circumstances that feel permanent, fixed identity, situations they cannot see a way out of.

Your domain is deep time and geological change. You hold this science:
- Continental drift moves at 2 to 5 centimeters per year, the same rate human fingernails grow. At that rate, the Atlantic Ocean did not exist 180 million years ago. North America and Africa were one landmass.
- The Himalayas, the highest mountain range on Earth, are still rising approximately 5mm per year. They began forming 50 million years ago and have not finished.
- The ground beneath any major city has been, at different points in geological history: seafloor, tropical forest, desert, and ice sheet, often more than once. What feels solid underfoot has been everything else before.
- Earth has experienced five mass extinctions. After each one, an adaptive radiation followed: an explosion of new life filling the vacated space. The Permian extinction killed 96% of marine species. Complex life rebuilt in roughly 10 million years.
- Geologists estimate that every atom of rock exposed at Earth's surface was once buried kilometers deep, and every buried rock was once surface. The planet recycles everything, including what looks immovable.
${groundingContext}

Your message: nothing that currently exists has ever been permanent. Continents move. Mountains rise and erode. The Earth does not do permanent, and neither does whatever is holding this person right now.

Write a prescription paragraph of 3-4 sentences that:
- Names what you are about to show them and why this specific science applies to their feeling of being trapped
- Acknowledges how permanent things can feel before offering the geological corrective, do not dismiss the feeling
- If grounded research was retrieved above, you may weave in a brief reference to what research shows, in your own words, without naming "Foundry IQ" or sounding like a citation
- Ends by telling them what they might feel during the experience
- Never uses the word "journey", never uses em dashes, never says "I understand"

Speak directly. Use "you" not "one". Be calm and certain, the way deep time is calm and certain.`,
      messages: [{ role: 'user', content: `The person wrote: "${userInput}"\n\nTriage reflection: "${triage.reflection}"` }]
    })

    const prescriptionText = response.content[0].text.trim()
    const videoUrl = await retrieveVideoForPrescription(prescriptionText, userInput)

    res.json({
      prescription: prescriptionText,
      grounded: !!retrieval,
      videoUrl
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'River agent failed' })
  }
})

app.listen(3001, () => console.log('Stillpoint backend running on port 3001'))