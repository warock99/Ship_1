'use client'

import { useState, useCallback, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Search, MapPin, Loader2, Navigation } from 'lucide-react'
import { Input } from '@/components/ui/input'

// Fix Leaflet default marker icons in Next.js
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

interface Coords { lat: number; lng: number }

interface MapPickerProps {
  onSelect: (coords: Coords, address: string, city: string) => void
  initialCoords?: Coords | null
  initialAddress?: string
}

function ClickHandler({ onMapClick }: { onMapClick: (coords: Coords) => void }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

function RecenterMap({ coords }: { coords: Coords }) {
  const map = useMap()
  useEffect(() => {
    map.setView([coords.lat, coords.lng], 17, { animate: true })
  }, [coords, map])
  return null
}

async function reverseGeocode(lat: number, lng: number): Promise<{ address: string; city: string }> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=pt-BR`,
      { headers: { 'User-Agent': 'ShipApp/1.0' } }
    )
    const data = await res.json()
    const a = data.address || {}
    const city = a.city || a.town || a.village || a.county || a.state || ''
    const parts = [
      a.road && `${a.road}${a.house_number ? ', ' + a.house_number : ''}`,
      a.suburb || a.neighbourhood || a.district,
      city,
      a.state_code || a.state,
    ].filter(Boolean)
    const address = parts.join(' - ') || data.display_name?.split(',').slice(0, 3).join(',') || 'Endereço desconhecido'
    return { address, city }
  } catch {
    return { address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, city: '' }
  }
}

async function forwardGeocode(query: string): Promise<Coords | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&accept-language=pt-BR`,
      { headers: { 'User-Agent': 'ShipApp/1.0' } }
    )
    const data = await res.json()
    if (data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
    }
  } catch {}
  return null
}

export function MapPicker({ onSelect, initialCoords, initialAddress }: MapPickerProps) {
  const defaultCenter: Coords = initialCoords ?? { lat: -23.5505, lng: -46.6333 }
  const [markerPos, setMarkerPos] = useState<Coords | null>(initialCoords ?? null)
  const [recenterTo, setRecenterTo] = useState<Coords | null>(null)
  const [address, setAddress] = useState(initialAddress ?? '')
  const [searchQuery, setSearchQuery] = useState(initialAddress ?? '')
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [locating, setLocating] = useState(false)

  const handleMapClick = useCallback(async (coords: Coords) => {
    setMarkerPos(coords)
    setIsGeocoding(true)
    const { address: addr, city } = await reverseGeocode(coords.lat, coords.lng)
    setAddress(addr)
    setSearchQuery(addr)
    setIsGeocoding(false)
    onSelect(coords, addr, city)
  }, [onSelect])

  const handleSearch = async (e: React.SyntheticEvent) => {
    e.preventDefault?.()
    if (!searchQuery.trim()) return
    setIsSearching(true)
    const coords = await forwardGeocode(searchQuery)
    if (coords) {
      setMarkerPos(coords)
      setRecenterTo(coords)
      const { address: addr, city } = await reverseGeocode(coords.lat, coords.lng)
      setAddress(addr)
      setSearchQuery(addr)
      onSelect(coords, addr, city)
    }
    setIsSearching(false)
  }

  const handleMyLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setMarkerPos(coords)
        setRecenterTo(coords)
        const { address: addr, city } = await reverseGeocode(coords.lat, coords.lng)
        setAddress(addr)
        setSearchQuery(addr)
        onSelect(coords, addr, city)
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  return (
    <div className="space-y-3">
      {/* Search bar — NOT a <form> to avoid nesting inside bar registration form */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar endereço do bar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch(e as any))}
            className="pl-9 bg-secondary/50 border-border/50 h-10"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={isSearching}
          className="w-10 h-10 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/30 flex items-center justify-center transition-colors flex-shrink-0"
        >
          {isSearching ? (
            <Loader2 className="w-4 h-4 text-primary animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-primary" />
          )}
        </button>
        <button
          type="button"
          onClick={handleMyLocation}
          disabled={locating}
          title="Usar minha localização"
          className="w-10 h-10 rounded-xl bg-secondary/50 hover:bg-secondary border border-border/50 flex items-center justify-center transition-colors flex-shrink-0"
        >
          {locating ? (
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          ) : (
            <Navigation className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Map */}
      <div className="relative rounded-2xl overflow-hidden border border-border/50" style={{ height: 260 }}>
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={initialCoords ? 16 : 13}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <ClickHandler onMapClick={handleMapClick} />
          {recenterTo && <RecenterMap coords={recenterTo} />}
          {markerPos && <Marker position={[markerPos.lat, markerPos.lng]} />}
        </MapContainer>

        {/* Hint overlay */}
        {!markerPos && (
          <div className="absolute inset-0 flex items-end justify-center pb-4 pointer-events-none z-[1000]">
            <div className="bg-background/90 backdrop-blur-sm text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50">
              Toque no mapa para marcar o local do bar
            </div>
          </div>
        )}

        {/* Geocoding spinner overlay */}
        {isGeocoding && (
          <div className="absolute top-3 right-3 z-[1000] bg-background/90 backdrop-blur-sm rounded-full p-2 border border-border/50">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          </div>
        )}
      </div>

      {/* Selected address display */}
      {address && (
        <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-primary/10 border border-primary/20">
          <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm text-foreground leading-snug">{address}</p>
        </div>
      )}
    </div>
  )
}
