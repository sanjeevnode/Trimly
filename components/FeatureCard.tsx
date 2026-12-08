import { ReactNode } from 'react';

/**
 * One row of the home page's ledger: what Trimly does, in the body face, and
 * the fact behind it, set as a machine value. The old colour props (bgColor,
 * borderColor, titleColor, descriptionColor) carried literal colours and went
 * with the redesign; icon stays optional and is drawn inline when given.
 */
interface FeatureCardProps {
    icon?: ReactNode;
    title: string;
    description: string;
    value?: string;
    className?: string;
}

export default function FeatureCard({
    icon,
    title,
    description,
    value,
    className = ""
}: FeatureCardProps) {
    return (
        <div className={`grid grid-cols-1 gap-x-8 gap-y-2 border-b border-rule py-6 first:pt-0 sm:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,3fr)] sm:items-baseline ${className}`}>
            <h3 className="flex items-center gap-2 text-[length:var(--text-lg)] font-medium">
                {icon && <span className="text-muted" aria-hidden="true">{icon}</span>}
                {title}
            </h3>
            <p className="text-ink-2">{description}</p>
            {value && <p className="mono text-sm text-muted sm:text-right">{value}</p>}
        </div>
    );
}
