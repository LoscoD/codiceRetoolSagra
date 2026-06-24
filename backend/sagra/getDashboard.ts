type Params = Record<string, never>

export default async function (_req: { params: Params; user: User }) {
  // Active orders (preparing + ready), grouped by stand
  const ordersRes = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color, s.prefix as stand_prefix, s.sort_order as stand_sort_order
     FROM sagra_orders o
     JOIN sagra_stands s ON s.id = o.stand_id
     WHERE o.status IN ('preparing', 'ready')
     ORDER BY s.sort_order ASC, o.created_at ASC`
  )

  // Last order that became ready (most recent status_ready_at)
  const lastReadyRes = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color
     FROM sagra_orders o JOIN sagra_stands s ON s.id = o.stand_id
     WHERE o.status = 'ready' AND o.status_ready_at IS NOT NULL
     ORDER BY o.status_ready_at DESC LIMIT 1`
  )

  // Oldest order still ready (oldest status_ready_at among ready orders)
  const oldestReadyRes = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color
     FROM sagra_orders o JOIN sagra_stands s ON s.id = o.stand_id
     WHERE o.status = 'ready' AND o.status_ready_at IS NOT NULL
     ORDER BY o.status_ready_at ASC LIMIT 1`
  )

  // Stands list for layout
  const standsRes = await retoolDb.query(
    `SELECT * FROM sagra_stands WHERE active=true ORDER BY sort_order ASC`
  )

  return {
    orders: ordersRes.data,
    lastReady: lastReadyRes.data[0] ?? null,
    oldestReady: oldestReadyRes.data[0] ?? null,
    stands: standsRes.data,
  }
}
