import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import type { MapMarker } from '../types'
import { IRAN_CENTER } from '../lib/format'
import { useTheme } from '../theme/ThemeProvider'

function pinIcon(kind: MapMarker['kind'], label?: string) {
  const cls =
    kind === 'best'
      ? 'map-pin-best'
      : kind === 'alt'
        ? 'map-pin-alt'
        : kind === 'destination'
          ? 'map-pin-destination'
          : 'map-pin-warehouse'

  const text =
    kind === 'destination' ? '●' : kind === 'best' ? '★' : label?.slice(0, 1) ?? 'W'

  return L.divIcon({
    className: 'map-pin',
    html: `<div class="map-pin-inner ${cls}">${text}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })
}

function FitBounds({ markers }: { markers: MapMarker[] }) {
  const map = useMap()

  useEffect(() => {
    if (markers.length === 0) {
      map.setView(IRAN_CENTER, 5)
      return
    }
    if (markers.length === 1) {
      map.setView([markers[0].latitude, markers[0].longitude], 7)
      return
    }
    const bounds = L.latLngBounds(
      markers.map((m) => [m.latitude, m.longitude] as [number, number]),
    )
    map.fitBounds(bounds.pad(0.2))
  }, [map, markers])

  return null
}

interface Props {
  markers: MapMarker[]
  routes?: Array<{ from: MapMarker; to: MapMarker; emphasize?: boolean }>
  className?: string
  interactive?: boolean
}

export function IranMap({
  markers,
  routes = [],
  className = '',
  interactive = true,
}: Props) {
  const { resolved } = useTheme()
  const dark = resolved === 'dark'

  const lines = useMemo(
    () =>
      routes.map((route) => ({
        positions: [
          [route.from.latitude, route.from.longitude],
          [route.to.latitude, route.to.longitude],
        ] as [number, number][],
        emphasize: route.emphasize,
      })),
    [routes],
  )

  // Use the standard OSM tile endpoint: the previous CARTO basemap endpoint
  // can return an API-key-required tile response in some environments.
  const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

  return (
    <div className={`overflow-hidden ${className}`}>
      <MapContainer
        center={IRAN_CENTER}
        zoom={5}
        className="h-full w-full"
        scrollWheelZoom={interactive}
        dragging={interactive}
        doubleClickZoom={interactive}
        zoomControl={interactive}
      >
        <TileLayer
          key={tileUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url={tileUrl}
        />
        <FitBounds markers={markers} />
        {lines.map((line, index) => (
          <Polyline
            key={index}
            positions={line.positions}
            pathOptions={{
              color: line.emphasize
                ? dark
                  ? '#55cfc4'
                  : '#1f8a83'
                : dark
                  ? '#e0b04a'
                  : '#e0a53a',
              weight: line.emphasize ? 3 : 2,
              opacity: line.emphasize ? 0.9 : 0.6,
              dashArray: line.emphasize ? undefined : '6 8',
            }}
          />
        ))}
        {markers.map((marker) => (
          <Marker
            key={`${marker.kind}-${marker.id}`}
            position={[marker.latitude, marker.longitude]}
            icon={pinIcon(marker.kind, marker.name)}
          />
        ))}
      </MapContainer>
    </div>
  )
}
