type Params = { published_only?: boolean }

export default async function (req: { params: Params; user: User }) {
  const { published_only = false } = req.params
  const where = published_only ? `WHERE published = true` : ''
  const result = await retoolDb.query(
    `SELECT * FROM sagra_articles ${where} ORDER BY sort_order ASC, id ASC`
  )
  return result.data
}
