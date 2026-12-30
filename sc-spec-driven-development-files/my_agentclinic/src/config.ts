export const DEFAULT_PORT = 3000

/** Port to listen on: `PORT` if it is a valid port number, otherwise 3000. */
export function resolvePort(env: Record<string, string | undefined> = process.env): number {
  const port = Number(env.PORT)
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_PORT
}

export const DEFAULT_DATABASE_PATH = 'data/agentclinic.db'

/** SQLite file to use: `DATABASE_PATH` if it is set and not blank, otherwise `data/agentclinic.db`. */
export function resolveDatabasePath(env: Record<string, string | undefined> = process.env): string {
  const path = env.DATABASE_PATH?.trim()
  return path ? path : DEFAULT_DATABASE_PATH
}
