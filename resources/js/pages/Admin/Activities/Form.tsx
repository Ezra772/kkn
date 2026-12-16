import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Save, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { Activity, ActivityStatus, Category } from '../../../types';

interface ActivityFormProps {
    categories: Category[];
    activity: Activity | null;
}

export default function Form({ categories, activity }: ActivityFormProps) {
    const isEdit = activity !== null;
    const [previewUrl, setPreviewUrl] = useState<string | null>(activity?.cover_url ?? null);

    const { data, setData, post, processing, errors } = useForm<{
        _method?: 'put';
        title: string;
        category_id: string;
        excerpt: string;
        content: string;
        event_date: string;
        status: ActivityStatus;
        cover_image: File | null;
        remove_cover: boolean;
    }>({
        ...(isEdit ? { _method: 'put' } : {}),
        title: activity?.title ?? '',
        category_id: activity ? String(activity.category_id) : String(categories[0]?.id ?? ''),
        excerpt: activity?.excerpt ?? '',
        content: activity?.content ?? '',
        event_date: activity?.event_date ?? new Date().toISOString().slice(0, 10),
        status: activity?.status ?? 'published',
        cover_image: null,
        remove_cover: false,
    });

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        setData('cover_image', file);
        setData('remove_cover', false);

        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleClearCover = () => {
        setData('cover_image', null);
        setData('remove_cover', true);
        setPreviewUrl(null);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (isEdit && activity) {
            post(`/kkn/admin/activities/${activity.id}`, {
                forceFormData: true,
            });
        } else {
            post('/kkn/admin/activities', {
                forceFormData: true,
            });
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Kegiatan KKN' : 'Tambah Kegiatan KKN'}>
            <div className="mb-6">
                <Link
                    href="/kkn/admin/activities"
                    className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-stone-900 hover:text-slate-900"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Kembali ke Daftar Kegiatan</span>
                </Link>
            </div>

            <form
                onSubmit={submit}
                className="space-y-6 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8"
            >
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="md:col-span-2">
                        <label
                            htmlFor="title"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Judul Kegiatan
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Contoh: Pelatihan Pembuatan Komposter Warga Dusun I"
                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                        />
                        {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
                    </div>

                    <div>
                        <label
                            htmlFor="category_id"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Kategori Program
                        </label>
                        <select
                            id="category_id"
                            value={data.category_id}
                            onChange={(e) => setData('category_id', e.target.value)}
                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                        >
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        {errors.category_id && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{errors.category_id}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="event_date"
                                className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                            >
                                Tanggal Pelaksanaan
                            </label>
                            <input
                                id="event_date"
                                type="date"
                                value={data.event_date}
                                onChange={(e) => setData('event_date', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                            />
                            {errors.event_date && (
                                <p className="mt-1 text-xs font-medium text-rose-600">{errors.event_date}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="status"
                                className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                            >
                                Status Publikasi
                            </label>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value as ActivityStatus)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                            >
                                <option value="published">Published (Publik)</option>
                                <option value="draft">Draft (Sementara)</option>
                            </select>
                            {errors.status && <p className="mt-1 text-xs font-medium text-rose-600">{errors.status}</p>}
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <label
                            htmlFor="excerpt"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Ringkasan Singkat (Excerpt)
                        </label>
                        <textarea
                            id="excerpt"
                            rows={2}
                            value={data.excerpt}
                            onChange={(e) => setData('excerpt', e.target.value)}
                            placeholder="Ringkasan 1-2 kalimat yang tampil pada kartu kegiatan..."
                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                        />
                        {errors.excerpt && <p className="mt-1 text-xs font-medium text-rose-600">{errors.excerpt}</p>}
                    </div>

                    <div className="md:col-span-2">
                        <label
                            htmlFor="content"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Narasi / Dokumentasi Lengkap
                        </label>
                        <textarea
                            id="content"
                            rows={8}
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                            placeholder="Tuliskan latar belakang, jalannya kegiatan, jumlah peserta, serta hasil yang dicapai..."
                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                        />
                        {errors.content && <p className="mt-1 text-xs font-medium text-rose-600">{errors.content}</p>}
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Foto Sampul (Cover Image)
                        </label>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Format JPG, PNG, GIF, atau WebP (maks. 5 MB). Gambar otomatis dioptimasi ke WebP di latar
                            belakang.
                        </p>

                        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
                            {previewUrl && (
                                <div className="relative w-full max-w-xs overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                                    <img
                                        src={previewUrl}
                                        alt="Pratinjau sampul"
                                        className="aspect-16/10 w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleClearCover}
                                        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-stone-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm hover:bg-rose-600"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Hapus</span>
                                    </button>
                                </div>
                            )}

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 px-6 py-7 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40 sm:flex-1">
                                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 text-white">
                                    <ImagePlus className="h-5 w-5" />
                                </span>
                                <span className="mt-3 text-xs font-bold text-slate-700">
                                    {data.cover_image ? data.cover_image.name : 'Pilih atau ganti foto sampul'}
                                </span>
                                <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                            </label>
                        </div>

                        {errors.cover_image && (
                            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.cover_image}</p>
                        )}
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
                    <Link
                        href="/kkn/admin/activities"
                        className="inline-flex items-center justify-center rounded-full border border-stone-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-50"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        <Save className="h-4 w-4" />
                        <span>{processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Kegiatan'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
