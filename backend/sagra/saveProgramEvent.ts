type Params = {
  id?: number
  day_id: number
  time_label: string
  title: string
  description: string
  sort_order: number
}

export default async function (req: { params: Params; user: User }) {
  const { id, day_id, time_label, title, description, sort_order } = req.params
  if (id) {
    const result = await retoolDb.query(
      `UPDATE sagra_program_events SET day_id=$1, time_label=$2, title=$3, description=$4, sort_order=$5
       WHERE id=$6 RETURNING *`,
      [day_id, time_label, title, description, sort_order, id]
    )
    return result.data[0]
  } else {
    const result = await retoolDb.query(
      `INSERT INTO sagra_program_events (day_id, time_label, title, description, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [day_id, time_label, title, description, sort_order]
    )
    return result.data[0]
  }
}
