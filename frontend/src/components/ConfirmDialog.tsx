import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from './Common';

interface ConfirmDialogProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning';
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    title,
    message,
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler',
    variant = 'danger',
    onConfirm,
    onCancel
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={onCancel}
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="relative bg-[#1A1D23] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl"
                    >
                        <button
                            onClick={onCancel}
                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex items-center gap-4 mb-6">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                                variant === 'danger' ? 'bg-red-500/10 border border-red-500/20' : 'bg-amber-500/10 border border-amber-500/20'
                            }`}>
                                <AlertTriangle className={variant === 'danger' ? 'text-red-400' : 'text-amber-400'} size={28} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white tracking-tight">{title}</h3>
                                <p className="text-sm text-slate-400 mt-1">{message}</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button variant="secondary" className="flex-1" onClick={onCancel}>
                                {cancelLabel}
                            </Button>
                            <button
                                onClick={onConfirm}
                                className={`flex-1 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
                                    variant === 'danger'
                                        ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20'
                                        : 'bg-amber-500 hover:bg-amber-600 text-black shadow-lg shadow-amber-500/20'
                                }`}
                            >
                                {confirmLabel}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmDialog;
