import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
    return (
        <div className="wrap flex min-h-[70vh] flex-col items-start justify-center gap-6 py-16">
            <h1 className="text-[length:var(--text-display-s)]">Page not found</h1>
            <p className="max-w-[44ch] text-ink-2">
                Error 404. The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
            </p>

            <Link href="/" className="key mt-2">
                <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
                Back to home
            </Link>
        </div>
    )
}
