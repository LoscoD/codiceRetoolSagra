type OrderItem = {
  product_id: number
  product_name: string
  price: number
  quantity: number
}

type StandOrder = {
  stand_id: number
  items: OrderItem[]
  notes: string
}

type Params = {
  order_number: string
  orders: StandOrder[]
}

export default async function (req: { params: Params; user: User }) {
  const { order_number, orders } = req.params
  const createdOrders: unknown[] = []

  for (const standOrder of orders) {
    if (!standOrder.items || standOrder.items.length === 0) continue

    // Atomically increment counter and get prefix
    const counterResult = await retoolDb.query<{ last_counter: number; prefix: string }>(
      `UPDATE sagra_stands SET last_counter = last_counter + 1, updated_at=NOW()
       WHERE id=$1 RETURNING last_counter, prefix`,
      [standOrder.stand_id]
    )
    const row = counterResult.data[0]
    if (!row) throw new Error(`Stand ${standOrder.stand_id} not found`)

    const paddedNum = String(row.last_counter).padStart(4, '0')
    const progressive_code = `${row.prefix}${paddedNum}`

    const itemsJson = JSON.stringify(standOrder.items)

    const result = await retoolDb.query(
      `INSERT INTO sagra_orders (order_number, progressive_code, stand_id, status, notes, items)
       VALUES ($1, $2, $3, 'preparing', $4, $5::jsonb)
       RETURNING *`,
      [order_number, progressive_code, standOrder.stand_id, standOrder.notes || '', itemsJson]
    )
    const newOrder = result.data[0]

    // Insert into history
    const standRes = await retoolDb.query<{ name: string; color: string }>(
      `SELECT name, color FROM sagra_stands WHERE id=$1`,
      [standOrder.stand_id]
    )
    const stand = standRes.data[0]

    await retoolDb.query(
      `INSERT INTO sagra_orders_history (order_id, order_number, progressive_code, stand_id, stand_name, stand_color, status, notes, items, change_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, 'created')`,
      [
        (newOrder as Record<string, unknown>)['id'],
        order_number,
        progressive_code,
        standOrder.stand_id,
        stand?.name ?? '',
        stand?.color ?? '',
        'preparing',
        standOrder.notes || '',
        itemsJson
      ]
    )

    createdOrders.push(newOrder)
  }

  return createdOrders
}
