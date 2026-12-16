import { router } from '@inertiajs/react';
import { BookOpen, Search, SlidersHorizontal, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { ActivityCard } from '../../components/ActivityCard';
import { Pagination } from '../../components/Pagination';
import PublicLayout from '../../layouts/PublicLayout';
import type { Activity, Category, Paginator } from '../../types';

interface ActivitiesIndexProps {
    activities: Paginator<Activity>;
    categories: Category[];
    filters: {
        q?: string | null;
        category?: string | null;
    };
}

export default function Index({ activities, categories, filters }: ActivitiesIndexProps) {
    const [search, setSearch] = useState(filters.q ?? '');
    const activeCategory = filters.category ?? '';

    const applyFilter = (nextQ: string, nextCategory: string) => {
        const params: Record<string, string> = {};
        if (nextQ.trim()) params.q = nextQ.trim();
        if (nextCategory) params.category = nextCategory;

        router.get('/kkn/kegiatan', params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (event: FormEvent) => {
        event.preventDefault();
        applyFilter(search, activeCategory);
    };

    return (
        <PublicLayout transparentHeader>
            {/* Editorial Banner Header */}
            <section className="relative flex min-h-[300px] flex-col justify-end overflow-hidden bg-stone-900 sm:min-h-[380px]">
                <img
                    src="/kkn/images/kkn/activity-lingkungan.jpg"
                    alt="Kegiatan KKN bersama warga"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-stone-950/55" />

                <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-8 sm:px-6 sm:pt-32 sm:pb-12 lg:px-8">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                        Program Kerja &amp; Pengabdian
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">Kegiatan KKN</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
                        Arsip lengkap pelaksanaan program kerja, penyuluhan, serta kolaborasi mahasiswa KKN bersama
                        masyarakat desa.
                    </p>
                </div>
            </section>

            {/* Filter & Search Bar */}
            <section className="border-b border-slate-200/80 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-sm">
                            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari judul kegiatan..."
                                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pr-20 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                            />
                            <button
                                type="submit"
                                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                            >
                                Cari
                            </button>
                        </form>

                        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                            <span className="mr-1 hidden shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-400 sm:inline-flex">
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                <span>Kategori:</span>
                            </span>
                            <button
                                type="button"
                                onClick={() => applyFilter(search, '')}
                                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                    activeCategory === ''
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                                }`}
                            >
                                Semua
                            </button>
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => applyFilter(search, category.slug)}
                                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                                        activeCategory === category.slug
                                            ? 'bg-slate-900 text-white shadow-sm'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
                                    }`}
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {(filters.q || filters.category) && (
                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span>Menampilkan {activities.total} kegiatan</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    applyFilter('', '');
                                }}
                                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 hover:bg-slate-200"
                            >
                                <X className="h-3 w-3" />
                                <span>Reset filter</span>
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Activities Grid */}
            <section className="bg-slate-50/60 py-12 sm:py-16">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    {activities.data.length > 0 ? (
                        <>
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {activities.data.map((activity) => (
                                    <ActivityCard key={activity.id} activity={activity} />
                                ))}
                            </div>
                            <Pagination links={activities.links} />
                        </>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
                            <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
                            <p className="mt-3 text-base font-bold text-slate-800">Tidak ada kegiatan ditemukan</p>
                            <p className="mt-1 text-sm text-slate-500">
                                Coba ubah kata kunci pencarian atau pilih kategori lainnya.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
