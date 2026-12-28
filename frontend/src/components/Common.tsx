import React, { useId } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    className,
    variant = 'primary',
    isLoading,
    ...props
}) => {
    const variants = {
        primary: 'btn-rivulis',
        secondary: 'btn-ghost',
        outline: 'bg-transparent border-2 border-white/5 text-slate-400 hover:border-[#00DDAA] hover:text-[#00DDAA]',
        danger: 'bg-red-500/10 text-red-400 border border-red-500/10 hover:bg-red-500 hover:text-white'
    };

    return (
        <button
            className={cn(
                'premium-button disabled:opacity-50 disabled:pointer-events-none',
                variants[variant],
                className
            )}
            disabled={isLoading}
            {...props}
        >
            {isLoading ? (
                <div className="flex gap-1 items-center">
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" />
                </div>
            ) : children}
        </button>
    );
};

export const Card: React.FC<{ children: React.ReactNode, className?: string } & React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
    <div className={cn('premium-card p-6 rounded-[2rem]', className)} {...props}>
        {children}
    </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string, error?: string, icon?: React.ReactNode }> = ({
    label,
    error,
    className,
    icon,
    id,
    ...props
}) => {
    // Relie le libellé au champ : un clic sur le libellé active le champ, et les lecteurs d'écran l'annoncent.
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
    <div className="space-y-2 w-full group">
        {label && <label htmlFor={inputId} className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em] ml-1 group-focus-within:text-[#00DDAA] transition-colors">{label}</label>}
        <div className="relative">
            {icon && (
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#00DDAA] transition-colors">
                    {icon}
                </div>
            )}
            <input
                id={inputId}
                className={cn(
                    'premium-input',
                    icon && 'pl-11',
                    error && 'border-red-500/50 focus:ring-red-500/30 focus:border-red-500',
                    className
                )}
                {...props}
            />
        </div>
        {error && <p className="text-[10px] font-bold text-red-500 ml-1 uppercase tracking-wider">{error}</p>}
    </div>
    );
};
