import { Link } from '@inertiajs/react';
import { ArrowUpRight, Calendar } from 'lucide-react';

import { formatIndonesianDate, type Activity } from '../types';

interface ActivityCardProps {
    activity: Activity;
}

export function ActivityCard({ activity }: ActivityCardProps) {
    return (
        <Link
            href={`/kkn/kegiatan/${activity.slug}`}
            prefetch
            className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl bg-stone-900 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
        >
            {activity.cover_url ? (
                <img
                    src={activity.cover_url}
                    alt={activity.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
            ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-800 to-stone-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/45 to-stone-950/15" />

            <div className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {activity.category && (
                        <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
                            {activity.category.name}
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-950/40 px-2.5 py-1 text-[11px] font-medium text-stone-200 backdrop-blur-sm">
                        <Calendar className="h-3 w-3 text-emerald-300" />
                        {formatIndonesianDate(activity.event_date)}
                    </span>
                </div>

                <div className="mt-auto flex items-end justify-between gap-3 pt-16">
                    <div className="min-w-0">
                        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-white sm:text-xl">
                            {activity.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-300">{activity.excerpt}</p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-sm transition group-hover:border-white group-hover:bg-white group-hover:text-slate-900">
                        <ArrowUpRight className="h-4 w-4" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
