import { Link, usePage } from '@inertiajs/react';
import { Compass, Lock, MapPin, Menu, Shield, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import type { SharedProps } from '../types';

interface PublicLayoutProps {
    children: ReactNode;
    transparentHeader?: boolean;
}

const navItems = [
    { href: '/kkn/', label: 'Beranda' },
    { href: '/kkn/kegiatan', label: 'Kegiatan' },
    { href: '/kkn/galeri', label: 'Galeri' },
    { href: '/kkn/tentang', label: 'Tentang Kami' },
];

export default function PublicLayout({ children, transparentHeader = false }: PublicLayoutProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0];
    const site = page.props.site;
    const isAdminUser = page.props.auth?.user?.role === 'admin';
    const kknName = site?.kkn_name ?? 'KKN Nusantara';
    const villageName = site?.village_name ?? 'Desa Lokasi KKN';
    const period = site?.period ?? '';

    const isActive = (href: string) => {
        if (href === '/') return currentUrl === '/';
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    const headerClass = transparentHeader
        ? 'absolute inset-x-0 top-0 z-40'
        : 'sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md';

    return (
        <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-slate-900">
            <header className={headerClass}>
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
                    <Link href="/kkn/" className="flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-85">
                        <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                transparentHeader
                                    ? 'border border-white/30 bg-white/15 text-white backdrop-blur-md'
                                    : 'bg-emerald-600 text-white shadow-sm'
                            }`}
                        >
                            <Compass className="h-4 w-4" />
                        </span>
                        <span
                            className={`truncate text-base font-bold tracking-tight sm:text-lg ${
                                transparentHeader ? 'text-white' : 'text-slate-900'
                            }`}
                        >
                            {kknName}
                        </span>
                    </Link>

                    <nav
                        className={`hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex ${
                            transparentHeader
                                ? 'border border-white/25 bg-white/10 backdrop-blur-md'
                                : 'border border-slate-200 bg-slate-50/90'
                        }`}
                        aria-label="Navigasi utama"
                    >
                        {navItems.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    prefetch
                                    className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                                        transparentHeader
                                            ? active
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-white/90 hover:bg-white/15 hover:text-white'
                                            : active
                                              ? 'bg-emerald-600 text-white shadow-sm'
                                              : 'text-slate-600 hover:bg-white hover:text-slate-900'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href={isAdminUser ? '/kkn/admin' : '/kkn/admin/login'}
                            className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition md:inline-flex ${
                                transparentHeader
                                    ? 'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700'
                            }`}
                        >
                            {isAdminUser ? (
                                <>
                                    <Shield className="h-3.5 w-3.5" />
                                    <span>Panel Admin</span>
                                </>
                            ) : (
                                <>
                                    <Lock className="h-3.5 w-3.5" />
                                    <span>Admin</span>
                                </>
                            )}
                        </Link>

                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={mobileOpen}
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition md:hidden ${
                                transparentHeader
                                    ? 'border border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
                                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                        >
                            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <nav
                        className="mx-4 mt-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl md:hidden"
                        aria-label="Navigasi seluler"
                    >
                        <div className="flex flex-col gap-1">
                            {navItems.map((item) => {
                                const active = isActive(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                            active
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'text-slate-700 hover:bg-slate-100'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                            <Link
                                href={isAdminUser ? '/kkn/admin' : '/kkn/admin/login'}
                                onClick={() => setMobileOpen(false)}
                                className="mt-1 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                {isAdminUser ? (
                                    <>
                                        <Shield className="h-4 w-4 text-emerald-600" />
                                        <span>Panel Admin</span>
                                    </>
                                ) : (
                                    <>
                                        <Lock className="h-4 w-4 text-slate-500" />
                                        <span>Masuk Admin</span>
                                    </>
                                )}
                            </Link>
                        </div>
                    </nav>
                )}
            </header>

            <main className="min-w-0 flex-1">{children}</main>

            <footer className="bg-[#141210] text-stone-300">
                <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white">
                                    <Compass className="h-4 w-4" />
                                </span>
                                <span className="text-base font-bold text-white">{kknName}</span>
                            </div>
                            <p className="flex items-center gap-1.5 text-sm text-stone-300">
                                <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
                                <span>{villageName}</span>
                            </p>
                            {period && <p className="text-xs text-stone-400">Periode: {period}</p>}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-300">
                            {navItems.map((item) => (
                                <Link key={item.href} href={item.href} className="transition hover:text-white">
                                    {item.label}
                                </Link>
                            ))}
                            <Link href="/kkn/admin" className="text-stone-400 transition hover:text-emerald-400">
                                Panel Admin
                            </Link>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-stone-500 sm:flex-row">
                        <span>
                            &copy; {new Date().getFullYear()} {kknName}. Sistem Informasi &amp; Dokumentasi KKN.
                        </span>
                        <span>Dikembangkan untuk dokumentasi kegiatan dan arsip desa.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
