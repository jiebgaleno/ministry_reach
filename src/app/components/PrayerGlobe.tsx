'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

type Position = [number, number]
type LinearRing = Position[]
type PolygonCoordinates = LinearRing[]
type MultiPolygonCoordinates = PolygonCoordinates[]

type CountryFeature = {
  type: 'Feature'
  properties: {
    ADMIN: string
    ISO_A2: string
    ISO_A3: string
    REGION: string
  }
  geometry:
    | { type: 'Polygon'; coordinates: PolygonCoordinates }
    | { type: 'MultiPolygon'; coordinates: MultiPolygonCoordinates }
}

type Pin = {
  lat: number
  lng: number
}

type Texture = {
  pixels: Uint8ClampedArray
  width: number
  height: number
}

type Drag = {
  pointerId: number
  x: number
  y: number
  longitude: number
  latitude: number
  moved: boolean
}

type SphereFrame = {
  width: number
  height: number
  longitude: number
  latitude: number
  zoom: number
  image: ImageData
}

const MAX_CANVAS_SIZE = 512
const MIN_ZOOM = 1
const MAX_ZOOM = 1.5
const TEXTURE_WIDTH = 1024
const TEXTURE_HEIGHT = TEXTURE_WIDTH / 2
const RADIANS = Math.PI / 180
const DEGREES = 180 / Math.PI

function isPosition(value: unknown): value is Position {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number'
  )
}

function isPolygonCoordinates(value: unknown): value is PolygonCoordinates {
  return (
    Array.isArray(value) && value.every((ring) => Array.isArray(ring) && ring.every(isPosition))
  )
}

function isCountryFeature(value: unknown): value is CountryFeature {
  if (!value || typeof value !== 'object') {
    return false
  }

  const feature = value as Record<string, unknown>
  if (feature.type !== 'Feature' || !feature.properties || !feature.geometry) {
    return false
  }

  const properties = feature.properties as Record<string, unknown>
  const geometry = feature.geometry as Record<string, unknown>
  const validCoordinates =
    geometry.type === 'Polygon'
      ? isPolygonCoordinates(geometry.coordinates)
      : geometry.type === 'MultiPolygon' &&
        Array.isArray(geometry.coordinates) &&
        geometry.coordinates.every(isPolygonCoordinates)

  return (
    typeof properties.ADMIN === 'string' &&
    typeof properties.ISO_A2 === 'string' &&
    typeof properties.ISO_A3 === 'string' &&
    typeof properties.REGION === 'string' &&
    validCoordinates
  )
}

function isCountryCollection(value: unknown): value is { features: CountryFeature[] } {
  if (!value || typeof value !== 'object') {
    return false
  }

  const collection = value as Record<string, unknown>
  return (
    collection.type === 'FeatureCollection' &&
    Array.isArray(collection.features) &&
    collection.features.every(isCountryFeature)
  )
}

function pointInRing(lng: number, lat: number, ring: LinearRing) {
  let inside = false
  let previousX = 0
  let previousY = 0

  for (let index = 0; index <= ring.length; index += 1) {
    const point = ring[index % ring.length]
    let currentX = point[0] - lng
    const currentY = point[1]
    while (currentX > 180) currentX -= 360
    while (currentX < -180) currentX += 360

    if (index > 0) {
      while (currentX - previousX > 180) currentX -= 360
      while (currentX - previousX < -180) currentX += 360
      if (
        (currentY > lat) !== (previousY > lat) &&
        0 < ((previousX - currentX) * (lat - currentY)) / (previousY - currentY) + currentX
      ) {
        inside = !inside
      }
    }

    previousX = currentX
    previousY = currentY
  }

  return inside
}

function countryAtPoint(lng: number, lat: number, countries: CountryFeature[]) {
  for (const country of countries) {
    const polygons =
      country.geometry.type === 'Polygon'
        ? [country.geometry.coordinates]
        : country.geometry.coordinates

    for (const polygon of polygons) {
      if (
        polygon.length > 0 &&
        pointInRing(lng, lat, polygon[0]) &&
        !polygon.slice(1).some((ring) => pointInRing(lng, lat, ring))
      ) {
        return country.properties.ADMIN
      }
    }
  }

  return ''
}

function getSurfacePoint(
  clientX: number,
  clientY: number,
  bounds: DOMRect,
  zoom: number,
  longitude: number,
  latitude: number,
) {
  const radius = (Math.min(bounds.width, bounds.height) * 0.43 * zoom)
  const x = (clientX - bounds.left - bounds.width / 2) / radius
  const y = (bounds.top + bounds.height / 2 - clientY) / radius
  const squaredDistance = x * x + y * y

  if (squaredDistance > 1) {
    return null
  }

  const z = Math.sqrt(1 - squaredDistance)
  const centerLatitude = latitude * RADIANS
  const pointLatitude = Math.asin(
    y * Math.cos(centerLatitude) + z * Math.sin(centerLatitude),
  )
  const relativeLongitude = Math.atan2(
    x,
    z * Math.cos(centerLatitude) - y * Math.sin(centerLatitude),
  )

  return {
    lat: pointLatitude * DEGREES,
    lng: ((longitude + relativeLongitude * DEGREES + 540) % 360) - 180,
  }
}

export default function PrayerGlobe() {
  const [countries, setCountries] = useState<CountryFeature[]>([])
  const [error, setError] = useState('')
  const [hoveredCountry, setHoveredCountry] = useState('')
  const [pin, setPin] = useState<Pin | null>(null)
  const [placeLabel, setPlaceLabel] = useState('')
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textureRef = useRef<Texture | null>(null)
  const sphereFrameRef = useRef<SphereFrame | null>(null)
  const rotationRef = useRef({ longitude: -18, latitude: 18 })
  const dragRef = useRef<Drag | null>(null)
  const suppressClickRef = useRef(false)
  const drawRef = useRef<() => void>(() => {})
  const frameRef = useRef<number | null>(null)

  const drawGlobe = useCallback(() => {
    const canvas = canvasRef.current
    const texture = textureRef.current
    if (!canvas || !texture) {
      return
    }

    const bounds = canvas.getBoundingClientRect()
    if (bounds.width === 0 || bounds.height === 0) {
      return
    }

    const pixelRatio = Math.min(1, MAX_CANVAS_SIZE / Math.max(bounds.width, bounds.height))
    const pixelWidth = Math.max(1, Math.round(bounds.width * pixelRatio))
    const pixelHeight = Math.max(1, Math.round(bounds.height * pixelRatio))
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    context.clearRect(0, 0, bounds.width, bounds.height)

    const radius = Math.min(bounds.width, bounds.height) * 0.43 * zoom
    const centerX = bounds.width / 2
    const centerY = bounds.height / 2
    context.save()
    context.beginPath()
    context.arc(centerX, centerY, radius, 0, Math.PI * 2)
    context.shadowColor = 'rgba(24, 63, 48, 0.2)'
    context.shadowBlur = 20
    context.fillStyle = '#d9efff'
    context.fill()
    context.restore()

    const { longitude, latitude } = rotationRef.current
    const centerLatitude = latitude * RADIANS
    const cachedFrame = sphereFrameRef.current
    let frame =
      cachedFrame &&
      cachedFrame.width === bounds.width &&
      cachedFrame.height === bounds.height &&
      cachedFrame.longitude === longitude &&
      cachedFrame.latitude === latitude &&
      cachedFrame.zoom === zoom
        ? cachedFrame.image
        : null

    if (!frame) {
      frame = context.createImageData(pixelWidth, pixelHeight)
      const output = frame.data
      const longitudeCos = Math.cos(centerLatitude)
      const longitudeSin = Math.sin(centerLatitude)
      const source = texture.pixels

      for (let py = 0; py < pixelHeight; py += 1) {
        const screenY = (centerY - (py + 0.5) / pixelRatio) / radius
        for (let px = 0; px < pixelWidth; px += 1) {
          const screenX = ((px + 0.5) / pixelRatio - centerX) / radius
          const distance = screenX * screenX + screenY * screenY
          if (distance > 1) {
            continue
          }

          const z = Math.sqrt(1 - distance)
          const latitudeRadians = Math.asin(screenY * longitudeCos + z * longitudeSin)
          const relativeLongitude = Math.atan2(
            screenX,
            z * longitudeCos - screenY * longitudeSin,
          )
          const mapLongitude = ((longitude + relativeLongitude * DEGREES + 540) % 360) - 180
          const sourceX =
            Math.floor(((mapLongitude + 180) / 360) * texture.width) % texture.width
          const sourceY = Math.min(
            texture.height - 1,
            Math.max(0, Math.floor(((90 - latitudeRadians * DEGREES) / 180) * texture.height)),
          )
          const sourceOffset = (sourceY * texture.width + sourceX) * 4
          const targetOffset = (py * pixelWidth + px) * 4
          const light = Math.max(
            0.32,
            0.48 + 0.52 * Math.max(0, -screenX * 0.52 + screenY * 0.62 + z * 0.59),
          )

          output[targetOffset] = source[sourceOffset] * light
          output[targetOffset + 1] = source[sourceOffset + 1] * light
          output[targetOffset + 2] = source[sourceOffset + 2] * light
          output[targetOffset + 3] = 255
        }
      }

      sphereFrameRef.current = {
        width: bounds.width,
        height: bounds.height,
        longitude,
        latitude,
        zoom,
        image: frame,
      }
    }

    context.putImageData(frame, 0, 0)
    context.beginPath()
    context.arc(centerX, centerY, radius, 0, Math.PI * 2)
    context.strokeStyle = 'rgba(119, 188, 232, 0.75)'
    context.lineWidth = 2
    context.stroke()

    if (pin) {
      const pinLatitude = pin.lat * RADIANS
      const relativeLongitude = (pin.lng - longitude) * RADIANS
      const pinX = Math.cos(pinLatitude) * Math.sin(relativeLongitude)
      const pinY =
        Math.cos(centerLatitude) * Math.sin(pinLatitude) -
        Math.sin(centerLatitude) * Math.cos(pinLatitude) * Math.cos(relativeLongitude)
      const pinZ =
        Math.sin(centerLatitude) * Math.sin(pinLatitude) +
        Math.cos(centerLatitude) * Math.cos(pinLatitude) * Math.cos(relativeLongitude)

      if (pinZ > 0) {
        const x = centerX + pinX * radius
        const y = centerY - pinY * radius
        context.beginPath()
        context.arc(x, y, 10, 0, Math.PI * 2)
        context.fillStyle = 'rgba(251, 113, 0, 0.25)'
        context.fill()
        context.beginPath()
        context.arc(x, y, 5, 0, Math.PI * 2)
        context.fillStyle = '#fb7100'
        context.fill()
        context.strokeStyle = '#ffffff'
        context.lineWidth = 2
        context.stroke()

        context.font = '600 12px Arial, sans-serif'
        const label = placeLabel.trim() || 'Prayer pin'
        const maxTextWidth = Math.min(152, bounds.width - 32)
        let visibleLabel = label
        while (
          visibleLabel.length > 1 &&
          context.measureText(visibleLabel).width > maxTextWidth - 16
        ) {
          visibleLabel = `${visibleLabel.slice(0, -2)}…`
        }

        const labelWidth = Math.min(maxTextWidth, context.measureText(visibleLabel).width + 16)
        const labelHeight = 24
        const labelX =
          x + 14 + labelWidth > bounds.width - 8 ? x - labelWidth - 14 : x + 14
        const labelY = Math.max(
          8,
          Math.min(bounds.height - labelHeight - 8, y - labelHeight - 10),
        )
        context.fillStyle = 'rgba(255, 255, 255, 0.96)'
        context.strokeStyle = 'rgba(24, 63, 48, 0.2)'
        context.lineWidth = 1
        context.beginPath()
        context.roundRect(labelX, labelY, labelWidth, labelHeight, 6)
        context.fill()
        context.stroke()
        context.fillStyle = '#183f30'
        context.textBaseline = 'middle'
        context.fillText(visibleLabel, labelX + 8, labelY + labelHeight / 2, maxTextWidth - 16)
      }
    }
  }, [pin, placeLabel, zoom])

  const scheduleDraw = useCallback(() => {
    if (frameRef.current !== null) {
      return
    }

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null
      drawRef.current()
    })
  }, [])

  useEffect(() => {
    drawRef.current = drawGlobe
    drawGlobe()
  }, [drawGlobe])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const observer = new ResizeObserver(scheduleDraw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [scheduleDraw])

  useEffect(() => {
    const controller = new AbortController()
    const image = new Image()
    image.onload = () => {
      const sourceCanvas = document.createElement('canvas')
      sourceCanvas.width = TEXTURE_WIDTH
      sourceCanvas.height = TEXTURE_HEIGHT
      const context = sourceCanvas.getContext('2d', { willReadFrequently: true })
      if (!context) {
        setError('The globe could not be rendered in this browser.')
        return
      }

      context.drawImage(image, 0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT)
      const imageData = context.getImageData(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT)
      textureRef.current = {
        pixels: imageData.data,
        width: TEXTURE_WIDTH,
        height: TEXTURE_HEIGHT,
      }
      scheduleDraw()
    }
    image.onerror = () => {
      console.error('Unable to load globe texture')
      setError('The globe image could not be loaded. Please refresh to try again.')
    }
    image.src = '/globe-map.webp'

    async function loadCountries() {
      try {
        const response = await fetch('/countries.geojson', { signal: controller.signal })
        if (!response.ok) {
          throw new Error(`Country data request failed with status ${response.status}`)
        }

        const data: unknown = await response.json()
        if (!isCountryCollection(data) || data.features.length === 0) {
          throw new Error('Country data is not a valid GeoJSON feature collection')
        }

        setCountries(data.features)
      } catch (loadError) {
        if (controller.signal.aborted) {
          return
        }

        console.error('Unable to load map country boundaries', loadError)
        setError('Country names could not be loaded. You can still place a prayer pin.')
      }
    }

    void loadCountries()
    return () => {
      controller.abort()
      image.onload = null
      image.onerror = null
    }
  }, [scheduleDraw])

  function getCoordsFromEvent(
    event: PointerEvent<HTMLCanvasElement>,
  ): Pin | null {
    const bounds = event.currentTarget.getBoundingClientRect()
    return getSurfacePoint(
      event.clientX,
      event.clientY,
      bounds,
      zoom,
      rotationRef.current.longitude,
      rotationRef.current.latitude,
    )
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    suppressClickRef.current = false
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      longitude: rotationRef.current.longitude,
      latitude: rotationRef.current.latitude,
      moved: false,
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current
    if (drag?.pointerId === event.pointerId) {
      const deltaX = event.clientX - drag.x
      const deltaY = event.clientY - drag.y
      if (Math.abs(deltaX) + Math.abs(deltaY) > 3) {
        drag.moved = true
      }

      const radius = Math.min(
        event.currentTarget.clientWidth,
        event.currentTarget.clientHeight,
      ) * 0.43 * zoom
      rotationRef.current = {
        longitude: drag.longitude - (deltaX / radius) * 90,
        latitude: Math.max(-85, Math.min(85, drag.latitude + (deltaY / radius) * 90)),
      }
      scheduleDraw()
      return
    }

    const coords = getCoordsFromEvent(event)
    setHoveredCountry(coords ? countryAtPoint(coords.lng, coords.lat, countries) : '')
  }

  function handlePointerUp(event: PointerEvent<HTMLCanvasElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) {
      return
    }

    suppressClickRef.current = dragRef.current.moved
    dragRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function handleClick(event: PointerEvent<HTMLCanvasElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }

    const coords = getCoordsFromEvent(event)
    if (coords) {
      setPin(coords)
      setPlaceLabel(countryAtPoint(coords.lng, coords.lat, countries))
    }
  }

  function zoomBy(amount: number) {
    setZoom((current) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current + amount)))
  }

  function resetView() {
    rotationRef.current = { longitude: -18, latitude: 18 }
    setZoom(MIN_ZOOM)
    scheduleDraw()
  }

  const zoomPercent = Math.round(zoom * 100)

  return (
    <div className="mx-auto w-full max-w-[620px]">
      <div
        aria-label="Interactive 3D world globe. Drag to rotate, use the buttons to zoom, and click the globe to place a prayer pin."
        className="relative mx-auto aspect-square w-full overflow-hidden rounded-xl border border-[#1688e6]/50 bg-[#e7f4ff] shadow-lg shadow-[#183f30]/10"
        role="group"
      >
        <canvas
          aria-label="World globe"
          className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
          onClick={handleClick}
          onPointerCancel={handlePointerUp}
          onPointerDown={handlePointerDown}
          onPointerLeave={() => {
            if (!dragRef.current) setHoveredCountry('')
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="img"
          tabIndex={0}
          ref={canvasRef}
        />
        {hoveredCountry && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-2 top-2 z-10 rounded-md bg-white/90 px-2 py-1 text-xs font-semibold text-[#183f30] shadow"
          >
            {hoveredCountry}
          </div>
        )}
      </div>

      <div aria-label="Globe zoom controls" className="mt-3 flex items-center justify-center gap-2">
        <button
          aria-label="Zoom out globe"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#b8b5a9] bg-white text-lg font-semibold text-[#183f30] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomBy(-0.25)}
          type="button"
        >
          -
        </button>
        <span aria-live="polite" className="min-w-14 text-center text-sm text-[#4c5049]">
          {zoomPercent}%
        </span>
        <button
          aria-label="Zoom in globe"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#b8b5a9] bg-white text-lg font-semibold text-[#183f30] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => zoomBy(0.25)}
          type="button"
        >
          +
        </button>
        <button
          className="ml-1 inline-flex min-h-10 items-center justify-center rounded-full border border-[#b8b5a9] bg-white px-4 text-sm font-semibold text-[#183f30]"
          onClick={resetView}
          type="button"
        >
          Reset view
        </button>
      </div>

      <button
        className="sr-only"
        onClick={() => {
          setPin({ lat: rotationRef.current.latitude, lng: rotationRef.current.longitude })
          setPlaceLabel('')
        }}
        type="button"
      >
        Place a prayer pin at the center of the globe
      </button>
      <p className="mt-3 text-center text-sm text-[#4c5049]">
        {pin
          ? 'Pin placed. Add or edit a place label below, or click the globe to move it.'
          : countries.length
            ? 'Hover over countries for names; drag to rotate. Click to place a prayer pin.'
            : 'Loading the globe...'}
      </p>
      {error && (
        <p className="mt-2 text-center text-sm text-[#a33325]" role="alert">
          {error}
        </p>
      )}
      {pin && (
        <div className="mt-4">
          <label className="mb-1 block text-sm font-semibold text-[#183f30]" htmlFor="prayer-place">
            Place or country
          </label>
          <input
            autoComplete="address-level2"
            className="min-h-12 w-full rounded-lg border border-[#b8b5a9] bg-white px-3 text-[#242820] placeholder:text-[#77786f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f57900]"
            id="prayer-place"
            maxLength={80}
            onChange={(event) => setPlaceLabel(event.target.value)}
            placeholder="e.g. Manila, Philippines"
            type="text"
            value={placeLabel}
          />
          {placeLabel.trim() && (
            <p className="mt-2 inline-flex rounded-full bg-[#e6f2ed] px-3 py-1 text-sm font-medium text-[#183f30]">
              Prayer pin: {placeLabel.trim()}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
