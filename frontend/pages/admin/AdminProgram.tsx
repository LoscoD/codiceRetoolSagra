import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import {
  useGetProgramDays, useSaveProgramDay, useDeleteProgramDay,
  useSaveProgramEvent, useDeleteProgramEvent
} from '../../hooks/backend/sagra'
import { ProgramDay, ProgramEvent } from '../../types/sagra'
import { Plus, Pencil, Trash2, Save, X, Loader2, CalendarDays, Clock, ChevronDown, ChevronUp } from 'lucide-react'

type DayForm = { id?: number; date_label: string; title: string; description: string; sort_order: number }
type EventForm = { id?: number; day_id: number; time_label: string; title: string; description: string; sort_order: number }

const emptyDay = (sort: number): DayForm => ({ date_label: '', title: '', description: '', sort_order: sort })
const emptyEvent = (dayId: number, sort: number): EventForm => ({ day_id: dayId, time_label: '', title: '', description: '', sort_order: sort })

export default function AdminProgram() {
  const { data, trigger: triggerGet } = useGetProgramDays()
  const { trigger: saveDay, loading: savingDay } = useSaveProgramDay()
  const { trigger: delDay } = useDeleteProgramDay()
  const { trigger: saveEvent, loading: savingEvent } = useSaveProgramEvent()
  const { trigger: delEvent } = useDeleteProgramEvent()

  const days = (data ?? []) as ProgramDay[]
  const [dayForm, setDayForm] = useState<DayForm | null>(null)
  const [eventForm, setEventForm] = useState<EventForm | null>(null)
  const [delDayConfirm, setDelDayConfirm] = useState<number | null>(null)
  const [delEventConfirm, setDelEventConfirm] = useState<number | null>(null)
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set())

  useEffect(() => { triggerGet({}) }, [])

  function toggleDay(id: number) {
    setExpandedDays(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleSaveDay() {
    if (!dayForm) return
    await saveDay(dayForm)
    setDayForm(null)
    triggerGet({}, { skipCache: true })
  }

  async function handleDeleteDay(id: number) {
    await delDay({ id })
    setDelDayConfirm(null)
    triggerGet({}, { skipCache: true })
  }

  async function handleSaveEvent() {
    if (!eventForm) return
    await saveEvent(eventForm)
    setEventForm(null)
    triggerGet({}, { skipCache: true })
  }

  async function handleDeleteEvent(id: number) {
    await delEvent({ id })
    setDelEventConfirm(null)
    triggerGet({}, { skipCache: true })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Programma</h1>
            <p className="text-muted-foreground text-sm mt-1">Gestisci le giornate e gli eventi della sagra</p>
          </div>
          <button
            onClick={() => setDayForm(emptyDay(days.length))}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuova Giornata
          </button>
        </div>

        {/* Day form */}
        {dayForm && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold">{dayForm.id ? 'Modifica Giornata' : 'Nuova Giornata'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Data/Label *</label>
                <input value={dayForm.date_label} onChange={e => setDayForm(f => f && ({ ...f, date_label: e.target.value }))}
                  placeholder="es. Venerdì 15 Agosto"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Titolo</label>
                <input value={dayForm.title} onChange={e => setDayForm(f => f && ({ ...f, title: e.target.value }))}
                  placeholder="es. Serata di apertura"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-medium">Descrizione</label>
                <textarea value={dayForm.description} onChange={e => setDayForm(f => f && ({ ...f, description: e.target.value }))}
                  rows={2} placeholder="Descrizione della giornata..."
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm resize-none" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Ordine</label>
                <input type="number" value={dayForm.sort_order} onChange={e => setDayForm(f => f && ({ ...f, sort_order: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleSaveDay} disabled={savingDay || !dayForm.date_label}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm">
                {savingDay ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Salva
              </button>
              <button onClick={() => setDayForm(null)} className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-accent transition-colors">
                <X className="w-4 h-4" /> Annulla
              </button>
            </div>
          </div>
        )}

        {/* Event form */}
        {eventForm && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold">{eventForm.id ? 'Modifica Evento' : 'Nuovo Evento'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Giornata</label>
                <select value={eventForm.day_id} onChange={e => setEventForm(f => f && ({ ...f, day_id: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm">
                  {days.map(d => <option key={d.id} value={d.id}>{d.date_label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Orario</label>
                <input value={eventForm.time_label} onChange={e => setEventForm(f => f && ({ ...f, time_label: e.target.value }))}
                  placeholder="es. 21:00"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-medium">Titolo evento *</label>
                <input value={eventForm.title} onChange={e => setEventForm(f => f && ({ ...f, title: e.target.value }))}
                  placeholder="es. Concerto Live"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-medium">Descrizione</label>
                <textarea value={eventForm.description} onChange={e => setEventForm(f => f && ({ ...f, description: e.target.value }))}
                  rows={2} placeholder="Descrizione dell'evento..."
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm resize-none" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Ordine</label>
                <input type="number" value={eventForm.sort_order} onChange={e => setEventForm(f => f && ({ ...f, sort_order: Number(e.target.value) }))}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={handleSaveEvent} disabled={savingEvent || !eventForm.title}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm">
                {savingEvent ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Salva
              </button>
              <button onClick={() => setEventForm(null)} className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-accent transition-colors">
                <X className="w-4 h-4" /> Annulla
              </button>
            </div>
          </div>
        )}

        {/* Days list */}
        {days.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground bg-card border border-border rounded-2xl">
            <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Nessuna giornata configurata. Aggiungi la prima giornata del programma.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {days.map(day => (
              <div key={day.id} className="bg-card border border-border rounded-2xl overflow-hidden">
                {/* Day header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-primary/5">
                  <CalendarDays className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold">{day.date_label}</p>
                    {day.title && <p className="text-sm text-primary">{day.title}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEventForm(emptyEvent(day.id, day.events.length))}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Evento
                    </button>
                    <button onClick={() => setDayForm({ id: day.id, date_label: day.date_label, title: day.title, description: day.description, sort_order: day.sort_order })}
                      className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="Modifica giornata">
                      <Pencil className="w-4 h-4" />
                    </button>
                    {delDayConfirm === day.id ? (
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleDeleteDay(day.id)} className="px-2.5 py-1.5 rounded bg-destructive text-destructive-foreground text-xs">Elimina</button>
                        <button onClick={() => setDelDayConfirm(null)} className="px-2.5 py-1.5 rounded border border-border text-xs">No</button>
                      </div>
                    ) : (
                      <button onClick={() => setDelDayConfirm(day.id)} className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors" aria-label="Elimina giornata">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => toggleDay(day.id)} className="p-2 rounded-lg hover:bg-accent transition-colors">
                      {expandedDays.has(day.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Events */}
                {(expandedDays.has(day.id) || day.events.length > 0) && (
                  <div>
                    {day.events.length === 0 ? (
                      <p className="px-5 py-4 text-sm text-muted-foreground italic">
                        Nessun evento. Clicca "+ Evento" per aggiungerne uno.
                      </p>
                    ) : (
                      <div className="divide-y divide-border">
                        {day.events.map((event: ProgramEvent) => (
                          <div key={event.id} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/10 transition-colors">
                            {event.time_label && (
                              <span className="flex items-center gap-1 text-xs font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full shrink-0">
                                <Clock className="w-3 h-3" /> {event.time_label}
                              </span>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">{event.title}</p>
                              {event.description && <p className="text-xs text-muted-foreground">{event.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => setEventForm({ id: event.id, day_id: day.id, time_label: event.time_label, title: event.title, description: event.description, sort_order: event.sort_order })}
                                className="p-1.5 rounded hover:bg-accent transition-colors" aria-label="Modifica">
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              {delEventConfirm === event.id ? (
                                <div className="flex items-center gap-1">
                                  <button onClick={() => handleDeleteEvent(event.id)} className="px-2 py-1 rounded bg-destructive text-destructive-foreground text-xs">Del</button>
                                  <button onClick={() => setDelEventConfirm(null)} className="px-2 py-1 rounded border border-border text-xs">No</button>
                                </div>
                              ) : (
                                <button onClick={() => setDelEventConfirm(event.id)} className="p-1.5 rounded hover:bg-destructive/10 hover:text-destructive transition-colors" aria-label="Elimina">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
