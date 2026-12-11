'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslations } from 'next-intl'
import { BikeSetup } from './BikeSetup'
import { APP_VERSION } from '@/lib/version'
import { CountryStatsList } from './CountryStatsList'
import type { CountryStat } from '@/lib/countryStats'
import type { GalleryItem } from '@/app/api/gallery/route'
interface AboutModalProps {
  onClose: () => void
}

export function AboutModal({ onClose }: AboutModalProps) {
  const t = useTranslations('about')
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const tCountry = useTranslations('countryStats')
  const [tab, setTab] = useState<'about' | 'gallery' | 'countries' | 'guide' | 'setup' | 'changelog'>('about')
  const [countryStats, setCountryStats] = useState<CountryStat[] | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const lightboxIndexRef = useRef<number | null>(null)
  useEffect(() => { lightboxIndexRef.current = lightboxIndex }, [lightboxIndex])

  // Load gallery
  useEffect(() => {
    fetch('/api/gallery')
      .then((r) => r.json())
      .then((data) => Array.isArray(data) && setGalleryItems(data))
      .catch(() => {})
  }, [])

  // Load per-country stats the first time the tab is opened
  useEffect(() => {
    if (tab !== 'countries' || countryStats !== null) return
    fetch('/api/country-stats')
      .then((r) => r.json())
      .then((data) => setCountryStats(Array.isArray(data) ? data : []))
      .catch(() => setCountryStats([]))
  }, [tab, countryStats])

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (lightboxIndexRef.current !== null) setLightboxIndex(null)
        else onClose()
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i !== null && i < galleryItems.length - 1 ? i + 1 : i))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, galleryItems.length])

  return createPortal(
    /* Backdrop */
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center pt-safe p-2 md:p-6"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      {/* Modal */}
      <div
        className="relative flex flex-col overflow-hidden w-full h-full rounded-xl md:w-4/5 md:h-4/5 md:rounded-2xl"
        style={{
          background: 'rgba(15,23,42,0.97)',
          border: '1px solid rgba(51,65,85,0.8)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-8 py-4 md:py-5 border-b border-slate-700/50 flex-shrink-0 gap-2">
          <div className="flex items-center gap-0.5 bg-slate-800/60 rounded-xl p-1 min-w-0">
            {(['about', 'gallery', 'countries', 'guide', 'setup', 'changelog'] as const).map((t2) => (
              <button
                key={t2}
                onClick={() => setTab(t2)}
                className="px-2 md:px-4 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-colors whitespace-nowrap"
                style={{
                  background: tab === t2 ? 'rgba(249,115,22,0.15)' : 'transparent',
                  color: tab === t2 ? '#f97316' : '#94a3b8',
                  border: tab === t2 ? '1px solid rgba(249,115,22,0.3)' : '1px solid transparent',
                }}
              >
                {t2 === 'about' ? t('title') : t2 === 'gallery' ? 'Media' : t2 === 'countries' ? tCountry('tab') : t2 === 'guide' ? t('guideTab') : t2 === 'changelog' ? t('changelogTab') : 'Setup'}
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Changelog tab */}
        {tab === 'changelog' && (
          <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
            <h3 className="text-lg font-semibold text-white mb-8">{t('changelogTitle')}</h3>
            <div className="relative">
              {/* Vertical propagation line — behind dots */}
              <div className="absolute left-[19px] top-0 bottom-0 w-px bg-gradient-to-b from-orange-500 via-slate-600 to-slate-700/20" style={{ zIndex: 0 }} />

              <div className="space-y-0">
                {([
                  { version: '1.5.8', peak: null,        label: null,           date: '11 déc. 2026', descKey: 'changelogV158desc'    as const, color: '#f97316', elevation: null        },
                  { version: '1.5.5', peak: null,        label: null,           date: '31 août 2026', descKey: 'changelogV155desc'    as const, color: '#f97316', elevation: null        },
                  { version: '1.5.3', peak: null,        label: null,           date: '6 juil. 2026', descKey: 'changelogV153desc'    as const, color: '#f97316', elevation: null        },
                  { version: '1.3.6', peak: null,        label: 'Pascale push', date: '28 mai 2026',  descKey: 'changelogPascaleDesc' as const, color: '#f97316', elevation: null        },
                  { version: '1.3',   peak: 'Dom',        label: null,           date: '20 mai 2026',  descKey: 'changelogV13desc'    as const, color: '#22d3ee', elevation: '4 545 m'   },
                  { version: '1.2',   peak: 'Weisshorn',  label: null,           date: '28 avr. 2026', descKey: 'changelogV12desc'    as const, color: '#a78bfa', elevation: '4 506 m'   },
                  { version: '1.1',   peak: 'Matterhorn', label: null,           date: '17 avr. 2026', descKey: 'changelogV11desc'    as const, color: '#34d399', elevation: '4 478 m'   },
                  { version: '1.0',   peak: 'Jungfrau',   label: null,           date: '15 avr. 2026', descKey: 'changelogV10desc'    as const, color: '#94a3b8', elevation: '4 158 m'   },
                ]).map((entry, i) => (
                  <div key={entry.version} className="flex gap-5 pb-8 last:pb-0"
                    style={{ animation: `fadeSlideIn 0.4s ease both`, animationDelay: `${i * 80}ms` }}>

                    {/* Dot — opaque background masks the line behind it */}
                    <div className="flex-shrink-0 mt-1 rounded-full p-0.5" style={{ background: 'rgba(15,23,42,0.97)', position: 'relative', zIndex: 1 }}>
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[9px] font-bold"
                        style={{
                          background: `${entry.color}18`,
                          border: `1.5px solid ${entry.color}`,
                          color: entry.color,
                          boxShadow: `0 0 10px ${entry.color}35`,
                        }}
                      >
                        {entry.version}
                      </div>
                    </div>

                    {/* Card */}
                    <div className="flex-1 rounded-xl p-4 min-w-0"
                      style={{ background: 'rgba(30,41,59,0.6)', border: `1px solid ${entry.color}25` }}>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div>
                          <span className="text-sm font-semibold" style={{ color: entry.color }}>
                            {entry.peak ?? entry.label}
                          </span>
                          {entry.elevation && (
                            <span className="ml-2 text-xs text-slate-500">{entry.elevation}</span>
                          )}
                        </div>
                        <span className="text-xs text-slate-600 whitespace-nowrap flex-shrink-0">{entry.date}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{t(entry.descKey)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <style>{`
              @keyframes fadeSlideIn {
                from { opacity: 0; transform: translateX(-10px); }
                to   { opacity: 1; transform: translateX(0); }
              }
            `}</style>
          </div>
        )}

        {/* Countries tab */}
        {tab === 'countries' && (
          <div className="flex-1 overflow-y-auto px-4 md:px-10 py-8">
            <h3 className="text-lg font-semibold text-white mb-2">{tCountry('title')}</h3>
            <p className="text-xs text-slate-500 mb-6">{tCountry('note')}</p>
            {countryStats === null ? (
              <div className="text-slate-500 text-sm">…</div>
            ) : countryStats.length === 0 ? (
              <div className="text-slate-500 text-sm">{tCountry('empty')}</div>
            ) : (
              <CountryStatsList stats={countryStats} variant="table" />
            )}
          </div>
        )}

        {/* Guide tab */}
        {tab === 'guide' && (
          <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-white mb-3">{t('guideTitle')}</h3>
              <p className="text-slate-300 leading-relaxed">{t('guideIntro')}</p>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-4">{t('guideSectionMapTitle')}</h4>
              <div className="space-y-4">
                {([
                  'guideSectionMapRides',
                  'guideSectionMapRoute',
                  'guideSectionMapPhotos',
                  'guideSectionMapWeather',
                  'guideSectionMapCities',
                  'guideSectionMapBasemap',
                  'guideSectionMapPosition',
                ] as const).map((key) => (
                  <div key={key} className="flex gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-orange-500/60 flex-shrink-0" />
                    <p className="text-slate-300 leading-relaxed text-sm">{t(key)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-2">{t('guideSectionMediaTitle')}</h4>
              <p className="text-slate-300 leading-relaxed text-sm">{t('guideSectionMediaText')}</p>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-4">{t('guideSectionGeoToolsTitle')}</h4>
              <div className="space-y-4">
                {([
                  'guideSectionGeoToolsRouteProfil',
                  'guideSectionGeoToolsMeasure',
                  'guideSectionGeoToolsTrueSize',
                  'guideSectionGeoToolsTimezone',
                  'guideSectionGeoToolsDaylight',
                  'guideSectionGeoToolsPopDensity',
                  'guideSectionGeoToolsFires',
                  'guideSectionGeoToolsWildlife',
                ] as const).map((key) => (
                  <div key={key} className="flex gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-orange-500/60 flex-shrink-0" />
                    <p className="text-slate-300 leading-relaxed text-sm">{t(key)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-4">{t('guideSectionDataTitle')}</h4>
              <div className="space-y-4">
                {([
                  ['Strava', 'guideSectionDataStrava', 'https://www.strava.com'],
                  ['YouTube', 'guideSectionDataYoutube', 'https://www.youtube.com'],
                  ['Open-Meteo', 'guideSectionDataWeather', 'https://open-meteo.com'],
                  ['Wikipedia', 'guideSectionDataWiki', 'https://www.wikipedia.org'],
                  ['Copernicus', 'guideSectionDataPopDensity', 'https://human-settlement.emergency.copernicus.eu'],
                  ['Blitzortung', 'guideSectionDataLightning', 'https://www.blitzortung.org'],
                  ['GBIF', 'guideSectionDataGbif', 'https://www.gbif.org'],
                  ['NASA MODIS', 'guideSectionDataFires', 'https://firms.modaps.eosdis.nasa.gov'],
                ] as const).map(([label, key, url]) => (
                  <div key={key} className="flex gap-3">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-0.5 text-xs font-semibold text-slate-500 hover:text-orange-400 transition-colors w-28 flex-shrink-0 underline underline-offset-2 decoration-slate-700 hover:decoration-orange-400/50">{label}</a>
                    <p className="text-slate-300 leading-relaxed text-sm">{t(key as any)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-2">{t('guideSectionFreshnessTitle')}</h4>
              <p className="text-slate-300 leading-relaxed text-sm">{t('guideSectionFreshnessText')}</p>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-2">{t('guideSectionHomeScreenTitle')}</h4>
              <p className="text-slate-300 leading-relaxed text-sm mb-3">{t('guideSectionHomeScreenText')}</p>
              <ul className="space-y-1.5">
                <li className="text-slate-300 text-sm">{t('guideSectionHomeScreenIos')}</li>
                <li className="text-slate-300 text-sm">{t('guideSectionHomeScreenAndroid')}</li>
              </ul>
            </div>

            <div className="border-t border-slate-700/50" />

            <div>
              <h4 className="text-base font-semibold text-orange-400 mb-2">{t('guideSectionSuggestTitle')}</h4>
              <p className="text-slate-300 leading-relaxed text-sm mb-3">{t('guideSectionSuggestText')}</p>
              <a
                href="mailto:alex.bubu19@gmail.com?subject=Suggestion%20orbiterra.ch"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-slate-700 text-slate-300 hover:border-orange-500 hover:text-orange-400 transition-colors"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                alex.bubu19@gmail.com
              </a>
            </div>
          </div>
        )}

        {/* Gallery tab */}
        {tab === 'gallery' && (
          <div className="flex-1 overflow-y-auto p-4">
            {galleryItems.length === 0 ? (
              <p className="text-slate-500 text-sm italic text-center mt-8">Aucune photo ou vidéo disponible.</p>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {galleryItems.map((item, idx) => (
                  <button
                    key={item.id}
                    aria-label={item.title || 'Photo'}
                    onClick={() => setLightboxIndex(idx)}
                    className="relative aspect-square overflow-hidden bg-slate-800 hover:opacity-90 transition-opacity"
                  >
                    {item.kind === 'photo' ? (
                      <img
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <>
                        <img
                          src={`https://img.youtube.com/vi/${item.youtube_id}/hqdefault.jpg`}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                              <polygon points="5,3 19,12 5,21"/>
                            </svg>
                          </div>
                        </div>
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Setup tab */}
        {tab === 'setup' && (
          <div className="flex-1 overflow-y-auto py-4 md:py-8 md:px-8">
            <BikeSetup />
          </div>
        )}

        {/* About tab content */}
        {tab === 'about' && (
        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-10">

          {/* Goal */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-base">🎯</div>
              <h3 className="text-lg font-semibold text-white">{t('goalTitle')}</h3>
            </div>
            <div className="space-y-3">
              {t('goalText').split('\n\n').map((para, i) => (
                <p key={i} className="text-slate-300 leading-relaxed">{para}</p>
              ))}
            </div>
          </section>

          <div className="border-t border-slate-700/50" />

          {/* Vincent */}
          <section>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-base">🚴</div>
              <h3 className="text-lg font-semibold text-white">{t('vincentTitle')}</h3>
            </div>
            <blockquote className="border-l-2 border-orange-500/50 pl-4 mb-5 text-orange-300 italic text-sm">{t('vincentQuote')}</blockquote>
            <div className="space-y-3 mb-6">
              {(['vincentText1', 'vincentText2', 'vincentText3', 'vincentText4'] as const).map((key) => (
                <p key={key} className="text-slate-300 leading-relaxed text-sm">{t(key)}</p>
              ))}
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: t('stat1Label'), value: t('stat1Value') },
                { label: t('stat2Label'), value: t('stat2Value') },
                { label: t('stat3Label'), value: t('stat3Value') },
                { label: t('stat4Label'), value: t('stat4Value') },
              ].map((s, i) => (
                <div key={i} className="rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-center">
                  <div className="text-orange-400 font-bold text-sm">{s.value}</div>
                  <div className="text-slate-500 text-xs mt-0.5 leading-tight">{s.label}</div>
                </div>
              ))}
            </div>
          </section>

          <div className="border-t border-slate-700/50" />

          {/* Sponsors */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-base">🤝</div>
              <h3 className="text-lg font-semibold text-white">{t('sponsorsTitle')}</h3>
            </div>
            <p className="text-slate-300 leading-relaxed mb-6">{t('sponsorsText')}</p>

            {/* Sponsor logos */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {[
                { name: 'RAB', sub: 'Equipment', url: 'https://rab.equipment', logo: '/sponsors/rab-logo.png' },
                { name: 'JULBO', sub: 'Eyewear', url: 'https://www.julbo.com', logo: '/sponsors/julbo-logo.svg' },
                { name: 'SWIZA', sub: 'Couteaux', url: 'https://www.swiza.com', logo: '/sponsors/swiza-logo.svg' },
                { name: 'GripGrab', sub: 'Habits vélo', url: 'https://www.gripgrab.com', logo: '/sponsors/gripgrab-logo.png' },
                { name: 'ICON OUTDOOR', sub: '', url: 'https://icon-outdoor.ch/', logo: '/sponsors/icon-outdoor-logo.webp' },
                { name: 'Lusty Drinks', sub: '', url: 'https://lustydrink.com', logo: '/sponsors/lusty.png' },
                { name: 'Môlechaux Sports', sub: '', url: 'https://www.instagram.com/molechaux_sports_team/', logo: '/sponsors/mst.png' },
                { name: 'Charmey Sports', sub: '', url: 'https://www.charmeysports.ch/', logo: '/sponsors/charmey-sports-logo.png' },
              ].map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-16 px-4 rounded-xl border border-slate-700 bg-slate-800/60 flex items-center justify-center hover:border-orange-500/50 hover:bg-slate-800 transition-colors"
                >
                  {s.logo ? (
                    <img
                      src={s.logo}
                      alt={s.name}
                      className="h-8 w-auto"
                      style={s.name === 'Lusty Drinks' ? { filter: 'invert(1) brightness(3)', mixBlendMode: 'screen' } : undefined}
                    />
                  ) : (
                    <div className="text-center">
                      <div className="text-white font-bold text-sm leading-tight">{s.name}</div>
                      {s.sub && <div className="text-slate-500 text-xs mt-0.5">{s.sub}</div>}
                    </div>
                  )}
                </a>
              ))}
            </div>

            {/* Coffee donation */}
            <div className="rounded-xl border border-slate-700 bg-slate-800/40 p-4">
              <p className="text-slate-300 leading-relaxed text-sm mb-3">{t('coffeeText')}</p>
              <a
                href="https://buymeacoffee.com/vincentmorisetti"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-orange-500/40 text-orange-400 hover:bg-orange-500/10 transition-colors"
              >
                ☕ {t('coffeeCta')}
              </a>
            </div>
          </section>
        </div>
        )}

        {/* Lightbox */}
        {lightboxIndex !== null && galleryItems[lightboxIndex] && (() => {
          const item = galleryItems[lightboxIndex]
          return (
            <div
              className="absolute inset-0 z-50 flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.95)' }}
              onClick={() => setLightboxIndex(null)}
            >
              {/* Counter */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-slate-400 text-xs">
                {lightboxIndex + 1} / {galleryItems.length}
              </div>

              {/* Close */}
              <button
                aria-label="Fermer"
                onClick={() => setLightboxIndex(null)}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>

              {/* Prev */}
              {lightboxIndex > 0 && (
                <button
                  aria-label="Précédent"
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex - 1) }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-slate-800/80 text-white hover:bg-slate-700 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15,18 9,12 15,6"/>
                  </svg>
                </button>
              )}

              {/* Next */}
              {lightboxIndex < galleryItems.length - 1 && (
                <button
                  aria-label="Suivant"
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex + 1) }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-slate-800/80 text-white hover:bg-slate-700 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9,18 15,12 9,6"/>
                  </svg>
                </button>
              )}

              {/* Content */}
              <div
                className="max-w-[90%] max-h-[85%] flex flex-col items-center gap-3"
                onClick={(e) => e.stopPropagation()}
              >
                {item.kind === 'photo' ? (
                  <img
                    src={item.url}
                    alt={item.title}
                    className="max-w-full max-h-[75vh] object-contain rounded-lg"
                  />
                ) : (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${item.youtube_id}?autoplay=1`}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    title={item.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-[70vw] max-w-3xl aspect-video rounded-lg"
                  />
                )}
                {item.title && (
                  <p className="text-slate-300 text-sm text-center">{item.title}</p>
                )}
              </div>
            </div>
          )
        })()}

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-700/50 flex-shrink-0 flex flex-wrap items-center justify-between gap-3 md:px-8">
          <div className="flex items-center gap-3">
            {/* Instagram */}
            <a
              href="https://www.instagram.com/vincentmorisetti/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-slate-700 text-slate-300 hover:border-pink-500 hover:text-pink-400 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              @vincentmorisetti
            </a>
            {/* Email */}
            <a
              href="mailto:alex.bubu19@gmail.com"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border border-slate-700 text-slate-300 hover:border-orange-500 hover:text-orange-400 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              Contact
            </a>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-600">v{APP_VERSION}</span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-sm font-medium bg-slate-700 hover:bg-slate-600 text-white transition-colors"
            >
              {t('close')}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
