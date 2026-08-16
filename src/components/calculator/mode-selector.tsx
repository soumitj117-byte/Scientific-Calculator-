import { useState } from 'react'
import { Calculator, Binary, LineChart, Menu, X, Sun, Moon } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import type { AppMode } from '@/lib/calc/types'
import { cn } from '@/lib/utils'

interface ModeSelectorProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  theme: 'light' | 'dark'
  onThemeToggle: () => void
}

const MODES: { value: AppMode; label: string; icon: typeof Calculator }[] = [
  { value: 'scientific', label: 'Scientific', icon: Calculator },
  { value: 'programmer', label: 'Programmer', icon: Binary },
  { value: 'graphing', label: 'Graphing', icon: LineChart },
]

export function ModeSelector({ mode, onModeChange, theme, onThemeToggle }: ModeSelectorProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      {/* Desktop mode selector */}
      <div className="hidden sm:block">
        <Tabs value={mode} onValueChange={(v) => onModeChange(v as AppMode)}>
          <TabsList aria-label="Calculator mode">
            {MODES.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="gap-1.5">
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Mobile hamburger */}
      <div className="sm:hidden relative">
        <Button
          variant="outline"
          size="icon"
          aria-label="Open mode menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        {mobileOpen && (
          <div
            role="menu"
            className="absolute left-0 top-12 z-20 w-48 rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            {MODES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                role="menuitem"
                onClick={() => {
                  onModeChange(value)
                  setMobileOpen(false)
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium',
                  mode === value ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/60',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 sm:hidden text-sm font-semibold text-muted-foreground">
        {MODES.find((m) => m.value === mode)?.label}
      </div>

      <Button
        variant="ghost"
        size="icon"
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        onClick={onThemeToggle}
      >
        {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
      </Button>
    </div>
  )
}
