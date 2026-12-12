'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Asistente Inteligente de Digital Partners (Partners Tech).
// Responde dudas de la consulta, lleva a reservar en Encuadrado y, ante una crisis, da el *4141 y el 131.
// Su configuración (textos, reglas y enlace de reservas) vive en digital.partnerstech.cl.
const SRC = 'https://digital.partnerstech.cl/js/agente-widget.js'

export default function AsistenteWidget() {
  const pathname = usePathname()
  const oculto = pathname?.startsWith('/admin')

  useEffect(() => {
    if (oculto || document.querySelector(`script[src="${SRC}"]`)) return
    const s = document.createElement('script')
    s.type = 'module'
    s.src = SRC
    s.dataset.cliente = 'psicobahamondes'
    document.body.appendChild(s)
  }, [oculto])

  return null
}
