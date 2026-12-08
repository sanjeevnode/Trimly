'use client'

import { deleteShortUrl } from '@/app/actions/shortUrlActions'
import CustomTextField from '@/components/custom/CustomTextField'
import QrCodeDialog from '@/components/custom/QrCodeDialog'
import { TLink } from '@/types/shortUrl'
import { Copy, CopyCheck, QrCode, Search, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'

type Sort = 'newest' | 'clicks' | 'oldest'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const count = new Intl.NumberFormat('en')

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
]

function ago(iso: string, now: number) {
    const seconds = Math.round((new Date(iso).getTime() - now) / 1000)
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit)
    }
    return 'just now'
}

/** "https://trimly.sanjeevnode.in/aZ3k9Q" → "trimly.sanjeevnode.in/aZ3k9Q" */
function bare(url: string) {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function plural(n: number, one: string, many: string) {
    return n === 1 ? one : many
}

export default function LinksDashboard({ links, now }: { links: TLink[]; now: number }) {
    const router = useRouter()
    const [query, setQuery] = useState('')
    const [sort, setSort] = useState<Sort>('newest')
    const [removed, setRemoved] = useState<Set<string>>(new Set())
    const [confirmId, setConfirmId] = useState<string | null>(null)
    const [copiedId, setCopiedId] = useState<string | null>(null)

    const live = useMemo(() => links.filter((l) => !removed.has(l.id)), [links, removed])

    const stats = useMemo(() => {
        const clicks = live.reduce((sum, l) => sum + l.clicked, 0)
        const top = live.reduce<TLink | null>((best, l) => (l.clicked > (best?.clicked ?? 0) ? l : best), null)
        return { links: live.length, clicks, top }
    }, [live])

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase()
        const list = q
            ? live.filter((l) => l.code.toLowerCase().includes(q) || l.originalUrl.toLowerCase().includes(q))
            : [...live]
        const time = (l: TLink) => Date.parse(l.createdAt)
        if (sort === 'newest') list.sort((a, b) => time(b) - time(a))
        if (sort === 'oldest') list.sort((a, b) => time(a) - time(b))
        if (sort === 'clicks') list.sort((a, b) => b.clicked - a.clicked || time(b) - time(a))
        return list
    }, [live, query, sort])

    const copy = (link: TLink) => {
        navigator.clipboard.writeText(link.shortUrl)
        setCopiedId(link.id)
        setTimeout(() => setCopiedId((id) => (id === link.id ? null : id)), 2000)
    }

    const remove = async (link: TLink) => {
        setConfirmId(null)
        setRemoved((s) => new Set(s).add(link.id))
        const result = await deleteShortUrl(link.id).catch(() => ({ ok: false as const, error: 'Could not delete that link' }))
        if (!result.ok) {
            setRemoved((s) => {
                const next = new Set(s)
                next.delete(link.id)
                return next
            })
            toast.error(result.error)
            return
        }
        toast.success(`Deleted ${bare(link.shortUrl)}`)
        router.refresh()
    }

    return (
        <div className="wrap py-12 sm:py-16">
            <div className="flex flex-col gap-10">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-[length:var(--text-3xl)]">Dashboard</h1>
                        <p className="text-ink-2">Your Trimly links and their clicks</p>
                    </div>
                    {live.length > 0 && (
                        <Link href="/" className="key key--primary">
                            Trim a link
                        </Link>
                    )}
                </div>

                <dl className="cut grid grid-cols-1 sm:grid-cols-3">
                    <div className="flex flex-col gap-2 border-b border-rule px-6 py-6 sm:border-b-0 sm:border-r">
                        <dt className="font-display text-sm font-medium text-muted">Links</dt>
                        <dd className="m-0 font-display text-[length:var(--text-3xl)] font-semibold leading-none tabular-nums text-ink">
                            {count.format(stats.links)}
                        </dd>
                    </div>
                    <div className="flex flex-col gap-2 border-b border-rule px-6 py-6 sm:border-b-0 sm:border-r">
                        <dt className="font-display text-sm font-medium text-muted">Clicks</dt>
                        <dd className="m-0 font-display text-[length:var(--text-3xl)] font-semibold leading-none tabular-nums text-ink">
                            {count.format(stats.clicks)}
                        </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-2 px-6 py-6">
                        <dt className="font-display text-sm font-medium text-muted">Most clicked</dt>
                        {stats.top ? (
                            <dd className="m-0 flex min-w-0 flex-col gap-1.5">
                                <span className="mono truncate text-[length:var(--text-xl)] font-medium leading-none text-ink">
                                    /{stats.top.code}
                                </span>
                                <span className="text-sm tabular-nums text-ink-2">
                                    {count.format(stats.top.clicked)} {plural(stats.top.clicked, 'click', 'clicks')}
                                </span>
                            </dd>
                        ) : (
                            <dd className="m-0 font-display text-[length:var(--text-xl)] font-medium leading-none text-muted">No clicks yet</dd>
                        )}
                    </div>
                </dl>

                {live.length === 0 ? (
                    <section className="cut flex flex-col items-start gap-4 p-6 sm:p-8" aria-labelledby="empty-head">
                        <h2 id="empty-head" className="text-[length:var(--text-xl)]">No links yet</h2>
                        <p className="max-w-[48ch] text-ink-2">
                            Links you trim show up here, with how often each was clicked and when.
                        </p>
                        <Link href="/" className="key key--primary">
                            Trim your first link
                        </Link>
                    </section>
                ) : (
                    <section className="flex flex-col gap-6" aria-labelledby="links-head">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <h2 id="links-head" className="text-[length:var(--text-xl)]">
                                Your links
                            </h2>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                <div className="sm:w-72">
                                    <CustomTextField
                                        type="search"
                                        label="Search"
                                        placeholder="Ending or destination"
                                        icon={<Search className="size-[18px]" strokeWidth={1.5} />}
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="links-sort" className="font-display text-sm font-medium text-ink-2">
                                        Sort by
                                    </label>
                                    <select
                                        id="links-sort"
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value as Sort)}
                                        className="field cut-sm cursor-pointer pr-10 sm:w-44"
                                    >
                                        <option value="newest">Newest first</option>
                                        <option value="clicks">Most clicked</option>
                                        <option value="oldest">Oldest first</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {shown.length === 0 ? (
                            <div className="flex flex-wrap items-center gap-x-2 border-y border-rule py-8 text-ink-2">
                                <p>No links match &ldquo;{query.trim()}&rdquo;</p>
                                <button type="button" onClick={() => setQuery('')} className="text-link inline-flex min-h-11 items-center cursor-pointer">
                                    Clear search
                                </button>
                            </div>
                        ) : (
                            <div>
                                <div
                                    aria-hidden="true"
                                    className="hidden border-b border-rule-2 pb-3 text-sm text-muted md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_5.5rem_9rem_7rem_8rem] md:gap-x-6"
                                >
                                    <span>Short link</span>
                                    <span>Destination</span>
                                    <span className="text-right">Clicks</span>
                                    <span>Last click</span>
                                    <span>Created</span>
                                    <span className="sr-only">Actions</span>
                                </div>
                                <ul className="flex flex-col">
                                    {shown.map((link) => (
                                        <li
                                            key={link.id}
                                            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-rule py-4 md:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_5.5rem_9rem_7rem_8rem] md:gap-x-6"
                                        >
                                            <a
                                                href={link.shortUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={link.shortUrl}
                                                className="text-link mono inline-flex min-h-11 min-w-0 items-center font-medium md:min-h-0"
                                            >
                                                {/* every row shares the host, so the row shows the ending; the host stays for screen readers */}
                                                <span className="truncate">
                                                    <span className="sr-only">{bare(link.shortUrl).slice(0, -(link.code.length + 1))}</span>/{link.code}
                                                </span>
                                            </a>

                                            <p className="col-span-2 min-w-0 truncate text-sm text-ink-2 md:col-span-1 md:text-base" title={link.originalUrl}>
                                                <span className="sr-only">Goes to </span>
                                                {bare(link.originalUrl)}
                                            </p>

                                            <div className="col-span-2 flex flex-wrap gap-x-5 gap-y-1 text-sm md:contents md:text-base">
                                                <p className="tabular-nums text-ink md:text-right">
                                                    <span className="mono">{count.format(link.clicked)}</span>
                                                    <span className="md:sr-only"> {plural(link.clicked, 'click', 'clicks')}</span>
                                                </p>
                                                <p className="text-ink-2">
                                                    <span className="md:sr-only">Last click </span>
                                                    {link.lastClickedAt
                                                        ? <time dateTime={link.lastClickedAt}>{ago(link.lastClickedAt, now)}</time>
                                                        : <span className="text-muted">none yet</span>}
                                                </p>
                                                <p className="text-ink-2">
                                                    <span className="md:sr-only">Created </span>
                                                    <time dateTime={link.createdAt}>{dateFormat.format(new Date(link.createdAt))}</time>
                                                </p>
                                            </div>

                                            <div className="col-start-2 row-start-1 flex items-center justify-end gap-2 md:col-start-6">
                                                <button
                                                    type="button"
                                                    onClick={() => copy(link)}
                                                    aria-label={copiedId === link.id ? `Copied ${bare(link.shortUrl)}` : `Copy ${bare(link.shortUrl)}`}
                                                    className="key key--sm key--icon"
                                                >
                                                    {copiedId === link.id
                                                        ? <CopyCheck className="size-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
                                                        : <Copy className="size-4" strokeWidth={1.5} aria-hidden="true" />}
                                                </button>
                                                <QrCodeDialog url={link.shortUrl} code={link.code}>
                                                    <button type="button" aria-label={`QR code for ${bare(link.shortUrl)}`} className="key key--sm key--icon">
                                                        <QrCode className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                                    </button>
                                                </QrCodeDialog>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmId(confirmId === link.id ? null : link.id)}
                                                    aria-label={`Delete ${bare(link.shortUrl)}`}
                                                    aria-expanded={confirmId === link.id}
                                                    aria-controls={`confirm-${link.id}`}
                                                    className="key key--sm key--icon"
                                                >
                                                    <Trash2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                                </button>
                                            </div>

                                            {confirmId === link.id && (
                                                <div
                                                    id={`confirm-${link.id}`}
                                                    role="group"
                                                    aria-label="Confirm delete"
                                                    className="col-span-full mt-2 flex flex-wrap items-center justify-between gap-3 bg-paper-2 px-4 py-3 cut-sm"
                                                >
                                                    <p className="text-sm text-ink">
                                                        Delete <span className="mono">{bare(link.shortUrl)}</span>? It will stop redirecting.
                                                    </p>
                                                    <div className="flex gap-2">
                                                        <button type="button" onClick={() => setConfirmId(null)} className="key key--sm">
                                                            Keep
                                                        </button>
                                                        <button type="button" onClick={() => remove(link)} className="key key--sm text-error">
                                                            <Trash2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    )
}
