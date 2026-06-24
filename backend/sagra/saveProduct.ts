type Params = {
  id?: number
  stand_id: number
  name: string
  price: number
  active: boolean
  sort_order: number
}

export default async function (req: { params: Params; user: User }) {
  const { id, stand_id, name, price, active, sort_order } = req.params
  if (id) {
    const result = await retoolDb.query(
      `UPDATE sagra_products SET stand_id=$1, name=$2, price=$3, active=$4, sort_order=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [stand_id, name, price, active, sort_order, id]
    )
    return result.data[0]
  } else {
    const result = await retoolDb.query(
      `INSERT INTO sagra_products (stand_id, name, price, active, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [stand_id, name, price, active, sort_order]
    )
    return result.data[0]
  }
}
