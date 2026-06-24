type Params = {
  id?: number
  name: string
  prefix: string
  color: string
  sort_order: number
  active: boolean
}

export default async function (req: { params: Params; user: User }) {
  const { id, name, prefix, color, sort_order, active } = req.params

  if (id) {
    const result = await retoolDb.query(
      `UPDATE sagra_stands SET name=$1, prefix=$2, color=$3, sort_order=$4, active=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [name, prefix.toUpperCase(), color, sort_order, active, id]
    )
    return result.data[0]
  } else {
    const result = await retoolDb.query(
      `INSERT INTO sagra_stands (name, prefix, color, sort_order, active)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, prefix.toUpperCase(), color, sort_order, active]
    )
    return result.data[0]
  }
}
