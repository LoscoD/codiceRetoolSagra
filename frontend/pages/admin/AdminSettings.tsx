import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetConfig, useSetConfig } from '../../hooks/backend/sagra'
import { Save, Loader2, Settings, Lock, CheckCircle2 } from 'lucide-react'

export default function AdminSettings() {
  const { data: config, trigger: triggerGet } = useGetConfig()
  const { trigger: setConf, loading: saving } = useSetConfig()

  const cfg = config as Record<string, string> | undefined

  const [sagraName, setSagraName] = useState('')
  const [adminCode, setAdminCode] = useState('')
  const [confirmCode, setConfirmCode] = useState('')
  const [saved, setSaved] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    triggerGet({})
  }, [])

  useEffect(() => {
    if (cfg) {
      setSagraName(cfg['sagra_name'] ?? 'Sagra di Paese')
    }
  }, [config])

  async function saveName() {
    setError(null)
    await setConf({ key: 'sagra_name', value: sagraName })
    setSaved('name')
    setTimeout(() => setSaved(null), 3000)
  }

  async function saveCode() {
    setError(null)
    if (!adminCode) { setError('Inserisci il nuovo codice'); return }
    if (adminCode !== confirmCode) { setError('I codici non corrispondono'); return }
    if (adminCode.length < 4) { setError('Il codice deve essere di almeno 4 caratteri'); return }
    await setConf({ key: 'admin_code', value: adminCode })
    setAdminCode('')
    setConfirmCode('')
    setSaved('code')
    setTimeout(() => setSaved(null), 3000)
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Impostazioni</h1>
          <p className="text-muted-foreground text-sm mt-1">Configurazione generale dell'applicazione</p>
        </div>

        {/* Sagra name */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Nome della Sagra</h3>
              <p className="text-xs text-muted-foreground">Appare nell'intestazione del sito</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nome</label>
            <input
              value={sagraName}
              onChange={e => setSagraName(e.target.value)}
              placeholder="es. Sagra della Bistecca 2024"
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>
          <button
            onClick={saveName}
            disabled={saving || !sagraName.trim()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved === 'name' ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved === 'name' ? 'Salvato!' : 'Salva'}
          </button>
        </div>

        {/* Admin code */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="font-semibold">Codice Amministratore</h3>
              <p className="text-xs text-muted-foreground">PIN per accedere all'area admin</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Nuovo codice</label>
              <input
                type="password"
                value={adminCode}
                onChange={e => setAdminCode(e.target.value)}
                placeholder="Minimo 4 caratteri"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Conferma codice</label>
              <input
                type="password"
                value={confirmCode}
                onChange={e => setConfirmCode(e.target.value)}
                placeholder="Ripeti il codice"
                className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            {saved === 'code' && (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Codice aggiornato con successo!
              </p>
            )}
          </div>
          <button
            onClick={saveCode}
            disabled={saving || !adminCode || !confirmCode}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Aggiorna Codice
          </button>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300">
          <p className="font-medium mb-1">⚠️ Nota</p>
          <p>Il codice predefinito è <strong>1234</strong>. Ricordati di cambiarlo prima di usare l'applicazione in produzione.</p>
        </div>
      </div>
    </AdminLayout>
  )
}
