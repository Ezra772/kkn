import { router, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, Shield, ShieldAlert, Trash2, UserPlus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import AdminLayout from '../../../layouts/AdminLayout';
import type { SharedProps, User } from '../../../types';

interface AdminUserRow extends User {
    created_at: string;
}

interface UsersIndexProps {
    users: AdminUserRow[];
}

export default function Index({ users }: UsersIndexProps) {
    const { props } = usePage<SharedProps>();
    const currentUser = props.auth?.user;
    const [editing, setEditing] = useState<AdminUserRow | null>(null);

    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'admin',
    });

    const editForm = useForm({
        name: '',
        role: 'admin',
        password: '',
    });

    const handleCreate = (event: FormEvent) => {
        event.preventDefault();
        createForm.post('/kkn/admin/users', {
            preserveScroll: true,
            onSuccess: () => createForm.reset('name', 'email', 'password'),
        });
    };

    const startEdit = (user: AdminUserRow) => {
        setEditing(user);
        editForm.setData({
            name: user.name,
            role: user.role,
            password: '',
        });
        editForm.clearErrors();
    };

    const handleEdit = (event: FormEvent) => {
        event.preventDefault();
        if (!editing) return;
        editForm.patch(`/kkn/admin/users/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    const handleQuickRoleChange = (user: AdminUserRow, nextRole: string) => {
        router.patch(`/kkn/admin/users/${user.id}`, { role: nextRole }, { preserveScroll: true });
    };

    const handleDelete = (user: AdminUserRow) => {
        if (!window.confirm(`Hapus akun "${user.name}" (${user.email})?`)) return;
        router.delete(`/kkn/admin/users/${user.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Pengguna & Role Admin">
            {/* Form Tambah Admin / Pengguna */}
            <form
                onSubmit={handleCreate}
                className="mb-8 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs"
            >
                <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-white">
                        <UserPlus className="h-4 w-4" />
                    </span>
                    <div>
                        <h2 className="text-base font-bold text-slate-900">Tambah Akun &amp; Role</h2>
                        <p className="text-xs text-slate-500">
                            Registrasi publik dinonaktifkan. Hanya admin yang dapat menambahkan akun pengelola baru.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <label
                            htmlFor="user-name"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Nama Lengkap
                        </label>
                        <input
                            id="user-name"
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Nama pengelola"
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="user-email"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Email Login
                        </label>
                        <input
                            id="user-email"
                            type="email"
                            value={createForm.data.email}
                            onChange={(e) => createForm.setData('email', e.target.value)}
                            placeholder="pengurus@kkn.ac.id"
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        {createForm.errors.email && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="user-password"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Kata Sandi (Min. 8)
                        </label>
                        <input
                            id="user-password"
                            type="password"
                            value={createForm.data.password}
                            onChange={(e) => createForm.setData('password', e.target.value)}
                            placeholder="••••••••"
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        />
                        {createForm.errors.password && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="user-role"
                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                        >
                            Role Akses
                        </label>
                        <select
                            id="user-role"
                            value={createForm.data.role}
                            onChange={(e) => createForm.setData('role', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                        >
                            <option value="admin">Admin</option>
                            <option value="member">Member</option>
                        </select>
                        {createForm.errors.role && (
                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.role}</p>
                        )}
                    </div>
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className="w-full rounded-full bg-stone-900 px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-xs transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
                    >
                        {createForm.processing ? 'Menambahkan...' : 'Tambah Akun'}
                    </button>
                </div>
            </form>

            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
                {users.map((user) => {
                    const isSelf = currentUser?.id === user.id;
                    const isAdmin = user.role === 'admin';
                    return (
                        <div key={user.id} className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
                            <div className="flex items-center gap-3">
                                <span
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                        isAdmin ? 'bg-stone-900 text-emerald-400' : 'bg-stone-100 text-slate-500'
                                    }`}
                                >
                                    {isAdmin ? <Shield className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 font-bold text-slate-900">
                                        <span className="truncate">{user.name}</span>
                                        {isSelf && (
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                Akun Anda
                                            </span>
                                        )}
                                    </div>
                                    <div className="truncate text-xs text-slate-500">{user.email}</div>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                                {isSelf ? (
                                    <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                        Admin
                                    </span>
                                ) : (
                                    <select
                                        value={user.role}
                                        aria-label={`Ubah role ${user.name}`}
                                        onChange={(e) => handleQuickRoleChange(user, e.target.value)}
                                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold focus:outline-none ${
                                            isAdmin
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border-stone-200 bg-stone-100 text-slate-700'
                                        }`}
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="member">Member (Non-Admin)</option>
                                    </select>
                                )}

                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(user)}
                                        title="Edit pengguna / reset password"
                                        className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    {!isSelf && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(user)}
                                            title="Hapus akun"
                                            className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Daftar Pengguna Desktop */}
            <div className="hidden overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-xs md:block">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-stone-200 bg-stone-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3.5">Pengguna</th>
                                <th className="px-4 py-3.5">Role</th>
                                <th className="px-5 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {users.map((user) => {
                                const isSelf = currentUser?.id === user.id;
                                const isAdmin = user.role === 'admin';
                                return (
                                    <tr key={user.id} className="transition hover:bg-stone-50/60">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                                        isAdmin
                                                            ? 'bg-stone-900 text-emerald-400'
                                                            : 'bg-stone-100 text-slate-500'
                                                    }`}
                                                >
                                                    {isAdmin ? (
                                                        <Shield className="h-4 w-4" />
                                                    ) : (
                                                        <ShieldAlert className="h-4 w-4" />
                                                    )}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 font-bold text-slate-900">
                                                        <span>{user.name}</span>
                                                        {isSelf && (
                                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                                Akun Anda
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-slate-500">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 whitespace-nowrap">
                                            {isSelf ? (
                                                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                    Admin
                                                </span>
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    aria-label={`Ubah role ${user.name}`}
                                                    onChange={(e) => handleQuickRoleChange(user, e.target.value)}
                                                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold focus:outline-none ${
                                                        isAdmin
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                            : 'border-stone-200 bg-stone-100 text-slate-700'
                                                    }`}
                                                >
                                                    <option value="admin">Admin</option>
                                                    <option value="member">Member (Non-Admin)</option>
                                                </select>
                                            )}
                                        </td>

                                        <td className="px-5 py-4 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(user)}
                                                    title="Edit pengguna / reset password"
                                                    className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                {!isSelf && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(user)}
                                                        title="Hapus akun"
                                                        className="rounded-full p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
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
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Edit Pengguna</h3>
                                <p className="text-xs text-slate-500">{editing.email}</p>
                            </div>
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
                                Nama
                            </label>
                            <input
                                type="text"
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {editForm.errors.name && (
                                <p className="mt-1 text-xs text-rose-600">{editForm.errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Role
                            </label>
                            <select
                                value={editForm.data.role}
                                disabled={currentUser?.id === editing.id}
                                onChange={(e) => editForm.setData('role', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none disabled:opacity-60"
                            >
                                <option value="admin">Admin (Akses Penuh)</option>
                                <option value="member">Member (Non-Admin)</option>
                            </select>
                            {editForm.errors.role && (
                                <p className="mt-1 text-xs text-rose-600">{editForm.errors.role}</p>
                            )}
                        </div>

                        <div>
                            <label className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-700 uppercase">
                                <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                                <span>Password Baru (Opsional)</span>
                            </label>
                            <input
                                type="password"
                                value={editForm.data.password}
                                onChange={(e) => editForm.setData('password', e.target.value)}
                                placeholder="Kosongkan jika tidak ingin mengubah"
                                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {editForm.errors.password && (
                                <p className="mt-1 text-xs text-rose-600">{editForm.errors.password}</p>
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
