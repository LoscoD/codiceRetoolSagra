type Params = {
  id?: number
  title: string
  subtitle: string
  content: string
  photo_url: string
  published: boolean
  sort_order: number
}

export default async function (req: { params: Params; user: User }) {
  const { id, title, subtitle, content, photo_url, published, sort_order } = req.params
  if (id) {
    const result = await retoolDb.query(
      `UPDATE sagra_articles SET title=$1, subtitle=$2, content=$3, photo_url=$4, published=$5, sort_order=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [title, subtitle, content, photo_url, published, sort_order, id]
    )
    return result.data[0]
  } else {
    const result = await retoolDb.query(
      `INSERT INTO sagra_articles (title, subtitle, content, photo_url, published, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, subtitle, content, photo_url, published, sort_order]
    )
    return result.data[0]
  }
}
