import { google } from 'googleapis'

/** Cuenta dueña del calendario: solo un token de esta cuenta se guarda. */
export const OWNER_EMAIL = (process.env.GOOGLE_OWNER_EMAIL || 'psicobahamondes@gmail.com').toLowerCase()

/** Debe estar registrada tal cual en Google Cloud Console → Credenciales → cliente OAuth. */
export const REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI || 'https://www.psicobahamondes.cl/api/google/callback'

export const SCOPES = [
  'openid',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/calendar',
]

export const STATE_COOKIE = 'g_oauth_state'

export function oauthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    REDIRECT_URI,
  )
}

export function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:480px;margin:60px auto;padding:0 20px;color:#111827">
<h1 style="font-size:1.3rem">${title}</h1><p style="line-height:1.6;color:#374151">${body}</p></body></html>`
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
