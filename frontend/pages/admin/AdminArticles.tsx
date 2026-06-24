import { useEffect, useState } from 'react'
import AdminLayout from './AdminLayout'
import { useGetArticles, useSaveArticle, useDeleteArticle } from '../../hooks/backend/sagra'
import { Article } from '../../types/sagra'
import { Plus, Pencil, Trash2, Save, X, Loader2, Newspaper, ImageIcon, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../lib/shadcn/utils'

type ArticleForm = {
  id?: number
  title: string
  subtitle: string
  content: string
  photo_url: string
  published: boolean
  sort_order: number
}

const empty = (): ArticleForm => ({
  title: '', subtitle: '', content: '', photo_url: '', published: true, sort_order: 0,
})

export default function AdminArticles() {
  const { data, trigger: triggerGet } = useGetArticles()
  const { trigger: save, loading: saving } = useSaveArticle()
  const { trigger: del } = useDeleteArticle()

  const articles = (data ?? []) as Article[]
  const [form, setForm] = useState<ArticleForm | null>(null)
  const [delConfirm, setDelConfirm] = useState<number | null>(null)

  useEffect(() => { triggerGet({}) }, [])

  function startCreate() {
    const nextSort = articles.length > 0 ? Math.max(...articles.map(a => a.sort_order)) + 1 : 0
    setForm({ ...empty(), sort_order: nextSort })
  }

  function startEdit(a: Article) {
    setForm({ id: a.id, title: a.title, subtitle: a.subtitle, content: a.content, photo_url: a.photo_url, published: a.published, sort_order: a.sort_order })
  }

  async function handleSave() {
    if (!form) return
    await save(form)
    setForm(null)
    triggerGet({}, { skipCache: true })
  }

  async function handleDelete(id: number) {
    await del({ id })
    setDelConfirm(null)
    triggerGet({}, { skipCache: true })
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Articoli</h1>
            <p className="text-muted-foreground text-sm mt-1">Gestisci i contenuti della pagina principale</p>
          </div>
          <button
            onClick={startCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Nuovo Articolo
          </button>
        </div>

        {/* Form */}
        {form && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold">{form.id ? 'Modifica Articolo' : 'Nuovo Articolo'}</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Titolo *</label>
                <input
                  value={form.title}
                  onChange={e => setForm(f => f && ({ ...f, title: e.target.value }))}
                  placeholder="Titolo dell'articolo"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Sottotitolo</label>
                <input
                  value={form.subtitle}
                  onChange={e => setForm(f => f && ({ ...f, subtitle: e.target.value }))}
                  placeholder="Sottotitolo o descrizione breve"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Testo</label>
                <textarea
                  value={form.content}
                  onChange={e => setForm(f => f && ({ ...f, content: e.target.value }))}
                  placeholder="Contenuto dell'articolo..."
                  rows={5}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm resize-vertical"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">URL Foto</label>
                <input
                  value={form.photo_url}
                  onChange={e => setForm(f => f && ({ ...f, photo_url: e.target.value }))}
                  placeholder="https://esempio.com/immagine.jpg"
                  type="url"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                {form.photo_url && (
                  <div className="mt-2 rounded-lg overflow-hidden h-40 bg-muted">
                    <img
                      src={form.photo_url}
                      alt="Anteprima"
                      className="w-full h-full object-cover"
                      onError={e => ((e.target as HTMLImageElement).style.display = 'none')}
                    />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Ordine visualizzazione</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={e => setForm(f => f && ({ ...f, sort_order: Number(e.target.value) }))}
                    className="w-full px-3 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Pubblicato</label>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setForm(f => f && ({ ...f, published: !f.published }))}
                      className={cn('w-12 h-6 rounded-full transition-colors relative', form.published ? 'bg-primary' : 'bg-muted')}
                    >
                      <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow', form.published ? 'translate-x-6' : '')} />
                    </button>
                    <span className="text-sm text-muted-foreground">{form.published ? 'Visibile' : 'Nascosto'}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={saving || !form.title}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors text-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Salva
              </button>
              <button onClick={() => setForm(null)} className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-accent transition-colors">
                <X className="w-4 h-4" /> Annulla
              </button>
            </div>
          </div>
        )}

        {/* Articles list */}
        {articles.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground bg-card border border-border rounded-2xl">
            <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Nessun articolo. Crea il primo articolo per la pagina principale.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {articles.map(article => (
              <div key={article.id} className={cn('bg-card border border-border rounded-xl overflow-hidden flex', !article.published && 'opacity-60')}>
                {article.photo_url && (
                  <div className="w-24 h-24 shrink-0 bg-muted hidden sm:block">
                    <img src={article.photo_url} alt="" className="w-full h-full object-cover"
                      onError={e => ((e.target as HTMLImageElement).parentElement!.style.display = 'none')} />
                  </div>
                )}
                {!article.photo_url && (
                  <div className="w-20 shrink-0 bg-muted hidden sm:flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-muted-foreground/40" />
                  </div>
                )}
                <div className="flex-1 px-4 py-3 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{article.title}</p>
                      {article.subtitle && <p className="text-sm text-primary truncate">{article.subtitle}</p>}
                      {article.content && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{article.content}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className={cn('flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', article.published ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-muted text-muted-foreground')}>
                        {article.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {article.published ? 'Visibile' : 'Nascosto'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-3">
                  <button onClick={() => startEdit(article)} className="p-2 rounded hover:bg-accent transition-colors" aria-label="Modifica">
                    <Pencil className="w-4 h-4" />
                  </button>
                  {delConfirm === article.id ? (
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleDelete(article.id)} className="px-2.5 py-1.5 rounded bg-destructive text-destructive-foreground text-xs font-medium">Elimina</button>
                      <button onClick={() => setDelConfirm(null)} className="px-2.5 py-1.5 rounded border border-border text-xs">No</button>
                    </div>
                  ) : (
                    <button onClick={() => setDelConfirm(article.id)} className="p-2 rounded hover:bg-destructive/10 hover:text-destructive transition-colors" aria-label="Elimina">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
