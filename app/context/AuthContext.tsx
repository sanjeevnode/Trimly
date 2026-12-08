"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const PROTECTED = ["/dashboard", "/profile"];

interface AuthContextProps {
    children: React.ReactNode;
}

const AuthContext = ({ children }: AuthContextProps) => {
    return (
        <SessionProvider>
            <AuthContextProvider>
                {children}
            </AuthContextProvider>
        </SessionProvider>
    )
}

const AuthContextProvider = ({ children }: AuthContextProps) => {
    const { status } = useSession();
    const router = useRouter();
    const path = usePathname();

    useEffect(() => {
        if (status === "unauthenticated" && PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) {
            router.push("/login");
        }
    }, [router, status, path]);

    return (
        <>
            {children}
        </>
    )
}

export default AuthContext
