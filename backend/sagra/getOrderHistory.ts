type Params = {
  stand_id?: number
  limit?: number
  offset?: number
}

export default async function (req: { params: Params; user: User }) {
  const { stand_id, limit = 100, offset = 0 } = req.params
  const conditions: string[] = []
  const values: unknown[] = []
  let idx = 1

  if (stand_id) {
    conditions.push(`stand_id = $${idx}`)
    values.push(stand_id)
    idx++
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  values.push(limit)
  values.push(offset)

  const result = await retoolDb.query(
    `SELECT * FROM sagra_orders_history
     ${where}
     ORDER BY changed_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    values
  )

  const countRes = await retoolDb.query<{ total: string }>(
    `SELECT COUNT(*) as total FROM sagra_orders_history ${where}`,
    conditions.length ? values.slice(0, -2) : []
  )

  return {
    data: result.data,
    total: parseInt(countRes.data[0]?.total ?? '0', 10),
    limit,
    offset,
  }
}
