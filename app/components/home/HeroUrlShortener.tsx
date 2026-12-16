'use client'

// HeroShortener.tsx — Next.js (App Router) + Tailwind + TypeScript.
// Uses `motion` (already in your project) and inline SVG icons, so no new dependencies.
// Add a mono font for the link text, e.g. next/font/google `Geist_Mono` or `JetBrains_Mono`
// mapped to Tailwind's `font-mono`.

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, type FormEvent } from 'react'

import { addRecentLink } from './recent-links'

export interface ShortenInput {
    url: string
    alias?: string
}

export interface HeroShortenerProps {
    /** Your short domain, shown in the form and preview. */
    domain?: string
    /** Wire this to your API. Return the full short URL, e.g. "https://shortminiurl.vercel.app/abc". Throw an Error to show a message. */
    onShorten?: (input: ShortenInput) => Promise<string>
}

type Status = 'idle' | 'loading' | 'done'

/* ---------- helpers ---------- */

const randomSlug = (): string => Math.random().toString(36).slice(2, 7)

const cleanAlias = (raw: string): string =>
    raw
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '')
        .slice(0, 30)

const normalizeUrl = (raw: string): string | null => {
    const value = raw.trim()
    if (!value) return null
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`
    try {
        const parsed = new URL(withScheme)
        return parsed.hostname.includes('.') ? parsed.toString() : null
    } catch {
        return null
    }
}

const hostOf = (url: string): string => {
    try {
        return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '')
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

/* ---------- icons ---------- */

const ArrowIcon = () => (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M4 10h11m0 0-4.5-4.5M15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
)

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

/* ---------- live preview card ---------- */

function PreviewCard({ url, domain, slug }: { url: string; domain: string; slug: string }) {
    const host = hostOf(url)
    const letter = (host[0] ?? 'e').toUpperCase()
    return (
        <div className="relative w-full max-w-md rounded-3xl border border-[#0E1116]/10 bg-white p-6 shadow-[0_30px_60px_-30px_rgba(14,17,22,0.3)]">
            <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#0E1116] font-mono text-sm text-white">{letter}</span>
                <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/45">Destination</p>
                    <p className="truncate text-sm font-medium text-[#0E1116]">{host || 'your-site.com'}</p>
                </div>
            </div>

            <p className="mt-5 break-all font-mono text-xs leading-relaxed text-[#0E1116]/40 line-clamp-2">
                {url.trim() || 'https://your-site.com/blog/2026/a-very-long-article-title?utm_source=newsletter&utm_medium=email&ref=abc123'}
            </p>

            <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 border-t border-dashed border-[#0E1116]/20" />
                <span className="font-mono text-xs text-[#3B5BFF]">becomes</span>
                <span className="h-px flex-1 border-t border-dashed border-[#0E1116]/20" />
            </div>

            <p className="break-all font-mono text-xl text-[#0E1116]">
                <span className="text-[#0E1116]/45">{domain}/</span>
                <span className="text-[#3B5BFF]">{slug}</span>
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[#0E1116]/10 pt-4 text-xs">
                {[
                    ['Clicks', '0'],
                    ['Top city', '—'],
                    ['QR code', 'Ready'],
                ].map(([k, v]) => (
                    <div key={k}>
                        <p className="text-[#0E1116]/45">{k}</p>
                        <p className="mt-0.5 font-medium text-[#0E1116]">{v}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}

/* ---------- main component ---------- */

export default function HeroShortener({ domain = 'shortminiurl.vercel.app', onShorten }: HeroShortenerProps) {
    const [url, setUrl] = useState<string>('')
    const [alias, setAlias] = useState<string>('')
    const [status, setStatus] = useState<Status>('idle')
    const [error, setError] = useState<string | null>(null)
    const [result, setResult] = useState<string | null>(null)
    const [copied, setCopied] = useState<boolean>(false)
    const reduced = useReducedMotion()

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (status === 'loading') return
        const normalized = normalizeUrl(url)
        if (!normalized) {
            setError('Enter a valid link, like https://example.com/page')
            return
        }
        setError(null)
        setStatus('loading')
        try {
            const short = onShorten
                ? await onShorten({ url: normalized, alias: alias || undefined })
                : `https://${domain}/${alias || randomSlug()}` // placeholder until onShorten is wired
            addRecentLink({ short, url: normalized })
            setResult(short)
            setStatus('done')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
            setStatus('idle')
        }
    }

    const handleCopy = async () => {
        if (!result) return
        try {
            await navigator.clipboard.writeText(result)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
        } catch {
            setError('Could not copy automatically. Select the link and copy it.')
        }
    }

    const reset = () => {
        setUrl('')
        setAlias('')
        setResult(null)
        setError(null)
        setCopied(false)
        setStatus('idle')
    }

    const done = status === 'done' && result !== null
    const shown = result ? splitShort(result) : null
    const previewSlug = shown?.slug || alias || 'your-alias'
    const fade = reduced ? { duration: 0 } : { duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }

    return (
        <section className="relative overflow-hidden bg-[#F7F6F2] px-6 pb-24 pt-16 md:pt-24">
            <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
                {/* Left: copy + form */}
                <div>
                    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#0E1116]/55">
                        <span className="text-base leading-none text-[#3B5BFF]">/</span> Link shortener
                    </p>
                    <h1 className="mt-5 text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-[#0E1116] md:text-7xl">
                        Paste a long link.
                        <br />
                        Get one worth sharing.
                    </h1>
                    <p className="mt-6 max-w-md text-lg leading-relaxed text-[#0E1116]/65">
                        Custom aliases, QR codes and click analytics for every link you create.
                    </p>

                    <div className="mt-10 max-w-xl">
                        <AnimatePresence mode="wait" initial={false}>
                            {!done ? (
                                <motion.form
                                    key="form"
                                    onSubmit={handleSubmit}
                                    noValidate
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={fade}
                                    className="overflow-hidden rounded-2xl border border-[#0E1116]/15 bg-white shadow-[0_24px_48px_-28px_rgba(14,17,22,0.35)]"
                                >
                                    <div className="px-5 pb-4 pt-4 focus-within:bg-[#3B5BFF]/[0.03]">
                                        <label htmlFor="long-url" className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/50">
                                            Destination
                                        </label>
                                        <input
                                            id="long-url"
                                            type="text"
                                            inputMode="url"
                                            autoComplete="off"
                                            spellCheck={false}
                                            value={url}
                                            onChange={(e) => {
                                                setUrl(e.target.value)
                                                if (error) setError(null)
                                            }}
                                            placeholder="Paste your long URL"
                                            aria-invalid={error ? true : undefined}
                                            aria-describedby={error ? 'hero-error' : undefined}
                                            className="mt-1.5 block w-full bg-transparent text-lg text-[#0E1116] outline-none placeholder:text-[#0E1116]/30"
                                        />
                                    </div>

                                    <div className="border-t border-[#0E1116]/10 px-5 pb-4 pt-4 focus-within:bg-[#3B5BFF]/[0.03]">
                                        <label htmlFor="alias" className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/50">
                                            Short link <span className="normal-case tracking-normal text-[#0E1116]/35">· alias optional</span>
                                        </label>
                                        <div className="mt-1.5 flex items-baseline font-mono text-base">
                                            <span className="shrink-0 text-[#0E1116]/40">{domain}/</span>
                                            <input
                                                id="alias"
                                                type="text"
                                                autoComplete="off"
                                                spellCheck={false}
                                                value={alias}
                                                onChange={(e) => setAlias(cleanAlias(e.target.value))}
                                                placeholder="your-alias"
                                                className="min-w-0 flex-1 bg-transparent text-[#3B5BFF] outline-none placeholder:text-[#0E1116]/25"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={status === 'loading'}
                                        className="group flex w-full items-center justify-between bg-[#0E1116] px-5 py-4 text-left font-medium text-white transition-colors hover:bg-[#1b212b] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#3B5BFF] disabled:opacity-70"
                                    >
                                        <span>{status === 'loading' ? 'Shortening…' : 'Shorten link'}</span>
                                        <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                                            <ArrowIcon />
                                        </span>
                                    </button>
                                </motion.form>
                            ) : (
                                <motion.div
                                    key="done"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={fade}
                                    className="rounded-2xl border border-[#0E1116]/15 bg-white p-6 shadow-[0_24px_48px_-28px_rgba(14,17,22,0.35)]"
                                >
                                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/50">Your link is ready</p>
                                    <a
                                        href={result ?? '#'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 block break-all font-mono text-2xl text-[#0E1116] hover:underline md:text-3xl"
                                    >
                                        <span className="text-[#0E1116]/45">{shown?.host}/</span>
                                        <span className="text-[#3B5BFF]">{shown?.slug}</span>
                                    </a>
                                    <div className="mt-6 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={handleCopy}
                                            className="inline-flex items-center gap-2 rounded-full bg-[#0E1116] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1b212b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF]"
                                        >
                                            {copied ? <CheckIcon /> : <CopyIcon />}
                                            <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={reset}
                                            className="rounded-full border border-[#0E1116]/15 px-5 py-2.5 text-sm font-medium text-[#0E1116] transition-colors hover:bg-[#0E1116]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF]"
                                        >
                                            Shorten another
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <p id="hero-error" role="alert" className="mt-3 min-h-5 text-sm text-red-600">
                            {error}
                        </p>
                    </div>
                </div>

                {/* Right: live preview that reacts to what the visitor types */}
                <div className="hidden justify-center lg:flex">
                    <PreviewCard url={done ? '' : url} domain={shown?.host || domain} slug={previewSlug} />
                </div>
            </div>
        </section>
    )
}