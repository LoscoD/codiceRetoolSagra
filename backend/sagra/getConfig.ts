type Params = Record<string, never>

export default async function (_req: { params: Params; user: User }) {
  const result = await retoolDb.query<{ key: string; value: string }>(
    `SELECT key, value FROM sagra_config`
  )
  const config: Record<string, string> = {}
  for (const row of result.data) {
    config[row.key] = row.value
  }
  return config
}
