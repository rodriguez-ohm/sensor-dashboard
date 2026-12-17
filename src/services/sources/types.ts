export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

/** Payloads arrive as `unknown`: like a real device, they are validated on ingestion. */
export type SourceEvent =
  | { type: 'reading'; payload: unknown }
  | { type: 'status'; status: ConnectionStatus }
  | { type: 'device'; deviceId: string; online: boolean; timestamp: number }

export type SourceListener = (event: SourceEvent) => void

export interface SensorSource {
  connect(): void
  disconnect(): void
  subscribe(listener: SourceListener): () => void
}
