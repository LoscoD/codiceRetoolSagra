type Params = { key: string; value: string }

export default async function (req: { params: Params; user: User }) {
  const { key, value } = req.params
  await retoolDb.query(
    `INSERT INTO sagra_config (key, value, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=NOW()`,
    [key, value]
  )
  return { success: true, key, value }
}
