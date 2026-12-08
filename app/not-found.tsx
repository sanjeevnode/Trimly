import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import ChainFigure from "@/components/custom/ChainFigure"

export default function NotFound() {
    return (
        <div className="wrap grid grid-cols-1 content-center items-center gap-x-[var(--gap-columns)] gap-y-10 py-10 lg:min-h-[calc(100dvh-10rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-14">
            <div className="flex flex-col items-start gap-5">
                <h1 className="text-[length:var(--text-display-s)] leading-[1.02]">This link goes nowhere</h1>
                <p className="max-w-[44ch] text-ink-2">
                    The page or short link you followed does not exist. It may have been mistyped, or its owner deleted it.
                </p>
                <Link href="/" className="key mt-1">
                    <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    Back to home
                </Link>
            </div>
            <div className="cut overflow-hidden">
                <ChainFigure length={0} kept={6} cut />
            </div>
        </div>
    )
}
