import Logo from "./Logo";

export default function Footer() {
    return (
        <footer className="border-t border-rule">
            <div className="wrap flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
                <Logo className="text-ink" />
                <p className="text-sm text-muted">&copy; {new Date().getFullYear()} Trimly. All rights reserved.</p>
            </div>
        </footer>
    )
}
