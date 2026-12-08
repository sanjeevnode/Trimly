'use client'

import { createShortUrl } from '@/app/actions/shortUrlActions';
import CustomButton from '@/components/custom/CustomButton';
import CustomTextField from '@/components/custom/CustomTextField';
import FeatureCard from '@/components/FeatureCard';
import QrCodeDialog from '@/components/custom/QrCodeDialog';
import ChainFigure from '@/components/custom/ChainFigure';
import { customCodeError, CUSTOM_CODE_MAX } from '@/lib/shortCode';
import { userStore } from '@/store/userStore';
import { Link2, Copy, Check, CopyCheck, QrCode } from 'lucide-react'
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FieldValues, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const EXAMPLE_LONG = 'https://example.com/blog/2026/12/spring-sale-launch?utm_source=newsletter';
const EXAMPLE_CODE = 'aZ3k9Q';
const RANDOM_LENGTH = 6;

function hostPrefix(baseUrl?: string) {
    const base = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
    if (!base) return '/';
    return base.replace(/^https?:\/\//, '').replace(/\/?$/, '/');
}

export default function Homepage({ baseUrl }: { baseUrl?: string }) {

    const { user } = userStore();
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const [trimedUrl, setTrimedUrl] = useState<string | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [showCustom, setShowCustom] = useState(false);

    const { register, handleSubmit, reset, watch, setError, setValue, clearErrors, formState: { errors } } = useForm<FieldValues>({
        defaultValues: {
            url: '',
            code: '',
        },
    });

    const urlValue = watch('url');
    const codeValue = watch('code');
    const trimmedCode = trimedUrl ? trimedUrl.slice(trimedUrl.lastIndexOf('/') + 1) : '';

    const shortHost = baseUrl ? hostPrefix(baseUrl) : 'trimly.sanjeevnode.in/';
    const typed = (urlValue || '').trim();
    const customCode = showCustom ? (codeValue || '').trim() : '';
    const chain = typed
        ? {
            length: typed.length,
            kept: customCode.length || RANDOM_LENGTH,
            cut: false,
            long: typed,
            short: shortHost,
            pending: customCode || '-'.repeat(RANDOM_LENGTH),
        }
        : trimedUrl && url
            ? { length: url.length, kept: trimmedCode.length, cut: true, long: url, short: trimedUrl.replace(/^https?:\/\//, ''), pending: '' }
            : { length: 0, kept: RANDOM_LENGTH, cut: true, long: EXAMPLE_LONG, short: shortHost + EXAMPLE_CODE, pending: '' };

    const handleCopy = () => {
        navigator.clipboard.writeText(trimedUrl || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
    };

    const toggleCustom = () => {
        if (showCustom) {
            setValue('code', '');
            clearErrors('code');
        }
        setShowCustom(!showCustom);
    };

    const onSubmit: SubmitHandler<FieldValues> = async (data) => {
        try {
            if (!user) {
                router.push('/login');
                return;
            }
            setIsLoading(true);
            const { url, code } = data;
            if (!url) return;
            const result = await createShortUrl(url, showCustom ? code : undefined);
            if (!result.ok) {
                if (result.field) {
                    setError(result.field, { message: result.error }, { shouldFocus: true });
                } else {
                    toast.error(result.error);
                }
                return;
            }
            setUrl(result.data.originalUrl);
            setTrimedUrl(result.data.shortUrl);
            setCopied(false);
            reset();
            setShowCustom(false);
        } catch (error) {
            console.error(error);
            toast.error('Could not trim that link');
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <>
            <section className="wrap grid grid-cols-1 items-center gap-x-[var(--gap-columns)] gap-y-10 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-14">
                <div className="settle flex min-w-0 flex-col gap-8">
                    <div className="flex flex-col gap-5">
                        <h1 className="text-[length:var(--text-display-s)] leading-[1.02]">
                            Trim any link down to size
                        </h1>
                        <p className="lead text-ink-2">
                            Paste a long URL, share the short link and count its clicks.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex w-full flex-col gap-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                            <div className="min-w-0 flex-1">
                                <CustomTextField
                                    label="Long URL"
                                    placeholder="https://example.com/very-long-url"
                                    icon={<Link2 className="size-[18px]" strokeWidth={1.5} />}
                                    required
                                    disabled={isLoading}
                                    error={errors.url?.message as string | undefined}
                                    {...register("url", { required: "Paste a link to trim" })}
                                />
                            </div>
                            <CustomButton
                                type="submit"
                                isLoading={isLoading}
                                loadingText="Trimming"
                                className="w-full sm:mt-7 sm:w-auto"
                            >
                                {
                                    urlValue?.length === 0 ?
                                        <span>Trim link</span>
                                        :
                                        user ?
                                            <span>Trim link</span>
                                            :
                                            <span>Log in to trim</span>
                                }
                            </CustomButton>
                        </div>

                        {showCustom && (
                            <div id="custom-ending" className="max-w-[28rem]">
                                <CustomTextField
                                    label="Custom ending"
                                    prefixText={hostPrefix(baseUrl)}
                                    placeholder="spring-sale"
                                    disabled={isLoading}
                                    maxLength={CUSTOM_CODE_MAX}
                                    autoComplete="off"
                                    spellCheck={false}
                                    hint="Letters, numbers, hyphens and underscores"
                                    error={errors.code?.message as string | undefined}
                                    {...register("code", {
                                        validate: (v: string) => (!showCustom || !v ? true : customCodeError(v) ?? true),
                                    })}
                                />
                            </div>
                        )}

                        <div>
                            <button
                                type="button"
                                onClick={toggleCustom}
                                aria-expanded={showCustom}
                                aria-controls="custom-ending"
                                className="text-link inline-flex min-h-11 items-center text-sm cursor-pointer"
                            >
                                {showCustom ? 'Use a random ending' : 'Choose your own ending'}
                            </button>
                        </div>

                        {trimedUrl && (
                            <div
                                role="status"
                                className="cut mt-1 flex flex-col gap-3 bg-accent-wash p-5"
                            >
                                <p className="flex items-center gap-2 font-display text-sm font-medium text-ink-2">
                                    <Check className="size-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
                                    Trimmed
                                </p>
                                <div className="cut-sm flex min-h-12 flex-wrap items-center gap-2 border border-rule-2 bg-key-face py-1.5 pl-4 pr-1.5">
                                    <span className="mono min-w-0 flex-1 basis-[14rem] break-all py-1.5 text-[length:var(--text-lg)] font-medium text-ink">
                                        {trimedUrl.replace(/^https?:\/\//, '')}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleCopy}
                                        aria-label={copied ? 'Copied' : 'Copy short link'}
                                        className="key key--sm shrink-0"
                                    >
                                        {
                                            copied
                                                ? <><CopyCheck className="size-4" strokeWidth={1.5} aria-hidden="true" />Copied</>
                                                : <><Copy className="size-4" strokeWidth={1.5} aria-hidden="true" />Copy</>
                                        }
                                    </button>
                                    <QrCodeDialog url={trimedUrl} code={trimmedCode}>
                                        <button type="button" aria-label="Show QR code" className="key key--sm key--icon shrink-0">
                                            <QrCode className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                        </button>
                                    </QrCodeDialog>
                                </div>
                                <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                                    <p className="flex min-w-0 gap-2 text-muted">
                                        <span className="shrink-0">From</span>
                                        <span className="mono break-all text-ink-2">{url}</span>
                                    </p>
                                    <Link href="/dashboard" className="text-link inline-flex min-h-11 shrink-0 items-center">
                                        All your links
                                    </Link>
                                </div>
                            </div>
                        )}
                    </form>
                </div>

                <figure className="settle settle-2 cut m-0 flex min-w-0 flex-col overflow-hidden">
                    <ChainFigure length={chain.length} kept={chain.kept} cut={chain.cut} />
                    <figcaption className="flex flex-col gap-3 border-t border-rule px-5 py-4 text-sm sm:gap-2">
                        <span className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 sm:grid-cols-[3rem_minmax(0,1fr)_auto]">
                            <span className="text-muted">Long</span>
                            <span className={`mono col-span-2 row-start-2 truncate sm:col-span-1 sm:row-start-auto ${chain.cut ? 'text-muted line-through decoration-rule-2' : 'text-ink-2'}`}>
                                {chain.long}
                            </span>
                            <span className="col-start-2 row-start-1 text-muted tabular-nums sm:col-start-auto sm:row-start-auto">{chain.long.length} characters</span>
                        </span>
                        <span className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 sm:grid-cols-[3rem_minmax(0,1fr)_auto]">
                            <span className="text-muted">Short</span>
                            <span className="mono col-span-2 row-start-2 break-all font-medium text-ink sm:col-span-1 sm:row-start-auto sm:truncate">
                                {chain.short}
                                {chain.pending && <span className="text-muted">{chain.pending}</span>}
                            </span>
                            <span className="col-start-2 row-start-1 text-muted tabular-nums sm:col-start-auto sm:row-start-auto">{chain.short.length + chain.pending.length} characters</span>
                        </span>
                    </figcaption>
                </figure>
            </section>

            <section className="wrap pb-[var(--section-gap-s)]" aria-label="What a Trimly link does">
                <div className="flex flex-col border-t border-rule pt-8 lg:pt-10">
                    <FeatureCard
                        title="Easy to use"
                        description="Simply paste your long URL and get a short link instantly"
                        value="6 characters, base 62"
                    />

                    <FeatureCard
                        title="Custom endings"
                        description="Pick the words after the slash, or let Trimly draw six characters"
                        value="3 to 30 characters"
                    />

                    <FeatureCard
                        title="Reliable"
                        description="Your short links will always work and redirect properly"
                        value="checked unique on save"
                    />

                    <FeatureCard
                        title="Analytics"
                        description="Track clicks and monitor your link performance"
                        value="+1 click per visit"
                    />

                    <FeatureCard
                        title="QR codes"
                        description="Download any short link as a QR code to print or put on a slide"
                        value="SVG or PNG"
                    />
                </div>
            </section>
        </>
    )
}
