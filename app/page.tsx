'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const router = useRouter()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/dashboard')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else setError('Controlla la tua email per confermare la registrazione!')
    }
    setLoading(false)
  }

  const handleDemo = () => {
    router.push('/dashboard?demo=true')
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--paper)' }}>
      <div className="w-full max-w-md px-8">
        {/* Logo / Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-4"
            style={{ background: 'var(--gold)', boxShadow: '0 4px 20px rgba(201,168,76,0.3)' }}>
            <span className="text-2xl">🎓</span>
          </div>
          <h1 className="font-display text-3xl font-semibold" style={{ color: 'var(--ink)' }}>
            English Tutor
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            La tua dashboard personale
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 shadow-sm" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="flex rounded-xl overflow-hidden mb-6" style={{ background: 'var(--cream)' }}>
            {(['login', 'signup'] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className="flex-1 py-2.5 text-sm font-medium transition-all"
                style={{
                  background: mode === m ? 'var(--gold)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--muted)',
                  borderRadius: '10px',
                }}>
                {m === 'login' ? 'Accedi' : 'Registrati'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted)' }}>
                EMAIL
              </label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="marco@example.com" required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'var(--cream)', border: '1px solid var(--border)', color: 'var(--ink)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted)' }}>
                PASSWORD
              </label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'var(--cream)', border: '1px solid var(--border)', color: 'var(--ink)' }}
              />
            </div>

            {error && (
              <p className="text-xs px-3 py-2 rounded-lg"
                style={{ background: error.includes('email') ? '#f0fdf4' : '#fef2f2', color: error.includes('email') ? 'var(--sage)' : 'var(--rust)' }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-medium text-sm transition-all"
              style={{ background: 'var(--gold)', color: 'white', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Caricamento...' : mode === 'login' ? 'Accedi' : 'Crea account'}
            </button>
          </form>

          <div className="mt-4 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full" style={{ borderTop: '1px solid var(--border)' }} />
            </div>
            <div className="relative flex justify-center text-xs" style={{ color: 'var(--muted)' }}>
              <span className="px-3" style={{ background: 'var(--card)' }}>oppure</span>
            </div>
          </div>

          <button onClick={handleDemo}
            className="mt-4 w-full py-3 rounded-xl font-medium text-sm transition-all"
            style={{ background: 'var(--cream)', color: 'var(--ink)', border: '1px solid var(--border)' }}>
            👀 Esplora la demo
          </button>
        </div>
      </div>
    </div>
  )
}
