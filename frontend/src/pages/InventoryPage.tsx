import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { api } from '../api'
import { EmptyState, LoadingBlock, Panel, StatCard } from '../components/ui'
import {
  formatNumber,
  productFa,
  translateApiError,
  warehouseFa,
} from '../lib/format'
import type { Warehouse } from '../types'

interface Row {
  warehouse: string
  warehouseId: number
  sku: string
  name: string
  quantity: number
}

export function InventoryPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [warehouseFilter, setWarehouseFilter] = useState('all')

  useEffect(() => {
    let alive = true
    api
      .warehouses()
      .then((data) => {
        if (alive) setWarehouses(data)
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

  const rows = useMemo(() => {
    const list: Row[] = []
    for (const warehouse of warehouses) {
      if (warehouseFilter !== 'all' && String(warehouse.id) !== warehouseFilter) {
        continue
      }
      for (const item of warehouse.inventory) {
        list.push({
          warehouse: warehouse.name,
          warehouseId: warehouse.id,
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
        })
      }
    }
    return list.sort(
      (a, b) =>
        productFa(a.sku, a.name).localeCompare(productFa(b.sku, b.name), 'fa') ||
        warehouseFa(a.warehouse).localeCompare(warehouseFa(b.warehouse), 'fa'),
    )
  }, [warehouseFilter, warehouses])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) => {
      const nameFa = productFa(row.sku, row.name)
      const cityFa = warehouseFa(row.warehouse)
      return (
        nameFa.includes(query.trim()) ||
        nameFa.toLowerCase().includes(q) ||
        row.sku.toLowerCase().includes(q) ||
        cityFa.includes(query.trim()) ||
        row.warehouse.toLowerCase().includes(q)
      )
    })
  }, [query, rows])

  const lowStock = filtered.filter((row) => row.quantity < 15).length

  if (loading) return <LoadingBlock label="در حال بارگذاری موجودی…" />
  if (error) {
    return <EmptyState title="بارگذاری موجودی ناموفق بود" body={error} />
  }

  return (
    <div className="space-y-6 animate-rise">
      <div>
        <p className="text-sm font-medium text-teal">موجودی</p>
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
          مرور موجودی
        </h1>
        <p className="mt-2 max-w-xl text-slate-mute">
          عمق موجودی هر کالا را در همه انبارها ببینید — تخصیص فقط هاب‌هایی را
          انتخاب می‌کند که کل سبد را تأمین کنند.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="ردیف‌ها"
          value={formatNumber(filtered.length)}
          accent="teal"
        />
        <StatCard
          label="انبارها"
          value={formatNumber(warehouseFilter === 'all' ? warehouses.length : 1)}
          accent="ink"
        />
        <StatCard
          label="موجودی کم (کمتر از ۱۵)"
          value={formatNumber(lowStock)}
          accent="coral"
        />
      </div>

      <Panel
        title="جدول موجودی"
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <div className="relative sm:w-56">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-mute" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی کالا یا شهر…"
                className="w-full rounded-xl border border-line bg-mist/60 py-2 ps-9 pe-3 text-sm outline-none ring-teal/30 focus:ring-2"
              />
            </div>
            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className="rounded-xl border border-line bg-mist/60 px-3 py-2 text-sm outline-none ring-teal/30 focus:ring-2"
            >
              <option value="all">همه انبارها</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {warehouseFa(w.name)}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {filtered.length === 0 ? (
          <EmptyState
            title="ردیفی نیست"
            body="فیلترها را تغییر دهید تا موجودی نمایش داده شود."
          />
        ) : (
          <div className="scrollbar-thin -mx-5 overflow-x-auto sm:-mx-6">
            <table className="min-w-full text-start text-sm">
              <thead className="border-y border-line bg-mist/80 text-xs text-slate-mute">
                <tr>
                  <th className="px-5 py-3 font-medium sm:px-6">محصول</th>
                  <th className="px-5 py-3 font-medium sm:px-6">کد کالا</th>
                  <th className="px-5 py-3 font-medium sm:px-6">انبار</th>
                  <th className="px-5 py-3 text-end font-medium sm:px-6">تعداد</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr
                    key={`${row.warehouseId}-${row.sku}`}
                    className="border-b border-line/60 hover:bg-mist/40"
                  >
                    <td className="px-5 py-3 font-medium text-ink sm:px-6">
                      {productFa(row.sku, row.name)}
                    </td>
                    <td className="px-5 py-3 text-slate-mute tabular-fa sm:px-6">
                      {row.sku}
                    </td>
                    <td className="px-5 py-3 text-ink sm:px-6">
                      {warehouseFa(row.warehouse)}
                    </td>
                    <td className="px-5 py-3 text-end sm:px-6">
                      <span
                        className={[
                          'inline-flex min-w-10 justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-fa',
                          row.quantity < 15
                            ? 'bg-coral/15 text-coral'
                            : 'bg-teal/15 text-teal',
                        ].join(' ')}
                      >
                        {formatNumber(row.quantity)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  )
}
