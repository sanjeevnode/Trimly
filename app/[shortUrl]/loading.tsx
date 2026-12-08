export default function Loading() {
    return (
        <div className="flex min-h-[70vh] w-full flex-col items-center justify-center" role="status">
            <div className="flex flex-col items-center gap-4">
                <div className="size-6 animate-spin rounded-full border-2 border-rule border-t-accent" aria-hidden="true"></div>
                <p className="text-sm text-ink-2">Redirecting</p>
            </div>
        </div>
    );
}
