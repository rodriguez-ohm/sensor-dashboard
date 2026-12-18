import type { ReactNode } from 'react'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Custom metric icons drawn to match the bold rounded style of the rest of the set. */
export const SVG_ICONS = {
  temperature: (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M8.5 5.5a3.5 3.5 0 0 1 7 0v7.26a5.5 5.5 0 1 1-7 0ZM11 5.6a1 1 0 0 1 2 0v8.57a3 3 0 1 1-2 0Z"
    />
  ),
  voltage: <path {...stroke} d="M13.5 2.5 5 13.5h6.5l-1.5 8 8.5-11H12Z" />,
  humidity: (
    <>
      <path
        {...stroke}
        d="M9.5 4S3.75 10.25 3.75 14.75a5.75 5.75 0 0 0 11.5 0C15.25 10.25 9.5 4 9.5 4Z"
      />
      <path
        {...stroke}
        d="M14.1 7.4C15.3 5.6 16.75 4 16.75 4s3.75 4.25 3.75 7.25a3.75 3.75 0 0 1-4 3.74"
      />
      <path {...stroke} d="M12.4 15.6a3 3 0 0 1-2.4 2.4" />
    </>
  ),
} satisfies Record<string, ReactNode>

export type SvgIconName = keyof typeof SVG_ICONS
