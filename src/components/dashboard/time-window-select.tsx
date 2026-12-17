import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { TIME_WINDOWS } from '@/domain/stats'

interface TimeWindowSelectProps {
  value: number
  onChange: (value: number) => void
}

export function TimeWindowSelect({ value, onChange }: TimeWindowSelectProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={String(value)}
      onValueChange={(v) => v && onChange(Number(v))}
      aria-label="Ventana de tiempo"
    >
      {TIME_WINDOWS.map((w) => (
        <ToggleGroupItem key={w.value} value={w.value} aria-label={`Últimos ${w.label}`}>
          {w.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
