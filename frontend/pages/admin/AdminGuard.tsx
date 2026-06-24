import { useState, useEffect, ReactNode } from 'react'
import { useAdmin } from '../../context/AdminContext'
import { useGetConfig } from '../../hooks/backend/sagra'
import { Lock, Loader2, ShieldCheck } from 'lucide-react'

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { isAdmin, login } = useAdmin()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const { data: config, trigger: triggerConfig, loading } = useGetConfig()

  useEffect(() => {
    if (!isAdmin) triggerConfig({})
  }, [isAdmin])

  if (isAdmin) return <>{children}</>

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const correctCode = (config as Record<string, string> | undefined)?.['admin_code'] ?? '1234'
    const ok = login(pin, correctCode)
    if (!ok) {
      setError('Codice errato. Riprova.')
      setPin('')
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl shadow-lg p-8 w-full max-w-sm text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold">Area Amministratori</h2>
          <p className="text-muted-foreground text-sm mt-1">Inserisci il codice di accesso</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={pin}
                onChange={e => { setPin(e.target.value); setError('') }}
                placeholder="Codice admin"
                autoFocus
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-center text-lg tracking-widest"
              />
            </div>

            {error && (
              <p className="text-destructive text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={!pin}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              Accedi
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
