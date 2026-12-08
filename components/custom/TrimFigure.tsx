'use client'

/**
 * Hosts the Trim figure (public/hairline/trim.js) on the Hairline kernel
 * (public/hairline/kernel.js, @lucasmarkes/hairline, unchanged). The two files
 * are classic scripts loaded once per page life; the figure registers itself
 * through window.hairline and is mounted again on every visit to the page.
 */

import { useEffect, useRef } from 'react';

type Read = { textContent: string | null };
type Handle = { set: (v: number) => void; destroy: () => void };
type Figure = {
    name: string;
    means: string;
    range: [number, number, number];
    mount: (ctx: { stage: HTMLElement; svg: SVGSVGElement; read: Read }, value: number) => Handle;
};
type HL = {
    inject: (root: Document) => void;
    mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement;
};
type HairlineWindow = Window & {
    HL?: HL;
    hairline?: (figure: Figure) => void;
    __hairlineFigures?: Record<string, Figure>;
    __hairlineLoading?: Promise<void>;
};

const MEANS =
    'Six paper strips on a cutting mat: the one under the pointer is cut at the trim line, its tail slides away and the stub lifts.';

function load(src: string) {
    return new Promise<void>((resolve, reject) => {
        const el = document.createElement('script');
        el.src = src;
        el.async = false;
        el.onload = () => resolve();
        el.onerror = () => reject(new Error(`Could not load ${src}`));
        document.body.appendChild(el);
    });
}

function ensureFigure(w: HairlineWindow): Promise<void> {
    if (w.__hairlineFigures?.trim) return Promise.resolve();
    if (!w.__hairlineLoading) {
        w.__hairlineFigures = w.__hairlineFigures || {};
        w.hairline = (figure) => {
            w.__hairlineFigures![figure.name] = figure;
        };
        w.__hairlineLoading = load('/hairline/kernel.js').then(() => load('/hairline/trim.js'));
    }
    return w.__hairlineLoading;
}

export default function TrimFigure({ className = '' }: { className?: string }) {
    const stageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const w = window as HairlineWindow;
        let handle: Handle | null = null;
        let cancelled = false;

        ensureFigure(w)
            .then(() => {
                const stage = stageRef.current;
                const figure = w.__hairlineFigures?.trim;
                if (cancelled || !stage || !figure || !w.HL) return;
                w.HL.inject(document);
                stage.replaceChildren();
                const svg = w.HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
                // The figure names its state ("rest", "link 4") for its own bench page;
                // on the site the aria-label says what it shows, so the name is kept, not shown.
                const read: Read = { textContent: null };
                handle = figure.mount({ stage, svg, read }, figure.range[1]);
            })
            .catch(() => {
                /* the panel keeps its size and stays quiet if the figure cannot load */
            });

        return () => {
            cancelled = true;
            handle?.destroy();
        };
    }, []);

    return (
        <figure className={`relative m-0 aspect-[5/4] overflow-hidden ${className}`}>
            {/* the drawing fills 41% of its 400 × 320 frame and sits low in it, so the
                stage is set larger than the panel, lifted, and the empty margin cropped */}
            <div
                ref={stageRef}
                data-hairline="trim"
                role="img"
                aria-label={MEANS}
                className="block aspect-[5/4] w-full -translate-y-[4%] scale-[1.18]"
            />
        </figure>
    );
}
