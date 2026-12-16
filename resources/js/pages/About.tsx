import { Award, Calendar, Compass, GraduationCap, MapPin, Target, Users } from 'lucide-react';

import PublicLayout from '../layouts/PublicLayout';
import type { SiteInfo } from '../types';

interface AboutProps {
    siteInfo: SiteInfo;
}

export default function About({ siteInfo }: AboutProps) {
    const missionLines = siteInfo.about_mission
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    return (
        <PublicLayout transparentHeader>
            {/* Editorial Banner Header */}
            <section className="relative flex min-h-[300px] flex-col justify-end overflow-hidden bg-stone-900 sm:min-h-[400px]">
                <img
                    src="/kkn/images/kkn/hero-desa.jpg"
                    alt={siteInfo.village_name}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-transparent to-stone-950/55" />

                <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-8 sm:px-6 sm:pt-32 sm:pb-12 lg:px-8">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                        <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                        <span>{siteInfo.village_name}</span>
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                        Tentang {siteInfo.kkn_name}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
                        {siteInfo.about_theme} • {siteInfo.period}
                    </p>
                </div>
            </section>

            {/* Profil Lokasi & Pembimbing (Split Editorial Layout) */}
            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-6">
                            <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
                                Profil Lokasi Pengabdian
                            </span>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                Mengenal Desa &amp; Potensi Lokal
                            </h2>
                            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
                                {siteInfo.about_village_profile}
                            </p>

                            <div className="mt-8 space-y-4">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <GraduationCap className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                            Dosen Pembimbing Lapangan (DPL)
                                        </div>
                                        <div className="mt-0.5 text-base font-bold text-slate-900">
                                            {siteInfo.dpl_name}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <Calendar className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                            Periode Pelaksanaan
                                        </div>
                                        <div className="mt-0.5 text-base font-bold text-slate-900">
                                            {siteInfo.period}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
                                        <Compass className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                            Tema KKN
                                        </div>
                                        <div className="mt-0.5 text-base font-bold text-slate-900">
                                            {siteInfo.about_theme}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="overflow-hidden rounded-2xl bg-slate-100 shadow-md">
                                <img
                                    src="/kkn/images/kkn/pengabdian-main.jpg"
                                    alt={siteInfo.village_name}
                                    loading="lazy"
                                    className="aspect-4/3 w-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Visi & Misi (Dark Contrast Editorial Band) */}
            <section className="bg-[#141210] py-16 text-white sm:py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 max-w-2xl">
                        <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                            Arah &amp; Tujuan
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                            Visi &amp; Misi Pengabdian
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                                    <Target className="h-5 w-5" />
                                </span>
                                <h3 className="text-xl font-bold text-white">Visi KKN</h3>
                            </div>
                            <p className="mt-4 text-sm leading-relaxed text-stone-300 sm:text-base">
                                {siteInfo.about_vision}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                                    <Award className="h-5 w-5" />
                                </span>
                                <h3 className="text-xl font-bold text-white">Misi Program</h3>
                            </div>
                            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-300 sm:text-base">
                                {missionLines.map((line, idx) => (
                                    <li key={idx}>{line}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Anggota Tim KKN */}
            <section className="bg-slate-50/70 py-16 sm:py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-10 flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white">
                            <Users className="h-5 w-5" />
                        </span>
                        <div>
                            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Anggota Tim KKN</h2>
                            <p className="text-sm text-slate-600">
                                Mahasiswa pengabdi yang berkolaborasi langsung bersama warga desa.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {siteInfo.team_members.map((member, idx) => (
                            <div
                                key={`${member.name}-${idx}`}
                                className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <img
                                    src={member.photo || `/kkn/images/kkn/team-${(idx % 6) + 1}.svg`}
                                    alt={member.name}
                                    loading="lazy"
                                    className="h-16 w-16 shrink-0 rounded-full border border-slate-200 object-cover"
                                />
                                <div className="min-w-0">
                                    <h3 className="truncate text-base font-bold text-slate-900">{member.name}</h3>
                                    <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                        {member.division}
                                    </span>
                                    <p className="mt-1 truncate text-xs text-slate-500">{member.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
