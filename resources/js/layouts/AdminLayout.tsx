import { Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    CheckCircle2,
    Compass,
    ExternalLink,
    Images,
    LayoutDashboard,
    LogOut,
    Menu,
    Plus,
    Settings,
    Tags,
    Users,
    X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';

import type { SharedProps } from '../types';

interface AdminLayoutProps {
    title: string;
    children: ReactNode;
}

const menuItems = [
    { href: '/kkn/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/kkn/admin/activities', label: 'Kegiatan KKN', icon: CalendarDays, exact: false },
    { href: '/kkn/admin/categories', label: 'Kategori Program', icon: Tags, exact: false },
    { href: '/kkn/admin/galleries', label: 'Galeri Foto', icon: Images, exact: false },
    { href: '/kkn/admin/users', label: 'Pengguna & Role', icon: Users, exact: false },
    { href: '/kkn/admin/settings', label: 'Pengaturan Situs', icon: Settings, exact: false },
];

export default function AdminLayout({ title, children }: AdminLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0];
    const user = page.props.auth?.user;
    const site = page.props.site;
    const toast = page.flash?.toast;

    const isActive = (href: string, exact: boolean) => {
        if (exact) return currentUrl === href;
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#141210] text-stone-300">
            <div>
                <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                        <Compass className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-white">Panel Admin</div>
                        <div className="truncate text-[11px] text-stone-400">{site?.kkn_name ?? 'Dokumentasi KKN'}</div>
                    </div>
                </div>

                <nav className="flex flex-col gap-1.5 p-3.5" aria-label="Menu Admin">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href, item.exact);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide transition ${
                                    active
                                        ? 'bg-white text-stone-950 shadow-sm'
                                        : 'text-stone-300 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t border-white/10 p-4">
                <Link
                    href="/kkn/"
                    className="mb-4 flex items-center justify-between rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:bg-white/10 hover:text-white"
                >
                    <span>Lihat Website Publik</span>
                    <ExternalLink className="h-3.5 w-3.5 text-stone-400" />
                </Link>

                {user && (
                    <div className="mb-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-white">{user.name}</span>
                            <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                                {user.role}
                            </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-stone-400">{user.email}</div>
                    </div>
                )}

                <Link
                    href="/kkn/admin/logout"
                    method="post"
                    as="button"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar</span>
                </Link>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen overflow-x-clip bg-stone-50 text-slate-900">
            <aside className="hidden w-64 shrink-0 bg-[#141210] lg:block">
                <div className="sticky top-0 h-screen">{sidebarContent}</div>
            </aside>

            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-stone-950/65 backdrop-blur-xs"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="relative z-10 w-68 max-w-[82vw] shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Tutup menu admin"
                            className="absolute top-3.5 right-3 z-20 rounded-full bg-white/10 p-1.5 text-stone-300 hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        {sidebarContent}
                    </div>
                </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-stone-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Buka menu admin"
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-700 hover:bg-stone-100 lg:hidden"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                                {title}
                            </h1>
                            {site?.village_name && (
                                <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                                    {site.village_name}
                                </p>
                            )}
                        </div>
                    </div>

                    <Link
                        href="/kkn/admin/activities/create"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Tambah Kegiatan</span>
                        <span className="sm:hidden">Kegiatan</span>
                    </Link>
                </header>

                <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
                    {typeof toast === 'string' && (
                        <div
                            role="status"
                            className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 shadow-xs"
                        >
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{toast}</span>
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
