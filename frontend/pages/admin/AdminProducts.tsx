import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetStands, useGetProducts, useSaveProduct, useDeleteProduct } from '../../hooks/backend/sagra'
import { Stand, Product } from '../../types/sagra'
import { Plus, Pencil, Trash2, Save, X, Loader2, Package2, Filter } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

type ProductForm = {
  id?: number
  stand_id: number
  name: string
  price: number
  active: boolean
  sort_order: number
}

function empty(standId: number, nextSort: number): ProductForm {
  return { stand_id: standId, name: '', price: 0, active: true, sort_order: nextSort }
}

export default function AdminProducts() {
  const { data: standsData, trigger: triggerStands } = useGetStands()
  const { data: productsData, trigger: triggerProducts } = useGetProducts()
  const { trigger: save, loading: saving } = useSaveProduct()
  const { trigger: del } = useDeleteProduct()

  const stands = (standsData ?? []) as Stand[]
  const products = (productsData ?? []) as Product[]

  const [selectedStand, setSelectedStand] = useState<number | 'all'>('all')
  const [form, setForm] = useState<ProductForm | null>(null)
  const [delConfirm, setDelConfirm] = useState<number | null>(null)

  useEffect(() => {
    triggerStands({})
    triggerProducts({})
  }, [])

  const filteredProducts = selectedStand === 'all'
    ? products
    : products.filter(p => p.stand_id === selectedStand)

  function startCreate() {
    const standId = selectedStand === 'all' ? (stands[0]?.id ?? 0) : selectedStand
    const existing = products.filter(p => p.stand_id === standId)
    const nextSort = existing.length > 0 ? Math.max(...existing.map(p => p.sort_order)) + 1 : 0
    setForm(empty(standId, nextSort))
  }

  function startEdit(p: Product) {
    setForm({ id: p.id, stand_id: p.stand_id, name: p.name, price: parseFloat(p.price), active: p.active, sort_order: p.sort_order })
  }

  async function handleSave() {
    if (!form) return
    await save(form)
    setForm(null)
    triggerProducts({}, { skipCache: true })
  }

  async function handleDelete(id: number) {
    await del({ id })
    setDelConfirm(null)
    triggerProducts({}, { skipCache: true })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">Prodotti</h1>
            <p className="text-muted-foreground text-sm mt-1">Gestisci i prodotti per ogni stand</p>
          </div>
          <button
            onClick={startCreate}
            disabled={stands.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuovo Prodotto
          </button>
        </div>

        {/* Stand filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <button
            onClick={() => setSelectedStand('all')}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              selectedStand === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'
            )}
          >
            Tutti
          </button>
          {stands.map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedStand(s.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5',
                selectedStand === s.id ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-accent'
              )}
              style={selectedStand === s.id ? { backgroundColor: s.color } : {}}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.name}
            </button>
          ))}
        </div>

        {/* Form */}
        {form && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold">{form.id ? 'Modifica Prodotto' : 'Nuovo Prodotto'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Stand *</label>
                <select
                  value={form.stand_id}
                  onChange={e => setForm(f => f && ({ ...f, stand_id: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                >
                  {stands.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nome prodotto *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => f && ({ ...f, name: e.target.value }))}
                  placeholder="es. Bistecca ai ferri"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Prezzo (€)</label>
                <input
                  type="number"
                  min="0"
                  step="0.50"
                  value={form.price}
                  onChange={e => setForm(f => f && ({ ...f, price: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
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
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setForm(f => f && ({ ...f, active: !f.active }))}
                className={cn('w-12 h-6 rounded-full transition-colors relative', form.active ? 'bg-primary' : 'bg-muted')}
              >
                <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow', form.active ? 'translate-x-6' : '')} />
              </button>
              <span className="text-sm text-muted-foreground">{form.active ? 'Attivo (selezionabile per nuovi ordini)' : 'Non attivo'}</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.name}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Salva
              </button>
              <button onClick={() => setForm(null)} className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-accent transition-colors">
                <X className="w-4 h-4" /> Annulla
              </button>
            </div>
          </div>
        )}

        {/* Product groups by stand */}
        {stands.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground bg-card border border-border rounded-2xl">
            <Package2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Nessuno stand configurato. Prima crea gli stand.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {stands
              .filter(s => selectedStand === 'all' || s.id === selectedStand)
              .map(stand => {
                const standProducts = filteredProducts.filter(p => p.stand_id === stand.id)
                return (
                  <div key={stand.id} className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-border" style={{ backgroundColor: stand.color + '22' }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stand.color }} />
                      <h3 className="font-semibold">{stand.name}</h3>
                      <span className="text-xs text-muted-foreground ml-auto">{standProducts.length} prodotti</span>
                    </div>
                    {standProducts.length === 0 ? (
                      <p className="px-5 py-4 text-sm text-muted-foreground italic">Nessun prodotto configurato</p>
                    ) : (
                      <table className="w-full">
                        <thead className="bg-muted/20">
                          <tr>
                            <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Prodotto</th>
                            <th className="text-right px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Prezzo</th>
                            <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Stato</th>
                            <th className="px-5 py-2.5" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {standProducts.map(p => (
                            <tr key={p.id} className={cn('hover:bg-muted/20 transition-colors', !p.active && 'opacity-50')}>
                              <td className="px-5 py-3 font-medium text-sm">{p.name}</td>
                              <td className="px-5 py-3 text-right font-mono text-sm">€{parseFloat(p.price).toFixed(2)}</td>
                              <td className="px-5 py-3 hidden sm:table-cell">
                                <span className={cn('text-xs px-2 py-0.5 rounded-full', p.active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-muted text-muted-foreground')}>
                                  {p.active ? 'Attivo' : 'Non attivo'}
                                </span>
                              </td>
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-1 justify-end">
                                  <button onClick={() => startEdit(p)} className="p-1.5 rounded hover:bg-accent transition-colors" aria-label="Modifica">
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  {delConfirm === p.id ? (
                                    <div className="flex items-center gap-1">
                                      <button onClick={() => handleDelete(p.id)} className="px-2.5 py-1 rounded bg-destructive text-destructive-foreground text-xs">Elimina</button>
                                      <button onClick={() => setDelConfirm(null)} className="px-2.5 py-1 rounded border border-border text-xs">No</button>
                                    </div>
                                  ) : (
                                    <button onClick={() => setDelConfirm(p.id)} className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors" aria-label="Elimina">
                                      <Trash2 className="w-3.5 h-3.5" />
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
                )
              })}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
