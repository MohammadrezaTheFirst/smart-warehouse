import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type ThemePreference } from '../theme/ThemeProvider'

const options: Array<{
  id: ThemePreference
  label: string
  icon: typeof Sun
}> = [
  { id: 'light', label: 'روشن', icon: Sun },
  { id: 'dark', label: 'تیره', icon: Moon },
  { id: 'system', label: 'سیستم', icon: Monitor },
]

export function ThemeToggle() {
  const { preference, setPreference } = useTheme()

  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-mist/70 p-1"
      role="group"
      aria-label="حالت نمایش"
    >
      {options.map(({ id, label, icon: Icon }) => {
        const active = preference === id
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={() => setPreference(id)}
            className={[
              'grid h-8 w-8 place-items-center rounded-full transition',
              active
                ? 'bg-ink text-paper shadow-sm'
                : 'text-slate-mute hover:bg-paper hover:text-ink',
            ].join(' ')}
          >
            <Icon className="h-4 w-4" />
          </button>
        )
      })}
    </div>
  )
}
