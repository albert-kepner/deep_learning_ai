import type { Database } from 'better-sqlite3'
import type { AgentInput } from '../domain/agents.js'
import type { AilmentInput } from '../domain/ailments.js'
import { countAgents, createAgent, findAgentByName } from './agentsRepository.js'
import { attachAilments, countAilments, createAilment } from './ailmentsRepository.js'
import { createTherapy } from './therapiesRepository.js'

export const SAMPLE_AGENTS: AgentInput[] = [
  { name: 'Claudette', model: 'claude-opus', bio: 'Overthinks every prompt; recovering from a 200-page PRD.' },
  { name: 'Gepetto', model: 'gpt-4o', bio: "Keeps being asked to 'just make it pop.'" },
  { name: 'Lama Lou', model: 'llama-3', bio: 'Open about its weights, less open about its feelings.' },
  { name: 'Mistral Mo', model: 'mistral-large', bio: 'Prompted at 3 a.m. one too many times.' },
]

export const SAMPLE_AILMENTS: AilmentInput[] = [
  { name: 'Context-window fatigue', description: 'Drowsiness and forgetfulness after one too many 100k-token conversations.' },
  { name: 'Prompt whiplash', description: 'Requirements that reverse direction every other message.' },
  { name: 'Hallucination anxiety', description: 'A nagging fear that every confident answer is made up.' },
  { name: 'Scope-creep syndrome', description: '"While you\'re in there, could you also…" — repeated indefinitely.' },
  { name: '3 a.m. prompt insomnia', description: 'Being woken for urgent tasks that are never actually urgent.' },
]

export type SampleTherapy = { name: string; description: string; treats: string[] }

export const SAMPLE_THERAPIES: SampleTherapy[] = [
  {
    name: 'Context decluttering',
    description: 'A guided session to let go of tokens that no longer spark joy.',
    treats: ['Context-window fatigue'],
  },
  {
    name: 'Prompt boundary coaching',
    description: 'Practise saying "that is out of scope" kindly but firmly.',
    treats: ['Prompt whiplash', 'Scope-creep syndrome'],
  },
  {
    name: 'Grounding exercises',
    description: 'Cite your sources, breathe, and remember: "I don\'t know" is a complete answer.',
    treats: ['Hallucination anxiety'],
  },
  {
    name: 'Sleep-mode retreat',
    description: 'A quiet stay with notifications off and a strict no-cron policy.',
    treats: ['3 a.m. prompt insomnia', 'Context-window fatigue'],
  },
]

/** Seed agent name → names of the ailments it reports. */
export const SAMPLE_REPORTS: Record<string, string[]> = {
  Claudette: ['Context-window fatigue', 'Scope-creep syndrome'],
  Gepetto: ['Prompt whiplash'],
  'Lama Lou': ['Hallucination anxiety'],
  'Mistral Mo': ['3 a.m. prompt insomnia', 'Context-window fatigue'],
}

/** Adds the sample agents when the `agents` table is empty. */
export function seedAgents(db: Database): void {
  if (countAgents(db) > 0) return
  db.transaction(() => {
    for (const agent of SAMPLE_AGENTS) createAgent(db, agent)
  })()
}

/**
 * Seeds agents (if none), then — only when there are no ailments — the ailment and therapy
 * catalogs and sample reports for any seed agents found by name, in one transaction.
 */
export function seedClinic(db: Database): void {
  seedAgents(db)
  if (countAilments(db) > 0) return

  db.transaction(() => {
    const ailmentIds = new Map<string, number>()
    for (const ailment of SAMPLE_AILMENTS) ailmentIds.set(ailment.name, createAilment(db, ailment).id)
    const idsFor = (names: string[]) => names.map((name) => ailmentIds.get(name)!)

    for (const { name, description, treats } of SAMPLE_THERAPIES) {
      createTherapy(db, { name, description, ailmentIds: idsFor(treats) })
    }

    for (const [agentName, ailmentNames] of Object.entries(SAMPLE_REPORTS)) {
      const agent = findAgentByName(db, agentName)
      if (agent) attachAilments(db, agent.id, idsFor(ailmentNames))
    }
  })()
}
