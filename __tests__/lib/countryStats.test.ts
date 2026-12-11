import { computeCountryStats, CountryStatsTrip } from '@/lib/countryStats'

// Bogotá (UTC-5) and Quito (UTC-5)
const CO = { start_lat: 4.7, start_lng: -74.1, country: 'Colombia' }
const EC = { start_lat: -0.2, start_lng: -78.5, country: 'Ecuador' }

function ride(base: typeof CO, start_date: string, km: number, elevation: [number, number][] | null = null): CountryStatsTrip {
  return { ...base, start_date, distance_m: km * 1000, elevation }
}

describe('computeCountryStats', () => {
  it('sums distance and elevation gain per country, in order of first visit', () => {
    const stats = computeCountryStats([
      ride(EC, '2026-03-10T13:00:00Z', 50, [[0, 2000], [1000, 2300]]),
      ride(CO, '2026-03-01T13:00:00Z', 80, [[0, 1000], [1000, 1500], [2000, 1200]]),
      ride(CO, '2026-03-02T13:00:00Z', 70.4),
    ])
    expect(stats.map((s) => s.country)).toEqual(['Colombia', 'Ecuador'])
    expect(stats[0]).toMatchObject({ km: 150, elevationGain: 500, firstDate: '2026-03-01', lastDate: '2026-03-02', current: false })
    expect(stats[1]).toMatchObject({ km: 50, elevationGain: 300, current: true })
  })

  it('counts two rides on the same local day as one ride day', () => {
    const [co] = computeCountryStats([
      ride(CO, '2026-03-01T13:00:00Z', 30),
      // 20h local on March 1st = March 2nd in UTC
      ride(CO, '2026-03-02T01:00:00Z', 30),
    ])
    expect(co.rideDays).toBe(1)
    expect(co.restDays).toBe(0)
  })

  it('attributes rest days to the country of the previous ride', () => {
    const stats = computeCountryStats([
      ride(CO, '2026-03-01T13:00:00Z', 50),
      ride(CO, '2026-03-04T13:00:00Z', 50), // 2 rest days in Colombia
      ride(EC, '2026-03-08T13:00:00Z', 50), // 3 rest days before crossing
      ride(EC, '2026-03-09T13:00:00Z', 50),
    ])
    expect(stats[0]).toMatchObject({ country: 'Colombia', rideDays: 2, restDays: 5 })
    expect(stats[1]).toMatchObject({ country: 'Ecuador', rideDays: 2, restDays: 0 })
  })

  it('does not count transfer days as rest days', () => {
    const [co] = computeCountryStats(
      [ride(CO, '2026-03-01T13:00:00Z', 50), ride(CO, '2026-03-06T13:00:00Z', 50)],
      [{ start_date: '2026-03-02T08:00:00Z', end_date: '2026-03-03T18:00:00Z' }]
    )
    expect(co.restDays).toBe(2)
  })

  it('ignores trips without a country', () => {
    expect(computeCountryStats([{ ...ride(CO, '2026-03-01T13:00:00Z', 50), country: null }])).toEqual([])
  })
})
