type Params = Record<string, never>

export default async function (_req: { params: Params; user: User }) {
  // Snapshot all orders to history first
  await retoolDb.query(
    `INSERT INTO sagra_orders_history (order_id, order_number, progressive_code, stand_id, stand_name, stand_color, status, notes, items, change_type)
     SELECT o.id, o.order_number, o.progressive_code, o.stand_id, s.name, s.color, o.status, o.notes, o.items, 'deleted'
     FROM sagra_orders o JOIN sagra_stands s ON s.id = o.stand_id`
  )
  const res = await retoolDb.query<{ count: string }>(`SELECT COUNT(*) as count FROM sagra_orders`)
  const count = res.data[0]?.count ?? '0'
  await retoolDb.query(`DELETE FROM sagra_orders`)
  return { deleted: count }
}
