import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetOrderHistory, useGetStands } from '../../hooks/backend/sagra'
import { HistoryEntry, Stand } from '../../types/sagra'
import StatusBadge from '../../components/StatusBadge'
import { Fragment } from 'react'
import { History, Filter, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

const LIMIT = 50
const CHANGE_LABELS: Record<string, string> = {
  created: 'Creato',
  updated: 'Aggiornato',
  deleted: 'Eliminato',
}

export default function AdminHistory() {
  const { data, trigger } = useGetOrderHistory()
  const { data: standsData, trigger: triggerStands } = useGetStands()

  const stands = (standsData ?? []) as Stand[]
  const [standFilter, setStandFilter] = useState<number | 'all'>('all')
  const [offset, setOffset] = useState(0)
  const [expandedRow, setExpandedRow] = useState<number | null>(null)

  useEffect(() => {
    triggerStands({})
    loadData(0)
  }, [])

  function loadData(off: number, sid?: number | 'all') {
    const standId = (sid ?? standFilter) === 'all' ? undefined : (sid ?? standFilter) as number
    trigger({ stand_id: standId, limit: LIMIT, offset: off })
    setOffset(off)
  }

  function handleStandFilter(sid: number | 'all') {
    setStandFilter(sid)
    loadData(0, sid)
  }

  type HistoryResult = { data: HistoryEntry[]; total: number; limit: number; offset: number } | undefined
  const result = data as HistoryResult
  const entries = result?.data ?? []
  const total = result?.total ?? 0

  function formatDate(d: string) {
    return new Date(d).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Storico Ordini</h1>
          <p className="text-muted-foreground text-sm mt-1">Log di tutte le modifiche agli ordini</p>
        </div>

        {/* Stand filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          <button
            onClick={() => handleStandFilter('all')}
            className={cn('px-3 py-1 rounded-full text-sm transition-colors', standFilter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent')}
          >
            Tutti
          </button>
          {stands.map(s => (
            <button key={s.id} onClick={() => handleStandFilter(s.id)}
              className={cn('px-3 py-1 rounded-full text-sm transition-colors flex items-center gap-1.5', standFilter === s.id ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-accent')}
              style={standFilter === s.id ? { backgroundColor: s.color } : {}}>
              {s.name}
            </button>
          ))}
        </div>

        {/* Stats */}
        <p className="text-sm text-muted-foreground">{total} record totali</p>

        {/* Table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {entries.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Nessun record nello storico</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">Data</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Codice</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">N° Ordine</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stand</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Stato</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Modifica</th>
                    <th className="px-4 py-3 w-8" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {entries.map(entry => (
                    <Fragment key={entry.id}>
                      <tr
                        className="hover:bg-muted/20 transition-colors cursor-pointer"
                        onClick={() => setExpandedRow(expandedRow === entry.id ? null : entry.id)}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{formatDate(entry.changed_at)}</td>
                        <td className="px-4 py-3">
                          <span
                            className="font-mono font-bold text-xs px-2 py-0.5 rounded text-white"
                            style={{ backgroundColor: entry.stand_color || '#666' }}
                          >
                            {entry.progressive_code}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground hidden md:table-cell">
                          #{entry.order_number}
                        </td>
                        <td className="px-4 py-3 text-xs">{entry.stand_name}</td>
                        <td className="px-4 py-3"><StatusBadge status={entry.status} /></td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full',
                            entry.change_type === 'created' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
                            entry.change_type === 'updated' && 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
                            entry.change_type === 'deleted' && 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
                          )}>
                            {CHANGE_LABELS[entry.change_type] ?? entry.change_type}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {expandedRow === entry.id ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                        </td>
                      </tr>
                      {expandedRow === entry.id && (
                        <tr className="bg-muted/10">
                          <td colSpan={7} className="px-6 py-3">
                            <div className="space-y-2">
                              {entry.notes && (
                                <p className="text-xs text-muted-foreground"><span className="font-medium">Note:</span> {entry.notes}</p>
                              )}
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-1">Prodotti:</p>
                                {entry.items && (entry.items as Array<{product_name: string; quantity: number; price: number}>).length > 0 ? (
                                  <ul className="space-y-0.5">
                                    {(entry.items as Array<{product_name: string; quantity: number; price: number}>).map((item, i) => (
                                      <li key={i} className="text-xs flex gap-2">
                                        <span className="font-bold">×{item.quantity}</span>
                                        <span>{item.product_name}</span>
                                        <span className="text-muted-foreground font-mono">€{(item.price * item.quantity).toFixed(2)}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : <p className="text-xs text-muted-foreground italic">Nessun prodotto</p>}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {offset + 1}–{Math.min(offset + LIMIT, total)} di {total}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => loadData(Math.max(0, offset - LIMIT))}
                disabled={offset === 0}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border text-sm hover:bg-accent disabled:opacity-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Precedente
              </button>
              <button
                onClick={() => loadData(offset + LIMIT)}
                disabled={offset + LIMIT >= total}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-border text-sm hover:bg-accent disabled:opacity-50 transition-colors"
              >
                Successivo <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
