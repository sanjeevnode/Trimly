"use client"

import { Eye, EyeOff } from 'lucide-react';
import { useState, forwardRef, useId } from 'react';

interface CustomTextFieldProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'className' | 'disabled' | 'required' | 'placeholder' | 'prefix'> {
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    className?: string;
    error?: string;
    isPassword?: boolean;
    type?: string;
    icon?: React.ReactNode;
    /** Fixed text in front of what is typed, such as the short-link host. */
    prefixText?: string;
    /** A quiet line under the field. */
    hint?: string;
}

const CustomTextField = forwardRef<HTMLInputElement, CustomTextFieldProps>(
    ({
        label,
        placeholder,
        disabled = false,
        required = false,
        className = "",
        error,
        isPassword = false,
        type = "text",
        icon,
        prefixText,
        hint,
        ...props
    }, ref) => {
        const [showPassword, setShowPassword] = useState(false);
        const id = useId();
        const prefixId = `${id}-prefix`;
        const hintId = `${id}-hint`;
        const errorId = `${id}-error`;
        const describedBy = [prefixText && prefixId, hint && !error && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

        const inputType = isPassword ? (showPassword ? "text" : "password") : type;

        return (
            <div className="flex flex-col gap-2">
                {label && (
                    <label htmlFor={id} className="font-display text-sm font-medium text-ink-2">
                        {label}
                    </label>
                )}
                {prefixText ? (
                    <div className="field cut-sm flex items-center px-0">
                        <span id={prefixId} className="mono select-none whitespace-nowrap pl-4 text-sm text-muted">
                            {prefixText}
                        </span>
                        <input
                            ref={ref}
                            id={id}
                            type={type}
                            required={required}
                            aria-invalid={error ? true : undefined}
                            aria-describedby={describedBy}
                            className={`field-inner min-h-[46px] min-w-0 flex-1 bg-transparent pr-4 ${className}`}
                            placeholder={placeholder}
                            disabled={disabled}
                            {...props}
                        />
                    </div>
                ) : (
                    <div className="relative">
                        {icon && (
                            <div className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 text-muted">
                                {icon}
                            </div>
                        )}
                        <input
                            ref={ref}
                            id={id}
                            type={inputType}
                            required={required}
                            aria-invalid={error ? true : undefined}
                            aria-describedby={describedBy}
                            className={`field cut-sm ${icon ? "pl-11" : ""} ${isPassword ? 'pr-12' : ''} ${className}`}
                            placeholder={placeholder}
                            disabled={disabled}
                            {...props}
                        />
                        {isPassword && (
                            <button
                                type="button"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute inset-y-0 right-1 my-auto inline-flex size-11 items-center justify-center rounded-input text-muted transition-[color,background-color] hover:text-ink focus-visible:outline-2 focus-visible:outline-focus cursor-pointer"
                                onClick={() => setShowPassword(!showPassword)}
                                disabled={disabled}
                            >
                                {showPassword ? (
                                    <EyeOff className="size-[18px]" strokeWidth={1.5} />
                                ) : (
                                    <Eye className="size-[18px]" strokeWidth={1.5} />
                                )}
                            </button>
                        )}
                    </div>
                )}
                {hint && !error && <p id={hintId} className="text-sm text-muted">{hint}</p>}
                {error && <p id={errorId} className="text-sm text-error">{error}</p>}
            </div>
        );
    }
);

CustomTextField.displayName = 'CustomTextField';

export default CustomTextField;
