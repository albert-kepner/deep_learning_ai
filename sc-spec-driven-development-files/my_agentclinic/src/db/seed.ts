import type { Database } from 'better-sqlite3'
import type { AgentInput } from '../domain/agents.js'
import { countAgents, createAgent } from './agentsRepository.js'

export const SAMPLE_AGENTS: AgentInput[] = [
  { name: 'Claudette', model: 'claude-opus', bio: 'Overthinks every prompt; recovering from a 200-page PRD.' },
  { name: 'Gepetto', model: 'gpt-4o', bio: "Keeps being asked to 'just make it pop.'" },
  { name: 'Lama Lou', model: 'llama-3', bio: 'Open about its weights, less open about its feelings.' },
  { name: 'Mistral Mo', model: 'mistral-large', bio: 'Prompted at 3 a.m. one too many times.' },
]

/** Adds the sample agents when the `agents` table is empty. */
export function seedAgents(db: Database): void {
  if (countAgents(db) > 0) return
  db.transaction(() => {
    for (const agent of SAMPLE_AGENTS) createAgent(db, agent)
  })()
}
