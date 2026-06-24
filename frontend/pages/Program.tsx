import { useEffect } from 'react'
import Layout from '../components/Layout'
import { useGetProgramDays } from '../hooks/backend/sagra'
import { useGetConfig } from '../hooks/backend/sagra'
import { ProgramDay, ProgramEvent } from '../types/sagra'
import { CalendarDays, Clock, Loader2, Music } from 'lucide-react'

export default function Program() {
  const { data: days, loading, trigger } = useGetProgramDays()
  const { data: config, trigger: triggerConfig } = useGetConfig()

  useEffect(() => {
    trigger({})
    triggerConfig({})
  }, [])

  const sagraName = (config as Record<string, string> | undefined)?.['sagra_name'] ?? 'Sagra di Paese'

  return (
    <Layout sagraName={sagraName}>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center pt-4">
          <h1 className="text-3xl font-bold mb-2">Programma della Sagra</h1>
          <p className="text-muted-foreground">Tutti gli eventi e gli appuntamenti</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !days || (days as ProgramDay[]).length === 0 ? (
          <div className="text-center py-20 text-muted-foreground bg-card border border-border rounded-2xl">
            <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Programma non ancora disponibile</p>
            <p className="text-sm mt-1">Torna presto per scoprire tutti gli eventi!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {(days as ProgramDay[]).map(day => (
              <div key={day.id} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
                {/* Day header */}
                <div className="bg-primary/5 border-b border-border px-6 py-4 flex items-center gap-3">
                  <CalendarDays className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <h2 className="text-xl font-bold">{day.date_label}</h2>
                    {day.title && (
                      <p className="text-primary font-medium text-sm">{day.title}</p>
                    )}
                    {day.description && (
                      <p className="text-muted-foreground text-sm mt-0.5">{day.description}</p>
                    )}
                  </div>
                </div>

                {/* Events */}
                {day.events.length === 0 ? (
                  <div className="px-6 py-5 text-muted-foreground text-sm italic">
                    Nessun evento programmato per questa giornata.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {day.events.map((event: ProgramEvent, idx: number) => (
                      <div
                        key={event.id}
                        className="px-6 py-4 flex items-start gap-4 hover:bg-accent/30 transition-colors"
                      >
                        {/* Timeline dot */}
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1" />
                          {idx < day.events.length - 1 && (
                            <div className="w-0.5 h-6 bg-border" />
                          )}
                        </div>

                        {/* Event content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <h3 className="font-semibold text-base flex items-center gap-2">
                                <Music className="w-4 h-4 text-primary shrink-0" />
                                {event.title}
                              </h3>
                              {event.description && (
                                <p className="text-muted-foreground text-sm mt-0.5">{event.description}</p>
                              )}
                            </div>
                            {event.time_label && (
                              <span className="flex items-center gap-1 text-sm font-mono font-semibold text-primary bg-primary/10 px-3 py-0.5 rounded-full shrink-0">
                                <Clock className="w-3.5 h-3.5" />
                                {event.time_label}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
