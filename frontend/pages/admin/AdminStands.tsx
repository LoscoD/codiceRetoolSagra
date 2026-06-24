import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetStands, useSaveStand, useDeleteStand } from '../../hooks/backend/sagra'
import { Stand } from '../../types/sagra'
import { Plus, Pencil, Trash2, Save, X, Loader2, Store } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

const COLORS = [
  '#ef4444','#f97316','#eab308','#22c55e','#14b8a6',
  '#3b82f6','#8b5cf6','#ec4899','#64748b','#78350f',
]

type StandForm = {
  id?: number
  name: string
  prefix: string
  color: string
  sort_order: number
  active: boolean
}

const empty = (): StandForm => ({
  name: '', prefix: '', color: '#3b82f6', sort_order: 0, active: true,
})

export default function AdminStands() {
  const { data, trigger: triggerGet } = useGetStands()
  const { trigger: save, loading: saving } = useSaveStand()
  const { trigger: del } = useDeleteStand()

  const [form, setForm] = useState<StandForm | null>(null)
  const [delConfirm, setDelConfirm] = useState<number | null>(null)

  const stands = (data ?? []) as Stand[]

  useEffect(() => { triggerGet({}) }, [])

  function startCreate() {
    const nextSort = stands.length > 0 ? Math.max(...stands.map(s => s.sort_order)) + 1 : 0
    setForm({ ...empty(), sort_order: nextSort })
  }

  function startEdit(s: Stand) {
    setForm({ id: s.id, name: s.name, prefix: s.prefix, color: s.color, sort_order: s.sort_order, active: s.active })
  }

  async function handleSave() {
    if (!form) return
    await save({ ...form })
    setForm(null)
    triggerGet({}, { skipCache: true })
  }

  async function handleDelete(id: number) {
    await del({ id })
    setDelConfirm(null)
    triggerGet({}, { skipCache: true })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Stand</h1>
            <p className="text-muted-foreground text-sm mt-1">Configura gli stand della sagra</p>
          </div>
          <button
            onClick={startCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuovo Stand
          </button>
        </div>

        {/* Form */}
        {form && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
            <h3 className="font-semibold">{form.id ? 'Modifica Stand' : 'Nuovo Stand'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nome *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => f && ({ ...f, name: e.target.value }))}
                  placeholder="es. Griglieria"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Prefisso codice *</label>
                <input
                  value={form.prefix}
                  onChange={e => setForm(f => f && ({ ...f, prefix: e.target.value.toUpperCase().slice(0, 4) }))}
                  placeholder="es. GR"
                  maxLength={4}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono uppercase"
                />
                <p className="text-xs text-muted-foreground">Prefisso + 4 cifre = es. {form.prefix || 'GR'}0001</p>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Ordine visualizzazione</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={e => setForm(f => f && ({ ...f, sort_order: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Attivo</label>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    onClick={() => setForm(f => f && ({ ...f, active: !f.active }))}
                    className={cn(
                      'w-12 h-6 rounded-full transition-colors relative',
                      form.active ? 'bg-primary' : 'bg-muted'
                    )}
                  >
                    <span className={cn(
                      'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow',
                      form.active ? 'translate-x-6' : 'translate-x-0'
                    )} />
                  </button>
                  <span className="text-sm text-muted-foreground">{form.active ? 'Attivo' : 'Non attivo'}</span>
                </div>
              </div>
            </div>

            {/* Color picker */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Colore</label>
              <div className="flex items-center gap-3 flex-wrap">
                {COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setForm(f => f && ({ ...f, color: c }))}
                    className={cn(
                      'w-8 h-8 rounded-full transition-transform hover:scale-110',
                      form.color === c && 'ring-2 ring-offset-2 ring-foreground scale-110'
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="color"
                  value={form.color}
                  onChange={e => setForm(f => f && ({ ...f, color: e.target.value }))}
                  className="w-8 h-8 rounded cursor-pointer border border-border"
                  title="Colore personalizzato"
                />
                <div
                  className="w-8 h-8 rounded-full border border-border"
                  style={{ backgroundColor: form.color }}
                />
              </div>
            </div>

            {/* Anteprima codice */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Anteprima:</span>
              <span
                className="font-mono font-bold text-sm px-2 py-0.5 rounded text-white"
                style={{ backgroundColor: form.color }}
              >
                {form.prefix || '??'}0001
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.prefix}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Salva
              </button>
              <button
                onClick={() => setForm(null)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-accent transition-colors"
              >
                <X className="w-4 h-4" /> Annulla
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {stands.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Store className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Nessuno stand configurato</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stand</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Prefisso</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Ordine</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Stato</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stands.map(stand => (
                  <tr key={stand.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: stand.color }} />
                        <span className="font-medium">{stand.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="font-mono font-bold text-sm px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: stand.color }}
                      >
                        {stand.prefix}0001
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-muted-foreground hidden sm:table-cell">{stand.sort_order}</td>
                    <td className="px-5 py-3 hidden sm:table-cell">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium',
                        stand.active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-muted text-muted-foreground'
                      )}>
                        {stand.active ? 'Attivo' : 'Non attivo'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => startEdit(stand)}
                          className="p-2 rounded-lg hover:bg-accent transition-colors"
                          aria-label="Modifica"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {delConfirm === stand.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(stand.id)}
                              className="px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium"
                            >
                              Conferma
                            </button>
                            <button
                              onClick={() => setDelConfirm(null)}
                              className="px-3 py-1.5 rounded-lg border border-border text-xs"
                            >
                              Annulla
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDelConfirm(stand.id)}
                            className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors"
                            aria-label="Elimina"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
