import { useState, memo } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { HOOK_CATALOG } from '../hooks'
import { cn } from '../lib/utils'

export const HookLegend = memo(function HookLegend() {
  const [open, setOpen] = useState(false)

  return (
    <div className="border-t border-border/40">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--sidebar-foreground))] transition-colors"
      >
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        <span className="font-medium">Hooks Used ({HOOK_CATALOG.length})</span>
      </button>

      {open && (
        <div className="max-h-60 overflow-y-auto px-3 pb-3">
          <table className="w-full text-[10px] leading-tight">
            <tbody>
              {HOOK_CATALOG.map(({ hook, where, purpose }) => (
                <tr key={hook} className="border-b border-border/20 last:border-0">
                  <td className="py-1.5 pr-2 font-mono font-semibold text-[hsl(var(--sidebar-foreground))] whitespace-nowrap">{hook}</td>
                  <td className="py-1.5 text-[hsl(var(--muted-foreground))]">{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
})
