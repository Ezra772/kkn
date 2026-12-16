import { Link, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Pagination } from '../../../components/Pagination';
import AdminLayout from '../../../layouts/AdminLayout';
import {
    formatIndonesianDate,
    type Activity,
    type ActivityStatus,
    type Category,
    type Paginator,
} from '../../../types';

interface AdminActivitiesIndexProps {
    activities: Paginator<Activity>;
    categories: Category[];
    filters: {
        q?: string | null;
        status?: ActivityStatus | null;
        category_id?: number | null;
    };
}

export default function Index({ activities, categories, filters }: AdminActivitiesIndexProps) {
    const [search, setSearch] = useState(filters.q ?? '');
    const statusFilter = filters.status ?? '';
    const categoryFilter = filters.category_id ? String(filters.category_id) : '';

    const applyFilter = (nextQ: string, nextStatus: string, nextCat: string) => {
        const params: Record<string, string> = {};
        if (nextQ.trim()) params.q = nextQ.trim();
        if (nextStatus) params.status = nextStatus;
        if (nextCat) params.category_id = nextCat;

        router.get('/kkn/admin/activities', params, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        applyFilter(search, statusFilter, categoryFilter);
    };

    const handleDelete = (activity: Activity) => {
        if (!window.confirm(`Hapus kegiatan "${activity.title}"?`)) return;
        router.delete(`/kkn/admin/activities/${activity.id}`);
    };

    return (
        <AdminLayout title="Manajemen Kegiatan">
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <form
                    onSubmit={handleSearch}
                    className="grid flex-1 grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center"
                >
                    <div className="relative flex-1 sm:min-w-[200px]">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul kegiatan..."
                            className="w-full rounded-full border border-stone-200 bg-stone-50 py-2 pr-4 pl-10 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                        <select
                            value={statusFilter}
                            onChange={(e) => applyFilter(search, e.target.value, categoryFilter)}
                            aria-label="Filter status"
                            className="w-full rounded-full border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-600 focus:bg-white focus:outline-none sm:w-auto sm:px-4"
                        >
                            <option value="">Semua Status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>

                        <select
                            value={categoryFilter}
                            onChange={(e) => applyFilter(search, statusFilter, e.target.value)}
                            aria-label="Filter kategori"
                            className="w-full rounded-full border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-600 focus:bg-white focus:outline-none sm:w-auto sm:px-4"
                        >
                            <option value="">Semua Kategori</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 sm:w-auto"
                    >
                        Filter
                    </button>
                </form>

                <Link
                    href="/kkn/admin/activities/create"
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 lg:w-auto"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Kegiatan</span>
                </Link>
            </div>

            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {activities.data.map((activity) => (
                    <div key={activity.id} className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
                        <div className="flex items-start gap-3">
                            {activity.cover_url ? (
                                <img
                                    src={activity.cover_url}
                                    alt={activity.title}
                                    className="h-14 w-18 shrink-0 rounded-xl border border-stone-200 object-cover"
                                />
                            ) : (
                                <div className="flex h-14 w-18 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[10px] font-medium text-stone-400">
                                    No Cover
                                </div>
                            )}
                            <div className="min-w-0 flex-1">
                                <div className="line-clamp-2 text-sm font-bold text-slate-900">{activity.title}</div>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                    <span className="font-semibold text-emerald-700">
                                        {activity.category?.name ?? '-'}
                                    </span>
                                    <span>•</span>
                                    <span>{formatIndonesianDate(activity.event_date)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3">
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
                                    activity.status === 'published'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700'
                                }`}
                            >
                                {activity.status === 'published' ? 'Published' : 'Draft'}
                            </span>

                            <div className="flex items-center gap-1">
                                {activity.status === 'published' && (
                                    <Link
                                        href={`/kkn/kegiatan/${activity.slug}`}
                                        title="Lihat di publik"
                                        className="rounded-full p-2 text-slate-500 transition hover:bg-stone-100 hover:text-emerald-700"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </Link>
                                )}
                                <Link
                                    href={`/kkn/admin/activities/${activity.id}/edit`}
                                    title="Edit kegiatan"
                                    className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                >
                                    <Pencil className="h-4 w-4" />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(activity)}
                                    title="Hapus kegiatan"
                                    className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {activities.data.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-slate-500">
                        Belum ada data kegiatan yang cocok dengan filter.
                    </div>
                )}
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3.5">Kegiatan</th>
                                <th className="px-4 py-3.5">Kategori</th>
                                <th className="px-4 py-3.5">Tanggal</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {activities.data.map((activity) => (
                                <tr key={activity.id} className="transition hover:bg-stone-50/60">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3.5">
                                            {activity.cover_url ? (
                                                <img
                                                    src={activity.cover_url}
                                                    alt={activity.title}
                                                    className="h-12 w-16 shrink-0 rounded-xl border border-stone-200 object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[10px] font-medium text-stone-400">
                                                    No Cover
                                                </div>
                                            )}
                                            <div className="min-w-0 max-w-xs">
                                                <div className="truncate font-bold text-slate-900">
                                                    {activity.title}
                                                </div>
                                                <div className="truncate text-xs text-slate-500">
                                                    {activity.excerpt}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-xs font-semibold text-slate-600">
                                        {activity.category?.name ?? '-'}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-500">
                                        {formatIndonesianDate(activity.event_date)}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
                                                activity.status === 'published'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            {activity.status === 'published' ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1.5">
                                            {activity.status === 'published' && (
                                                <Link
                                                    href={`/kkn/kegiatan/${activity.slug}`}
                                                    title="Lihat di publik"
                                                    className="rounded-full p-2 text-slate-500 transition hover:bg-stone-100 hover:text-emerald-700"
                                                >
                                                    <ExternalLink className="h-4 w-4" />
                                                </Link>
                                            )}
                                            <Link
                                                href={`/kkn/admin/activities/${activity.id}/edit`}
                                                title="Edit kegiatan"
                                                className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(activity)}
                                                title="Hapus kegiatan"
                                                className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {activities.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                                        Belum ada data kegiatan yang cocok dengan filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={activities.links} />
        </AdminLayout>
    );
}
