import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import { useGetConfig } from '../hooks/backend/sagra'
import { useSearchOrder } from '../hooks/backend/sagra'
import { Order } from '../types/sagra'
import StatusBadge from '../components/StatusBadge'
import {
  addWatchedOrder,
  removeWatchedOrder,
  getWatchedOrders,
  requestNotificationPermission,
  useOrderNotifications,
} from '../hooks/useOrderNotifications'
import { Search as SearchIcon, Bell, BellOff, Loader2, Clock, Package, StickyNote, CheckCircle2, XCircle } from 'lucide-react'

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function Search() {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [watchedSet, setWatchedSet] = useState<Set<string>>(new Set())
  const [notifStatus, setNotifStatus] = useState<'idle' | 'granted' | 'denied'>('idle')
  const [notifMsg, setNotifMsg] = useState('')

  const { data: config, trigger: triggerConfig } = useGetConfig()
  const { data: results, loading, trigger: triggerSearch } = useSearchOrder()

  const sagraName = (config as Record<string, string> | undefined)?.['sagra_name'] ?? 'Sagra di Paese'

  useEffect(() => {
    triggerConfig({})
    // Load notification permission state
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') setNotifStatus('granted')
      else if (Notification.permission === 'denied') setNotifStatus('denied')
    }
    // Load watched orders
    const watched = getWatchedOrders()
    setWatchedSet(new Set(watched.map(w => w.order_number.toLowerCase())))
  }, [])

  // Polling for watched orders
  const fetchFn = useCallback(async (orderNumber: string) => {
    const res = await triggerSearch({ order_number: orderNumber }, { skipCache: true })
    return (res ?? []) as Array<{ progressive_code: string; status: string; stand_name: string; order_number: string }>
  }, [triggerSearch])

  useOrderNotifications(fetchFn)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setSearched(query.trim())
    await triggerSearch({ order_number: query.trim() }, { skipCache: true })
  }

  async function handleToggleWatch(orderNumber: string) {
    const key = orderNumber.toLowerCase()
    if (watchedSet.has(key)) {
      removeWatchedOrder(orderNumber)
      const next = new Set(watchedSet)
      next.delete(key)
      setWatchedSet(next)
      setNotifMsg(`Rimosso dal monitoraggio: ${orderNumber}`)
    } else {
      // Request permission first
      const granted = await requestNotificationPermission()
      if (!granted) {
        setNotifStatus('denied')
        setNotifMsg('Per ricevere notifiche devi consentire le notifiche nel browser.')
        return
      }
      setNotifStatus('granted')
      addWatchedOrder(orderNumber)
      const next = new Set(watchedSet)
      next.add(key)
      setWatchedSet(next)
      setNotifMsg(`Attivate notifiche per l'ordine: ${orderNumber}`)
    }
    setTimeout(() => setNotifMsg(''), 4000)
  }

  const orders = (results ?? []) as Order[]
  const allReady = orders.length > 0 && orders.every(o => o.status === 'ready')
  const someReady = orders.some(o => o.status === 'ready')
  const isWatching = searched && watchedSet.has(searched.toLowerCase())

  return (
    <Layout sagraName={sagraName}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center pt-4">
          <h1 className="text-2xl font-bold mb-2">Cerca il tuo ordine</h1>
          <p className="text-muted-foreground text-sm">
            Inserisci il numero d'ordine ricevuto alla cassa per vedere lo stato dei tuoi piatti.
          </p>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Es. A42, 123..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-5 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Cerca'}
          </button>
        </form>

        {/* Notification message */}
        {notifMsg && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium
            ${notifStatus === 'denied'
              ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
              : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'}`}
          >
            {notifStatus === 'denied' ? <XCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {notifMsg}
          </div>
        )}

        {/* Results */}
        {searched && !loading && orders.length === 0 && (
          <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Nessun ordine trovato</p>
            <p className="text-sm mt-1">Verifica il numero d'ordine e riprova.</p>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-4">
            {/* Summary bar */}
            <div className={`rounded-2xl p-4 border-2 flex items-center justify-between gap-4
              ${allReady
                ? 'bg-green-50 border-green-400 dark:bg-green-900/20 dark:border-green-600'
                : someReady
                ? 'bg-amber-50 border-amber-400 dark:bg-amber-900/20 dark:border-amber-600'
                : 'bg-card border-border'}`}
            >
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ordine n°</p>
                <p className="text-2xl font-bold font-mono">{searched}</p>
                {allReady && (
                  <p className="text-green-700 dark:text-green-300 text-sm font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Tutti i tuoi piatti sono pronti!
                  </p>
                )}
                {someReady && !allReady && (
                  <p className="text-amber-700 dark:text-amber-300 text-sm font-semibold mt-1">
                    Alcuni piatti sono già pronti
                  </p>
                )}
              </div>

              <button
                onClick={() => handleToggleWatch(searched)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors
                  ${isWatching
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground'}`}
              >
                {isWatching ? (
                  <><Bell className="w-4 h-4" /> Notifiche ON</>
                ) : (
                  <><BellOff className="w-4 h-4" /> Avvisami</>
                )}
              </button>
            </div>

            {/* Order cards per stand */}
            <div className="space-y-3">
              {orders.map(order => (
                <div
                  key={order.id}
                  className={`rounded-xl border-2 bg-card overflow-hidden
                    ${order.status === 'ready' ? 'border-green-400 dark:border-green-600' : 'border-border'}`}
                  style={{ borderLeftColor: order.stand_color, borderLeftWidth: 6 }}
                >
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold font-mono text-base">{order.progressive_code}</span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
                          style={{ backgroundColor: order.stand_color }}
                        >
                          {order.stand_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(order.created_at)} {formatTime(order.created_at)}
                        </span>
                      </div>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  {/* Items */}
                  <div className="px-4 pb-3 space-y-1">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">
                            {item.quantity}
                          </span>
                          {item.product_name}
                        </span>
                        <span className="text-muted-foreground font-mono">
                          €{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    {order.notes && (
                      <div className="flex items-start gap-1.5 mt-2 bg-amber-50 dark:bg-amber-900/20 rounded px-2 py-1.5">
                        <StickyNote className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="text-xs text-amber-800 dark:text-amber-300">{order.notes}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Watched orders list */}
        {watchedSet.size > 0 && (
          <div className="bg-card border border-border rounded-2xl p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
              <Bell className="w-4 h-4 text-primary" />
              Ordini monitorati su questo dispositivo
            </h3>
            <div className="flex flex-wrap gap-2">
              {[...watchedSet].map(key => (
                <div
                  key={key}
                  className="flex items-center gap-2 bg-primary/10 text-primary rounded-full px-3 py-1 text-sm font-mono font-medium"
                >
                  #{key}
                  <button
                    onClick={() => handleToggleWatch(key)}
                    className="hover:text-destructive transition-colors"
                    aria-label="Rimuovi"
                  >
                    <BellOff className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
