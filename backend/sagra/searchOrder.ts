type Params = { order_number: string }

export default async function (req: { params: Params; user: User }) {
  const { order_number } = req.params
  if (!order_number || !order_number.trim()) return []

  const result = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color, s.prefix as stand_prefix
     FROM sagra_orders o
     JOIN sagra_stands s ON s.id = o.stand_id
     WHERE LOWER(o.order_number) = LOWER($1)
     ORDER BY o.created_at ASC`,
    [order_number.trim()]
  )
  return result.data
}
