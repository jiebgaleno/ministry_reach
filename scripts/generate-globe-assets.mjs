import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { geoArea, geoEquirectangular, geoGraticule, geoPath } from 'd3-geo'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'node_modules', 'world-countries')
const countryIndex = JSON.parse(readFileSync(path.join(source, 'countries.json'), 'utf8'))
const regionColors = {
  Africa: '#0788ed',
  Americas: '#0782e4',
  Asia: '#168eea',
  Europe: '#147fda',
  Oceania: '#0788ed',
  Antarctic: '#b7def4',
}
const features = []
const textureFeatures = []
const coordinateTolerance = 0.08

function squaredDistanceToSegment(point, start, end) {
  const deltaLng = end[0] - start[0]
  const deltaLat = end[1] - start[1]
  if (deltaLng === 0 && deltaLat === 0) {
    return (point[0] - start[0]) ** 2 + (point[1] - start[1]) ** 2
  }

  const position = Math.max(
    0,
    Math.min(
      1,
      ((point[0] - start[0]) * deltaLng + (point[1] - start[1]) * deltaLat) /
        (deltaLng ** 2 + deltaLat ** 2),
    ),
  )
  const lng = start[0] + position * deltaLng
  const lat = start[1] + position * deltaLat
  return (point[0] - lng) ** 2 + (point[1] - lat) ** 2
}

function simplifyLine(points, toleranceSquared) {
  if (points.length <= 2) {
    return points
  }

  let maxDistance = toleranceSquared
  let farthestIndex = -1
  for (let index = 1; index < points.length - 1; index += 1) {
    const distance = squaredDistanceToSegment(points[index], points[0], points.at(-1))
    if (distance > maxDistance) {
      maxDistance = distance
      farthestIndex = index
    }
  }

  if (farthestIndex === -1) {
    return [points[0], points.at(-1)]
  }

  const left = simplifyLine(points.slice(0, farthestIndex + 1), toleranceSquared)
  const right = simplifyLine(points.slice(farthestIndex), toleranceSquared)
  return [...left.slice(0, -1), ...right]
}

function simplifyRing(ring) {
  const openRing = ring.slice(0, -1)
  if (openRing.length <= 3) {
    return ring.map(roundCoordinates)
  }

  let farthestIndex = 1
  let farthestDistance = 0
  for (let index = 1; index < openRing.length; index += 1) {
    const distance =
      (openRing[index][0] - openRing[0][0]) ** 2 + (openRing[index][1] - openRing[0][1]) ** 2
    if (distance > farthestDistance) {
      farthestDistance = distance
      farthestIndex = index
    }
  }

  const simplified = [
    ...simplifyLine(openRing.slice(0, farthestIndex + 1), coordinateTolerance ** 2),
    ...simplifyLine(
      [...openRing.slice(farthestIndex), openRing[0]],
      coordinateTolerance ** 2,
    ).slice(1, -1),
  ]

  if (simplified.length < 3) {
    return ring.map(roundCoordinates)
  }

  const rounded = simplified.map(roundCoordinates)
  rounded.push(rounded[0])
  return rounded
}

function roundCoordinates(value) {
  if (Array.isArray(value)) {
    return value.map(roundCoordinates)
  }

  return typeof value === 'number' ? Math.round(value * 10000) / 10000 : value
}

function normalizePolygon(rings, simplify) {
  return rings.map((ring, index) => {
    const area = geoArea({ type: 'Polygon', coordinates: [ring] })
    const shouldReverse = index === 0 ? area > 2 * Math.PI : area < 2 * Math.PI
    const normalizedRing = shouldReverse ? [...ring].reverse() : ring
    return simplify ? simplifyRing(normalizedRing) : normalizedRing.map(roundCoordinates)
  })
}

function normalizeGeometry(geometry, simplify = true) {
  if (geometry.type === 'Polygon') {
    return {
      type: geometry.type,
      coordinates: normalizePolygon(geometry.coordinates, simplify),
    }
  }

  return {
    type: geometry.type,
    coordinates: geometry.coordinates.map((polygon) => normalizePolygon(polygon, simplify)),
  }
}

for (const country of countryIndex) {
  const file = path.join(source, 'data', `${country.cca3.toLowerCase()}.geo.json`)
  const collection = JSON.parse(readFileSync(file, 'utf8'))

  for (const feature of collection.features) {
    if (!feature.geometry) {
      continue
    }

    const countryFeature = {
      type: 'Feature',
      properties: {
        ADMIN: country.name.common,
        ISO_A2: country.cca2,
        ISO_A3: country.cca3,
        REGION: country.region || 'Other',
      },
    }

    features.push({
      ...countryFeature,
      geometry: normalizeGeometry(feature.geometry),
    })
    textureFeatures.push({
      ...countryFeature,
      geometry: normalizeGeometry(feature.geometry, false),
    })
  }
}

const width = 1600
const height = width / 2
const projection = geoEquirectangular()
  .scale(width / (2 * Math.PI))
  .translate([width / 2, height / 2])
const geoPathForTexture = geoPath(projection)
const graticule = geoPathForTexture(geoGraticule().step([30, 30])())
const countryPaths = textureFeatures
  .map((feature) => {
    const data = geoPathForTexture(feature)
    if (!data) {
      return ''
    }

    const color = regionColors[feature.properties.REGION] ?? '#a9c5a4'
    return `<path d="${data}" fill="${color}" fill-rule="evenodd"/>`
  })
  .join('')
const texture = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="ocean" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#f8fcff"/>
      <stop offset=".55" stop-color="#e7f4ff"/>
      <stop offset="1" stop-color="#d5ebfa"/>
    </linearGradient>
    <radialGradient id="light" cx=".28" cy=".2" r=".82">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".48"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#ocean)"/>
  <rect width="${width}" height="${height}" fill="url(#light)"/>
  ${countryPaths}
  <path d="${graticule}" fill="none" stroke="#087ed1" stroke-opacity=".46" stroke-width="2.8"/>
</svg>`

writeFileSync(
  path.join(root, 'public', 'countries.geojson'),
  JSON.stringify({ type: 'FeatureCollection', features }),
)
await sharp(Buffer.from(texture))
  .webp({ quality: 90 })
  .toFile(path.join(root, 'public', 'globe-map.webp'))
console.log(`Generated ${features.length} country outlines and the illustrated globe texture.`)
