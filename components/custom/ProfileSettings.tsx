'use client'

import { changeMyPassword, updateMyName } from '@/app/actions/userActions'
import CustomButton from '@/components/custom/CustomButton'
import CustomTextField from '@/components/custom/CustomTextField'
import { userStore } from '@/store/userStore'
import { LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

type Account = { name: string; email: string; google: boolean; since: string }
type Stats = { links: number; clicks: number }

const count = new Intl.NumberFormat('en')

function Row({ title, note, children }: { title: string; note: string; children: ReactNode }) {
    return (
        <section className="grid grid-cols-1 gap-x-10 gap-y-4 px-5 py-6 sm:px-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
            <div className="flex flex-col gap-1">
                <h2 className="text-[length:var(--text-lg)] font-medium">{title}</h2>
                <p className="text-sm text-muted">{note}</p>
            </div>
            <div className="min-w-0">{children}</div>
        </section>
    )
}

function NameForm({ name }: { name: string }) {
    const router = useRouter()
    const { syncUser } = userStore()
    const [saving, setSaving] = useState(false)
    const { register, handleSubmit, setError, reset, formState: { errors, isDirty } } = useForm({
        defaultValues: { name },
    })

    const onSubmit = async ({ name }: { name: string }) => {
        setSaving(true)
        try {
            const result = await updateMyName(name)
            if (!result.ok) {
                if (result.field) setError(result.field, { message: result.error }, { shouldFocus: true })
                else toast.error(result.error)
                return
            }
            reset({ name: result.data.name })
            toast.success('Name saved')
            syncUser()
            router.refresh()
        } catch {
            toast.error('Could not save your name')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
                <CustomTextField
                    label="Name"
                    placeholder="Your name"
                    autoComplete="name"
                    maxLength={80}
                    disabled={saving}
                    error={errors.name?.message}
                    {...register('name', { validate: (v) => v.trim().length > 0 || 'Enter your name' })}
                />
            </div>
            <CustomButton type="submit" isLoading={saving} loadingText="Saving" disabled={!isDirty} className="sm:mt-7">
                Save name
            </CustomButton>
        </form>
    )
}

type PasswordFields = { current: string; password: string; confirm: string }

function PasswordForm() {
    const [saving, setSaving] = useState(false)
    const { register, handleSubmit, setError, reset, getValues, formState: { errors } } = useForm<PasswordFields>({
        defaultValues: { current: '', password: '', confirm: '' },
    })

    const onSubmit = async ({ current, password }: PasswordFields) => {
        setSaving(true)
        try {
            const result = await changeMyPassword(current, password)
            if (!result.ok) {
                if (result.field) setError(result.field, { message: result.error }, { shouldFocus: true })
                else toast.error(result.error)
                return
            }
            reset()
            toast.success('Password changed')
        } catch {
            toast.error('Could not change your password')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
                <CustomTextField
                    type="password"
                    isPassword
                    label="Current password"
                    autoComplete="current-password"
                    disabled={saving}
                    error={errors.current?.message}
                    {...register('current', { required: 'Enter your current password' })}
                />
            </div>
            <CustomTextField
                type="password"
                isPassword
                label="New password"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                disabled={saving}
                error={errors.password?.message}
                {...register('password', { minLength: { value: 6, message: 'Use at least 6 characters' }, required: 'Choose a new password' })}
            />
            <CustomTextField
                type="password"
                isPassword
                label="Confirm new password"
                autoComplete="new-password"
                disabled={saving}
                error={errors.confirm?.message}
                {...register('confirm', { validate: (v) => v === getValues('password') || 'The passwords do not match' })}
            />
            <div className="sm:col-span-2">
                <CustomButton type="submit" isLoading={saving} loadingText="Changing" variant="NORMAL">
                    Change password
                </CustomButton>
            </div>
        </form>
    )
}

export default function ProfileSettings({ account, stats }: { account: Account; stats: Stats }) {
    const initial = (account.name || account.email).trim().charAt(0).toUpperCase()

    return (
        <div className="wrap py-10 sm:py-12">
            <div className="mx-auto flex max-w-[60rem] flex-col gap-8">
                <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                        <span
                            className="cut-sm grid size-14 shrink-0 place-items-center bg-accent font-display text-[length:var(--text-xl)] font-medium text-accent-ink"
                            aria-hidden="true"
                        >
                            {initial}
                        </span>
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <h1 className="truncate text-[length:var(--text-2xl)]">{account.name}</h1>
                            <p className="truncate text-ink-2">{account.email}</p>
                        </div>
                    </div>
                    <Link href="/dashboard" className="key key--sm shrink-0 self-start sm:self-auto">
                        Your links
                    </Link>
                </header>

                <dl className="grid grid-cols-3 divide-x divide-rule border-y border-rule">
                    <div className="flex flex-col gap-1 py-4 pr-4">
                        <dt className="text-sm text-muted">Links</dt>
                        <dd className="text-[length:var(--text-2xl)] font-medium tabular-nums">{count.format(stats.links)}</dd>
                    </div>
                    <div className="flex flex-col gap-1 px-4 py-4">
                        <dt className="text-sm text-muted">Clicks</dt>
                        <dd className="text-[length:var(--text-2xl)] font-medium tabular-nums">{count.format(stats.clicks)}</dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-1 py-4 pl-4">
                        <dt className="text-sm text-muted">Member since</dt>
                        <dd className="truncate text-[length:var(--text-lg)] font-medium sm:text-[length:var(--text-2xl)]">{account.since}</dd>
                    </div>
                </dl>

                <div className="cut flex flex-col divide-y divide-rule">
                    <Row title="Name" note="Shown at the top of this page">
                        <NameForm name={account.name} />
                    </Row>
                    <Row title="Email" note="The address you sign in with">
                        <p className="mono break-all text-ink">{account.email}</p>
                        <p className="mt-1 text-sm text-muted">
                            {account.google ? 'Signed in with Google' : 'Signed in with email and password'}
                        </p>
                    </Row>
                    <Row title="Password" note={account.google ? 'Your Google account looks after this' : 'Enter your current password to set a new one'}>
                        {account.google ? (
                            <p className="text-ink-2">
                                You sign in with Google, so Trimly keeps no password for this account.
                            </p>
                        ) : (
                            <PasswordForm />
                        )}
                    </Row>
                    <Row title="Sign out" note="End your session on this device">
                        <button type="button" onClick={() => signOut({ callbackUrl: '/' })} className="key">
                            <LogOut className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            Log out
                        </button>
                    </Row>
                </div>
            </div>
        </div>
    )
}
