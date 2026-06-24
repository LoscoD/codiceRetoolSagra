import { useEffect } from 'react'
import Layout from '../components/Layout'
import { useGetArticles } from '../hooks/backend/sagra'
import { useGetConfig } from '../hooks/backend/sagra'
import { Article } from '../types/sagra'
import { ImageIcon, Loader2 } from 'lucide-react'

export default function Home() {
  const { data: articles, loading, trigger } = useGetArticles()
  const { data: config, trigger: triggerConfig } = useGetConfig()

  useEffect(() => {
    trigger({ published_only: true })
    triggerConfig({})
  }, [])

  const sagraName = config?.['sagra_name'] ?? 'Sagra di Paese'

  return (
    <Layout sagraName={sagraName}>
      {/* Hero */}
      <div className="text-center py-12 mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
          {sagraName}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Benvenuti alla nostra sagra! Usa la dashboard per seguire in tempo reale lo stato dei tuoi ordini.
        </p>
      </div>

      {/* Articles */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !articles || articles.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg">Nessun articolo pubblicato al momento.</p>
        </div>
      ) : (
        <div className="grid gap-8">
          {(articles as Article[]).map((article, idx) => (
            <article
              key={article.id}
              className={`grid md:grid-cols-2 gap-6 bg-card border border-border rounded-2xl overflow-hidden shadow-sm ${idx % 2 === 1 ? 'md:[&>*:first-child]:order-2' : ''}`}
            >
              {/* Image */}
              {article.photo_url ? (
                <div className="h-64 md:h-auto overflow-hidden bg-muted">
                  <img
                    src={article.photo_url}
                    alt={article.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              ) : (
                <div className="h-48 md:h-auto bg-muted flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-muted-foreground/40" />
                </div>
              )}

              {/* Content */}
              <div className="p-6 flex flex-col justify-center">
                <h2 className="text-2xl font-bold mb-2">{article.title}</h2>
                {article.subtitle && (
                  <p className="text-primary font-medium mb-3">{article.subtitle}</p>
                )}
                {article.content && (
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {article.content}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Layout>
  )
}
