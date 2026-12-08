import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'

export interface NumericInputProps
  extends Omit<
    React.ComponentProps<'input'>,
    'type' | 'value' | 'onChange' | 'min' | 'max'
  > {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  integer?: boolean
}

export function NumericInput({
  value,
  onValueChange,
  min,
  max,
  integer = false,
  onBlur,
  onFocus,
  ...props
}: NumericInputProps) {
  const [draft, setDraft] = useState<string>(String(value))
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value))
    }
  }, [value, isFocused])

  function clamp(num: number): number {
    let result = integer ? Math.round(num) : num
    if (min !== undefined && result < min) {
      result = min
    }
    if (max !== undefined && result > max) {
      result = max
    }
    return result
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    setDraft(raw)

    const trimmed = raw.trim()
    if (trimmed === '') {
      return
    }

    const parsed = Number(trimmed)
    if (Number.isFinite(parsed)) {
      const withinMin = min === undefined || parsed >= min
      const withinMax = max === undefined || parsed <= max
      if (withinMin && withinMax) {
        onValueChange(integer ? Math.trunc(parsed) : parsed)
      }
    }
  }

  function handleFocus(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(true)
    onFocus?.(event)
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    setIsFocused(false)
    const trimmed = draft.trim()
    const parsed = trimmed === '' ? Number.NaN : Number(trimmed)
    const normalized = Number.isFinite(parsed) ? clamp(parsed) : clamp(value)
    setDraft(String(normalized))
    if (normalized !== value) {
      onValueChange(normalized)
    }
    onBlur?.(event)
  }

  return (
    <Input
      type="number"
      min={min}
      max={max}
      value={draft}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    />
  )
}
