type Params = { id: number }

export default async function (req: { params: Params; user: User }) {
  const { id } = req.params

  // Fetch before deleting
  const orderRes = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color
     FROM sagra_orders o JOIN sagra_stands s ON s.id = o.stand_id
     WHERE o.id=$1`,
    [id]
  )
  const order = orderRes.data[0] as Record<string, unknown>
  if (!order) throw new Error('Order not found')

  // History record
  await retoolDb.query(
    `INSERT INTO sagra_orders_history (order_id, order_number, progressive_code, stand_id, stand_name, stand_color, status, notes, items, change_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, 'deleted')`,
    [
      id,
      order['order_number'],
      order['progressive_code'],
      order['stand_id'],
      order['stand_name'],
      order['stand_color'],
      order['status'],
      order['notes'],
      JSON.stringify(order['items']),
    ]
  )

  await retoolDb.query(`DELETE FROM sagra_orders WHERE id=$1`, [id])
  return { success: true }
}
