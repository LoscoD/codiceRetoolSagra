type Params = Record<string, never>

export default async function (_req: { params: Params; user: User }) {
  const result = await retoolDb.query<{
    id: number
    name: string
    prefix: string
    color: string
    sort_order: number
    active: boolean
    last_counter: number
    created_at: string
    updated_at: string
  }>(`SELECT * FROM sagra_stands ORDER BY sort_order ASC, id ASC`)
  return result.data
}
