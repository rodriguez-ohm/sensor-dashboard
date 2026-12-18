# Sensor Dashboard

Dashboard de monitoreo IoT en tiempo real para una flota de nodos ESP32: temperatura, humedad y voltaje, con alertas por umbral, histórico por dispositivo y exportación de datos.

Mientras se conecta el hardware real, los datos provienen de un simulador que reproduce el comportamiento de los sensores (deriva, ruido, anomalías y caídas de conexión).

## Funcionalidades

- **Resumen en tiempo real**: KPIs de la flota con tendencia y sparkline, gráfica multi-dispositivo con líneas de umbral y ventana de 1, 5 o 15 minutos.
- **Detalle por dispositivo**: una gráfica por métrica con mínimo, máximo, media y valor actual.
- **Alertas**: se generan cuando una métrica escala de severidad o un nodo se desconecta. Tabla filtrable, reconocimiento individual o masivo, exportación a CSV y notificaciones para las críticas.
- **Configuración**: umbrales editables por métrica, validados con Zod y guardados en el navegador.
- **Experiencia**: diseño responsive (sidebar o menú lateral en móvil), tema claro/oscuro/sistema sin parpadeo, pausa de la recepción de datos.
- **Accesibilidad**: landmarks semánticos, enlace para saltar al contenido, etiquetas y descripciones de error en formularios, resumen textual de cada gráfica y navegación por teclado.

## Stack

| Área           | Herramientas                                              |
| -------------- | --------------------------------------------------------- |
| Base           | React 19, TypeScript (strict), Vite 8                     |
| UI             | Tailwind CSS 4, shadcn/ui (Radix), Flaticon Uicons        |
| Estado y datos | Zustand (con `persist`), Zod, date-fns                    |
| Gráficas       | Recharts                                                  |
| Routing        | React Router (rutas con carga diferida)                   |
| Calidad        | Vitest, Testing Library, ESLint, Prettier, GitHub Actions |

## Arquitectura

```
src/
├── domain/            Tipos, esquemas Zod, umbrales y estadísticas (lógica pura)
├── services/sources/  Interfaz SensorSource + SimulatedSource
├── store/             Store de Zustand: buffer circular por dispositivo, alertas, umbrales
├── hooks/             Conexión de la fuente con el store
├── components/
│   ├── layout/        Shell de la app: sidebar, header, tema, notificaciones
│   ├── dashboard/     Tarjetas KPI, gráficas, badges, feed de alertas
│   └── ui/            Componentes de shadcn/ui
└── pages/             Resumen, dispositivo, alertas, configuración, 404
```

- Cada lectura entra como `unknown` y se valida con Zod antes de llegar al store, igual que haría un payload real del ESP32. Las lecturas inválidas se descartan y se cuentan.
- La fuente de datos está detrás de la interfaz `SensorSource` (`connect`, `subscribe`, `disconnect`). Para usar el hardware real basta con implementar, por ejemplo, un `MqttSource` y pasarlo a `useSensorSource`.
- El store guarda hasta 15 minutos de lecturas por dispositivo (900 muestras a 1 Hz) y genera alertas solo cuando la severidad sube, para evitar duplicados.
- Los iconos son una fuente reducida de Uicons (bold rounded) con solo los glifos que usa la app: 3,5 KB en lugar de unos 360 KB. `scripts/build-icons.mjs` la genera junto con un mapa de nombres tipado para el componente `<Icon name="…" />`.

## Desarrollo

```bash
npm install
npm run dev          # servidor de desarrollo
npm test             # tests
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run build        # build de producción
npm run icons        # regenera la fuente de iconos y el favicon
```

## Próximos pasos

- Conectar los nodos ESP32 reales mediante MQTT sobre WebSocket.
- Publicar en Vercel.

## Créditos

Iconos: [Uicons by Flaticon](https://www.flaticon.com/uicons).
