import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { GLYPHS, type GlyphName } from './glyphs'
import { SVG_ICONS, type SvgIconName } from './svg-icons'

export type IconName = GlyphName | SvgIconName

interface IconProps extends Omit<ComponentProps<'span'>, 'children'> {
  name: IconName
}

/** Flaticon Uicons (bold rounded) plus custom SVGs. Size with `size-*`; color follows `currentColor`. */
export function Icon({ name, className, ...props }: IconProps) {
  return (
    <span aria-hidden="true" data-slot="icon" className={cn('uicon', className)} {...props}>
      {name in SVG_ICONS ? (
        <svg viewBox="0 0 24 24" className="size-full">
          {SVG_ICONS[name as SvgIconName]}
        </svg>
      ) : (
        <span className="uicon-glyph">{GLYPHS[name as GlyphName]}</span>
      )}
    </span>
  )
}
