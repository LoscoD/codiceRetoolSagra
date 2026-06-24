import { useEffect, useState, useCallback } from 'react'
import AdminLayout from './AdminLayout'
import { useGetOrders, useGetStands, useUpdateOrder, useDeleteOrder, useClearOrders } from '../../hooks/backend/sagra'
import { Order, Stand } from '../../types/sagra'
import OrderCard from '../../components/OrderCard'
import { RefreshCw, Filter, Loader2, Trash2, AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

const TABS: Array<{ status: string; label: string }> = [
  { status: 'preparing', label: 'In Preparazione' },
  { status: 'ready', label: 'Pronti' },
  { status: 'collected', label: 'Ritirati' },
  { status: 'cancelled', label: 'Annullati' },
]

const STATUS_ACTIONS: Record<string, Array<{ label: string; to: string; variant: 'primary' | 'ghost' | 'danger' }>> = {
  preparing: [
    { label: 'Pronto', to: 'ready', variant: 'primary' },
    { label: 'Annulla', to: 'cancelled', variant: 'danger' },
  ],
  ready: [
    { label: 'Ritirato', to: 'collected', variant: 'primary' },
    { label: 'Torna in prep.', to: 'preparing', variant: 'ghost' },
  ],
  collected: [
    { label: 'Torna pronto', to: 'ready', variant: 'ghost' },
  ],
  cancelled: [
    { label: 'Ripristina', to: 'preparing', variant: 'ghost' },
  ],
}

export default function AdminOrders() {
  const { data, loading, trigger: triggerOrders } = useGetOrders()
  const { data: standsData, trigger: triggerStands } = useGetStands()
  const { trigger: updateOrder } = useUpdateOrder()
  const { trigger: deleteOrder } = useDeleteOrder()
  const { trigger: clearOrders, loading: clearing } = useClearOrders()

  const [activeTab, setActiveTab] = useState('preparing')
  const [standFilter, setStandFilter] = useState<number | 'all'>('all')
  const [delConfirm, setDelConfirm] = useState<number | null>(null)
  const [clearConfirm, setClearConfirm] = useState(false)

  const stands = (standsData ?? []) as Stand[]

  const refresh = useCallback(() => {
    triggerOrders({}, { skipCache: true })
  }, [triggerOrders])

  useEffect(() => {
    triggerOrders({})
    triggerStands({})
    const iv = setInterval(refresh, 10000)
    return () => clearInterval(iv)
  }, [])

  const allOrders = (data ?? []) as Order[]
  const tabOrders = allOrders.filter(o => o.status === activeTab)
  const filtered = standFilter === 'all' ? tabOrders : tabOrders.filter(o => o.stand_id === standFilter)

  const tabCounts = TABS.reduce<Record<string, number>>((acc, t) => {
    acc[t.status] = allOrders.filter(o => o.status === t.status).length
    return acc
  }, {})

  async function handleStatusChange(orderId: number, status: string) {
    await updateOrder({ id: orderId, status })
    refresh()
  }

  async function handleDelete(orderId: number) {
    await deleteOrder({ id: orderId })
    setDelConfirm(null)
    refresh()
  }

  async function handleClearAll() {
    await clearOrders({})
    setClearConfirm(false)
    refresh()
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">Gestione Ordini</h1>
            <p className="text-muted-foreground text-sm mt-1">Aggiorna lo stato degli ordini</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm hover:bg-accent disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Aggiorna
            </button>
            <button
              onClick={() => setClearConfirm(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-destructive/30 text-destructive text-sm hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Svuota ordini
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
          {TABS.map(({ status, label }) => (
            <button
              key={status}
              onClick={() => { setActiveTab(status); setStandFilter('all') }}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors',
                activeTab === status
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
              {tabCounts[status]! > 0 && (
                <span className={cn(
                  'px-1.5 py-0.5 rounded-full text-xs font-bold',
                  activeTab === status ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  {tabCounts[status]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Stand filter */}
        {stands.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <button
              onClick={() => setStandFilter('all')}
              className={cn('px-3 py-1 rounded-full text-sm transition-colors', standFilter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent')}
            >
              Tutti ({tabOrders.length})
            </button>
            {stands.map(s => {
              const count = tabOrders.filter(o => o.stand_id === s.id).length
              return (
                <button
                  key={s.id}
                  onClick={() => setStandFilter(s.id)}
                  className={cn('px-3 py-1 rounded-full text-sm transition-colors flex items-center gap-1.5', standFilter === s.id ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-accent')}
                  style={standFilter === s.id ? { backgroundColor: s.color } : {}}
                >
                  {s.name} ({count})
                </button>
              )
            })}
          </div>
        )}

        {/* Orders grid */}
        {loading && filtered.length === 0 ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground bg-card border border-border rounded-2xl">
            <p>Nessun ordine {TABS.find(t => t.status === activeTab)?.label.toLowerCase() ?? ''}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(order => {
              const actions = STATUS_ACTIONS[order.status] ?? []
              return (
                <OrderCard
                  key={order.id}
                  order={order}
                  actions={
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {actions.map(a => (
                        <button
                          key={a.to}
                          onClick={() => handleStatusChange(order.id, a.to)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                            a.variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90',
                            a.variant === 'ghost' && 'border border-border hover:bg-accent',
                            a.variant === 'danger' && 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                          )}
                        >
                          {a.label}
                        </button>
                      ))}
                      {delConfirm === order.id ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleDelete(order.id)} className="px-2.5 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium">Elimina</button>
                          <button onClick={() => setDelConfirm(null)} className="px-2.5 py-1.5 rounded-lg border border-border text-xs">No</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDelConfirm(order.id)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors"
                          aria-label="Elimina ordine"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  }
                />
              )
            })}
          </div>
        )}

        {clearConfirm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full shadow-xl space-y-4">
              <div className="flex items-center gap-3 text-destructive">
                <AlertTriangle className="w-6 h-6 shrink-0" />
                <h3 className="font-bold text-lg">Svuotare tutti gli ordini?</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Tutti gli ordini correnti saranno eliminati. Lo storico verrà conservato.
                L'operazione non è reversibile.
              </p>
              <div className="flex gap-3">
                <button onClick={handleClearAll} disabled={clearing}
                  className="flex-1 py-2.5 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm hover:bg-destructive/90 disabled:opacity-50">
                  {clearing ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Svuota tutto'}
                </button>
                <button onClick={() => setClearConfirm(false)}
                  className="flex-1 py-2.5 rounded-lg border border-border text-sm hover:bg-accent">
                  Annulla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
