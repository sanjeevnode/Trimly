'use client'

import * as Dialog from '@radix-ui/react-dialog';
import QRCode from 'qrcode';
import { Download, X } from 'lucide-react';
import { ReactNode, useMemo, useRef } from 'react';

const QUIET = 4; // modules of blank border a scanner needs around the code

type Matrix = { size: number; dark: (x: number, y: number) => boolean };

function makeMatrix(text: string): Matrix | null {
    try {
        const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
        const { size, data } = qr.modules;
        return { size, dark: (x, y) => !!data[y * size + x] };
    } catch {
        return null;
    }
}

/** One path for all dark modules, in module units, offset by the quiet zone. */
function modulePath(m: Matrix): string {
    let d = '';
    for (let y = 0; y < m.size; y++) {
        for (let x = 0; x < m.size; x++) {
            if (m.dark(x, y)) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
        }
    }
    return d;
}

/** A token colour as #rrggbb, read back from a 1px canvas so files open anywhere. */
function resolveColor(el: Element, token: string): string {
    const value = getComputedStyle(el).getPropertyValue(token).trim();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (!ctx || !value) return value;
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
}

function save(blob: Blob, filename: string) {
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export default function QrCodeDialog({
    url,
    code,
    children,
}: {
    /** The full short link the code opens. */
    url: string;
    /** The ending, used in the file name. */
    code: string;
    /** The button that opens the dialog. */
    children: ReactNode;
}) {
    const matrix = useMemo(() => makeMatrix(url), [url]);
    const path = useMemo(() => (matrix ? modulePath(matrix) : ''), [matrix]);
    const panelRef = useRef<HTMLDivElement>(null);
    const side = matrix ? matrix.size + QUIET * 2 : 0;
    const fileBase = `trimly-${code}`;

    const colors = () => {
        const el = panelRef.current ?? document.documentElement;
        return { ink: resolveColor(el, '--color-ink'), paper: resolveColor(el, '--color-paper') };
    };

    const downloadSvg = () => {
        if (!matrix) return;
        const { ink, paper } = colors();
        const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side * 10}" height="${side * 10}" shape-rendering="crispEdges">` +
            `<rect width="${side}" height="${side}" fill="${paper}"/>` +
            `<path d="${path}" fill="${ink}"/></svg>`;
        save(new Blob([svg], { type: 'image/svg+xml' }), `${fileBase}.svg`);
    };

    const downloadPng = () => {
        if (!matrix) return;
        const { ink, paper } = colors();
        const scale = 16;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = side * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = ink;
        for (let y = 0; y < matrix.size; y++) {
            for (let x = 0; x < matrix.size; x++) {
                if (matrix.dark(x, y)) ctx.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale);
            }
        }
        canvas.toBlob((blob) => blob && save(blob, `${fileBase}.png`), 'image/png');
    };

    return (
        <Dialog.Root>
            <Dialog.Trigger asChild>{children}</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[var(--z-modal)] bg-ink/40 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0" />
                <Dialog.Content
                    ref={panelRef}
                    className="cut fixed left-1/2 top-1/2 z-[var(--z-modal)] flex w-[calc(100%-2rem)] max-w-[24rem] -translate-x-1/2 -translate-y-1/2 flex-col gap-5 bg-paper p-6 shadow-card motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95"
                >
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 flex-col gap-1">
                            <Dialog.Title className="font-display text-[length:var(--text-lg)] font-medium text-ink">
                                QR code
                            </Dialog.Title>
                            <Dialog.Description className="mono truncate text-sm text-ink-2">
                                {url}
                            </Dialog.Description>
                        </div>
                        <Dialog.Close
                            aria-label="Close"
                            className="-mr-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-input text-ink-2 transition-[color,background-color] hover:bg-paper-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                            <X className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                        </Dialog.Close>
                    </div>

                    <div className="cut-sm border border-rule bg-paper p-3">
                        {matrix ? (
                            <svg
                                viewBox={`0 0 ${side} ${side}`}
                                shapeRendering="crispEdges"
                                role="img"
                                aria-label={`QR code that opens ${url}`}
                                className="block aspect-square w-full"
                            >
                                <rect width={side} height={side} className="fill-paper" />
                                <path d={path} className="fill-ink" />
                            </svg>
                        ) : (
                            <p className="py-10 text-center text-sm text-ink-2">This link is too long for a QR code</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <button type="button" onClick={downloadSvg} disabled={!matrix} className="key key--sm">
                            <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            SVG
                        </button>
                        <button type="button" onClick={downloadPng} disabled={!matrix} className="key key--sm key--primary">
                            <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            PNG
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
