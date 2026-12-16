'use client'

// RecentLinks.tsx — sits directly under <HeroShortener />.
// Reads from ./recent-links (localStorage), which HeroShortener writes to on every new link.

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { clearRecentLinks, removeRecentLink, useRecentLinks, type RecentLink } from './recent-links'

/* ---------- helpers ---------- */

const hostOf = (url: string): string => {
    try {
        return new URL(url).hostname.replace(/^www\./, '')
    } catch {
        return ''
    }
}

const splitShort = (short: string): { host: string; slug: string } => {
    try {
        const u = new URL(short)
        return { host: u.host, slug: u.pathname.replace(/^\//, '') }
    } catch {
        return { host: '', slug: short }
    }
}

const timeAgo = (ts: number, now: number): string => {
    const s = Math.max(0, Math.round((now - ts) / 1000))
    if (s < 45) return 'just now'
    const m = Math.round(s / 60)
    if (m < 60) return `${m}m ago`
    const h = Math.round(m / 60)
    if (h < 24) return `${h}h ago`
    return `${Math.round(h / 24)}d ago`
}

/* ---------- icons ---------- */

const CopyIcon = () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="7" y="7" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
)

const CheckIcon = () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)

const OpenIcon = () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M8 4H5a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 5 16h9a1.5 1.5 0 0 0 1.5-1.5V12M11 3.5h5.5V9M16.5 3.5 9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)

const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="m5.5 5.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
)

const ICON_BTN =
    'grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#0E1116]/55 transition-colors hover:bg-[#0E1116]/5 hover:text-[#0E1116] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF]'

/* ---------- row ---------- */

interface RowProps {
    link: RecentLink
    now: number
    copied: boolean
    reduced: boolean
    onCopy: (link: RecentLink) => void
}

function Row({ link, now, copied, reduced, onCopy }: RowProps) {
    const { host, slug } = splitShort(link.short)
    const dest = hostOf(link.url)
    return (
        <motion.li
            layout={!reduced}
            initial={reduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="flex items-center gap-4 px-4 py-4 sm:px-5"
        >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#0E1116] font-mono text-sm text-white" aria-hidden="true">
                {(dest[0] ?? '/').toUpperCase()}
            </span>

            <div className="min-w-0 flex-1">
                <a
                    href={link.short}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate font-mono text-[15px] text-[#0E1116] hover:underline"
                >
                    <span className="text-[#0E1116]/45">{host}/</span>
                    <span className="text-[#3B5BFF]">{slug}</span>
                </a>
                <p className="mt-0.5 truncate text-sm text-[#0E1116]/50" title={link.url}>
                    {link.url}
                </p>
            </div>

            <span className="hidden shrink-0 text-sm text-[#0E1116]/45 sm:block">{timeAgo(link.createdAt, now)}</span>

            <div className="flex shrink-0 items-center">
                <button type="button" onClick={() => onCopy(link)} aria-label={copied ? 'Copied' : `Copy ${link.short}`} className={ICON_BTN}>
                    {copied ? <CheckIcon /> : <CopyIcon />}
                </button>
                <a href={link.short} target="_blank" rel="noopener noreferrer" aria-label={`Open ${link.short}`} className={`${ICON_BTN} hidden sm:grid`}>
                    <OpenIcon />
                </a>
                <button type="button" onClick={() => removeRecentLink(link.id)} aria-label={`Remove ${link.short} from recent links`} className={ICON_BTN}>
                    <CloseIcon />
                </button>
            </div>
        </motion.li>
    )
}

/* ---------- main component ---------- */

export default function RecentLinks() {
    const links = useRecentLinks()
    const reduced = !!useReducedMotion()
    const [now, setNow] = useState<number>(() => Date.now())
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const timer = useRef<number | null>(null)

    // Keep "2m ago" labels fresh
    useEffect(() => {
        const id = window.setInterval(() => setNow(Date.now()), 30000)
        return () => window.clearInterval(id)
    }, [])

    useEffect(() => {
        setNow(Date.now())
    }, [links])

    useEffect(
        () => () => {
            if (timer.current) window.clearTimeout(timer.current)
        },
        [],
    )

    const handleCopy = async (link: RecentLink) => {
        try {
            await navigator.clipboard.writeText(link.short)
            setCopiedId(link.id)
            if (timer.current) window.clearTimeout(timer.current)
            timer.current = window.setTimeout(() => setCopiedId(null), 1800)
        } catch {
            // Clipboard blocked: the link is still selectable and clickable
        }
    }

    return (
        <section className="bg-[#F7F6F2] px-6 pb-24" aria-labelledby="recent-links-heading">
            <div className="mx-auto max-w-6xl border-t border-[#0E1116]/10 pt-10">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <h2 id="recent-links-heading" className="text-2xl font-semibold tracking-[-0.02em] text-[#0E1116]">
                            Recent links
                        </h2>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/45">Saved on this device</p>
                    </div>
                    {links.length > 0 && (
                        <button
                            type="button"
                            onClick={clearRecentLinks}
                            className="rounded-full px-3 py-1.5 text-sm font-medium text-[#0E1116]/60 transition-colors hover:bg-[#0E1116]/5 hover:text-[#0E1116] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF]"
                        >
                            Clear all
                        </button>
                    )}
                </div>

                {links.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-[#0E1116]/20 px-6 py-12 text-center">
                        <p className="font-mono text-sm text-[#0E1116]/60">
                            <span className="text-[#3B5BFF]">/</span> Nothing here yet
                        </p>
                        <p className="mt-2 text-sm text-[#0E1116]/50">Links you shorten above will show up in this list.</p>
                    </div>
                ) : (
                    <ul className="mt-6 divide-y divide-[#0E1116]/10 overflow-hidden rounded-2xl border border-[#0E1116]/10 bg-white">
                        <AnimatePresence initial={false}>
                            {links.map((link) => (
                                <Row key={link.id} link={link} now={now} copied={copiedId === link.id} reduced={reduced} onCopy={handleCopy} />
                            ))}
                        </AnimatePresence>
                    </ul>
                )}
            </div>
        </section>
    )
}