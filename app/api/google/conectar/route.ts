import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { oauthClient, OWNER_EMAIL, SCOPES, STATE_COOKIE } from '@/lib/google-oauth-web'

export const dynamic = 'force-dynamic'

/**
 * Reconectar el Google Calendar de la agenda desde el teléfono:
 * abre la pantalla de Google para que la cuenta dueña autorice de nuevo.
 */
export async function GET() {
  const state = randomBytes(24).toString('hex')
  const url = oauthClient().generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
    login_hint: OWNER_EMAIL,
    state,
  })
  const res = NextResponse.redirect(url)
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/api/google', maxAge: 600,
  })
  return res
}
