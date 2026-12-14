import { NextRequest } from 'next/server'
import { google } from 'googleapis'
import { oauthClient, OWNER_EMAIL, page, STATE_COOKIE } from '@/lib/google-oauth-web'
import { saveRefreshToken } from '@/lib/google-token'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const expected = request.cookies.get(STATE_COOKIE)?.value

  if (searchParams.get('error')) {
    return page('No se reconectó', 'Google no dio el permiso. Puedes intentarlo de nuevo desde el enlace de reconexión.', 400)
  }
  if (!code || !state || !expected || state !== expected) {
    return page('Enlace vencido', 'Vuelve a abrir el enlace de reconexión e inténtalo de nuevo.', 400)
  }

  try {
    const client = oauthClient()
    const { tokens } = await client.getToken(code)
    client.setCredentials(tokens)

    const { data } = await google.oauth2({ version: 'v2', auth: client }).userinfo.get()
    const email = (data.email || '').toLowerCase()
    if (email !== OWNER_EMAIL) {
      return page('Cuenta equivocada', `Hay que entrar con la cuenta dueña del calendario (${OWNER_EMAIL}). No se guardó nada.`, 403)
    }
    if (!tokens.refresh_token) {
      return page('Falta un permiso', 'Google no entregó el permiso permanente. Vuelve a abrir el enlace de reconexión e inténtalo de nuevo.', 400)
    }

    // Prueba que el calendario responde antes de guardar
    await google.calendar({ version: 'v3', auth: client }).calendarList.list({ maxResults: 1 })
    await saveRefreshToken(tokens.refresh_token)
    console.log('[google] calendario reconectado para', email)

    const res = page('Calendario reconectado', 'Listo. La agenda del sitio ya puede revisar y bloquear horas en el calendario. Puedes cerrar esta página.')
    res.headers.append('Set-Cookie', `${STATE_COOKIE}=; Path=/api/google; Max-Age=0; HttpOnly; Secure; SameSite=Lax`)
    return res
  } catch (e) {
    console.error('[google] callback error:', (e as Error)?.message)
    return page('No se reconectó', 'Hubo un error al guardar el permiso. Inténtalo de nuevo en unos minutos.', 500)
  }
}
