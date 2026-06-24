import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetStands, useGetProducts, useCreateOrders } from '../../hooks/backend/sagra'
import { Stand, Product } from '../../types/sagra'
import { Minus, Plus, Loader2, Check, Trash2, ShoppingCart } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

type CartItem = { product: Product; quantity: number }
type Cart = Record<number, CartItem> // product_id -> CartItem

export default function AdminNewOrder() {
  const { data: standsData, trigger: triggerStands } = useGetStands()
  const { data: productsData, trigger: triggerProducts } = useGetProducts()
  const { trigger: createOrders, loading: creating } = useCreateOrders()

  const stands = (standsData ?? []) as Stand[]
  const allProducts = (productsData ?? []) as Product[]

  const [mode, setMode] = useState<'single' | 'multi'>('single')
  const [selectedStand, setSelectedStand] = useState<number | null>(null)
  const [orderNumber, setOrderNumber] = useState('')
  const [cart, setCart] = useState<Cart>({})
  const [notes, setNotes] = useState<Record<number, string>>({}) // stand_id -> notes
  const [success, setSuccess] = useState<string[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    triggerStands({})
    triggerProducts({})
  }, [])

  // Active products for current stand(s)
  const activeStands = stands.filter(s => s.active)

  function displayProducts(): Product[] {
    if (mode === 'single' && selectedStand) {
      return allProducts.filter(p => p.stand_id === selectedStand && p.active)
    }
    if (mode === 'multi') {
      return allProducts.filter(p => p.active)
    }
    return []
  }

  function getStandForProduct(p: Product): Stand | undefined {
    return stands.find(s => s.id === p.stand_id)
  }

  function changeQty(product: Product, delta: number) {
    setCart(prev => {
      const cur = prev[product.id]?.quantity ?? 0
      const next = cur + delta
      if (next <= 0) {
        const { [product.id]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [product.id]: { product, quantity: next } }
    })
  }

  function getQty(productId: number) {
    return cart[productId]?.quantity ?? 0
  }

  // Group cart by stand
  function getStandOrders() {
    const grouped: Record<number, { stand: Stand; items: CartItem[]; notes: string }> = {}
    for (const item of Object.values(cart)) {
      const stand = getStandForProduct(item.product)
      if (!stand) continue
      if (!grouped[stand.id]) {
        grouped[stand.id] = { stand, items: [], notes: notes[stand.id] ?? '' }
      }
      grouped[stand.id]!.items.push(item)
    }
    return Object.values(grouped)
  }

  const standOrders = getStandOrders()
  const cartTotal = Object.values(cart).reduce((s, i) => s + parseFloat(i.product.price) * i.quantity, 0)
  const cartCount = Object.values(cart).reduce((s, i) => s + i.quantity, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!orderNumber.trim()) { setError('Inserisci il numero d\'ordine.'); return }
    if (standOrders.length === 0) { setError('Aggiungi almeno un prodotto.'); return }

    try {
      const result = await createOrders({
        order_number: orderNumber.trim(),
        orders: standOrders.map(({ stand, items, notes: n }) => ({
          stand_id: stand.id,
          notes: n,
          items: items.map(i => ({
            product_id: i.product.id,
            product_name: i.product.name,
            price: parseFloat(i.product.price),
            quantity: i.quantity,
          }))
        }))
      })
      const codes = (result as Array<Record<string, unknown>>).map(o => String(o['progressive_code']))
      setSuccess(codes)
      setCart({})
      setNotes({})
      setOrderNumber('')
    } catch (e) {
      setError('Errore nella creazione dell\'ordine. Riprova.')
    }
  }

  const products = displayProducts()
  // Group products by stand (for multi mode)
  const productsByStand = activeStands.reduce<Record<number, Product[]>>((acc, s) => {
    acc[s.id] = products.filter(p => p.stand_id === s.id)
    return acc
  }, {})

  return (
    <AdminLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Nuovo Ordine</h1>
          <p className="text-muted-foreground text-sm mt-1">Crea un ordine per uno o più stand</p>
        </div>

        {/* Success */}
        {success.length > 0 && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-xl p-4">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-300 font-semibold mb-2">
              <Check className="w-5 h-5" /> Ordine creato con successo!
            </div>
            <p className="text-sm text-green-700 dark:text-green-400">
              Codici generati: {success.map(c => (
                <span key={c} className="font-mono font-bold bg-green-100 dark:bg-green-900/40 px-2 py-0.5 rounded mx-1">{c}</span>
              ))}
            </p>
            <button onClick={() => setSuccess([])} className="mt-3 text-sm text-green-700 dark:text-green-400 underline">
              Crea un altro ordine
            </button>
          </div>
        )}

        {success.length === 0 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mode selector */}
            <div className="bg-card border border-border rounded-xl p-4 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-2">Modalità ordine</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setMode('single'); setCart({}) }}
                    className={cn(
                      'flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors border',
                      mode === 'single' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-accent'
                    )}
                  >
                    Stand singolo
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('multi'); setSelectedStand(null); setCart({}) }}
                    className={cn(
                      'flex-1 py-2.5 rounded-lg text-sm font-medium transition-colors border',
                      mode === 'multi' ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-accent'
                    )}
                  >
                    Più stand
                  </button>
                </div>
              </div>

              {/* Order number */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Numero d'ordine *</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={e => setOrderNumber(e.target.value)}
                  placeholder="es. A42, 123..."
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono"
                />
                <p className="text-xs text-muted-foreground">Numero assegnato dal cassiere al cliente</p>
              </div>

              {/* Stand selector (single mode) */}
              {mode === 'single' && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Stand *</label>
                  <div className="flex flex-wrap gap-2">
                    {activeStands.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => { setSelectedStand(s.id); setCart({}) }}
                        className={cn(
                          'px-4 py-2 rounded-lg text-sm font-medium transition-colors border flex items-center gap-2',
                          selectedStand === s.id ? 'text-white border-transparent' : 'border-border hover:bg-accent'
                        )}
                        style={selectedStand === s.id ? { backgroundColor: s.color, borderColor: s.color } : {}}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Products */}
            {products.length > 0 && (
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Selezione Prodotti</h3>
                  {cartCount > 0 && (
                    <button type="button" onClick={() => setCart({})} className="text-xs text-destructive hover:underline flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> Svuota selezione
                    </button>
                  )}
                </div>

                {mode === 'single' ? (
                  <div className="divide-y divide-border">
                    {products.map(p => (
                      <div key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/10">
                        <div>
                          <p className="text-sm font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">€{parseFloat(p.price).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => changeQty(p, -1)} disabled={getQty(p.id) === 0}
                            className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-accent disabled:opacity-30 transition-colors">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-sm">{getQty(p.id)}</span>
                          <button type="button" onClick={() => changeQty(p, 1)}
                            className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-accent transition-colors">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div>
                    {activeStands.map(stand => {
                      const sp = productsByStand[stand.id] ?? []
                      if (sp.length === 0) return null
                      return (
                        <div key={stand.id}>
                          <div className="px-5 py-2.5 flex items-center gap-2 border-b border-border" style={{ backgroundColor: stand.color + '18' }}>
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stand.color }} />
                            <span className="text-sm font-semibold">{stand.name}</span>
                          </div>
                          {sp.map(p => (
                            <div key={p.id} className="flex items-center justify-between px-5 py-3 hover:bg-muted/10 border-b border-border/50 last:border-b-0">
                              <div>
                                <p className="text-sm font-medium">{p.name}</p>
                                <p className="text-xs text-muted-foreground font-mono">€{parseFloat(p.price).toFixed(2)}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={() => changeQty(p, -1)} disabled={getQty(p.id) === 0}
                                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-accent disabled:opacity-30 transition-colors">
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-8 text-center font-mono font-bold text-sm">{getQty(p.id)}</span>
                                <button type="button" onClick={() => changeQty(p, 1)}
                                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-accent transition-colors">
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Notes per stand */}
            {standOrders.length > 0 && (
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-border bg-muted/20">
                  <h3 className="font-semibold text-sm">Note per stand</h3>
                </div>
                <div className="divide-y divide-border">
                  {standOrders.map(({ stand }) => (
                    <div key={stand.id} className="px-5 py-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stand.color }} />
                        <label className="text-sm font-medium">{stand.name}</label>
                      </div>
                      <input
                        type="text"
                        value={notes[stand.id] ?? ''}
                        onChange={e => setNotes(n => ({ ...n, [stand.id]: e.target.value }))}
                        placeholder="Note per questo stand..."
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cart summary */}
            {cartCount > 0 && (
              <div className="bg-primary/5 border border-primary/30 rounded-xl p-4 space-y-3">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-primary" />
                  Riepilogo ({cartCount} prodotti)
                </h3>
                {standOrders.map(({ stand, items }) => (
                  <div key={stand.id} className="space-y-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase" style={{ color: stand.color }}>{stand.name}</p>
                    {items.map(({ product, quantity }) => (
                      <div key={product.id} className="flex justify-between text-sm">
                        <span className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">{quantity}</span>
                          {product.name}
                        </span>
                        <span className="font-mono text-muted-foreground">€{(parseFloat(product.price) * quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-border font-semibold">
                  <span>Totale</span>
                  <span className="font-mono">€{cartTotal.toFixed(2)}</span>
                </div>
                {mode === 'multi' && standOrders.length > 1 && (
                  <p className="text-xs text-muted-foreground">
                    Verranno creati {standOrders.length} ordini separati (uno per ogni stand)
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="text-destructive text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={creating || cartCount === 0 || !orderNumber.trim()}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
              {creating ? 'Creazione in corso...' : `Crea Ordine${standOrders.length > 1 ? ` (${standOrders.length} stand)` : ''}`}
            </button>
          </form>
        )}
      </div>
    </AdminLayout>
  )
}
