import { Form, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Compass, Lock, MapPin } from 'lucide-react';

import type { SharedProps } from '../../types';

export default function Login() {
    const { props } = usePage<SharedProps>();
    const site = props.site;

    return (
        <div className="grid min-h-screen bg-white text-slate-900 lg:grid-cols-12">
            {/* Editorial Visual Side */}
            <div className="relative hidden overflow-hidden bg-stone-900 lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-12">
                <img
                    src="/kkn/images/kkn/hero-desa.jpg"
                    alt={site?.village_name ?? 'Desa KKN'}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/60" />

                <div className="relative z-10 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md">
                        <Compass className="h-5 w-5" />
                    </span>
                    <span className="text-lg font-bold tracking-tight text-white">
                        {site?.kkn_name ?? 'KKN Nusantara'}
                    </span>
                </div>

                <div className="relative z-10 max-w-md">
                    {site?.village_name && (
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                            <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                            <span>{site.village_name}</span>
                        </span>
                    )}
                    <h2 className="mt-4 text-3xl font-extrabold leading-tight text-white">
                        Kelola Dokumentasi &amp; Arsip Pengabdian KKN
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-stone-200">
                        Publikasikan laporan kegiatan, unggah foto kebersamaan bersama warga, dan perbarui profil desa
                        dari satu panel terpadu.
                    </p>
                </div>
            </div>

            {/* Form Side */}
            <div className="flex flex-col items-center justify-center bg-stone-50 px-4 py-12 sm:px-8 lg:col-span-6">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center lg:text-left">
                        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-900 text-white shadow-sm lg:mx-0">
                            <Compass className="h-5 w-5" />
                        </span>
                        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            Masuk Panel Admin
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-600">
                            Gunakan akun administrator untuk mengelola seluruh isi website KKN.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8">
                        <Form action="/kkn/admin/login" method="post" className="space-y-5">
                            {({ errors, processing }) => (
                                <>
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            Email Administrator
                                        </label>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            placeholder="admin@kkn.ac.id"
                                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        />
                                        {errors.email && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
                                        >
                                            Kata Sandi
                                        </label>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="current-password"
                                            required
                                            placeholder="••••••••"
                                            className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                                        />
                                        {errors.password && (
                                            <p className="mt-1.5 text-xs font-medium text-rose-600">
                                                {errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <label className="flex items-center gap-2.5 text-sm text-slate-600">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            value="true"
                                            className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-600"
                                        />
                                        <span>Ingat sesi login saya</span>
                                    </label>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                                    >
                                        <Lock className="h-4 w-4" />
                                        <span>{processing ? 'Memproses...' : 'Masuk ke Panel Admin'}</span>
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>

                    <div className="mt-6 text-center lg:text-left">
                        <Link
                            href="/kkn/"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-emerald-700"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Kembali ke Halaman Publik</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
