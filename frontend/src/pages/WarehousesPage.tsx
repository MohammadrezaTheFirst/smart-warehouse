import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../api'
import { IranMap } from '../components/IranMap'
import { EmptyState, LoadingBlock, Panel, StatCard } from '../components/ui'
import {
  formatNumber,
  productFa,
  translateApiError,
  warehouseFa,
} from '../lib/format'
import type { MapMarker, Warehouse } from '../types'

export function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    api
      .warehouses()
      .then((data) => {
        if (!alive) return
        setWarehouses(data)
        setSelectedId(data[0]?.id ?? null)
      })
      .catch((err: Error) => {
        if (alive) setError(translateApiError(err.message))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return warehouses
    return warehouses.filter((w) => {
      const fa = warehouseFa(w.name)
      return (
        w.name.toLowerCase().includes(q) ||
        fa.includes(query.trim()) ||
        fa.toLowerCase().includes(q)
      )
    })
  }, [query, warehouses])

  const selected = warehouses.find((w) => w.id === selectedId) ?? null

  const markers: MapMarker[] = useMemo(
    () =>
      filtered.map((w) => ({
        id: w.id,
        name: warehouseFa(w.name),
        latitude: w.latitude,
        longitude: w.longitude,
        kind: selectedId === w.id ? 'best' : 'warehouse',
        subtitle: `${formatNumber(w.sku_count)} کالا`,
      })),
    [filtered, selectedId],
  )

  const totals = useMemo(() => {
    const units = warehouses.reduce((sum, w) => sum + w.total_units, 0)
    const avgTraffic =
      warehouses.length === 0
        ? 0
        : warehouses.reduce((sum, w) => sum + w.traffic_factor, 0) /
          warehouses.length
    return { units, avgTraffic }
  }, [warehouses])

  if (loading) return <LoadingBlock label="در حال بارگذاری انبارها…" />
  if (error) {
    return <EmptyState title="بارگذاری انبارها ناموفق بود" body={error} />
  }

  return (
    <div className="space-y-6 animate-rise">
      <div>
        <p className="text-sm font-medium text-teal">شبکه</p>
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
          انبارها در سراسر ایران
        </h1>
        <p className="mt-2 max-w-xl text-slate-mute">
          موقعیت هاب‌ها، ضریب ترافیک و عمق موجودی را برای موتور تخصیص بررسی
          کنید.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="تعداد هاب"
          value={formatNumber(warehouses.length)}
          accent="teal"
        />
        <StatCard
          label="کل واحدها"
          value={formatNumber(totals.units)}
          accent="amber"
        />
        <StatCard
          label="میانگین ترافیک"
          value={formatNumber(totals.avgTraffic, {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
          })}
          accent="ink"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel
          className="lg:col-span-5"
          title="فهرست"
          subtitle={`${formatNumber(filtered.length)} موقعیت`}
          action={
            <div className="relative w-full sm:w-48">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-mute" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی شهر…"
                className="w-full rounded-xl border border-line bg-mist/60 py-2 ps-9 pe-3 text-sm outline-none ring-teal/30 focus:ring-2"
              />
            </div>
          }
        >
          <div className="scrollbar-thin max-h-[420px] space-y-2 overflow-y-auto pe-1">
            {filtered.map((warehouse) => {
              const active = warehouse.id === selectedId
              return (
                <button
                  key={warehouse.id}
                  type="button"
                  onClick={() => setSelectedId(warehouse.id)}
                  className={[
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition',
                    active
                      ? 'border-teal/40 bg-teal/10'
                      : 'border-line bg-mist/40 hover:border-teal/30',
                  ].join(' ')}
                >
                  <div>
                    <p className="font-display text-base text-ink">
                      {warehouseFa(warehouse.name)}
                    </p>
                    <p className="text-xs text-slate-mute">
                      {formatNumber(warehouse.sku_count)} کالا ·{' '}
                      {formatNumber(warehouse.total_units)} واحد
                    </p>
                  </div>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-slate-mute tabular-fa">
                    ×{warehouse.traffic_factor}
                  </span>
                </button>
              )
            })}
            {filtered.length === 0 ? (
              <EmptyState
                title="نتیجه‌ای نیست"
                body="نام شهر دیگری را امتحان کنید."
              />
            ) : null}
          </div>
        </Panel>

        <div className="space-y-6 lg:col-span-7">
          <Panel title="نقشه" className="overflow-hidden">
            <div className="-mx-5 -mb-5 h-[300px] sm:-mx-6 sm:h-[380px]">
              <IranMap markers={markers} className="h-full rounded-b-3xl" />
            </div>
          </Panel>

          {selected ? (
            <Panel
              title={warehouseFa(selected.name)}
              subtitle={`${selected.latitude.toFixed(4)}, ${selected.longitude.toFixed(4)}`}
            >
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <StatCard
                  label="ضریب ترافیک"
                  value={`×${formatNumber(selected.traffic_factor)}`}
                  accent="amber"
                />
                <StatCard
                  label="کالاهای موجود"
                  value={formatNumber(selected.sku_count)}
                  accent="teal"
                />
                <StatCard
                  label="واحدها"
                  value={formatNumber(selected.total_units)}
                  accent="ink"
                />
              </div>
              <div className="scrollbar-thin max-h-56 overflow-y-auto rounded-2xl border border-line">
                <table className="w-full text-start text-sm">
                  <thead className="sticky top-0 bg-mist text-xs text-slate-mute">
                    <tr>
                      <th className="px-4 py-2 font-medium">محصول</th>
                      <th className="px-4 py-2 font-medium">کد کالا</th>
                      <th className="px-4 py-2 font-medium text-end">تعداد</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.inventory.map((item) => (
                      <tr key={item.sku} className="border-t border-line/70">
                        <td className="px-4 py-2.5 text-ink">
                          {productFa(item.sku, item.name)}
                        </td>
                        <td className="px-4 py-2.5 text-slate-mute tabular-fa">
                          {item.sku}
                        </td>
                        <td className="px-4 py-2.5 text-end font-semibold tabular-fa">
                          {formatNumber(item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  )
}
