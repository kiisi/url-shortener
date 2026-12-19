// recent-links.ts — tiny client-side store for links created from the homepage.
// Saved in localStorage (this device only) and shared between components via
// useSyncExternalStore, so the hero and the list stay in sync with no prop plumbing.

import { useSyncExternalStore } from 'react'

export interface RecentLink {
    id: string
    short: string // full short URL, e.g. https://shortminiurl.vercel.app/abc
    url: string // the destination
    createdAt: number // ms since epoch
}

const KEY = 'miniurl:recent-links'
const MAX = 5
const EMPTY: RecentLink[] = []
const HTTP = /^https?:\/\//i

let snapshot: RecentLink[] = EMPTY
let loaded = false
const listeners = new Set<() => void>()

const isRecentLink = (v: unknown): v is RecentLink => {
    if (typeof v !== 'object' || v === null) return false
    const r = v as Record<string, unknown>
    return (
        typeof r.id === 'string' &&
        typeof r.short === 'string' &&
        HTTP.test(r.short) &&
        typeof r.url === 'string' &&
        typeof r.createdAt === 'number'
    )
}

const read = (): RecentLink[] => {
    try {
        const raw = window.localStorage.getItem(KEY)
        if (!raw) return EMPTY
        const parsed: unknown = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed.filter(isRecentLink).slice(0, MAX) : EMPTY
    } catch {
        return EMPTY
    }
}

const emit = () => listeners.forEach((l) => l())

const commit = (next: RecentLink[]) => {
    snapshot = next.length ? next : EMPTY
    try {
        if (snapshot.length) window.localStorage.setItem(KEY, JSON.stringify(snapshot))
        else window.localStorage.removeItem(KEY)
    } catch {
        // Storage blocked or full: the list still works for this session
    }
    emit()
}

const getSnapshot = (): RecentLink[] => {
    if (!loaded) {
        snapshot = read()
        loaded = true
    }
    return snapshot
}

const subscribe = (callback: () => void): (() => void) => {
    listeners.add(callback)
    const onStorage = (e: StorageEvent) => {
        if (e.key === KEY || e.key === null) {
            snapshot = read()
            loaded = true
            emit()
        }
    }
    window.addEventListener('storage', onStorage)
    return () => {
        listeners.delete(callback)
        window.removeEventListener('storage', onStorage)
    }
}

/* ---------- public API ---------- */

export function addRecentLink(link: { short: string; url: string }): void {
    const current = getSnapshot()

    // Check whether the shortened URL already exists
    const exists = current.some((l) => l.short === link.short)

    // If it exists, do nothing
    if (exists) return

    const entry: RecentLink = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        short: link.short,
        url: link.url,
        createdAt: Date.now(),
    }
    commit([entry, ...current].slice(0, MAX))
}

export function removeRecentLink(id: string): void {
    commit(getSnapshot().filter((l) => l.id !== id))
}

export function clearRecentLinks(): void {
    commit([])
}

export function useRecentLinks(): RecentLink[] {
    return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
}