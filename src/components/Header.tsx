import { memo } from 'react'
import { Sun, Moon, Clock, Rows3 } from 'lucide-react'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from './ui/select'
import { useSettings } from '../hooks'
import { cn } from '../lib/utils'

interface ModelOption {
  id: string
  name: string
}

interface Props {
  models: ModelOption[]
  model: string
  onModelChange: (id: string) => void
  loading: boolean
  threadTitle: string
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export const Header = memo(function Header({ models, model, onModelChange, loading, threadTitle, theme, onToggleTheme }: Props) {
  // useContext: access settings from SettingsContext (demonstrates useReducer dispatch)
  const { settings, dispatch } = useSettings()

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 px-5">
      <span className="flex-1 truncate text-sm font-medium text-foreground">{threadTitle}</span>

      <div className="flex items-center gap-1.5">
        {models.length > 0 && (
          <Select value={model} onValueChange={onModelChange} disabled={loading}>
            <SelectTrigger className="h-8 w-44 rounded-lg border-none bg-[hsl(var(--muted))] text-xs text-muted-foreground hover:bg-[hsl(var(--accent))]">
              <SelectValue placeholder="Model" />
            </SelectTrigger>
            <SelectContent>
              {models.map(m => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* useReducer dispatch: toggle timestamps */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_TIMESTAMPS' })}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
            settings.showTimestamps
              ? 'bg-[hsl(var(--muted))] text-foreground'
              : 'text-muted-foreground hover:bg-[hsl(var(--muted))] hover:text-foreground'
          )}
          title="Toggle timestamps"
        >
          <Clock className="h-4 w-4" />
        </button>

        {/* useReducer dispatch: toggle compact mode */}
        <button
          onClick={() => dispatch({ type: 'TOGGLE_COMPACT' })}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
            settings.compactMode
              ? 'bg-[hsl(var(--muted))] text-foreground'
              : 'text-muted-foreground hover:bg-[hsl(var(--muted))] hover:text-foreground'
          )}
          title="Toggle compact mode"
        >
          <Rows3 className="h-4 w-4" />
        </button>

        <button
          onClick={onToggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--muted))] hover:text-foreground transition-colors"
          title="Toggle theme"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  )
})
