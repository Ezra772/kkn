import { ChevronLeft, ChevronRight, X, Calendar, FolderOpen } from 'lucide-react';
import { useEffect, useRef, type TouchEvent } from 'react';

import { formatIndonesianDate, type GalleryItem } from '../types';

interface LightboxProps {
    items: GalleryItem[];
    activeIndex: number | null;
    onClose: () => void;
    onSelect: (index: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onSelect }: LightboxProps) {
    const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
    const item = activeIndex !== null ? items[activeIndex] : null;
    const touchStartX = useRef<number | null>(null);

    useEffect(() => {
        if (!isOpen || activeIndex === null) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (event.key === 'ArrowLeft' && items.length > 1) {
                onSelect((activeIndex - 1 + items.length) % items.length);
            } else if (event.key === 'ArrowRight' && items.length > 1) {
                onSelect((activeIndex + 1) % items.length);
            }
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, activeIndex, items.length, onClose, onSelect]);

    if (!isOpen || !item || activeIndex === null) {
        return null;
    }

    const goPrev = () => onSelect((activeIndex - 1 + items.length) % items.length);
    const goNext = () => onSelect((activeIndex + 1) % items.length);

    const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
        touchStartX.current = event.changedTouches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        if (touchStartX.current === null || items.length <= 1) return;
        const deltaX = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(deltaX) < 40) return;
        if (deltaX > 0) {
            goPrev();
        } else {
            goNext();
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950/95 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Pratinjau foto galeri"
            onClick={onClose}
        >
            <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
                <div className="text-xs font-medium tracking-wide text-slate-300 sm:text-sm">
                    {activeIndex + 1} / {items.length}
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup galeri"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div
                className="relative flex min-h-0 flex-1 items-center justify-center py-3 sm:py-4"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {items.length > 1 && (
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Foto sebelumnya"
                        className="absolute left-1 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/75 text-white ring-1 ring-white/15 transition hover:bg-emerald-600 sm:left-2 sm:h-11 sm:w-11"
                    >
                        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                )}

                <img
                    src={item.image_url}
                    alt={item.caption}
                    className="max-h-[64vh] w-auto max-w-full rounded-xl object-contain shadow-2xl sm:max-h-[72vh]"
                />

                {items.length > 1 && (
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Foto berikutnya"
                        className="absolute right-1 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/75 text-white ring-1 ring-white/15 transition hover:bg-emerald-600 sm:right-2 sm:h-11 sm:w-11"
                    >
                        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                )}
            </div>

            <div
                className="mx-auto w-full max-w-2xl rounded-2xl bg-white/10 px-4 py-3 text-white backdrop-blur-md sm:px-5 sm:py-4"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="line-clamp-3 text-sm font-medium leading-relaxed text-white sm:line-clamp-none sm:text-base">
                    {item.caption}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                    {item.album_name && (
                        <span className="inline-flex items-center gap-1.5">
                            <FolderOpen className="h-3.5 w-3.5 text-emerald-400" />
                            {item.album_name}
                        </span>
                    )}
                    {item.taken_date && (
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                            {formatIndonesianDate(item.taken_date)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
