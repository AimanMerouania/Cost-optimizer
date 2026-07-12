import React from 'react';
import { clsx } from 'clsx';

interface SkeletonProps {
    className?: string;
    count?: number;
    style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, count = 1, style }) => (
    <>
        {Array.from({ length: count }).map((_, i) => (
            <div
                key={i}
                className={clsx(
                    "animate-pulse bg-gradient-to-r from-white/[0.03] via-white/[0.08] to-white/[0.03] bg-[length:200%_100%] animate-shimmer rounded-xl",
                    className
                )}
                style={style}
            />
        ))}
    </>
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
    <div className={clsx("bg-[#1A1D23]/50 border border-white/5 rounded-3xl p-6 space-y-4", className)}>
        <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-2 w-16" />
            </div>
        </div>
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-2 w-full" />
    </div>
);

export const SkeletonTable: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 4 }) => (
    <div className="bg-[#1A1D23]/50 border border-white/5 rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex gap-4 p-5 border-b border-white/5">
            {Array.from({ length: cols }).map((_, i) => (
                <Skeleton key={i} className="h-3 flex-1" />
            ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, row) => (
            <div key={row} className="flex gap-4 p-5 border-b border-white/[0.02]">
                {Array.from({ length: cols }).map((_, col) => (
                    <Skeleton key={col} className="h-4 flex-1" />
                ))}
            </div>
        ))}
    </div>
);

export const SkeletonChart: React.FC<{ className?: string }> = ({ className }) => (
    <div className={clsx("bg-[#1A1D23]/50 border border-white/5 rounded-3xl p-6 space-y-4", className)}>
        <div className="flex justify-between items-center">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex items-end gap-2 h-48 pt-4">
            {[40, 65, 45, 80, 55, 70, 90, 60, 75, 50, 85, 65].map((h, i) => (
                <Skeleton key={i} className="flex-1 rounded-t-lg" style={{ height: `${h}%` }} />
            ))}
        </div>
    </div>
);

export const PageSkeleton: React.FC = () => (
    <div className="space-y-8 animate-fade-in">
        <div className="flex justify-between items-end">
            <div className="space-y-3">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-3 w-96" />
            </div>
            <div className="flex gap-3">
                <Skeleton className="h-10 w-28 rounded-2xl" />
                <Skeleton className="h-10 w-36 rounded-2xl" />
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
        </div>
        <SkeletonTable rows={6} cols={5} />
    </div>
);

export default Skeleton;
