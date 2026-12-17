import { ListIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { Suspense, useState } from 'react'
import { Outlet } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useSensorSource } from '@/hooks/use-sensor-source'
import { useSensorStore } from '@/store/sensor-store'
import { AlertNotifier } from './alert-notifier'
import { ConnectionIndicator } from './connection-indicator'
import { SidebarNav } from './sidebar-nav'
import { ThemeToggle } from './theme-toggle'

export function AppLayout() {
  useSensorSource()
  const [menuOpen, setMenuOpen] = useState(false)
  const paused = useSensorStore((s) => s.paused)
  const togglePaused = useSensorStore((s) => s.togglePaused)

  return (
    <TooltipProvider>
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <div className="bg-background min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="bg-sidebar sticky top-0 hidden h-svh border-r lg:block">
          <SidebarNav />
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="bg-background/80 sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-4 backdrop-blur sm:px-6">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Abrir menú">
                  <ListIcon className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-sidebar w-72 p-0">
                <SheetTitle className="sr-only">Navegación</SheetTitle>
                <SidebarNav onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>

            <ConnectionIndicator />
            <div className="ml-auto flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={togglePaused} aria-pressed={paused}>
                {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
                <span className="hidden sm:inline">{paused ? 'Reanudar' : 'Pausar'}</span>
                <span className="sr-only sm:hidden">{paused ? 'Reanudar' : 'Pausar'} datos</span>
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <main id="main" tabIndex={-1} className="flex-1 p-4 outline-none sm:p-6">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
      <AlertNotifier />
      <Toaster position="bottom-right" richColors closeButton />
    </TooltipProvider>
  )
}

function PageSkeleton() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-80" />
    </div>
  )
}
