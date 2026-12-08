"use client"

import { Check, CircleAlert } from "lucide-react";
import { Toaster } from "react-hot-toast";


const ToasterContext = () => {
    return (
        <Toaster
            position="bottom-center"
            toastOptions={{
                style: {
                    background: "var(--color-graphite)",
                    color: "var(--color-graphite-ink)",
                    fontFamily: "var(--font-body)",
                    fontSize: "var(--text-sm)",
                    borderRadius: "var(--radius-input)",
                    padding: "var(--space-sm) var(--space-md)",
                },
                // Line icons from the site's one set; the library's own icons grow in by animating width and height
                success: { icon: <Check className="size-4 shrink-0" strokeWidth={1.5} style={{ color: "var(--color-accent-2)" }} aria-hidden="true" /> },
                error: { icon: <CircleAlert className="size-4 shrink-0" strokeWidth={1.5} style={{ color: "var(--color-error)" }} aria-hidden="true" /> },
            }}
        />
    );
}

export default ToasterContext;
