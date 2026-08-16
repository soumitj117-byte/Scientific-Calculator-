import { Button } from '@/components/ui/button'

interface MemoryControlsProps {
  onMemoryClear: () => void
  onMemoryRecall: () => void
  onMemoryAdd: () => void
  onMemorySubtract: () => void
  onMemoryStore: () => void
  hasMemory: boolean
}

export function MemoryControls({
  onMemoryClear,
  onMemoryRecall,
  onMemoryAdd,
  onMemorySubtract,
  onMemoryStore,
  hasMemory,
}: MemoryControlsProps) {
  const items: { label: string; onClick: () => void; disabled?: boolean; aria: string }[] = [
    { label: 'MC', onClick: onMemoryClear, disabled: !hasMemory, aria: 'Memory clear' },
    { label: 'MR', onClick: onMemoryRecall, disabled: !hasMemory, aria: 'Memory recall' },
    { label: 'M+', onClick: onMemoryAdd, aria: 'Memory add' },
    { label: 'M-', onClick: onMemorySubtract, aria: 'Memory subtract' },
    { label: 'MS', onClick: onMemoryStore, aria: 'Memory store' },
  ]

  return (
    <div className="grid grid-cols-5 gap-1.5 mb-2">
      {items.map((item) => (
        <Button
          key={item.label}
          variant="keyFn"
          size="keySmall"
          onClick={item.onClick}
          disabled={item.disabled}
          aria-label={item.aria}
        >
          {item.label}
        </Button>
      ))}
    </div>
  )
}
