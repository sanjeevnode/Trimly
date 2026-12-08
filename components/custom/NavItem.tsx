'use client';

import Link from 'next/link';
import React from 'react';

interface NavItemProps {
    href?: string;
    label: string;
    onClick?: () => void;
    className?: string;
    decoration?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ href, label, onClick, className = '', decoration = true }) => {
    const baseClasses = `relative group inline-flex min-h-11 items-center text-sm font-medium text-ink-2 hover:text-ink cursor-pointer transition-[color,background-color] duration-[var(--dur-micro)] rounded-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${className}`;

    const underline = (
        <span
            aria-hidden="true"
            className="absolute left-0 bottom-2.5 h-px w-full bg-accent scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-[var(--dur-short)] ease-out"
        />
    );

    if (href) {
        return (
            <Link
                href={href}
                onClick={onClick}
                className={baseClasses}
            >
                <span>{label}</span>
                {decoration && underline}
            </Link>
        );
    }

    return (
        <span
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.();
                }
            }}
            tabIndex={0}
            className={baseClasses}
            role="button"
        >
            <span>{label}</span>
            {decoration && underline}
        </span>
    );
};

export default NavItem;
