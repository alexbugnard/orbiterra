import { NextResponse } from 'next/server'
import { createSupabaseClient } from '@/lib/supabase'
import { computeCountryStats } from '@/lib/countryStats'

export async function GET() {
  const supabase = createSupabaseClient()

  const [tripsResult, transfersResult] = await Promise.all([
    supabase
      .from('trips')
      .select('start_date, start_lat, start_lng, distance_m, elevation, country')
      .eq('visible', true),
    supabase
      .from('transfers')
      .select('start_date, end_date'),
  ])

  if (tripsResult.error) return NextResponse.json({ error: tripsResult.error.message }, { status: 500 })
  if (transfersResult.error) return NextResponse.json({ error: transfersResult.error.message }, { status: 500 })

  return NextResponse.json(computeCountryStats(tripsResult.data ?? [], transfersResult.data ?? []))
}
