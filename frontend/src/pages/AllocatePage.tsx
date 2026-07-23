import { useEffect, useMemo, useState } from 'react'
import {
  Gauge,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Timer,
  Truck,
  Wallet,
  X,
} from 'lucide-react'
import { api } from '../api'
import { IranMap } from '../components/IranMap'
import { EmptyState, LoadingBlock, Panel, StatCard } from '../components/ui'
import {
  CITY_PRESETS,
  formatHours,
  formatKm,
  formatNumber,
  formatRial,
  productFa,
  translateApiError,
  warehouseFa,
} from '../lib/format'
import type {
  AllocationOption,
  AllocationResult,
  CartItem,
  MapMarker,
  Priority,
  Product,
} from '../types'

export function AllocatePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [cart, setCart] = useState<CartItem[]>([
    { sku: 'PS5', quantity: 1 },
    { sku: 'HP01', quantity: 1 },
  ])
  const [skuDraft, setSkuDraft] = useState('')
  const [priority, setPriority] = useState<Priority>('fastest')
  const [latitude, setLatitude] = useState(35.6892)
  const [longitude, setLongitude] = useState(51.389)
  const [cityName, setCityName] = useState('تهران')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AllocationResult | null>(null)

  useEffect(() => {
    let alive = true
    api
      .products()
      .then((data) => {
        if (alive) setProducts(data)
      })
      .catch((err: Error) => {
        if (alive) setError(translateApiError(err.message))
      })
      .finally(() => {
        if (alive) setLoadingProducts(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const productBySku = useMemo(() => {
    return new Map(products.map((p) => [p.sku, p]))
  }, [products])

  const bestName = result ? warehouseFa(result.best_option.name) : ''

  const mapMarkers = useMemo(() => {
    const markers: MapMarker[] = [
      {
        id: 'dest',
        name: cityName,
        latitude,
        longitude,
        kind: 'destination',
        subtitle: 'مقصد',
      },
    ]
    if (!result) return markers

    markers.push({
      id: result.best_option.WarehouseID,
      name: warehouseFa(result.best_option.name),
      latitude: result.best_option.latitude,
      longitude: result.best_option.longitude,
      kind: 'best',
      subtitle: 'بهترین گزینه',
    })

    for (const alt of result.alternative_options.slice(0, 4)) {
      markers.push({
        id: alt.WarehouseID,
        name: warehouseFa(alt.name),
        latitude: alt.latitude,
        longitude: alt.longitude,
        kind: 'alt',
      })
    }
    return markers
  }, [cityName, latitude, longitude, result])

  const routes = useMemo(() => {
    if (!result) return []
    const dest: MapMarker = {
      id: 'dest',
      name: cityName,
      latitude,
      longitude,
      kind: 'destination',
    }
    const best: MapMarker = {
      id: result.best_option.WarehouseID,
      name: warehouseFa(result.best_option.name),
      latitude: result.best_option.latitude,
      longitude: result.best_option.longitude,
      kind: 'best',
    }
    return [
      { from: best, to: dest, emphasize: true },
      ...result.alternative_options.slice(0, 2).map((alt) => ({
        from: {
          id: alt.WarehouseID,
          name: warehouseFa(alt.name),
          latitude: alt.latitude,
          longitude: alt.longitude,
          kind: 'alt' as const,
        },
        to: dest,
        emphasize: false,
      })),
    ]
  }, [cityName, latitude, longitude, result])

  function addProduct(sku: string) {
    if (!sku) return
    setCart((prev) => {
      const existing = prev.find((item) => item.sku === sku)
      if (existing) {
        return prev.map((item) =>
          item.sku === sku ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { sku, quantity: 1 }]
    })
    setSkuDraft('')
  }

  function updateQty(sku: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.sku === sku
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeItem(sku: string) {
    setCart((prev) => prev.filter((item) => item.sku !== sku))
  }

  function pickCity(name: string, lat: number, lon: number) {
    setCityName(name)
    setLatitude(lat)
    setLongitude(lon)
  }

  async function onAllocate() {
    setError(null)
    if (cart.length === 0) {
      setError('حداقل یک محصول به سبد اضافه کنید.')
      return
    }
    setSubmitting(true)
    try {
      const data = await api.allocate({
        items: cart,
        latitude,
        longitude,
        priority,
      })
      setResult(data)
    } catch (err) {
      setResult(null)
      setError(
        err instanceof Error
          ? translateApiError(err.message)
          : 'تخصیص سفارش ناموفق بود',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const priorityLabel =
    result?.priority === 'cheapest' ? 'ارزان‌ترین' : 'سریع‌ترین'

  return (
    <div className="space-y-6">
      <section className="animate-rise">
        <p className="text-sm font-medium text-teal">کنسول عملیات</p>
        <h1 className="mt-2 max-w-2xl font-display text-3xl leading-tight text-ink sm:text-4xl lg:text-5xl">
          بهترین انبار را برای هر سفارش پیدا کنید
        </h1>
        <p className="mt-3 max-w-xl text-base text-slate-mute sm:text-lg">
          سبد را بسازید، مقصد را روی شبکه ایران مشخص کنید، سرعت یا هزینه را
          انتخاب کنید و ببینید موتور تخصیص هر انبار واجد شرایط را چگونه امتیاز
          می‌دهد.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="animate-rise-delay-1 space-y-6 lg:col-span-5">
          <Panel title="سبد سفارش" subtitle="تأمین چندکالایی بر اساس موجودی زنده">
            {loadingProducts ? (
              <LoadingBlock label="در حال بارگذاری فهرست کالا…" />
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={skuDraft}
                    onChange={(e) => setSkuDraft(e.target.value)}
                    className="w-full flex-1 rounded-xl border border-line bg-mist/60 px-3 py-2.5 text-sm outline-none ring-teal/30 focus:ring-2"
                  >
                    <option value="">انتخاب محصول…</option>
                    {products.map((product) => (
                      <option key={product.sku} value={product.sku}>
                        {productFa(product.sku, product.name)} ({product.sku})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addProduct(skuDraft)}
                    disabled={!skuDraft}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                    افزودن
                  </button>
                </div>

                {cart.length === 0 ? (
                  <EmptyState
                    title="سبد خالی است"
                    body="از فهرست کالا محصولی انتخاب کنید تا تخصیص آغاز شود."
                  />
                ) : (
                  <ul className="space-y-2">
                    {cart.map((item) => {
                      const product = productBySku.get(item.sku)
                      return (
                        <li
                          key={item.sku}
                          className="flex items-center gap-3 rounded-2xl border border-line bg-mist/40 px-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-ink">
                              {productFa(item.sku, product?.name)}
                            </p>
                            <p className="text-xs text-slate-mute tabular-fa">
                              {item.sku}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1">
                            <button
                              type="button"
                              aria-label="کاهش"
                              onClick={() => updateQty(item.sku, -1)}
                              className="grid h-8 w-8 place-items-center rounded-full hover:bg-mist"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold tabular-fa">
                              {formatNumber(item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="افزایش"
                              onClick={() => updateQty(item.sku, 1)}
                              className="grid h-8 w-8 place-items-center rounded-full hover:bg-mist"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label="حذف"
                            onClick={() => removeItem(item.sku)}
                            className="grid h-8 w-8 place-items-center rounded-full text-slate-mute hover:bg-coral/10 hover:text-coral"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </Panel>

          <Panel title="مقصد" subtitle="یک شهر را انتخاب کنید یا مختصات وارد کنید">
            <div className="flex flex-wrap gap-2">
              {CITY_PRESETS.map((city) => {
                const active = cityName === city.name
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() =>
                      pickCity(city.name, city.latitude, city.longitude)
                    }
                    className={[
                      'rounded-full px-3 py-1.5 text-sm font-medium transition',
                      active
                        ? 'bg-teal text-paper'
                        : 'bg-mist text-slate-mute hover:bg-line/70 hover:text-ink',
                    ].join(' ')}
                  >
                    {city.name}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block text-slate-mute">عرض جغرافیایی</span>
                <input
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={(e) => {
                    setLatitude(Number(e.target.value))
                    setCityName('سفارشی')
                  }}
                  className="w-full rounded-xl border border-line bg-mist/60 px-3 py-2.5 outline-none ring-teal/30 focus:ring-2"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-slate-mute">طول جغرافیایی</span>
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => {
                    setLongitude(Number(e.target.value))
                    setCityName('سفارشی')
                  }}
                  className="w-full rounded-xl border border-line bg-mist/60 px-3 py-2.5 outline-none ring-teal/30 focus:ring-2"
                />
              </label>
            </div>
          </Panel>

          <Panel title="اولویت">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-mist/70 p-1.5">
              {(
                [
                  { id: 'fastest', label: 'سریع‌ترین', icon: Timer },
                  { id: 'cheapest', label: 'ارزان‌ترین', icon: Wallet },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = priority === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPriority(id)}
                    className={[
                      'inline-flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition',
                      active
                        ? 'bg-paper text-ink shadow-sm'
                        : 'text-slate-mute hover:text-ink',
                    ].join(' ')}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onAllocate}
              disabled={submitting || cart.length === 0}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal px-4 py-3.5 text-sm font-semibold text-paper shadow-sm transition hover:bg-teal-bright disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? 'در حال تخصیص…' : 'تخصیص سفارش'}
            </button>

            {error ? (
              <p className="mt-3 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
                {error}
              </p>
            ) : null}
          </Panel>
        </div>

        <div className="animate-rise-delay-2 space-y-6 lg:col-span-7">
          <Panel
            title="نقشه زنده شبکه"
            subtitle={
              result
                ? `بهترین انبار: ${bestName}`
                : `مقصد · ${cityName}`
            }
            className="overflow-hidden"
          >
            <div className="-mx-5 -mb-5 h-[320px] sm:-mx-6 sm:h-[420px] lg:h-[480px]">
              <IranMap
                markers={mapMarkers}
                routes={routes}
                className="h-full rounded-b-3xl"
              />
            </div>
          </Panel>

          {result ? (
            <div className="space-y-4 animate-fade">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="بهترین انبار"
                  value={bestName}
                  hint={`سفارش ${formatNumber(result.order_id)}#`}
                  accent="teal"
                />
                <StatCard
                  label="فاصله"
                  value={formatKm(result.best_option.distance)}
                  hint="فرمول هاورساین"
                  accent="ink"
                />
                <StatCard
                  label="زمان تحویل"
                  value={formatHours(result.best_option.EstimatedDeliveryTime)}
                  hint={`ترافیک × ${formatNumber(result.best_option.traffic_factor)}`}
                  accent="amber"
                />
                <StatCard
                  label="هزینه"
                  value={formatRial(result.best_option.TotalCost)}
                  hint={`امتیاز ${formatNumber(result.best_option.RouteOptimizationScore)}`}
                  accent="coral"
                />
              </div>

              <Panel
                title="گزینه‌های رتبه‌بندی‌شده"
                subtitle={`مرتب‌سازی بر اساس ${priorityLabel}`}
              >
                <div className="space-y-3">
                  <OptionRow option={result.best_option} badge="بهترین" />
                  {result.alternative_options.map((option, index) => (
                    <OptionRow
                      key={option.WarehouseID}
                      option={option}
                      badge={formatNumber(index + 2)}
                    />
                  ))}
                  {result.alternative_options.length === 0 ? (
                    <EmptyState
                      title="گزینه جایگزینی نیست"
                      body="در حال حاضر فقط یک انبار می‌تواند این سبد را تأمین کند."
                    />
                  ) : null}
                </div>
              </Panel>
            </div>
          ) : (
            <Panel>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-mist text-teal">
                  <Truck className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-display text-lg text-ink">آماده تخصیص</p>
                  <p className="mt-1 text-sm text-slate-mute">
                    نتایج اینجا با فاصله، زمان تحویل، هزینه و امتیاز مسیر نمایش
                    داده می‌شوند — همراه با مسیر روی نقشه از انبارهای واجد شرایط.
                  </p>
                </div>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  )
}

function OptionRow({
  option,
  badge,
}: {
  option: AllocationOption
  badge: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-mist/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-paper">
          {badge}
        </span>
        <div>
          <p className="font-display text-base text-ink">
            {warehouseFa(option.name)}
          </p>
          <p className="mt-0.5 text-xs text-slate-mute">
            انبار {formatNumber(option.WarehouseID)} · ترافیک ×{' '}
            {formatNumber(option.traffic_factor)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <Metric icon={MapPin} label="فاصله" value={formatKm(option.distance)} />
        <Metric
          icon={Timer}
          label="زمان"
          value={formatHours(option.EstimatedDeliveryTime)}
        />
        <Metric icon={Wallet} label="هزینه" value={formatRial(option.TotalCost)} />
        <Metric
          icon={Gauge}
          label="امتیاز"
          value={formatNumber(option.RouteOptimizationScore)}
        />
      </div>
    </div>
  )
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin
  label: string
  value: string
}) {
  return (
    <div>
      <p className="inline-flex items-center gap-1 text-[11px] text-slate-mute">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="font-medium text-ink">{value}</p>
    </div>
  )
}
