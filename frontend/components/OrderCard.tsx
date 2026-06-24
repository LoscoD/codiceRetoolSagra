import { Order, OrderItem } from '../types/sagra'
import StatusBadge from './StatusBadge'
import { cn } from '../lib/shadcn/utils'
import { Clock, StickyNote, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

type Props = {
  order: Order
  compact?: boolean
  actions?: React.ReactNode
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

function formatTotal(items: OrderItem[]) {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
}

export default function OrderCard({ order, compact = false, actions }: Props) {
  const [expanded, setExpanded] = useState(!compact)

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card shadow-sm overflow-hidden transition-all',
        order.status === 'ready' && 'ring-2 ring-green-500 dark:ring-green-400'
      )}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 gap-2"
        style={{ borderLeft: `4px solid ${order.stand_color}` }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base font-mono">{order.progressive_code}</span>
              <span className="text-muted-foreground text-sm">#{order.order_number}</span>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTime(order.created_at)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={order.status} />
          {compact && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="p-1 rounded hover:bg-accent transition-colors"
            >
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      {expanded && (
        <div className="px-4 pb-3 pt-1 space-y-2">
          {order.items.length > 0 ? (
            <ul className="space-y-1">
              {order.items.map((item, i) => (
                <li key={i} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">
                      {item.quantity}
                    </span>
                    {item.product_name}
                  </span>
                  <span className="text-muted-foreground font-mono text-xs">
                    €{(item.price * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground italic">Nessun prodotto</p>
          )}

          {order.notes && (
            <div className="flex items-start gap-1.5 text-sm bg-amber-50 dark:bg-amber-900/20 rounded-md px-3 py-2">
              <StickyNote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span className="text-amber-800 dark:text-amber-300">{order.notes}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted-foreground font-mono">
              Totale: €{formatTotal(order.items)}
            </span>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
        </div>
      )}

      {!expanded && actions && (
        <div className="px-4 pb-3 flex justify-end gap-2">{actions}</div>
      )}
    </div>
  )
}
