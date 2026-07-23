import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api } from '../api'
import { EmptyState, LoadingBlock, Panel, StatCard } from '../components/ui'
import {
  formatNumber,
  productFa,
  statusFa,
  translateApiError,
} from '../lib/format'
import type { Order } from '../types'

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await api.orders()
      setOrders(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? translateApiError(err.message)
          : 'بارگذاری سفارش‌ها ناموفق بود',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const pending = orders.filter((o) => o.status === 'Pending').length

  return (
    <div className="space-y-6 animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal">تاریخچه</p>
          <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
            سفارش‌های تخصیص‌یافته
          </h1>
          <p className="mt-2 max-w-xl text-slate-mute">
            هر تخصیص موفق ذخیره می‌شود و موجودی انبار برنده کاهش می‌یابد.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-mist"
        >
          <RefreshCw className="h-4 w-4" />
          به‌روزرسانی
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label="کل سفارش‌ها"
          value={formatNumber(orders.length)}
          accent="teal"
        />
        <StatCard
          label="در انتظار"
          value={formatNumber(pending)}
          accent="amber"
        />
      </div>

      <Panel title="ثبت سفارش‌ها">
        {loading ? (
          <LoadingBlock label="در حال بارگذاری سفارش‌ها…" />
        ) : error ? (
          <EmptyState title="بارگذاری سفارش‌ها ناموفق بود" body={error} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="هنوز سفارشی نیست"
            body="از تب تخصیص یک سفارش اجرا کنید تا اولین سفارش ساخته شود."
          />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-line bg-mist/40 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg text-ink">
                      سفارش {formatNumber(order.id)}#
                    </p>
                    <p className="mt-1 text-sm text-slate-mute tabular-fa">
                      مقصد {order.destination_latitude.toFixed(4)}،{' '}
                      {order.destination_longitude.toFixed(4)}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber/20 px-3 py-1 text-xs font-semibold text-ink">
                    {statusFa(order.status)}
                  </span>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <li
                      key={`${order.id}-${item.sku}`}
                      className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm"
                    >
                      <span className="font-medium text-ink">
                        {productFa(item.sku, item.name)}
                      </span>
                      <span className="text-slate-mute tabular-fa">
                        {' '}
                        · {item.sku} ×{formatNumber(item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
