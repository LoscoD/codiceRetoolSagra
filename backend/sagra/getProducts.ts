type Params = { stand_id?: number }

export default async function (req: { params: Params; user: User }) {
  const { stand_id } = req.params
  if (stand_id) {
    const result = await retoolDb.query<{
      id: number; stand_id: number; name: string; price: string; active: boolean; sort_order: number; created_at: string
    }>(
      `SELECT p.*, s.name as stand_name, s.color as stand_color
       FROM sagra_products p JOIN sagra_stands s ON s.id = p.stand_id
       WHERE p.stand_id=$1 ORDER BY p.sort_order ASC, p.id ASC`,
      [stand_id]
    )
    return result.data
  }
  const result = await retoolDb.query<{
    id: number; stand_id: number; name: string; price: string; active: boolean; sort_order: number; stand_name: string; stand_color: string
  }>(
    `SELECT p.*, s.name as stand_name, s.color as stand_color
     FROM sagra_products p JOIN sagra_stands s ON s.id = p.stand_id
     ORDER BY s.sort_order ASC, p.sort_order ASC, p.id ASC`
  )
  return result.data
}
