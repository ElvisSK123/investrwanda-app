import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export type ConfirmModalType = 'info' | 'success' | 'warning' | 'danger';

export interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    type?: ConfirmModalType;
    isLoading?: boolean;
    positionRect?: DOMRect | null;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'warning',
    isLoading = false,
    positionRect = null
}) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const [style, setStyle] = useState<React.CSSProperties>({});

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    useLayoutEffect(() => {
        if (isOpen && positionRect && modalRef.current) {
            const rect = modalRef.current.getBoundingClientRect();
            const padding = 16;
            let top = positionRect.bottom + 12;
            let left = positionRect.right - rect.width; // align right edge

            if (left < padding) left = positionRect.left;
            if (left + rect.width > window.innerWidth - padding) {
                left = window.innerWidth - rect.width - padding;
            }
            if (top + rect.height > window.innerHeight - padding) {
                top = positionRect.top - rect.height - 12;
                if (top < padding) top = padding;
            }

            setStyle({
                position: 'fixed',
                top: top,
                left: left,
                margin: 0
            });
        } else {
            setStyle({});
        }
    }, [isOpen, positionRect]);

    if (!isOpen) return null;

    const getTypeStyles = () => {
        if (type === 'danger') {
            return {
                confirmBtn: 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-red-500/25 focus:ring-red-500'
            };
        }

        return {
            confirmBtn: 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-blue-500/25 focus:ring-blue-500'
        };
    };

    const styles = getTypeStyles();

    return createPortal(
        <div className={`fixed inset-0 z-[999] p-4 ${positionRect ? 'pointer-events-none' : 'flex items-center justify-center'}`}>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity pointer-events-auto"
                onClick={!isLoading ? onClose : undefined}
            />

            {/* Modal Content */}
            <div
                ref={modalRef}
                style={style}
                className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200 pointer-events-auto ${positionRect ? 'fixed' : ''}`}
            >
                <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-900 leading-none tracking-tight mb-3">
                                {title}
                            </h3>
                            <div className="text-sm font-medium text-slate-500 leading-relaxed">
                                {message}
                            </div>
                        </div>

                        <button
                            onClick={!isLoading ? onClose : undefined}
                            className="p-1 -mr-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200 bg-slate-100 transition-colors disabled:opacity-50"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all focus:ring-4 disabled:opacity-50 flex items-center justify-center min-w-[100px] ${styles.confirmBtn}`}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};
