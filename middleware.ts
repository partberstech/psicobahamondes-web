import { NextRequest, NextResponse } from 'next/server'

/**
 * /admin muestra las reservas con nombre, correo y teléfono de pacientes,
 * así que pide usuario y clave (autenticación básica del navegador).
 * Usuario: ADMIN_USER (por defecto "admin"). Clave: ADMIN_PASSWORD.
 * Si ADMIN_PASSWORD no está configurada en Vercel, /admin queda cerrado para todos.
 */
export function middleware(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD
  const user = process.env.ADMIN_USER || 'admin'

  if (password) {
    const header = request.headers.get('authorization') || ''
    if (header.startsWith('Basic ')) {
      try {
        const [u, ...rest] = atob(header.slice(6)).split(':')
        if (u === user && rest.join(':') === password) return NextResponse.next()
      } catch {
        /* cabecera inválida: se pide la clave de nuevo */
      }
    }
  }

  return new NextResponse('Acceso restringido', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Reservas", charset="UTF-8"' },
  })
}

export const config = { matcher: ['/admin', '/admin/:path*'] }
