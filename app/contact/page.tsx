import React from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { pageMetadata } from '@/lib/site'

export const metadata = pageMetadata({ title: 'Contact', path: '/contact', index: false })

const fieldClass = "field cut-sm"
const labelClass = "font-display text-sm font-medium text-ink-2"

export default function Contact() {
    return (
        <div className="wrap py-12 sm:py-16">
            <div className="flex flex-col gap-10">
                <div className="flex flex-col gap-2">
                    <h1 className="text-[length:var(--text-3xl)]">Contact</h1>
                    <p className="text-ink-2">Get in touch with the Trimly team</p>
                </div>

                <div className="grid grid-cols-1 gap-[var(--gap-columns)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                    <div className="cut p-6 sm:p-8">
                        <h2 className="mb-6 text-[length:var(--text-xl)]">Send us a message</h2>
                        <form className="flex flex-col gap-5">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="contact-first" className={labelClass}>
                                        First name
                                    </label>
                                    <input
                                        id="contact-first"
                                        type="text"
                                        className={fieldClass}
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="contact-last" className={labelClass}>
                                        Last name
                                    </label>
                                    <input
                                        id="contact-last"
                                        type="text"
                                        className={fieldClass}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="contact-email" className={labelClass}>
                                    Email
                                </label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    className={fieldClass}
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="contact-subject" className={labelClass}>
                                    Subject
                                </label>
                                <input
                                    id="contact-subject"
                                    type="text"
                                    className={fieldClass}
                                    placeholder="How can we help?"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="contact-message" className={labelClass}>
                                    Message
                                </label>
                                <textarea
                                    id="contact-message"
                                    rows={5}
                                    className={`${fieldClass} py-3`}
                                    placeholder="Tell us more about your inquiry"
                                />
                            </div>

                            <button
                                type="submit"
                                className="key key--primary w-full"
                            >
                                <Send className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                Send message
                            </button>
                        </form>
                    </div>

                    <div className="flex flex-col gap-[var(--gap-columns)]">
                        <div className="cut p-6 sm:p-8">
                            <h2 className="mb-6 text-[length:var(--text-xl)]">Get in touch</h2>
                            <dl className="flex flex-col gap-5">
                                <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3 gap-y-1">
                                    <Mail className="mt-0.5 size-[18px] text-muted" strokeWidth={1.5} aria-hidden="true" />
                                    <dt className="font-display text-sm font-medium text-ink">Email</dt>
                                    <dd className="col-start-2 m-0 text-ink-2">support@trimly.com</dd>
                                </div>

                                <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3 gap-y-1">
                                    <Phone className="mt-0.5 size-[18px] text-muted" strokeWidth={1.5} aria-hidden="true" />
                                    <dt className="font-display text-sm font-medium text-ink">Phone</dt>
                                    <dd className="col-start-2 m-0 tabular-nums text-ink-2">+1 (555) 123-4567</dd>
                                </div>

                                <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3 gap-y-1">
                                    <MapPin className="mt-0.5 size-[18px] text-muted" strokeWidth={1.5} aria-hidden="true" />
                                    <dt className="font-display text-sm font-medium text-ink">Address</dt>
                                    <dd className="col-start-2 m-0 text-ink-2">123 Link Street<br />San Francisco, CA 94105</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="cut p-6 sm:p-8">
                            <h3 className="mb-4 text-[length:var(--text-lg)] font-medium">Office hours</h3>
                            <dl className="flex flex-col text-sm">
                                <div className="flex justify-between border-b border-rule py-2.5">
                                    <dt className="text-ink">Monday to Friday</dt>
                                    <dd className="m-0 tabular-nums text-ink-2">9:00 AM to 6:00 PM</dd>
                                </div>
                                <div className="flex justify-between border-b border-rule py-2.5">
                                    <dt className="text-ink">Saturday</dt>
                                    <dd className="m-0 tabular-nums text-ink-2">10:00 AM to 4:00 PM</dd>
                                </div>
                                <div className="flex justify-between py-2.5">
                                    <dt className="text-ink">Sunday</dt>
                                    <dd className="m-0 text-ink-2">Closed</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
