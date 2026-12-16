import { ChevronLeft, ChevronRight, X, Calendar, FolderOpen } from 'lucide-react';
import { useEffect } from 'react';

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

    return (
        <div
            className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950/95 p-4 backdrop-blur-sm sm:p-6"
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
                className="relative flex min-h-0 flex-1 items-center justify-center py-4"
                onClick={(e) => e.stopPropagation()}
            >
                {items.length > 1 && (
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Foto sebelumnya"
                        className="absolute left-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/70 text-white ring-1 ring-white/15 transition hover:bg-emerald-600 sm:left-2"
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </button>
                )}

                <img
                    src={item.image_url}
                    alt={item.caption}
                    className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                />

                {items.length > 1 && (
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Foto berikutnya"
                        className="absolute right-0 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/70 text-white ring-1 ring-white/15 transition hover:bg-emerald-600 sm:right-2"
                    >
                        <ChevronRight className="h-6 w-6" />
                    </button>
                )}
            </div>

            <div
                className="mx-auto w-full max-w-2xl rounded-2xl bg-white/10 px-5 py-4 text-white backdrop-blur-md"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="text-sm font-medium leading-relaxed text-white sm:text-base">{item.caption}</p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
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
