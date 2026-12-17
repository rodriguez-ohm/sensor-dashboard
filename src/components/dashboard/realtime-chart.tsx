import { format } from 'date-fns'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { deviceColor, findDevice } from '@/domain/devices'
import { formatMetric, METRICS, type MetricKey } from '@/domain/metrics'
import type { Threshold } from '@/domain/schemas'
import type { SeriesRow } from '@/lib/series'

interface RealtimeChartProps {
  metric: MetricKey
  data: SeriesRow[]
  deviceIds: string[]
  threshold: Threshold
  summary: string
  height?: number
}

const time = (ts: number) => format(ts, 'HH:mm:ss')

export function RealtimeChart({
  metric,
  data,
  deviceIds,
  threshold,
  summary,
  height = 320,
}: RealtimeChartProps) {
  const { label, unit, decimals } = METRICS[metric]

  return (
    <figure role="group" aria-label={`Gráfica de ${label.toLowerCase()}`}>
      <figcaption className="sr-only">{summary}</figcaption>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={time}
              stroke="var(--muted-foreground)"
              fontSize={12}
              tickLine={false}
              minTickGap={40}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              width={48}
              domain={['auto', 'auto']}
              tickFormatter={(v: number) => v.toFixed(decimals > 1 ? 1 : 0)}
              unit={unit === '%' ? '%' : ''}
            />
            <Tooltip
              labelFormatter={(ts) => time(Number(ts))}
              formatter={(value, name) => [
                formatMetric(metric, Number(value)),
                findDevice(String(name))?.name ?? name,
              ]}
              contentStyle={{
                background: 'var(--popover)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--popover-foreground)',
                fontSize: 12,
              }}
            />
            {deviceIds.length > 1 && (
              <Legend
                formatter={(value) => findDevice(String(value))?.name ?? value}
                wrapperStyle={{ fontSize: 12 }}
              />
            )}
            <ReferenceLine
              y={threshold.warning}
              stroke="var(--warning)"
              strokeDasharray="6 4"
              label={{
                value: 'Advertencia',
                fill: 'var(--warning)',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            <ReferenceLine
              y={threshold.critical}
              stroke="var(--destructive)"
              strokeDasharray="6 4"
              label={{
                value: 'Crítico',
                fill: 'var(--destructive)',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            {deviceIds.map((id) => (
              <Line
                key={id}
                dataKey={id}
                name={id}
                type="monotone"
                stroke={deviceColor(id)}
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
