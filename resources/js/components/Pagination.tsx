import { Link } from '@inertiajs/react';

import type { PaginationLink } from '../types';

interface PaginationProps {
    links: PaginationLink[];
}

export function Pagination({ links }: PaginationProps) {
    if (links.length <= 3) return null;

    return (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-1.5" aria-label="Navigasi halaman">
            {links.map((link, idx) => {
                const label = link.label
                    .replace('&laquo; Previous', 'Sebelumnya')
                    .replace('Next &raquo;', 'Berikutnya');

                if (!link.url) {
                    return (
                        <span
                            key={idx}
                            className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-400"
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    );
                }

                return (
                    <Link
                        key={idx}
                        href={link.url}
                        preserveScroll
                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            link.active
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-700'
                        }`}
                        dangerouslySetInnerHTML={{ __html: label }}
                    />
                );
            })}
        </nav>
    );
}
