import { useEffect } from 'react'
import AdminLayout from './AdminLayout'
import { useGetDashboard } from '../../hooks/backend/sagra'
import { Order } from '../../types/sagra'
import { Link } from 'react-router-dom'
import { PlusCircle, Store, Package2, History, ChefHat, Clock, CheckCircle2 } from 'lucide-react'

export default function AdminHome() {
  const { data, trigger } = useGetDashboard()

  useEffect(() => { trigger({}) }, [])

  type DashData = { orders: Order[]; stands: { id: number; name: string; color: string }[]; lastReady: Order | null }
  const dash = data as DashData | undefined

  const preparing = dash?.orders.filter((o: Order) => o.status === 'preparing').length ?? 0
  const ready = dash?.orders.filter((o: Order) => o.status === 'ready').length ?? 0
  const total = (preparing + ready)

  const cards = [
    { label: 'In preparazione', value: preparing, icon: ChefHat, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Pronti', value: ready, icon: CheckCircle2, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Attivi totali', value: total, icon: Clock, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Stand attivi', value: dash?.stands.length ?? 0, icon: Store, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ]

  const quickLinks = [
    { to: '/admin/nuovo-ordine', label: 'Nuovo Ordine', icon: PlusCircle, desc: 'Inserisci un nuovo ordine' },
    { to: '/admin/ordini', label: 'Gestisci Ordini', icon: Store, desc: 'Visualizza e aggiorna gli ordini' },
    { to: '/admin/prodotti', label: 'Prodotti', icon: Package2, desc: 'Gestisci il menu degli stand' },
    { to: '/admin/storico', label: 'Storico', icon: History, desc: 'Consulta lo storico ordini' },
  ]

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Pannello di Controllo</h1>
          <p className="text-muted-foreground mt-1">Benvenuto nell'area amministratori della sagra</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Azioni Rapide</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map(({ to, label, icon: Icon, desc }) => (
              <Link
                key={to}
                to={to}
                className="bg-card border border-border rounded-xl p-5 hover:bg-accent hover:border-primary transition-all group flex flex-col gap-3"
              >
                <Icon className="w-6 h-6 text-primary" />
                <div>
                  <p className="font-semibold group-hover:text-primary transition-colors">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Stand overview */}
        {dash && dash.stands.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Stato Stand</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dash.stands.map((stand) => {
                const standOrders = dash.orders.filter((o: Order) => o.stand_id === stand.id)
                const prepCount = standOrders.filter(o => o.status === 'preparing').length
                const readyCount = standOrders.filter(o => o.status === 'ready').length
                return (
                  <div key={stand.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                    <div className="w-4 h-full min-h-[48px] rounded-full" style={{ backgroundColor: stand.color }} />
                    <div className="flex-1">
                      <p className="font-semibold">{stand.name}</p>
                      <div className="flex gap-3 mt-1 text-xs">
                        <span className="text-amber-600 dark:text-amber-400">{prepCount} in prep.</span>
                        <span className="text-green-600 dark:text-green-400">{readyCount} pronti</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
