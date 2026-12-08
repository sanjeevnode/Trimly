'use client'

import { RotateCw } from 'lucide-react'
import { useEffect } from 'react'

export default function ProfileError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="wrap flex flex-col items-start gap-6 py-12">
            <div className="flex flex-col gap-2">
                <h1 className="text-[length:var(--text-3xl)]">Could not load your profile</h1>
                <p className="max-w-[48ch] text-ink-2">
                    Trimly could not reach its database just now. Your account is safe, try again in a moment.
                </p>
            </div>
            <button type="button" onClick={reset} className="key">
                <RotateCw className="size-4" strokeWidth={1.5} aria-hidden="true" />
                Try again
            </button>
        </div>
    )
}
