"use client"

import { Loader2Icon } from 'lucide-react';
import { ButtonHTMLAttributes } from 'react';

interface CustomButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
    loadingText?: string;
    children: React.ReactNode;
    /** GRADIENT is kept as the name of the primary key; it no longer draws a gradient. */
    variant?: 'NORMAL' | 'GRADIENT';
}

const CustomButton = ({
    isLoading = false,
    loadingText = "Working",
    children,
    disabled,
    className = "",
    variant = 'GRADIENT',
    ...props
}: CustomButtonProps) => {

    const variantClasses = variant === 'GRADIENT' ? 'key key--primary' : 'key';

    return (
        <button
            disabled={isLoading || disabled}
            aria-busy={isLoading || undefined}
            className={`${variantClasses} ${className}`}
            {...props}
        >
            {isLoading ? (
                <span className='flex w-full items-center justify-center gap-2'>
                    <Loader2Icon className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                    <span>{loadingText}</span>
                </span>
            ) : (
                children
            )}
        </button>
    );
};

export default CustomButton;
