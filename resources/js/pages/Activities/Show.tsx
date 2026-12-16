import { Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, Check, Share2, Tag } from 'lucide-react';
import { useState } from 'react';

import { ActivityCard } from '../../components/ActivityCard';
import PublicLayout from '../../layouts/PublicLayout';
import { formatIndonesianDate, type Activity } from '../../types';

interface ShowProps {
    activity: Activity;
    relatedActivities: Activity[];
}

export default function Show({ activity, relatedActivities }: ShowProps) {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = window.location.href;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        }
    };

    const paragraphs = activity.content
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    return (
        <PublicLayout transparentHeader>
            {/* Full-Bleed Article Hero */}
            <section className="relative flex min-h-[340px] flex-col justify-end overflow-hidden bg-stone-900 sm:min-h-[460px]">
                <img
                    src={activity.cover_url ?? '/kkn/images/kkn/hero-desa.jpg'}
                    alt={activity.title}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/55 to-stone-950/45" />

                <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-24 pb-8 sm:px-6 sm:pt-36 sm:pb-12 lg:px-8">
                    <Link
                        href="/kkn/kegiatan"
                        prefetch
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Kembali ke Daftar Kegiatan</span>
                    </Link>

                    <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                        {activity.category && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1 font-semibold text-white">
                                <Tag className="h-3.5 w-3.5" />
                                {activity.category.name}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium text-stone-200 backdrop-blur-sm">
                            <Calendar className="h-3.5 w-3.5 text-emerald-300" />
                            {formatIndonesianDate(activity.event_date)}
                        </span>
                    </div>

                    <h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-white sm:text-4xl sm:leading-tight">
                        {activity.title}
                    </h1>
                </div>
            </section>

            {/* Article Narrative */}
            <article className="bg-white py-10 sm:py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-2xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
                            {activity.excerpt}
                        </p>

                        <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-900 hover:text-slate-900 sm:w-auto"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-4 w-4 text-emerald-600" />
                                    <span className="text-emerald-700">Tautan Disalin!</span>
                                </>
                            ) : (
                                <>
                                    <Share2 className="h-4 w-4 text-slate-500" />
                                    <span>Salin Tautan</span>
                                </>
                            )}
                        </button>
                    </div>

                    {activity.cover_url && (
                        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                            <img
                                src={activity.cover_url}
                                alt={activity.title}
                                className="max-h-[480px] w-full object-cover"
                            />
                        </div>
                    )}

                    <div className="mt-8 space-y-5 text-base leading-relaxed text-slate-700 sm:text-[17px]">
                        {paragraphs.map((paragraph, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                                {paragraph}
                            </p>
                        ))}
                    </div>
                </div>
            </article>

            {relatedActivities.length > 0 && (
                <section className="border-t border-slate-200 bg-slate-50/70 py-14">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8 flex items-end justify-between gap-4">
                            <div>
                                <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
                                    Dokumentasi Terkait
                                </span>
                                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Kegiatan Lainnya</h2>
                            </div>
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {relatedActivities.map((item) => (
                                <ActivityCard key={item.id} activity={item} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
