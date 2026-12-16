import { router, useForm } from '@inertiajs/react';
import { Calendar, FolderOpen, Pencil, Star, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import AdminLayout from '../../../layouts/AdminLayout';
import { formatIndonesianDate, type GalleryItem } from '../../../types';

interface AdminGalleriesIndexProps {
    galleries: GalleryItem[];
    albums: string[];
    filters: {
        album?: string | null;
    };
}

export default function Index({ galleries, albums, filters }: AdminGalleriesIndexProps) {
    const [editing, setEditing] = useState<GalleryItem | null>(null);
    const activeAlbum = filters.album ?? '';

    const uploadForm = useForm<{
        photos: File[];
        caption: string;
        album_name: string;
        taken_date: string;
        is_featured: boolean;
    }>({
        photos: [],
        caption: '',
        album_name: '',
        taken_date: new Date().toISOString().slice(0, 10),
        is_featured: false,
    });

    const editForm = useForm<{
        caption: string;
        album_name: string;
        taken_date: string;
        is_featured: boolean;
    }>({
        caption: '',
        album_name: '',
        taken_date: '',
        is_featured: false,
    });

    const handleFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files ?? []);
        uploadForm.setData('photos', files);
    };

    const submitUpload = (event: FormEvent) => {
        event.preventDefault();
        uploadForm.post('/kkn/admin/galleries', {
            forceFormData: true,
            onSuccess: () => {
                uploadForm.reset('photos', 'caption');
            },
        });
    };

    const startEditing = (item: GalleryItem) => {
        setEditing(item);
        editForm.setData({
            caption: item.caption,
            album_name: item.album_name ?? '',
            taken_date: item.taken_date ?? '',
            is_featured: item.is_featured,
        });
    };

    const submitEdit = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        editForm.patch(`/kkn/admin/galleries/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const toggleFeatured = (item: GalleryItem) => {
        router.patch(`/kkn/admin/galleries/${item.id}`, { is_featured: !item.is_featured }, { preserveScroll: true });
    };

    const handleDelete = (item: GalleryItem) => {
        if (!window.confirm('Hapus foto ini dari galeri?')) return;
        router.delete(`/kkn/admin/galleries/${item.id}`, { preserveScroll: true });
    };

    const filterByAlbum = (album: string) => {
        router.get('/kkn/admin/galleries', album ? { album } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    return (
        <AdminLayout title="Manajemen Galeri Kebersamaan">
            {/* Multiple Upload Card */}
            <form
                onSubmit={submitUpload}
                className="mb-8 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs"
            >
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-white">
                        <Upload className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Unggah Foto Baru (Multi-Upload)</h2>
                        <p className="text-xs text-slate-500">
                            Pilih hingga 15 foto sekaligus. Foto otomatis dikompresi ke WebP di latar belakang.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="md:col-span-2 lg:col-span-4">
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 px-6 py-7 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 text-white">
                                <Upload className="h-5 w-5" />
                            </span>
                            <span className="mt-3 max-w-full break-words text-sm font-bold text-slate-800">
                                {uploadForm.data.photos.length > 0
                                    ? `${uploadForm.data.photos.length} foto dipilih (${uploadForm.data.photos.map((f) => f.name).join(', ')})`
                                    : 'Klik untuk memilih beberapa foto sekaligus'}
                            </span>
                            <span className="mt-1 text-xs text-slate-500">
                                JPG, PNG, GIF, WebP • Maks 8 MB per file
                            </span>
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFilesSelected}
                                className="sr-only"
                            />
                        </label>
                        {uploadForm.errors.photos && (
                            <p className="mt-1 text-xs font-medium text-rose-600">{uploadForm.errors.photos}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="caption"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Caption (Opsional)
                        </label>
                        <input
                            id="caption"
                            type="text"
                            value={uploadForm.data.caption}
                            onChange={(e) => uploadForm.setData('caption', e.target.value)}
                            placeholder="Kosongkan untuk pakai nama file"
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="album_name"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Album / Momen
                        </label>
                        <input
                            id="album_name"
                            type="text"
                            list="album-suggestions"
                            value={uploadForm.data.album_name}
                            onChange={(e) => uploadForm.setData('album_name', e.target.value)}
                            placeholder="Misal: Gotong Royong"
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        <datalist id="album-suggestions">
                            {albums.map((album) => (
                                <option key={album} value={album} />
                            ))}
                        </datalist>
                    </div>

                    <div>
                        <label
                            htmlFor="taken_date"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Tanggal Foto
                        </label>
                        <input
                            id="taken_date"
                            type="date"
                            value={uploadForm.data.taken_date}
                            onChange={(e) => uploadForm.setData('taken_date', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div className="flex flex-col justify-between gap-2 pt-2">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                            <input
                                type="checkbox"
                                checked={uploadForm.data.is_featured}
                                onChange={(e) => uploadForm.setData('is_featured', e.target.checked)}
                                className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-600"
                            />
                            <span>Tandai sebagai foto unggulan</span>
                        </label>

                        <button
                            type="submit"
                            disabled={uploadForm.processing || uploadForm.data.photos.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                            <Upload className="h-3.5 w-3.5" />
                            <span>{uploadForm.processing ? 'Mengunggah...' : 'Unggah ke Galeri'}</span>
                        </button>
                    </div>
                </div>
            </form>

            {/* Filter Album */}
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                <button
                    type="button"
                    onClick={() => filterByAlbum('')}
                    className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        activeAlbum === ''
                            ? 'bg-stone-900 text-white shadow-xs'
                            : 'border border-stone-200 bg-white text-slate-600 hover:border-stone-400'
                    }`}
                >
                    Semua ({galleries.length})
                </button>
                {albums.map((album) => (
                    <button
                        key={album}
                        type="button"
                        onClick={() => filterByAlbum(album)}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                            activeAlbum === album
                                ? 'bg-stone-900 text-white shadow-xs'
                                : 'border border-stone-200 bg-white text-slate-600 hover:border-stone-400'
                        }`}
                    >
                        {album}
                    </button>
                ))}
            </div>

            {/* Grid Foto */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {galleries.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs transition hover:shadow-md"
                    >
                        <div className="relative aspect-4/3 bg-stone-100">
                            <img
                                src={item.image_url}
                                alt={item.caption}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                            {item.is_featured && (
                                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-stone-950/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                                    <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                                    <span>Unggulan</span>
                                </span>
                            )}
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                            <p className="line-clamp-2 flex-1 text-sm font-semibold text-slate-800">{item.caption}</p>

                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                {item.album_name && (
                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                        <FolderOpen className="h-3.5 w-3.5" />
                                        {item.album_name}
                                    </span>
                                )}
                                {item.taken_date && (
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {formatIndonesianDate(item.taken_date)}
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                                <button
                                    type="button"
                                    onClick={() => toggleFeatured(item)}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                        item.is_featured
                                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                            : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                                    }`}
                                >
                                    <Star className={`h-3.5 w-3.5 ${item.is_featured ? 'fill-current' : ''}`} />
                                    <span>{item.is_featured ? 'Unggulan' : 'Jadikan Unggulan'}</span>
                                </button>

                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => startEditing(item)}
                                        title="Edit foto"
                                        className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(item)}
                                        title="Hapus foto"
                                        className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {galleries.length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-slate-500">
                    Belum ada foto dokumentasi pada album ini.
                </div>
            )}

            {/* Edit Modal */}
            {editing && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                >
                    <form
                        onSubmit={submitEdit}
                        className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">Edit Info Foto</h3>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-full p-1.5 text-slate-500 hover:bg-stone-100"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Caption
                            </label>
                            <input
                                type="text"
                                value={editForm.data.caption}
                                onChange={(e) => editForm.setData('caption', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {editForm.errors.caption && (
                                <p className="mt-1 text-xs text-rose-600">{editForm.errors.caption}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Album / Momen
                            </label>
                            <input
                                type="text"
                                list="album-suggestions"
                                value={editForm.data.album_name}
                                onChange={(e) => editForm.setData('album_name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Tanggal Foto
                            </label>
                            <input
                                type="date"
                                value={editForm.data.taken_date}
                                onChange={(e) => editForm.setData('taken_date', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={editForm.data.is_featured}
                                onChange={(e) => editForm.setData('is_featured', e.target.checked)}
                                className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-600"
                            />
                            <span>Tandai sebagai foto unggulan</span>
                        </label>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-full border border-stone-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="rounded-full bg-stone-900 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
