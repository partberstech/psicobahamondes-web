import { getDb } from './db'

/**
 * El refresh token de Google se guarda en la base (tabla app_settings) cuando
 * se reconecta el calendario desde /api/google/conectar. Si no hay uno guardado,
 * se usa GOOGLE_REFRESH_TOKEN de Vercel.
 */
const KEY = 'google_refresh_token'

async function ensureTable() {
  const db = getDb()
  await db.execute(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `)
  return db
}

export async function getStoredRefreshToken(): Promise<string | null> {
  if (!process.env.TURSO_DATABASE_URL) return null
  try {
    const db = await ensureTable()
    const res = await db.execute({ sql: 'SELECT value FROM app_settings WHERE key = ?', args: [KEY] })
    const v = res.rows[0]?.value
    return typeof v === 'string' && v ? v : null
  } catch (e) {
    console.warn('[google-token] read failed:', (e as Error)?.message)
    return null
  }
}

export async function saveRefreshToken(token: string): Promise<void> {
  const db = await ensureTable()
  await db.execute({
    sql: `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    args: [KEY, token],
  })
}
