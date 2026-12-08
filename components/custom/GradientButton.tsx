
import { Button } from '../ui/button'


interface GradientButtonProps {
    text: string,
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
}

/** Kept under its old name; it now draws the primary cobalt key. */
export default function GradientButton({ text, onClick, className, disabled }: GradientButtonProps) {
    return (
        <Button
            className={`key key--primary ${className ?? ''}`}
            onClick={onClick}
            disabled={disabled}
        >
            {text}
        </Button>
    )
}
