export type Stand = {
  id: number
  name: string
  prefix: string
  color: string
  sort_order: number
  active: boolean
  last_counter: number
  created_at: string
  updated_at: string
}

export type Product = {
  id: number
  stand_id: number
  name: string
  price: string
  active: boolean
  sort_order: number
  stand_name?: string
  stand_color?: string
  created_at?: string
}

export type OrderItem = {
  product_id: number
  product_name: string
  price: number
  quantity: number
}

export type Order = {
  id: number
  order_number: string
  progressive_code: string
  stand_id: number
  status: 'preparing' | 'ready' | 'collected' | 'cancelled'
  notes: string
  items: OrderItem[]
  status_ready_at: string | null
  created_at: string
  updated_at: string
  stand_name: string
  stand_color: string
  stand_prefix: string
  stand_sort_order?: number
}

export type HistoryEntry = {
  id: number
  order_id: number
  order_number: string
  progressive_code: string
  stand_id: number
  stand_name: string
  stand_color: string
  status: string
  notes: string
  items: OrderItem[]
  change_type: 'created' | 'updated' | 'deleted'
  changed_at: string
}

export type Article = {
  id: number
  title: string
  subtitle: string
  content: string
  photo_url: string
  published: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type ProgramEvent = {
  id: number
  day_id: number
  time_label: string
  title: string
  description: string
  sort_order: number
}

export type ProgramDay = {
  id: number
  date_label: string
  title: string
  description: string
  sort_order: number
  events: ProgramEvent[]
}

export const STATUS_LABELS: Record<string, string> = {
  preparing: 'In preparazione',
  ready: 'Pronto',
  collected: 'Ritirato',
  cancelled: 'Annullato',
}

export const STATUS_COLORS: Record<string, string> = {
  preparing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  ready: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  collected: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
}
