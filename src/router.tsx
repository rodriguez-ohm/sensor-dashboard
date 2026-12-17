import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/app-layout'
import { NotFoundPage } from '@/pages/not-found-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import('@/pages/overview-page')).OverviewPage }),
      },
      {
        path: 'dispositivos/:deviceId',
        lazy: async () => ({ Component: (await import('@/pages/device-page')).DevicePage }),
      },
      {
        path: 'alertas',
        lazy: async () => ({ Component: (await import('@/pages/alerts-page')).AlertsPage }),
      },
      {
        path: 'configuracion',
        lazy: async () => ({ Component: (await import('@/pages/settings-page')).SettingsPage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
