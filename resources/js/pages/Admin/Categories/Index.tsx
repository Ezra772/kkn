import { router, useForm, usePage } from '@inertiajs/react';
import { FolderPlus, Pencil, Tag, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { Category } from '../../../types';

interface CategoryWithCount extends Category {
    activities_count: number;
}

interface CategoriesIndexProps {
    categories: CategoryWithCount[];
}

export default function Index({ categories }: CategoriesIndexProps) {
    const { errors: pageErrors } = usePage<{ errors?: Record<string, string> }>().props;
    const [editing, setEditing] = useState<CategoryWithCount | null>(null);

    const createForm = useForm({
        name: '',
    });

    const editForm = useForm({
        name: '',
    });

    const handleCreate = (event: FormEvent) => {
        event.preventDefault();
        createForm.post('/kkn/admin/categories', {
            preserveScroll: true,
            onSuccess: () => createForm.reset('name'),
        });
    };

    const startEdit = (category: CategoryWithCount) => {
        setEditing(category);
        editForm.setData('name', category.name);
        editForm.clearErrors();
    };

    const handleEdit = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        editForm.patch(`/kkn/admin/categories/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const handleDelete = (category: CategoryWithCount) => {
        if (!window.confirm(`Hapus kategori "${category.name}"?`)) return;
        router.delete(`/kkn/admin/categories/${category.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Kategori Program KKN">
            <form
                onSubmit={handleCreate}
                className="mb-8 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs"
            >
                <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-white">
                        <FolderPlus className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Tambah Kategori Baru</h2>
                        <p className="text-xs text-slate-500">
                            Kategori digunakan untuk mengelompokkan dan memfilter kegiatan KKN di halaman publik.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Contoh: Teknologi Tepat Guna"
                            className="w-full rounded-full border border-stone-200 bg-stone-50 px-5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 pl-2 text-xs text-rose-600">{createForm.errors.name}</p>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className="shrink-0 rounded-full bg-stone-900 px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        {createForm.processing ? 'Menyimpan...' : 'Tambah Kategori'}
                    </button>
                </div>
            </form>

            {pageErrors?.category && (
                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {pageErrors.category}
                </div>
            )}

            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {categories.map((cat) => (
                    <div
                        key={cat.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs"
                    >
                        <div className="min-w-0">
                            <div className="flex items-center gap-2.5 font-bold text-slate-900">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                                    <Tag className="h-3.5 w-3.5" />
                                </span>
                                <span className="truncate">{cat.name}</span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span className="font-mono">{cat.slug}</span>
                                <span>•</span>
                                <span>{cat.activities_count} kegiatan</span>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={() => startEdit(cat)}
                                title="Edit kategori"
                                className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(cat)}
                                title="Hapus kategori"
                                className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="hidden overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3.5">Nama Kategori</th>
                                <th className="px-4 py-3.5">Slug</th>
                                <th className="px-4 py-3.5">Jumlah Kegiatan</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {categories.map((cat) => (
                                <tr key={cat.id} className="transition hover:bg-stone-50/60">
                                    <td className="px-5 py-4 font-bold text-slate-900">
                                        <span className="inline-flex items-center gap-2.5">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                                                <Tag className="h-3.5 w-3.5" />
                                            </span>
                                            <span>{cat.name}</span>
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 font-mono text-xs text-slate-500">{cat.slug}</td>
                                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                                        {cat.activities_count} kegiatan
                                    </td>
                                    <td className="px-5 py-4 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(cat)}
                                                title="Edit kategori"
                                                className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(cat)}
                                                title="Hapus kategori"
                                                className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {editing && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                >
                    <form
                        onSubmit={handleEdit}
                        className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">Edit Kategori</h3>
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
                                Nama Kategori
                            </label>
                            <input
                                type="text"
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {editForm.errors.name && (
                                <p className="mt-1 text-xs text-rose-600">{editForm.errors.name}</p>
                            )}
                        </div>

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
