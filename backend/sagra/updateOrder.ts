type Params = {
  id: number
  status?: string
  notes?: string
}

export default async function (req: { params: Params; user: User }) {
  const { id, status, notes } = req.params

  // Build update query dynamically
  const setClauses: string[] = ['updated_at=NOW()']
  const values: unknown[] = []
  let idx = 1

  if (status !== undefined) {
    setClauses.push(`status=$${idx}`)
    values.push(status)
    idx++
    if (status === 'ready') {
      setClauses.push(`status_ready_at=NOW()`)
    }
  }
  if (notes !== undefined) {
    setClauses.push(`notes=$${idx}`)
    values.push(notes)
    idx++
  }

  values.push(id)
  const result = await retoolDb.query(
    `UPDATE sagra_orders SET ${setClauses.join(', ')} WHERE id=$${idx} RETURNING *`,
    values
  )
  const updated = result.data[0] as Record<string, unknown>
  if (!updated) throw new Error('Order not found')

  // Get stand info
  const standRes = await retoolDb.query<{ name: string; color: string }>(
    `SELECT name, color FROM sagra_stands WHERE id=$1`,
    [updated['stand_id']]
  )
  const stand = standRes.data[0]

  // Insert history record
  await retoolDb.query(
    `INSERT INTO sagra_orders_history (order_id, order_number, progressive_code, stand_id, stand_name, stand_color, status, notes, items, change_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, 'updated')`,
    [
      id,
      updated['order_number'],
      updated['progressive_code'],
      updated['stand_id'],
      stand?.name ?? '',
      stand?.color ?? '',
      updated['status'],
      updated['notes'],
      JSON.stringify(updated['items']),
    ]
  )

  return updated
}
