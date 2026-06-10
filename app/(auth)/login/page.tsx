import type { Metadata } from 'next'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Laundax — Entrar',
  description: 'Entre na sua conta Laundax para gerenciar sua lavanderia.',
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50">
      {/* Animated background blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-300/40 blur-[120px] animate-pulse"
        />
        <div
          className="absolute -bottom-40 -right-20 h-[600px] w-[600px] rounded-full bg-violet-300/40 blur-[140px] animate-pulse"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-blue-300/30 blur-[100px] animate-pulse"
          style={{ animationDelay: '4s' }}
        />
      </div>

      {/* Glassmorphism card */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-lg border border-white/60 bg-white/70 p-8 shadow-xl backdrop-blur-2xl ring-1 ring-slate-900/5">
          {/* Brand */}
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center">
              <span className="text-4xl drop-shadow-sm" role="img" aria-label="Laundax">
                🧺
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
              Laundax
            </h1>
            <p className="mt-2 text-sm text-slate-500 font-medium">
              Gestão inteligente para sua lavanderia
            </p>
          </div>

          {/* Form */}
          <LoginForm />

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-400 font-medium">
            Problemas para entrar? Fale com o administrador.
          </p>
        </div>
      </div>
    </main>
  )
}
