'use client'

import { useEffect } from 'react'

const AUTO_PRINT_DELAY_MS = 500

export function PrintButton() {
  useEffect(() => {
    const timer = setTimeout(() => window.print(), AUTO_PRINT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <button
      onClick={() => window.print()}
      className="rounded-lg bg-slate-900 px-8 py-3 font-bold text-white transition-colors hover:bg-slate-800"
    >
      Imprimir Agora
    </button>
  )
}
