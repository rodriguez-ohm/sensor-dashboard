import {
  DropIcon,
  LightningIcon,
  MinusIcon,
  ThermometerSimpleIcon,
  TrendDownIcon,
  TrendUpIcon,
} from '@phosphor-icons/react'
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMetric, METRICS, type MetricKey } from '@/domain/metrics'
import type { Severity } from '@/domain/schemas'
import { SeverityBadge } from './severity-badge'

const ICONS = { temperature: ThermometerSimpleIcon, humidity: DropIcon, voltage: LightningIcon }

interface MetricCardProps {
  metric: MetricKey
  value: number | null
  delta: number | null
  severity: Severity
  history: { timestamp: number; value: number }[]
}

export function MetricCard({ metric, value, delta, severity, history }: MetricCardProps) {
  const { label, decimals, unit } = METRICS[metric]
  const Icon = ICONS[metric]
  const step = 10 ** -decimals
  const trend = delta === null || Math.abs(delta) < step ? 'flat' : delta > 0 ? 'up' : 'down'
  const TrendIcon = trend === 'up' ? TrendUpIcon : trend === 'down' ? TrendDownIcon : MinusIcon

  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
          <Icon weight="duotone" className="text-foreground size-5 shrink-0" aria-hidden />
          {label}
        </CardTitle>
        <CardAction>
          <SeverityBadge severity={severity} />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-2">
        <p className="text-3xl font-semibold whitespace-nowrap tabular-nums">
          {value === null ? '—' : formatMetric(metric, value)}
        </p>
        <p className="text-muted-foreground flex items-center gap-1 text-xs">
          <TrendIcon className="size-3.5 shrink-0" aria-hidden />
          {delta === null
            ? 'Media de la flota · calculando tendencia'
            : trend === 'flat'
              ? 'Estable en el último minuto'
              : `${delta > 0 ? '+' : ''}${delta.toFixed(decimals)} ${unit} en el último minuto`}
        </p>
        <div className="-mx-1 h-12" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <YAxis hide domain={['dataMin', 'dataMax']} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--chart-3)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
