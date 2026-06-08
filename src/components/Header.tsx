import { memo } from 'react'
import { Sun } from 'lucide-react'
import type { ModelOption } from '../hooks'

interface Props {
  threadTitle: string
  model: string
  models: ModelOption[]
  onModelChange: (id: string) => void
  streaming: boolean
}

export const Header = memo(function Header({ threadTitle, model, models, onModelChange, streaming }: Props) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 px-5">
      <span className="flex-1 truncate text-sm font-medium text-foreground">{threadTitle}</span>

      <div className="flex items-center gap-1.5">
        <button
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--muted))] hover:text-foreground"
          title="Toggle theme"
        >
          <Sun className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
})
