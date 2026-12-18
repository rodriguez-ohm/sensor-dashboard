import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { GLYPHS, type IconName } from './glyphs'

interface IconProps extends Omit<ComponentProps<'span'>, 'children'> {
  name: IconName
}

/** Flaticon Uicons (bold rounded). Size it with `size-*` classes; color follows `currentColor`. */
export function Icon({ name, className, ...props }: IconProps) {
  return (
    <span aria-hidden="true" data-slot="icon" className={cn('uicon', className)} {...props}>
      <span className="uicon-glyph">{GLYPHS[name]}</span>
    </span>
  )
}
