import { cn } from '../lib/shadcn/utils'
import { STATUS_LABELS, STATUS_COLORS } from '../types/sagra'

type Props = { status: string; className?: string }

export default function StatusBadge({ status, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
        STATUS_COLORS[status] ?? 'bg-muted text-muted-foreground',
        className
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
