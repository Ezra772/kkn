import { router } from '@inertiajs/react';
import { Calendar, Camera, Expand, FolderOpen } from 'lucide-react';
import { useState } from 'react';

import { Lightbox } from '../../components/Lightbox';
import PublicLayout from '../../layouts/PublicLayout';
import { formatIndonesianDate, type GalleryItem } from '../../types';

interface GalleriesIndexProps {
    galleries: GalleryItem[];
    albums: string[];
    filters: {
        album?: string | null;
    };
}

export default function Index({ galleries, albums, filters }: GalleriesIndexProps) {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const activeAlbum = filters.album ?? '';

    const selectAlbum = (album: string) => {
        router.get('/kkn/galeri', album ? { album } : {}, { preserveState: true, replace: true });
    };

    return (
        <PublicLayout transparentHeader>
            {/* Editorial Banner Header */}
            <section className="relative flex min-h-[300px] flex-col justify-end overflow-hidden bg-stone-900 sm:min-h-[380px]">
                <img
                    src="/kkn/images/kkn/pengabdian-main.jpg"
                    alt="Galeri Kebersamaan KKN"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-stone-950/55" />

                <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-8 sm:px-6 sm:pt-32 sm:pb-12 lg:px-8">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                        <Camera className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Arsip Dokumentasi Visual</span>
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                        Galeri Kebersamaan
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
                        Kumpulan momen hangat mahasiswa KKN bersama masyarakat, perangkat desa, dan anak-anak selama
                        masa pengabdian.
                    </p>
                </div>
            </section>

            {/* Album Filter Pills */}
            <section className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5 lg:px-8">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                        <button
                            type="button"
                            onClick={() => selectAlbum('')}
                            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                activeAlbum === ''
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                            }`}
                        >
                            Semua Album
                        </button>
                        {albums.map((album) => (
                            <button
                                key={album}
                                type="button"
                                onClick={() => selectAlbum(album)}
                                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                    activeAlbum === album
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                                }`}
                            >
                                {album}
                            </button>
                        ))}
                    </div>

                    <span className="shrink-0 text-xs font-medium text-slate-500">
                        {galleries.length} foto terdokumentasi
                    </span>
                </div>
            </section>

            {/* Editorial Masonry Gallery */}
            <section className="bg-slate-50/60 py-12 sm:py-16">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    {galleries.length > 0 ? (
                        <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
                            {galleries.map((item, idx) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setLightboxIndex(idx)}
                                    className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-stone-900 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                                >
                                    <div className="relative overflow-hidden">
                                        <img
                                            src={item.image_url}
                                            alt={item.caption}
                                            loading="lazy"
                                            className="w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />

                                        <div className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white opacity-90 backdrop-blur-md transition group-hover:bg-white group-hover:text-slate-900">
                                            <Expand className="h-4 w-4" />
                                        </div>

                                        <div className="absolute inset-x-0 bottom-0 p-5">
                                            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-stone-200">
                                                {item.album_name && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-white backdrop-blur-sm">
                                                        <FolderOpen className="h-3 w-3 text-emerald-300" />
                                                        {item.album_name}
                                                    </span>
                                                )}
                                                {item.taken_date && (
                                                    <span className="inline-flex items-center gap-1 text-stone-300">
                                                        <Calendar className="h-3 w-3" />
                                                        {formatIndonesianDate(item.taken_date)}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                                                {item.caption}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
                            <Camera className="mx-auto h-8 w-8 text-slate-400" />
                            <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada foto pada album ini.</p>
                        </div>
                    )}
                </div>
            </section>

            <Lightbox
                items={galleries}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onSelect={setLightboxIndex}
            />
        </PublicLayout>
    );
}
