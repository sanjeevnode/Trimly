/**
 * The Trimly mark: a stub with two cut corners, and the dashed line it was
 * trimmed from. One colour, the ink of whatever it sits on.
 */
export default function Logo({ className = "" }: { className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2 ${className}`}>
            <svg width="30" height="14" viewBox="0 0 30 14" aria-hidden="true" className="shrink-0">
                <path d="M3.5 1H12a1 1 0 0 1 1 1v8.5L10.5 13H2a1 1 0 0 1-1-1V3.5Z" fill="currentColor" />
                <path d="M17 7h3M23.5 7h2.5M29 7h1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            </svg>
            <span className="font-display text-[19px] font-semibold leading-none tracking-[-0.02em]">Trimly</span>
        </span>
    );
}
