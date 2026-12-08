'use client'

import { useEffect, useRef } from 'react';

type Read = { textContent: string | null };
type State = { length: number; kept: number; cut: boolean };
type Handle = { set: (v: number) => void; show: (s: State) => void; destroy: () => void };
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

const LABEL =
    'A chain of links on a cutting mat, cut at the dashed line: the links past it slide away and the short chain that stays is your short link.';

// The drawing sits in the middle of its 400 × 320 frame; this window crops the empty margin around it
const CROP = { x: 16, y: 67, w: 368, h: 198 };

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
    if (w.__hairlineFigures?.chain) return Promise.resolve();
    if (!w.__hairlineLoading) {
        w.__hairlineFigures = w.__hairlineFigures || {};
        w.hairline = (figure) => {
            w.__hairlineFigures![figure.name] = figure;
        };
        w.__hairlineLoading = load('/hairline/kernel.js').then(() => load('/hairline/chain.js'));
    }
    return w.__hairlineLoading;
}

export default function ChainFigure({ length, kept, cut }: State) {
    const stageRef = useRef<HTMLDivElement>(null);
    const handleRef = useRef<Handle | null>(null);
    const stateRef = useRef<State>({ length, kept, cut });
    stateRef.current = { length, kept, cut };

    useEffect(() => {
        const w = window as HairlineWindow;
        let cancelled = false;

        ensureFigure(w)
            .then(() => {
                const stage = stageRef.current;
                const figure = w.__hairlineFigures?.chain;
                if (cancelled || !stage || !figure || !w.HL) return;
                w.HL.inject(document);
                stage.replaceChildren();
                const svg = w.HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
                const handle = figure.mount({ stage, svg, read: { textContent: null } }, figure.range[1]);
                handle.show(stateRef.current);
                handleRef.current = handle;
            })
            .catch(() => {});

        return () => {
            cancelled = true;
            handleRef.current?.destroy();
            handleRef.current = null;
        };
    }, []);

    useEffect(() => {
        handleRef.current?.show({ length, kept, cut });
    }, [length, kept, cut]);

    return (
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${CROP.w} / ${CROP.h}` }}>
            <div
                ref={stageRef}
                data-hairline="chain"
                role="img"
                aria-label={LABEL}
                className="absolute aspect-[5/4]"
                style={{
                    width: `${(400 / CROP.w) * 100}%`,
                    left: `${(-CROP.x / CROP.w) * 100}%`,
                    top: `${(-CROP.y / CROP.h) * 100}%`,
                }}
            />
        </div>
    );
}
