import { NavLink, Outlet } from 'react-router-dom'
import {
  Boxes,
  LayoutDashboard,
  MapPinned,
  PackageSearch,
  Warehouse,
} from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

const links = [
  { to: '/', label: 'تخصیص', icon: LayoutDashboard, end: true },
  { to: '/warehouses', label: 'انبارها', icon: Warehouse },
  { to: '/inventory', label: 'موجودی', icon: PackageSearch },
  { to: '/orders', label: 'سفارش‌ها', icon: Boxes },
]

export function Layout() {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-amber shadow-sm">
              <MapPinned className="h-5 w-5" strokeWidth={2.25} />
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg leading-none text-ink sm:text-xl">
                انبار هوشمند
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-mute">
                تخصیص مسیر · شبکه ایران
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <nav className="hidden items-center gap-1 md:flex">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    [
                      'inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition',
                      isActive
                        ? 'bg-ink text-paper'
                        : 'text-slate-mute hover:bg-line/60 hover:text-ink',
                    ].join(' ')
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-paper/95 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition',
                  isActive ? 'bg-ink text-paper' : 'text-slate-mute',
                ].join(' ')
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="h-20 md:hidden" />
    </div>
  )
}
