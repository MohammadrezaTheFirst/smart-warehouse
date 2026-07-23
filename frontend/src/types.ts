export type Priority = 'fastest' | 'cheapest'

export interface Product {
  id: number
  sku: string
  name: string
}

export interface InventoryItem {
  sku: string
  name: string
  quantity: number
}

export interface Warehouse {
  id: number
  name: string
  latitude: number
  longitude: number
  traffic_factor: number
  sku_count: number
  total_units: number
  inventory: InventoryItem[]
}

export interface OrderLine {
  sku: string
  name: string
  quantity: number
}

export interface Order {
  id: number
  destination_latitude: number
  destination_longitude: number
  status: string
  items: OrderLine[]
}

export interface CartItem {
  sku: string
  quantity: number
}

export interface AllocationOption {
  WarehouseID: number
  name: string
  latitude: number
  longitude: number
  traffic_factor: number
  distance: number
  TotalCost: number
  EstimatedDeliveryTime: number
  RouteOptimizationScore: number
}

export interface AllocationResult {
  order_id: number
  best_option: AllocationOption
  alternative_options: AllocationOption[]
  items: CartItem[]
  priority: Priority
  destination: {
    latitude: number
    longitude: number
  }
}

export interface ApiError {
  error?: string
  message: string
}

export interface MapMarker {
  id: string | number
  name: string
  latitude: number
  longitude: number
  kind: 'warehouse' | 'destination' | 'best' | 'alt'
  subtitle?: string
}
