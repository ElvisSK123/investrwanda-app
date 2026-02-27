import * as React from 'react';

interface LogoProps {
    className?: string;
    variant?: 'light' | 'dark';
    onClick?: () => void;
    hideText?: boolean;
    hideIcon?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', variant = 'dark', onClick, hideText = false, hideIcon = false }) => {
    const isDark = variant === 'dark';
    const textColor = isDark ? 'text-slate-950' : 'text-white';
    const boxColor = isDark ? 'bg-slate-950' : 'bg-white';
    const boxTextColor = isDark ? 'text-white' : 'text-slate-950';
    const hoverColor = 'text-blue-600';
    const boxHoverColor = 'bg-blue-600';

    if (hideIcon && hideText) return null;

    return (
        <div
            className={`flex items-center space-x-2.5 cursor-pointer group shrink-0 ${className}`}
            onClick={onClick}
        >
            {!hideIcon && (
                <div className={`w-9 h-9 sm:w-11 sm:h-11 ${boxColor} rounded-xl flex items-center justify-center shadow-xl group-hover:${boxHoverColor} transition-all duration-300 transform group-hover:scale-105`}>
                    <span className={`${boxTextColor} font-black text-lg sm:text-xl group-hover:text-white transition-colors`}>R</span>
                </div>
            )}
            {!hideText && (
                <span className={`text-lg sm:text-2xl font-black tracking-tighter ${textColor} group-hover:${hoverColor} transition-colors`}>
                    InvestRwanda
                </span>
            )}
        </div>
    );
};

export default Logo;
