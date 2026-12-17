'use client'

// FeatureShowcase.tsx — Next.js (App Router) + Tailwind + TypeScript.
// Uses your own <StepPlayer /> as the stepper. Adjust the import path below if needed.
// To use real screenshots: add `image: '/features/analytics.png'` to a feature
// (files in /public/features); it replaces the built-in mockup for that card.

import { useInView, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import { useEffect, useRef, useState, type ComponentType, type TouchEvent } from 'react'

import { StepPlayer } from '@/components/ui/step-player'

const DURATION = 2500 // ms each card stays active
const CARD_GAP = 24 // px, matches gap-6

/* ---------- Preview mockups (used when no `image` is provided) ---------- */

function AnalyticsPreview() {
    const bars: number[] = [38, 52, 44, 70, 58, 86, 74]
    const stats: [string, string][] = [
        ['Chrome', '61%'],
        ['Mobile', '72%'],
        ['Nigeria', '44%'],
    ]
    return (
        <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5">
            <div className="flex items-end justify-between">
                <div>
                    <p className="text-xs text-slate-500">Clicks this week</p>
                    <p className="text-3xl font-semibold text-slate-900">12,480</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">+18%</span>
            </div>
            <div className="mt-5 flex h-28 items-end gap-2">
                {bars.map((h, i) => (
                    <div
                        key={i}
                        className="flex-1 rounded-md bg-blue-600/90"
                        style={{ height: `${h}%`, opacity: 0.45 + i * 0.09 }}
                    />
                ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-600">
                {stats.map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-slate-50 px-3 py-2">
                        <p className="text-slate-400">{k}</p>
                        <p className="font-medium text-slate-900">{v}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

function AliasPreview() {
    return (
        <div className="w-full max-w-md space-y-3">
            <div className="rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5">
                <p className="truncate text-xs text-slate-400">
                    https://example.com/blog/how-to-launch-a-product-in-africa?utm=x
                </p>
                <div className="mt-3 flex items-center overflow-hidden rounded-xl ring-1 ring-slate-200">
                    <span className="bg-slate-50 px-3 py-2.5 text-sm text-slate-500">short.link/</span>
                    <span className="px-3 text-sm font-medium text-slate-900">
                        launch-africa
                        <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-blue-600 align-middle" />
                    </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Alias is available
                </div>
            </div>
            <div className="ml-8 rounded-xl bg-blue-600 px-4 py-3 text-sm text-white shadow-lg">
                short.link/launch-africa
            </div>
        </div>
    )
}

function QrPreview() {
    // Deterministic pseudo-QR so it never changes between renders
    const cells: boolean[] = Array.from({ length: 169 }, (_, i) => (i * 7 + (i >> 3) * 5) % 11 < 5)
    const isFinder = (r: number, c: number): boolean => (r < 3 && c < 3) || (r < 3 && c > 9) || (r > 9 && c < 3)
    return (
        <div className="flex items-center gap-5 rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5">
            <div className="grid gap-[3px]" style={{ gridTemplateColumns: 'repeat(13, 1fr)', width: 156 }}>
                {cells.map((on, i) => {
                    const r = Math.floor(i / 13)
                    const c = i % 13
                    return (
                        <div
                            key={i}
                            className={`aspect-square rounded-[2px] ${isFinder(r, c) || on ? 'bg-slate-900' : 'bg-transparent'}`}
                        />
                    )
                })}
            </div>
            <div className="space-y-2">
                <p className="text-sm font-medium text-slate-900">short.link/launch-africa</p>
                {['PNG', 'SVG'].map((f) => (
                    <div
                        key={f}
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-center text-xs font-medium text-slate-700"
                    >
                        Download {f}
                    </div>
                ))}
            </div>
        </div>
    )
}

function BulkPreview() {
    const rows: [string, string][] = [
        ['promo-jan', '1.2k'],
        ['menu-qr', '864'],
        ['event-rsvp', '431'],
        ['pitch-deck', '290'],
    ]
    return (
        <div className="w-full max-w-md rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/5">
            {rows.map(([alias, clicks], i) => (
                <div
                    key={alias}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 ${i === 0 ? 'bg-blue-50' : ''}`}
                >
                    <div className="flex items-center gap-3">
                        <span className="h-7 w-7 rounded-lg bg-blue-600/10" />
                        <span className="text-sm font-medium text-slate-900">short.link/{alias}</span>
                    </div>
                    <span className="text-xs text-slate-500">{clicks} clicks</span>
                </div>
            ))}
        </div>
    )
}

function GeoPreview() {
    const places: [string, number][] = [
        ['Lagos', 82],
        ['Abuja', 64],
        ['Nairobi', 41],
        ['Accra', 33],
    ]
    return (
        <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5">
            <p className="text-xs text-slate-500">Top locations</p>
            <div className="mt-4 space-y-3">
                {places.map(([place, value]) => (
                    <div key={place}>
                        <div className="mb-1 flex justify-between text-xs text-slate-700">
                            <span>{place}</span>
                            <span>{value}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100">
                            <div className="h-2 rounded-full bg-blue-600" style={{ width: `${value}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function FolderPreview() {
    const folders: [string, number][] = [
        ['Campaigns', 12],
        ['Clients', 8],
        ['Social', 21],
    ]
    return (
        <div className="grid w-full max-w-md grid-cols-3 gap-3">
            {folders.map(([name, count]) => (
                <div key={name} className="rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
                    <div className="h-8 w-10 rounded-md bg-blue-600/90" />
                    <p className="mt-6 text-sm font-medium text-slate-900">{name}</p>
                    <p className="text-xs text-slate-500">{count} links</p>
                </div>
            ))}
        </div>
    )
}

/* ---------- Content ---------- */

interface Feature {
    title: string
    copy: string
    bg: string // Tailwind gradient classes
    Preview: ComponentType
    image?: string // optional real screenshot, e.g. "/features/analytics.png"
}

const FEATURES: Feature[] = [
    {
        title: 'Smart analytics',
        copy: 'See clicks, locations, devices and referrers for every link, updated live.',
        bg: 'from-blue-50 to-indigo-100',
        Preview: AnalyticsPreview,
    },
    {
        title: 'Custom aliases',
        copy: 'Replace random strings with links people can read, remember and trust.',
        bg: 'from-amber-50 to-orange-100',
        Preview: AliasPreview,
    },
    {
        title: 'QR codes',
        copy: 'Every short link gets a QR code you can download in one click.',
        bg: 'from-emerald-50 to-teal-100',
        Preview: QrPreview,
    },
    {
        title: 'Link management',
        copy: 'Search, edit and bulk-update all your links from one list.',
        bg: 'from-violet-50 to-fuchsia-100',
        Preview: BulkPreview,
    },
    {
        title: 'Audience insights',
        copy: 'Find out which cities and countries your clicks come from.',
        bg: 'from-sky-50 to-cyan-100',
        Preview: GeoPreview,
    },
    {
        title: 'Folders',
        copy: 'Group links by campaign or client so nothing gets lost.',
        bg: 'from-rose-50 to-pink-100',
        Preview: FolderPreview,
    },
]

// Defined once so StepPlayer's memoised items stay stable between renders
const STEPS = FEATURES.map((f) => ({ label: f.title }))

/* ---------- Main component ---------- */

export default function FeatureShowcase() {
    const [index, setIndex] = useState<number>(0)
    // The visitor's own choice (pause button). Visibility is handled separately below.
    const [userPaused, setUserPaused] = useState<boolean>(false)
    const [tabVisible, setTabVisible] = useState<boolean>(true)
    const [step, setStep] = useState<number>(0) // px distance between card starts
    const sectionRef = useRef<HTMLElement | null>(null)
    // Bumped after a swipe so StepPlayer remounts and its progress bar restarts at 0
    const [resetKey, setResetKey] = useState<number>(0)
    const cardRef = useRef<HTMLElement | null>(null)
    const touchX = useRef<number | null>(null)
    const reduced = useReducedMotion()

    // True while at least 30% of the section is on screen
    const inView = useInView(sectionRef, { amount: 0.3 })

    // Reduced motion: never autoplay, the visitor can still press play
    useEffect(() => {
        if (reduced) setUserPaused(true)
    }, [reduced])

    // Also hold the timer while the browser tab is in the background
    useEffect(() => {
        const onVisibility = () => setTabVisible(!document.hidden)
        onVisibility()
        document.addEventListener('visibilitychange', onVisibility)
        return () => document.removeEventListener('visibilitychange', onVisibility)
    }, [])

    // The player only runs when it is on screen, the tab is active and the visitor hasn't paused it
    const playing = inView && tabVisible && !userPaused

    // Measure card width + gap so the track slides exactly one card at a time
    useEffect(() => {
        const measure = () => {
            if (cardRef.current) setStep(cardRef.current.offsetWidth + CARD_GAP)
        }
        measure()
        window.addEventListener('resize', measure)
        return () => window.removeEventListener('resize', measure)
    }, [])

    const swipeTo = (next: number) => {
        setIndex((next + FEATURES.length) % FEATURES.length)
        setResetKey((k) => k + 1)
    }

    const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
        touchX.current = e.touches[0].clientX
    }
    const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) swipeTo(index + (dx < 0 ? 1 : -1))
    }

    return (
        <div className="auth-grid-bg">
            <div style={{
                background:
                    "radial-gradient(ellipse at 20% 50%, rgba(57,100,254,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(99,102,241,0.04) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(57,100,254,0.03) 0%, transparent 50%)",
            }}>
                <section
                    ref={sectionRef}
                    className="overflow-hidden py-20"
                    aria-roledescription="carousel"
                    aria-label="Features"
                >
                    <div className="mx-auto max-w-6xl px-6">
                        <h2 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
                            Everything you need to manage links.
                        </h2>
                        <p className="mt-4 max-w-xl text-lg text-slate-600">
                            Shorten, brand, track and organize from one dashboard.
                        </p>
                    </div>

                    {/* Track */}
                    <div className="mt-12" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                        <div
                            className="flex gap-6 pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                            style={{ transform: `translateX(${-index * step}px)` }}
                        >
                            {FEATURES.map(({ title, copy, bg, Preview, image }, i) => (
                                <article
                                    key={title}
                                    ref={i === 0 ? cardRef : undefined}
                                    aria-hidden={i !== index}
                                    className={`relative flex h-[30rem] w-[85vw] shrink-0 flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br p-8 transition-opacity duration-700 md:w-[44rem] md:p-10 ${bg} ${i === index ? 'opacity-100' : 'opacity-60'
                                        }`}
                                >
                                    <h3 className="text-2xl font-semibold text-slate-900 md:text-3xl">{title}</h3>
                                    <p className="mt-2 max-w-sm text-slate-700">{copy}</p>
                                    <div className="mt-auto flex justify-center pb-2">
                                        {image ? (
                                            <Image
                                                src={image}
                                                alt={`${title} preview`}
                                                width={640}
                                                height={320}
                                                className="rounded-2xl shadow-xl"
                                            />
                                        ) : (
                                            <div
                                                className={`flex w-full justify-center transition-transform duration-700 ${i === index ? 'translate-y-0' : 'translate-y-4'
                                                    }`}
                                            >
                                                <Preview />
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>

                    {/* Your StepPlayer, controlled so it drives the carousel */}
                    <div className="mt-8 flex flex-col items-center gap-3">
                        <StepPlayer
                            key={resetKey}
                            steps={STEPS}
                            value={index}
                            onValueChange={setIndex}
                            playing={playing}
                            onPlayingChange={(next) => setUserPaused(!next)}
                            duration={DURATION}
                            size={54}
                            seekable
                        />
                    </div>
                </section>
            </div>
        </div>

    )
}