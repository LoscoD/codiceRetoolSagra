type Params = Record<string, never>

export default async function (_req: { params: Params; user: User }) {
  const daysRes = await retoolDb.query(
    `SELECT * FROM sagra_program_days ORDER BY sort_order ASC, id ASC`
  )
  const eventsRes = await retoolDb.query(
    `SELECT * FROM sagra_program_events ORDER BY sort_order ASC, id ASC`
  )
  const days = daysRes.data as Array<Record<string, unknown>>
  const events = eventsRes.data as Array<Record<string, unknown>>

  return days.map(day => ({
    ...day,
    events: events.filter(e => e['day_id'] === day['id']),
  }))
}
