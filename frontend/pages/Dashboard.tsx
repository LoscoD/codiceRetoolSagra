import { useEffect, useCallback, useState } from 'react'
import Layout from '../components/Layout'
import { useGetDashboard } from '../hooks/backend/sagra'
import { useGetConfig } from '../hooks/backend/sagra'
import { Order, Stand } from '../types/sagra'
import { Clock, RefreshCw, Loader2, CheckCircle2, AlertCircle, StickyNote } from 'lucide-react'

const POLL_MS = 6000

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

function timeSince(d: string) {
  const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (mins < 1) return 'Adesso'
  if (mins === 1) return '1 min fa'
  if (mins < 60) return `${mins} min fa`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ${mins % 60}min fa`
}

type DashboardData = {
  orders: Order[]
  lastReady: Order | null
  oldestReady: Order | null
  stands: Stand[]
}

function ReadyHighlight({ label, order, icon: Icon, ringColor }: {
  label: string; order: Order | null; icon: typeof CheckCircle2; ringColor: string
}) {
  if (!order) {
    return (
      <div className={`rounded-2xl border-2 border-dashed border-border bg-card p-5 flex flex-col gap-2`}>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-muted-foreground text-sm">Nessun ordine pronto</p>
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl border-2 bg-card p-5 flex flex-col gap-3 shadow-sm"
      style={{ borderColor: ringColor }}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" style={{ color: ringColor }} />
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: ringColor }}>{label}</p>
      </div>
      <div>
        <div className="flex items-center gap-3">
          <span
            className="text-2xl font-bold font-mono px-3 py-1 rounded-lg text-white"
            style={{ backgroundColor: order.stand_color }}
          >
            {order.progressive_code}
          </span>
          <div>
            <div className="font-semibold text-sm">{order.stand_name}</div>
            <div className="text-xs text-muted-foreground">#{order.order_number}</div>
          </div>
        </div>
        {order.status_ready_at && (
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeSince(order.status_ready_at)}
          </p>
        )}
      </div>
    </div>
  )
}

function StandBoard({ stand, orders }: { stand: Stand; orders: Order[] }) {
  const preparing = orders.filter(o => o.status === 'preparing')
  const ready = orders.filter(o => o.status === 'ready')

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      {/* Stand header */}
      <div className="px-5 py-4 flex items-center gap-3" style={{ backgroundColor: stand.color + '22' }}>
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stand.color }} />
        <h3 className="font-bold text-lg">{stand.name}</h3>
        <div className="ml-auto flex gap-2 text-xs font-medium">
          <span className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full">
            {preparing.length} in prep.
          </span>
          <span className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded-full">
            {ready.length} pronti
          </span>
        </div>
      </div>

      <div className="p-4 grid md:grid-cols-2 gap-4">
        {/* Preparing */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            In Preparazione
          </h4>
          {preparing.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">Nessun ordine</p>
          ) : (
            <div className="space-y-2">
              {preparing.map(o => (
                <div
                  key={o.id}
                  className="flex items-center justify-between bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-sm">{o.progressive_code}</span>
                    <span className="text-xs text-muted-foreground ml-2">#{o.order_number}</span>
                    {o.notes && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <StickyNote className="w-3 h-3 text-amber-600" />
                        <span className="text-xs text-amber-700 dark:text-amber-400 truncate max-w-[180px]">{o.notes}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatTime(o.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ready */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Pronti
          </h4>
          {ready.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">Nessun ordine</p>
          ) : (
            <div className="space-y-2">
              {ready.map(o => (
                <div
                  key={o.id}
                  className="flex items-center justify-between bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2 gap-2 animate-pulse-once"
                >
                  <div>
                    <span className="font-mono font-bold text-sm text-green-800 dark:text-green-300">{o.progressive_code}</span>
                    <span className="text-xs text-muted-foreground ml-2">#{o.order_number}</span>
                    {o.notes && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <StickyNote className="w-3 h-3 text-amber-600" />
                        <span className="text-xs text-amber-700 dark:text-amber-400 truncate max-w-[180px]">{o.notes}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {o.status_ready_at ? timeSince(o.status_ready_at) : formatTime(o.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data, loading, trigger } = useGetDashboard()
  const { data: config, trigger: triggerConfig } = useGetConfig()
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const refresh = useCallback(async () => {
    await trigger({})
    setLastRefresh(new Date())
  }, [trigger])

  useEffect(() => {
    refresh()
    triggerConfig({})
    const interval = setInterval(refresh, POLL_MS)
    return () => clearInterval(interval)
  }, [refresh])

  const dashData = data as DashboardData | undefined
  const sagraName = (config as Record<string, string> | undefined)?.['sagra_name'] ?? 'Sagra di Paese'

  return (
    <Layout sagraName={sagraName}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dashboard Ordini</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Aggiornato alle {formatTime(lastRefresh.toISOString())}
            </p>
          </div>
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Aggiorna
          </button>
        </div>

        {/* Top highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ReadyHighlight
            label="Ultimo ordine pronto"
            order={dashData?.lastReady ?? null}
            icon={CheckCircle2}
            ringColor="#22c55e"
          />
          <ReadyHighlight
            label="Ordine pronto più vecchio"
            order={dashData?.oldestReady ?? null}
            icon={AlertCircle}
            ringColor="#f59e0b"
          />
        </div>

        {/* Stand boards */}
        {loading && !dashData ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !dashData?.stands.length ? (
          <div className="text-center py-16 text-muted-foreground">
            <p>Nessuno stand configurato. Vai nell'area amministratori per configurare gli stand.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {dashData.stands.map(stand => (
              <StandBoard
                key={stand.id}
                stand={stand}
                orders={dashData.orders.filter(o => o.stand_id === stand.id)}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
