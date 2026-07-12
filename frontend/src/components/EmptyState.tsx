import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    message: string;
    action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, message, action }) => {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col items-center justify-center p-12 text-center bg-white/5 rounded-3xl border border-white/10 relative overflow-hidden group"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-[#00DDAA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="w-20 h-20 rounded-full bg-[#00DDAA]/10 flex items-center justify-center mb-6 relative">
                <div className="absolute inset-0 rounded-full border border-[#00DDAA]/20 animate-ping opacity-20" />
                <Icon className="w-10 h-10 text-[#00DDAA]" strokeWidth={1.5} />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2 tracking-tight">{title}</h3>
            <p className="text-slate-400 max-w-sm mb-6 font-medium leading-relaxed">{message}</p>
            
            {action && (
                <div className="relative z-10">
                    {action}
                </div>
            )}
        </motion.div>
    );
};
