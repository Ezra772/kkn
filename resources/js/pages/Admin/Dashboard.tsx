import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    FileEdit,
    Images,
    Plus,
    Settings,
    Star,
    Upload,
    Users,
} from 'lucide-react';

import AdminLayout from '../../layouts/AdminLayout';
import { formatIndonesianDate, type Activity, type GalleryItem } from '../../types';

interface DashboardProps {
    summary: {
        publishedActivities: number;
        draftActivities: number;
        totalActivities: number;
        totalGalleries: number;
        featuredGalleries: number;
        totalCategories: number;
    };
    recentActivities: Activity[];
    recentGalleries: GalleryItem[];
}

export default function Dashboard({ summary, recentActivities, recentGalleries }: DashboardProps) {
    return (
        <AdminLayout title="Dashboard Admin">
            {/* Dark Editorial Quick Actions Banner */}
            <div className="relative mb-8 overflow-hidden rounded-2xl bg-[#141210] p-6 text-white shadow-sm sm:p-8">
                <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div>
                        <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                            Ringkasan Konten
                        </span>
                        <h2 className="mt-3 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                            Kelola Dokumentasi &amp; Informasi KKN
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-stone-300 sm:text-sm">
                            Tambah laporan kegiatan baru, unggah album foto, atur kategori, atau kelola role admin.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap">
                        <Link
                            href="/kkn/admin/activities/create"
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-stone-950 shadow-sm transition hover:bg-emerald-50"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Tambah Kegiatan</span>
                        </Link>
                        <Link
                            href="/kkn/admin/galleries"
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        >
                            <Upload className="h-4 w-4 text-emerald-300" />
                            <span>Unggah Foto</span>
                        </Link>
                        <Link
                            href="/kkn/admin/users"
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        >
                            <Users className="h-4 w-4 text-emerald-300" />
                            <span>Pengguna &amp; Role</span>
                        </Link>
                        <Link
                            href="/kkn/admin/settings"
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                        >
                            <Settings className="h-4 w-4" />
                            <span>Pengaturan</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Kegiatan Published</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-white">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        </span>
                    </div>
                    <div className="mt-3 text-3xl font-extrabold text-slate-900">{summary.publishedActivities}</div>
                    <div className="mt-1 text-xs text-slate-500">Tampil di halaman publik</div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Kegiatan Draft</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-white">
                            <FileEdit className="h-4 w-4 text-amber-300" />
                        </span>
                    </div>
                    <div className="mt-3 text-3xl font-extrabold text-slate-900">{summary.draftActivities}</div>
                    <div className="mt-1 text-xs text-slate-500">Belum dipublikasikan</div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Total Foto Galeri</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-white">
                            <Images className="h-4 w-4 text-sky-300" />
                        </span>
                    </div>
                    <div className="mt-3 text-3xl font-extrabold text-slate-900">{summary.totalGalleries}</div>
                    <div className="mt-1 text-xs text-slate-500">Arsip dokumentasi visual</div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Foto Unggulan</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-white">
                            <Star className="h-4 w-4 text-emerald-400" />
                        </span>
                    </div>
                    <div className="mt-3 text-3xl font-extrabold text-slate-900">{summary.featuredGalleries}</div>
                    <div className="mt-1 text-xs text-slate-500">Diprioritaskan di beranda</div>
                </div>
            </div>

            {/* Recent Activities & Galleries */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs lg:col-span-7">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-white">
                                <CalendarDays className="h-4 w-4" />
                            </span>
                            <h3 className="text-base font-bold text-slate-900">Kegiatan Terakhir</h3>
                        </div>
                        <Link
                            href="/kkn/admin/activities"
                            className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-stone-900 hover:text-stone-900"
                        >
                            <span>Kelola Semua</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentActivities.length > 0 ? (
                        <div className="divide-y divide-stone-100">
                            {recentActivities.map((activity) => (
                                <div
                                    key={activity.id}
                                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        {activity.cover_url ? (
                                            <img
                                                src={activity.cover_url}
                                                alt={activity.title}
                                                className="h-11 w-14 shrink-0 rounded-xl border border-stone-200 object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[10px] font-medium text-stone-400">
                                                Foto
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <Link
                                                href={`/kkn/admin/activities/${activity.id}/edit`}
                                                className="block truncate text-sm font-bold text-slate-900 hover:text-emerald-700"
                                            >
                                                {activity.title}
                                            </Link>
                                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                <span>{activity.category?.name ?? 'Tanpa Kategori'}</span>
                                                <span>•</span>
                                                <span>{formatIndonesianDate(activity.event_date)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                                activity.status === 'published'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            {activity.status === 'published' ? 'Published' : 'Draft'}
                                        </span>
                                        <Link
                                            href={`/kkn/admin/activities/${activity.id}/edit`}
                                            aria-label={`Edit ${activity.title}`}
                                            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 text-slate-600 transition hover:bg-stone-900 hover:text-white"
                                        >
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-sm text-slate-500">Belum ada kegiatan yang dibuat.</p>
                    )}
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs lg:col-span-5">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-white">
                                <Images className="h-4 w-4" />
                            </span>
                            <h3 className="text-base font-bold text-slate-900">Foto Terbaru</h3>
                        </div>
                        <Link
                            href="/kkn/admin/galleries"
                            className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-stone-900 hover:text-stone-900"
                        >
                            <span>Kelola Galeri</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentGalleries.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2.5">
                            {recentGalleries.map((item) => (
                                <Link
                                    key={item.id}
                                    href="/kkn/admin/galleries"
                                    className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                                >
                                    <img
                                        src={item.image_url}
                                        alt={item.caption}
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-stone-950/0 transition group-hover:bg-stone-950/25" />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-sm text-slate-500">Belum ada foto di galeri.</p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
