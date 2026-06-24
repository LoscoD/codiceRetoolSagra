type Params = {
  id?: number
  date_label: string
  title: string
  description: string
  sort_order: number
}

export default async function (req: { params: Params; user: User }) {
  const { id, date_label, title, description, sort_order } = req.params
  if (id) {
    const result = await retoolDb.query(
      `UPDATE sagra_program_days SET date_label=$1, title=$2, description=$3, sort_order=$4
       WHERE id=$5 RETURNING *`,
      [date_label, title, description, sort_order, id]
    )
    return result.data[0]
  } else {
    const result = await retoolDb.query(
      `INSERT INTO sagra_program_days (date_label, title, description, sort_order)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [date_label, title, description, sort_order]
    )
    return result.data[0]
  }
}
