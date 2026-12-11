import { computeElevationGain } from './strava'
// @ts-ignore
import tzlookup from 'tz-lookup'

export interface CountryStatsTrip {
  start_date: string
  start_lat: number | null
  start_lng: number | null
  distance_m: number | null
  elevation: [number, number][] | null
  country: string | null
}

export interface CountryStatsTransfer {
  start_date: string
  end_date: string | null
}

export interface CountryStat {
  country: string
  km: number
  elevationGain: number
  rideDays: number
  restDays: number
  firstDate: string // YYYY-MM-DD (local)
  lastDate: string
  current: boolean
}

const DAY_MS = 24 * 3600 * 1000

// Local calendar day of the ride start — a 19h ride in Colombia is already "tomorrow" in UTC.
function localDay(trip: CountryStatsTrip): string {
  if (trip.start_lat != null && trip.start_lng != null) {
    try {
      const tz = tzlookup(trip.start_lat, trip.start_lng)
      return new Date(trip.start_date).toLocaleDateString('en-CA', { timeZone: tz })
    } catch {}
  }
  return trip.start_date.slice(0, 10)
}

function dayNumber(day: string): number {
  const [y, m, d] = day.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY_MS
}

// Per-country summary, ordered by first visit. Rest days are the days without a
// ride between two ride days, attributed to the country of the previous ride;
// days covered by a boat/plane transfer are not counted.
export function computeCountryStats(
  trips: CountryStatsTrip[],
  transfers: CountryStatsTransfer[] = []
): CountryStat[] {
  const rides = trips
    .filter((t) => t.country)
    .map((t) => ({ trip: t, day: localDay(t) }))
    .sort((a, b) => a.trip.start_date.localeCompare(b.trip.start_date))

  const transferDays = new Set<number>()
  for (const tr of transfers) {
    const from = dayNumber(tr.start_date.slice(0, 10))
    const to = dayNumber((tr.end_date ?? tr.start_date).slice(0, 10))
    for (let d = from; d <= to; d++) transferDays.add(d)
  }

  const byCountry = new Map<string, CountryStat & { days: Set<string> }>()
  const lastCountryOfDay = new Map<string, string>()

  for (const { trip, day } of rides) {
    const country = trip.country!
    let row = byCountry.get(country)
    if (!row) {
      row = { country, km: 0, elevationGain: 0, rideDays: 0, restDays: 0, firstDate: day, lastDate: day, current: false, days: new Set() }
      byCountry.set(country, row)
    }
    row.km += (trip.distance_m ?? 0) / 1000
    row.elevationGain += trip.elevation ? computeElevationGain(trip.elevation) : 0
    row.days.add(day)
    if (day < row.firstDate) row.firstDate = day
    if (day > row.lastDate) row.lastDate = day
    lastCountryOfDay.set(day, country)
  }

  const days = [...lastCountryOfDay.keys()].sort()
  for (let i = 1; i < days.length; i++) {
    const prev = dayNumber(days[i - 1])
    const next = dayNumber(days[i])
    const row = byCountry.get(lastCountryOfDay.get(days[i - 1])!)!
    for (let d = prev + 1; d < next; d++) {
      if (!transferDays.has(d)) row.restDays++
    }
  }

  const lastCountry = rides.length > 0 ? rides[rides.length - 1].trip.country : null

  return [...byCountry.values()].map(({ days: rideDaySet, ...row }) => ({
    ...row,
    km: Math.round(row.km),
    rideDays: rideDaySet.size,
    current: row.country === lastCountry,
  }))
}
