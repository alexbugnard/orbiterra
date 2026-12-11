'use client'

import { useLocale, useTranslations } from 'next-intl'
import type { CountryStat } from '@/lib/countryStats'

interface CountryStatsListProps {
  stats: CountryStat[]
  variant: 'cards' | 'table'
}

function formatDay(day: string, locale: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString(locale === 'fr' ? 'fr-CH' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

export function CountryStatsList({ stats, variant }: CountryStatsListProps) {
  const t = useTranslations('countryStats')
  const locale = useLocale()
  const num = (n: number) => n.toLocaleString('fr-CH')

  if (variant === 'cards') {
    return (
      <div className="flex flex-col gap-2">
        {[...stats].reverse().map((s) => (
          <div
            key={s.country}
            className="rounded-lg px-3 py-2"
            style={{
              background: s.current ? 'rgba(249,115,22,0.10)' : 'rgba(30,41,59,0.6)',
              border: s.current ? '1px solid rgba(249,115,22,0.35)' : '1px solid rgba(51,65,85,0.6)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-white truncate">{s.country}</div>
              {s.current && <div className="text-[10px] uppercase tracking-wider text-orange-400 whitespace-nowrap">{t('current')}</div>}
            </div>
            <div className="mt-1 grid grid-cols-4 gap-2 text-center">
              <div>
                <div className="text-sm font-bold text-white">{num(s.km)}</div>
                <div className="text-[9px] text-slate-500 uppercase">km</div>
              </div>
              <div>
                <div className="text-sm font-bold text-white">{num(s.elevationGain)}</div>
                <div className="text-[9px] text-slate-500 uppercase">↑ m</div>
              </div>
              <div>
                <div className="text-sm font-bold text-white">🚴 {s.rideDays}</div>
                <div className="text-[9px] text-slate-500 uppercase">{t('rideDays')}</div>
              </div>
              <div>
                <div className="text-sm font-bold text-white">⏸ {s.restDays}</div>
                <div className="text-[9px] text-slate-500 uppercase">{t('restDays')}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  const total = stats.reduce(
    (acc, s) => ({
      km: acc.km + s.km,
      elevationGain: acc.elevationGain + s.elevationGain,
      rideDays: acc.rideDays + s.rideDays,
      restDays: acc.restDays + s.restDays,
    }),
    { km: 0, elevationGain: 0, rideDays: 0, restDays: 0 }
  )

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-700/50">
            <th className="text-left font-normal py-2 pr-4">{t('country')}</th>
            <th className="text-left font-normal py-2 pr-4 hidden md:table-cell">{t('dates')}</th>
            <th className="text-right font-normal py-2 pr-4">km</th>
            <th className="text-right font-normal py-2 pr-4">↑ m</th>
            <th className="text-right font-normal py-2 pr-4">🚴 {t('rideDays')}</th>
            <th className="text-right font-normal py-2">⏸ {t('restDays')}</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s) => (
            <tr key={s.country} className="border-b border-slate-800">
              <td className="py-2 pr-4 text-white font-semibold whitespace-nowrap">
                {s.country}
                {s.current && <span className="ml-2 text-[10px] uppercase tracking-wider text-orange-400">{t('current')}</span>}
              </td>
              <td className="py-2 pr-4 text-slate-400 whitespace-nowrap hidden md:table-cell">
                {formatDay(s.firstDate, locale)} → {formatDay(s.lastDate, locale)}
              </td>
              <td className="py-2 pr-4 text-right text-slate-200">{num(s.km)}</td>
              <td className="py-2 pr-4 text-right text-slate-200">{num(s.elevationGain)}</td>
              <td className="py-2 pr-4 text-right text-slate-200">{s.rideDays}</td>
              <td className="py-2 text-right text-slate-200">{s.restDays}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-orange-400 font-bold">
            <td className="py-2 pr-4">{t('total')}</td>
            <td className="py-2 pr-4 hidden md:table-cell" />
            <td className="py-2 pr-4 text-right">{num(total.km)}</td>
            <td className="py-2 pr-4 text-right">{num(total.elevationGain)}</td>
            <td className="py-2 pr-4 text-right">{total.rideDays}</td>
            <td className="py-2 text-right">{total.restDays}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
