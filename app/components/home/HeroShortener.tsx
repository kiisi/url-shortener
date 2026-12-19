'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { addRecentLink } from './recent-links'
import { ShortenUrlFormValues } from '@/types/link';
import { shortenUrlSchema } from '@/validation/shortenUrlSchema';
import { useFormik } from 'formik';
import { LoaderCircle } from 'lucide-react';

interface ShortenUrlResponse {
    success: boolean;
    message: string;
    data?: {
        shortCode: string;
        originalUrl: string;
        shortUrl: string;
    };
}

const initialValues: ShortenUrlFormValues = {
    url: "",
    alias: "",
    expiresAt: "",
};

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

/* ---------- Live Preview Card ---------- */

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
                    ['Clicks', '-'],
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

/* ---------- Main Component ---------- */

export default function HeroShortener({ domain = 'shortminiurl.vercel.app' }: { domain?: string }) {
    const [error, setError] = useState<string | null>(null)
    const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
    const [result, setResult] = useState<ShortenUrlResponse>(
        {} as ShortenUrlResponse,
    );
    const [copied, setCopied] = useState<boolean>(false)
    const reduced = useReducedMotion()

    const formik = useFormik<ShortenUrlFormValues>({
        initialValues,
        validationSchema: shortenUrlSchema,
        validateOnBlur: true,
        onSubmit: async (values, helpers) => {
            if (!values.url) {
                return setResult({
                    success: false,
                    message: "Enter a valid URL",
                });
            }

            const payload = {
                url: values.url,
                ...(values.alias.trim() && { alias: values.alias.trim() }),
            };

            setStatus("loading");

            try {
                const response = await fetch("/api/shorten", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                if (!response.ok) return setResult({
                    success: false,
                    message: "Something went wrong. Please try again."
                } as ShortenUrlResponse);

                const data: ShortenUrlResponse = await response.json();

                setResult(data);
                console.log("Data", data);
                addRecentLink({ short: data!.data!.shortUrl, url: data!.data!.originalUrl })
                helpers.resetForm();
            }
            catch (err) {
                setResult(err as ShortenUrlResponse);
            }
            finally {
                setStatus("done");
                helpers.setSubmitting(false);
            }
        },
    });

    const handleCopy = async () => {
        if (!result) return
        try {
            await navigator.clipboard.writeText(result?.data?.shortUrl ?? '')
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
        } catch (error) {
            console.log(error)
        }
    }

    const reset = () => {
        formik.resetForm();
        setResult({} as ShortenUrlResponse)
        setError(null)
        setCopied(false)
        setStatus('idle')
    }

    const done = status === 'done'
    const shown = result ? splitShort(result.data?.shortUrl ?? "") : null
    const previewSlug = shown?.slug || formik.values.alias || 'your-alias'
    const fade = reduced ? { duration: 0 } : { duration: 0.28, ease: [0.32, 0.72, 0, 1] as const }

    return (
        <section id="url-shortener" className="relative overflow-hidden bg-[#F7F6F2] px-6 py-16 md:py-24">
            <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
                {/* Left: copy + form */}
                <div>
                    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#0E1116]/55">
                        <span className="text-base leading-none text-[#3B5BFF]">/</span> MINIURL
                    </p>
                    <h1 className="mt-5 text-4xl sm:text-5xl font-semibold leading-[0.98] tracking-[-0.035em] text-[#0E1116] md:text-7xl">
                        Paste a long link.
                        <br />
                        Get one worth sharing.
                    </h1>
                    <p className="mt-6 max-w-md text-md sm:text-lg leading-relaxed text-[#0E1116]/65">
                        Custom aliases, QR codes and click analytics for every link you create.
                    </p>

                    <div className="mt-10 max-w-xl">
                        <AnimatePresence mode="wait" initial={false}>
                            {!done ? (
                                <motion.form
                                    key="form"
                                    onSubmit={formik.handleSubmit}
                                    noValidate
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={fade}
                                    className="overflow-hidden rounded-2xl border border-[#0E1116]/15 bg-white shadow-[0_24px_48px_-28px_rgba(14,17,22,0.35)]"
                                >
                                    <div className="px-3 sm:px-5 py-3 sm:py-4 focus-within:bg-[#3B5BFF]/[0.03]">
                                        <label htmlFor="url" className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/50">
                                            Destination
                                        </label>
                                        <input
                                            id="url"
                                            name="url"
                                            type="text"
                                            inputMode="url"
                                            autoComplete="off"
                                            spellCheck={false}
                                            value={formik.values.url}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            placeholder="Paste your long URL"
                                            aria-invalid={error ? true : undefined}
                                            aria-describedby={error ? 'hero-error' : undefined}
                                            className="mt-1.5 block flex-1 w-full bg-transparent text-lg text-[#0E1116] outline-none placeholder:text-[#0E1116]/30"
                                        />
                                    </div>

                                    <div className="border-t border-[#0E1116]/10 px-3 sm:px-5 py-3 sm:py-4 focus-within:bg-[#3B5BFF]/[0.03]">
                                        <label htmlFor="alias" className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0E1116]/50">
                                            Alias <span className="normal-case tracking-normal text-[#0E1116]/35">· optional</span>
                                        </label>
                                        <div className="mt-1.5 flex items-baseline font-mono text-base">
                                            <span className="shrink-0 text-[#0E1116]/40">{domain}/</span>
                                            <input
                                                id="alias"
                                                name="alias"
                                                type="text"
                                                autoComplete="off"
                                                spellCheck={false}
                                                value={formik.values.alias}
                                                onChange={formik.handleChange}
                                                onBlur={formik.handleBlur}
                                                placeholder="your-alias"
                                                className="min-w-0 flex-1 w-full bg-transparent text-[#3B5BFF] outline-none placeholder:text-[#0E1116]/25"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={status === 'loading'}
                                        className="group flex w-full items-center justify-between bg-[#0E1116] px-3 sm:px-5 py-4 text-left font-medium text-white transition-colors hover:bg-[#1b212b] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#3B5BFF] disabled:opacity-70 cursor-pointer"
                                    >
                                        <span>{status === 'loading' ? 'Shortening…' : 'Shorten link'}</span>
                                        <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                                            {status === "loading" ? <LoaderCircle className="w-5 h-5 animate-spin" /> : <ArrowIcon />}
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
                                        href={result.data?.shortUrl ?? '#'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-3 block break-all font-mono text-xl sm:text-2xl text-[#0E1116] hover:underline md:text-3xl"
                                    >
                                        <span className="text-[#0E1116]/45">{shown?.host}/</span>
                                        <span className="text-[#3B5BFF]">{shown?.slug}</span>
                                    </a>
                                    <div className="mt-6 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={handleCopy}
                                            className="inline-flex justify-center items-center gap-1.5 rounded-full bg-[#0E1116] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1b212b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF] w-[126px] leading-[150%]"
                                        >
                                            {copied ? <CheckIcon /> : <CopyIcon />}
                                            <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={reset}
                                            className="rounded-full border border-[#0E1116]/15 px-5 py-2.5 text-sm font-medium text-[#0E1116] transition-colors hover:bg-[#0E1116]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BFF] leading-[150%]"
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
                    <PreviewCard url={done ? '' : result.data?.shortUrl ?? ''} domain={shown?.host || domain} slug={previewSlug} />
                </div>
            </div>
        </section>
    )
}