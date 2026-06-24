import { ReactNode, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'
import {
  LayoutDashboard, PlusCircle, Store, Package2, Newspaper, CalendarDays,
  History, LogOut, Menu, X, UtensilsCrossed, Settings, Home,
} from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'
import AdminGuard from './AdminGuard'

const navItems = [
  { to: '/admin', label: 'Pannello', icon: LayoutDashboard, exact: true },
  { to: '/admin/ordini', label: 'Ordini', icon: Store },
  { to: '/admin/nuovo-ordine', label: 'Nuovo Ordine', icon: PlusCircle },
  { to: '/admin/stand', label: 'Stand', icon: UtensilsCrossed },
  { to: '/admin/prodotti', label: 'Prodotti', icon: Package2 },
  { to: '/admin/articoli', label: 'Articoli', icon: Newspaper },
  { to: '/admin/programma', label: 'Programma', icon: CalendarDays },
  { to: '/admin/storico', label: 'Storico Ordini', icon: History },
  { to: '/admin/impostazioni', label: 'Impostazioni', icon: Settings },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const location = useLocation()
  const { logout } = useAdmin()

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-primary">
          <UtensilsCrossed className="w-5 h-5" />
          <span>Sagra Admin</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-accent rounded-md">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? location.pathname === to : location.pathname.startsWith(to) && to !== '/admin'
            || (to === '/admin' && location.pathname === '/admin')
          return (
            <Link
              key={to}
              to={to}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        >
          <Home className="w-4 h-4 shrink-0" />
          Sito Pubblico
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Esci
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AdminGuard>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-60 border-r border-border bg-card fixed inset-y-0 z-40">
          <SidebarContent />
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <aside className="relative w-64 bg-card border-r border-border h-full z-10">
              <SidebarContent onClose={() => setMobileOpen(false)} />
            </aside>
          </div>
        )}

        {/* Content area */}
        <div className="flex-1 lg:pl-60 flex flex-col min-h-screen">
          {/* Mobile top bar */}
          <div className="lg:hidden sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border px-4 h-14 flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-md hover:bg-accent transition-colors"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-primary">Sagra Admin</span>
          </div>

          <main className="flex-1 p-4 lg:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  )
}
