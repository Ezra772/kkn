import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Camera,
    ClipboardCheck,
    Clock,
    Compass,
    Expand,
    MapPin,
} from 'lucide-react';
import { useState } from 'react';

import { Lightbox } from '../components/Lightbox';
import PublicLayout from '../layouts/PublicLayout';
import { formatIndonesianDate, type Activity, type GalleryItem, type SiteInfo } from '../types';

interface HomeProps {
    siteInfo: SiteInfo;
    stats: {
        programsCount: number;
        activitiesCount: number;
        galleriesCount: number;
    };
    recentActivities: Activity[];
    featuredGalleries: GalleryItem[];
}

export default function Home({ siteInfo, stats, recentActivities, featuredGalleries }: HomeProps) {
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    const bentoActivities = recentActivities.slice(0, 4);
    const mainPhoto = featuredGalleries[0];
    const thumbPhotos = featuredGalleries.slice(1, 3);

    return (
        <PublicLayout transparentHeader>
            {/* Full-Bleed Atmospheric Hero */}
            <section className="relative flex min-h-[540px] flex-col justify-end overflow-hidden bg-stone-900 sm:min-h-[620px] lg:min-h-[680px]">
                <img
                    src="/kkn/images/kkn/hero-desa.jpg"
                    alt={siteInfo.village_name}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/45 to-stone-950/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-stone-950/55" />

                <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-10 sm:px-6 sm:pt-36 sm:pb-14 lg:px-8">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md sm:px-4 sm:py-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                            <span>{siteInfo.village_name}</span>
                        </span>

                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-5xl sm:leading-[1.08] lg:text-6xl">
                            {siteInfo.kkn_name}
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-200 sm:mt-4 sm:text-base">
                            {siteInfo.about_theme}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
                            <Link
                                href="/kkn/kegiatan"
                                prefetch
                                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-5 py-3 text-xs font-bold tracking-wider text-slate-900 uppercase shadow-lg transition hover:bg-emerald-50 sm:px-6"
                            >
                                <span>Jelajahi Kegiatan</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/kkn/galeri"
                                prefetch
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md transition hover:bg-white/20"
                            >
                                <span>Galeri Foto</span>
                            </Link>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col justify-between gap-6 border-t border-white/15 pt-5 sm:mt-14 sm:flex-row sm:items-end sm:pt-6">
                        <div className="grid gap-5 sm:grid-cols-2 sm:gap-10">
                            <div className="flex items-start gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md">
                                    <Clock className="h-4 w-4" />
                                </span>
                                <div className="text-xs leading-relaxed text-stone-200">
                                    <div className="font-semibold text-white">Periode Pelaksanaan</div>
                                    <div>{siteInfo.period}</div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md">
                                    <Compass className="h-4 w-4" />
                                </span>
                                <div className="text-xs leading-relaxed text-stone-200">
                                    <div className="font-semibold text-white">Dosen Pembimbing</div>
                                    <div>{siteInfo.dpl_name}</div>
                                </div>
                            </div>
                        </div>

                        <div className="hidden items-center gap-2 text-[10px] font-semibold tracking-[0.25em] text-white/75 uppercase sm:flex">
                            <span>Scroll</span>
                            <span className="h-px w-8 bg-white/50" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Asymmetric 4-Card Bento Showcase */}
            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
                                Sorotan Program
                            </span>
                            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                Kegiatan Terbaru
                            </h2>
                        </div>
                        <Link
                            href="/kkn/kegiatan"
                            prefetch
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-emerald-600"
                        >
                            <span>Lihat Semua Kegiatan</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {bentoActivities.length > 0 ? (
                        <div className="grid gap-5 lg:grid-cols-12">
                            {bentoActivities[0] && (
                                <BentoActivityCard
                                    activity={bentoActivities[0]}
                                    className="min-h-[260px] sm:min-h-[340px] lg:col-span-5 lg:min-h-[480px]"
                                />
                            )}

                            {bentoActivities.length > 1 && (
                                <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                                    {bentoActivities[1] && (
                                        <BentoActivityCard activity={bentoActivities[1]} className="min-h-[220px]" />
                                    )}
                                    {bentoActivities[2] && (
                                        <BentoActivityCard activity={bentoActivities[2]} className="min-h-[220px]" />
                                    )}
                                    {bentoActivities[3] && (
                                        <BentoActivityCard
                                            activity={bentoActivities[3]}
                                            className="min-h-[235px] sm:col-span-2"
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-600">
                            Belum ada kegiatan yang dipublikasikan.
                        </div>
                    )}
                </div>
            </section>

            {/* Split Experience + Gallery Preview Section */}
            <section className="bg-white pt-4 pb-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-5">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl sm:leading-tight">
                                Pengabdian Nyata Bersama Warga Desa
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                                {siteInfo.hero_description}
                            </p>

                            <div className="mt-8 space-y-5">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <ClipboardCheck className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-base font-bold text-slate-900">
                                            {stats.programsCount} Program Kerja Terencana
                                        </div>
                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                            Dirancang bersama perangkat desa untuk menjawab kebutuhan pendidikan,
                                            ekonomi, dan lingkungan.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <CalendarDays className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-base font-bold text-slate-900">
                                            {stats.activitiesCount} Kegiatan Terlaksana
                                        </div>
                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                            Seluruh rangkaian kegiatan terdokumentasi rapi dan dapat diakses terbuka
                                            oleh masyarakat.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <Camera className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-base font-bold text-slate-900">
                                            {stats.galleriesCount} Foto Kebersamaan
                                        </div>
                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                            Arsip momen gotong royong mahasiswa KKN dan warga desa dari awal hingga
                                            akhir periode.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                <Link
                                    href="/kkn/galeri"
                                    prefetch
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-slate-800 uppercase transition hover:border-emerald-600 hover:text-emerald-700"
                                >
                                    <span>Lihat Semua Foto</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <div className="relative overflow-hidden rounded-2xl bg-slate-100 p-0 shadow-md sm:p-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (featuredGalleries.length > 0) setLightboxIndex(0);
                                    }}
                                    className="group relative block aspect-4/3 w-full overflow-hidden text-left"
                                >
                                    <img
                                        src={mainPhoto?.image_url ?? '/kkn/images/kkn/pengabdian-main.jpg'}
                                        alt={mainPhoto?.caption ?? 'Dokumentasi pengabdian KKN'}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                                </button>

                                {thumbPhotos.length > 0 && (
                                    <div className="grid grid-cols-2 gap-3 bg-white p-3 sm:absolute sm:inset-x-6 sm:bottom-6 sm:gap-4 sm:bg-transparent sm:p-0">
                                        {thumbPhotos.map((photo, idx) => (
                                            <button
                                                key={photo.id}
                                                type="button"
                                                onClick={() => setLightboxIndex(idx + 1)}
                                                className="group relative aspect-16/10 overflow-hidden rounded-xl border-2 border-white/90 bg-slate-900 shadow-md sm:shadow-lg"
                                            >
                                                <img
                                                    src={photo.image_url}
                                                    alt={photo.caption}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/20 transition group-hover:bg-slate-950/35">
                                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow sm:h-9 sm:w-9">
                                                        <Expand className="h-4 w-4" />
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Dark Editorial Contrast Section */}
            <section className="border-b border-white/10 bg-[#141210] py-16 text-white sm:py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-8 lg:grid-cols-12">
                        <div className="lg:col-span-6">
                            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl sm:leading-tight">
                                Kenali Lebih Dekat Desa &amp; Tim Pengabdian Kami
                            </h2>
                        </div>
                        <div className="lg:col-span-6">
                            <p className="line-clamp-3 text-sm leading-relaxed text-stone-300 sm:text-base">
                                {siteInfo.about_village_profile}
                            </p>
                            <div className="mt-6">
                                <Link
                                    href="/kkn/tentang"
                                    prefetch
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold tracking-wider text-slate-900 uppercase transition hover:bg-emerald-50"
                                >
                                    <span>Pelajari Lebih Lanjut</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Lightbox
                items={featuredGalleries}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onSelect={setLightboxIndex}
            />
        </PublicLayout>
    );
}

function BentoActivityCard({ activity, className }: { activity: Activity; className?: string }) {
    return (
        <Link
            href={`/kkn/kegiatan/${activity.slug}`}
            prefetch
            className={`group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-slate-900 shadow-sm ${className ?? ''}`}
        >
            {activity.cover_url ? (
                <img
                    src={activity.cover_url}
                    alt={activity.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
            ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-700 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent" />

            <div className="relative z-10 flex items-end justify-between gap-3 p-5 sm:p-6">
                <div className="min-w-0">
                    <h3 className="line-clamp-2 text-lg font-bold leading-snug text-white sm:text-xl">
                        {activity.title}
                    </h3>
                    <p className="mt-1 truncate text-xs font-medium text-stone-300">
                        {activity.category?.name ?? 'Program KKN'} • {formatIndonesianDate(activity.event_date)}
                    </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-sm transition group-hover:border-white group-hover:bg-white group-hover:text-slate-900">
                    <ArrowUpRight className="h-4 w-4" />
                </span>
            </div>
        </Link>
    );
}
