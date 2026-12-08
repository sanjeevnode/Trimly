"use client"

import { Menu } from "lucide-react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import Link from "next/link"
import NavItem from "./custom/NavItem"
import Logo from "./Logo"
import { signOut, useSession } from "next-auth/react"
import { useState } from "react"

export default function Navbar() {
    const session = useSession();
    return (
        <nav className="sticky top-0 z-[var(--z-sticky-nav)] h-16 border-b border-rule bg-paper">
            <div className="wrap flex h-full items-center justify-between">
                <Link
                    href="/"
                    aria-label="Trimly home"
                    className="flex min-h-11 items-center text-ink rounded-input focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                >
                    <Logo />
                </Link>
                <div className="hidden items-center gap-8 sm:flex">
                    <NavItem href="/" label="Home" />

                    {
                        session.status === "authenticated" && (
                            <>

                                <NavItem href="/dashboard" label="Dashboard" />

                                <NavItem href="/profile" label="Profile" />
                            </>
                        )
                    }

                    {/* <NavItem href="/contact" label="Contact" /> */}

                    {
                        session.status === "authenticated" ? (
                            <NavItem onClick={() => signOut()} label="Log out" />
                        ) : (
                            <NavItem href="/login" label="Log in" />
                        )
                    }
                </div>

                {/* Mobile Menu */}
                <MobileNavbar />
            </div>
        </nav>
    )
}


const MobileNavbar = () => {
    const session = useSession();
    const [open, setOpen] = useState(false);

    const handleItemClick = (action?: () => void) => {
        if (action) action();
        setOpen(false);
    };

    const row = "w-full justify-start px-4 border-b border-rule"

    return (
        <div className="sm:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger
                    aria-label="Open menu"
                    className="-mr-2 inline-flex size-11 items-center justify-center rounded-input text-ink transition-[color,background-color] hover:bg-paper-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                    <Menu className="size-5 cursor-pointer" strokeWidth={1.5} />
                </SheetTrigger>
                <SheetContent className="w-[280px] gap-0 p-0">
                    <SheetHeader className="h-16 justify-center border-b border-rule px-4">
                        <SheetTitle className="text-ink">
                            <Logo />
                        </SheetTitle>
                    </SheetHeader>
                    <div className="flex flex-col">

                        <NavItem
                            decoration={false}
                            href="/"
                            label="Home"
                            className={row}
                            onClick={() => setOpen(false)}
                        />

                        {
                            session.status === "authenticated" && (
                                <>
                                    <NavItem
                                        decoration={false}
                                        href="/dashboard"
                                        label="Dashboard"
                                        className={row}
                                        onClick={() => setOpen(false)}
                                    />

                                    <NavItem
                                        decoration={false}
                                        href="/profile"
                                        label="Profile"
                                        className={row}
                                        onClick={() => setOpen(false)}
                                    />
                                </>
                            )
                        }

                        {/* <NavItem
                            decoration={false}
                            href="/contact"
                            label="Contact"
                            className={row}
                            onClick={() => setOpen(false)}
                        /> */}

                        {
                            session.status === "authenticated" ? (
                                <NavItem
                                    decoration={false}
                                    onClick={() => handleItemClick(() => signOut())}
                                    label="Log out"
                                    className={row}
                                />
                            ) : (
                                <NavItem
                                    decoration={false}
                                    href="/login"
                                    label="Log in"
                                    className={row}
                                    onClick={() => setOpen(false)}
                                />
                            )
                        }
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    )
}
