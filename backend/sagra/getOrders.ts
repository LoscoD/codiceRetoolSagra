type Params = {
  status?: string   // comma-separated list or single value
  stand_id?: number
  limit?: number
}

export default async function (req: { params: Params; user: User }) {
  const { status, stand_id, limit } = req.params
  const conditions: string[] = []
  const values: unknown[] = []
  let idx = 1

  if (status) {
    const statuses = status.split(',').map(s => s.trim())
    conditions.push(`o.status = ANY($${idx}::text[])`)
    values.push(statuses)
    idx++
  }
  if (stand_id) {
    conditions.push(`o.stand_id = $${idx}`)
    values.push(stand_id)
    idx++
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const limitClause = limit ? `LIMIT $${idx}` : ''
  if (limit) values.push(limit)

  const result = await retoolDb.query(
    `SELECT o.*, s.name as stand_name, s.color as stand_color, s.prefix as stand_prefix
     FROM sagra_orders o
     JOIN sagra_stands s ON s.id = o.stand_id
     ${where}
     ORDER BY o.created_at DESC
     ${limitClause}`,
    values
  )
  return result.data
}
