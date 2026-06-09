import type { Metadata } from 'next'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Laundax — Entrar',
  description: 'Entre na sua conta Laundax para gerenciar sua lavanderia.',
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050914]">
      {/* Animated background blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[120px] animate-pulse"
        />
        <div
          className="absolute -bottom-40 -right-20 h-[600px] w-[600px] rounded-full bg-violet-600/15 blur-[140px] animate-pulse"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-blue-600/10 blur-[100px] animate-pulse"
          style={{ animationDelay: '4s' }}
        />
      </div>

      {/* Glassmorphism card */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {/* Brand */}
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center">
              <span className="text-4xl" role="img" aria-label="Laundax">
                🧺
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Laundax
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Gestão inteligente para sua lavanderia
            </p>
          </div>

          {/* Form */}
          <LoginForm />

          {/* Footer */}
          <p className="mt-6 text-center text-xs text-slate-500">
            Problemas para entrar? Fale com o administrador.
          </p>
        </div>
      </div>
    </main>
  )
}
