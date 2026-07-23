import type {
  AllocationResult,
  CartItem,
  Order,
  Priority,
  Product,
  Warehouse,
} from './types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message =
      typeof data?.message === 'string'
        ? data.message
        : `Request failed (${response.status})`
    throw new Error(message)
  }

  return data as T
}

export const api = {
  products: () => request<Product[]>('/api/products'),
  warehouses: () => request<Warehouse[]>('/api/warehouses'),
  orders: () => request<Order[]>('/api/orders'),
  allocate: (body: {
    items: CartItem[]
    latitude: number
    longitude: number
    priority: Priority
  }) =>
    request<AllocationResult>('/api/allocate', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
}
