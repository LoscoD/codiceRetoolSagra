import { useEffect, useRef, useCallback } from 'react'

const STORAGE_KEY = 'sagra_watched_orders'
const POLL_INTERVAL = 5000

export type WatchedOrder = {
  order_number: string
  addedAt: number
  // snapshot of last known statuses per stand: { progressive_code: status }
  lastStatuses: Record<string, string>
}

export function getWatchedOrders(): WatchedOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as WatchedOrder[]) : []
  } catch {
    return []
  }
}

export function setWatchedOrders(orders: WatchedOrder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
}

export function addWatchedOrder(order_number: string) {
  const existing = getWatchedOrders()
  if (existing.some(o => o.order_number.toLowerCase() === order_number.toLowerCase())) return
  setWatchedOrders([...existing, { order_number, addedAt: Date.now(), lastStatuses: {} }])
}

export function removeWatchedOrder(order_number: string) {
  const existing = getWatchedOrders()
  setWatchedOrders(existing.filter(o => o.order_number.toLowerCase() !== order_number.toLowerCase()))
}

export function useOrderNotifications(
  fetchFn: (orderNumber: string) => Promise<Array<{ progressive_code: string; status: string; stand_name: string; order_number: string }>>
) {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const checkOrders = useCallback(async () => {
    const watched = getWatchedOrders()
    if (watched.length === 0) return

    const updated = [...watched]
    let changed = false

    for (let i = 0; i < updated.length; i++) {
      const w = updated[i]!
      try {
        const orders = await fetchFn(w.order_number)
        const newStatuses: Record<string, string> = {}
        for (const o of orders) {
          newStatuses[o.progressive_code] = o.status
        }

        // Check for newly ready orders
        for (const [code, status] of Object.entries(newStatuses)) {
          const prev = w.lastStatuses[code]
          if (status === 'ready' && prev !== 'ready') {
            const order = orders.find(o => o.progressive_code === code)
            const standName = order?.stand_name ?? code
            showNotification(w.order_number, standName, code)
          }
        }

        updated[i] = { ...w, lastStatuses: newStatuses }
        changed = true
      } catch {
        // ignore fetch errors
      }
    }

    if (changed) setWatchedOrders(updated)
  }, [fetchFn])

  useEffect(() => {
    // Check immediately
    checkOrders()
    timerRef.current = setInterval(checkOrders, POLL_INTERVAL)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [checkOrders])
}

function showNotification(orderNumber: string, standName: string, code: string) {
  if (typeof Notification === 'undefined') return
  if (Notification.permission !== 'granted') return
  try {
    new Notification(`🍽️ Ordine ${code} pronto!`, {
      body: `Il tuo ordine n° ${orderNumber} presso ${standName} è pronto per il ritiro!`,
      icon: '/favicon.ico',
      tag: code,
    })
  } catch {
    // ignore
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}
