import { useForm } from '@inertiajs/react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

import AdminLayout from '../../layouts/AdminLayout';
import type { SiteInfo, TeamMember } from '../../types';

interface SettingsProps {
    siteInfo: SiteInfo;
}

export default function Settings({ siteInfo }: SettingsProps) {
    const { data, setData, put, processing, errors } = useForm<SiteInfo>({
        kkn_name: siteInfo.kkn_name,
        village_name: siteInfo.village_name,
        period: siteInfo.period,
        hero_description: siteInfo.hero_description,
        work_programs_count: siteInfo.work_programs_count,
        about_theme: siteInfo.about_theme,
        about_vision: siteInfo.about_vision,
        about_mission: siteInfo.about_mission,
        about_village_profile: siteInfo.about_village_profile,
        dpl_name: siteInfo.dpl_name,
        team_members: siteInfo.team_members,
    });

    const addMember = () => {
        const nextIdx = (data.team_members.length % 6) + 1;
        setData('team_members', [
            ...data.team_members,
            {
                name: '',
                division: '',
                role: '',
                photo: `/kkn/images/kkn/team-${nextIdx}.svg`,
            },
        ]);
    };

    const updateMember = (index: number, field: keyof TeamMember, value: string) => {
        const updated = data.team_members.map((member, i) => (i === index ? { ...member, [field]: value } : member));
        setData('team_members', updated);
    };

    const removeMember = (index: number) => {
        setData(
            'team_members',
            data.team_members.filter((_, i) => i !== index),
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put('/kkn/admin/settings');
    };

    return (
        <AdminLayout title="Pengaturan Website KKN">
            <form onSubmit={submit} className="space-y-8">
                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
                    <h2 className="text-base font-bold text-slate-900">Informasi Utama &amp; Beranda</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Perubahan di sini langsung tampil di navbar, hero beranda, dan footer website.
                    </p>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Nama KKN
                            </label>
                            <input
                                type="text"
                                value={data.kkn_name}
                                onChange={(e) => setData('kkn_name', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {errors.kkn_name && <p className="mt-1 text-xs text-rose-600">{errors.kkn_name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Nama Desa / Lokasi
                            </label>
                            <input
                                type="text"
                                value={data.village_name}
                                onChange={(e) => setData('village_name', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {errors.village_name && <p className="mt-1 text-xs text-rose-600">{errors.village_name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Periode Pelaksanaan
                            </label>
                            <input
                                type="text"
                                value={data.period}
                                onChange={(e) => setData('period', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {errors.period && <p className="mt-1 text-xs text-rose-600">{errors.period}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Jumlah Program Kerja (Statistik)
                            </label>
                            <input
                                type="number"
                                min={0}
                                value={data.work_programs_count}
                                onChange={(e) => setData('work_programs_count', Number(e.target.value) || 0)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Deskripsi Singkat Beranda
                            </label>
                            <textarea
                                rows={3}
                                value={data.hero_description}
                                onChange={(e) => setData('hero_description', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                            {errors.hero_description && (
                                <p className="mt-1 text-xs text-rose-600">{errors.hero_description}</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
                    <h2 className="text-base font-bold text-slate-900">Profil Desa, Visi &amp; Misi</h2>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Tema KKN
                            </label>
                            <input
                                type="text"
                                value={data.about_theme}
                                onChange={(e) => setData('about_theme', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Dosen Pembimbing Lapangan (DPL)
                            </label>
                            <input
                                type="text"
                                value={data.dpl_name}
                                onChange={(e) => setData('dpl_name', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Profil Lokasi / Desa KKN
                            </label>
                            <textarea
                                rows={4}
                                value={data.about_village_profile}
                                onChange={(e) => setData('about_village_profile', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Visi KKN
                            </label>
                            <textarea
                                rows={4}
                                value={data.about_vision}
                                onChange={(e) => setData('about_vision', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-700 uppercase">
                                Misi Program (1 poin per baris)
                            </label>
                            <textarea
                                rows={4}
                                value={data.about_mission}
                                onChange={(e) => setData('about_mission', e.target.value)}
                                className="mt-2 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">Anggota Tim KKN</h2>
                            <p className="text-xs text-slate-500">Ditampilkan pada halaman Tentang Kami.</p>
                        </div>
                        <button
                            type="button"
                            onClick={addMember}
                            className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tambah Anggota</span>
                        </button>
                    </div>

                    <div className="mt-5 space-y-3">
                        {data.team_members.map((member, idx) => (
                            <div
                                key={idx}
                                className="grid items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:grid-cols-2 md:grid-cols-12"
                            >
                                <div className="md:col-span-3">
                                    <input
                                        type="text"
                                        placeholder="Nama lengkap"
                                        value={member.name}
                                        onChange={(e) => updateMember(idx, 'name', e.target.value)}
                                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <input
                                        type="text"
                                        placeholder="Divisi (mis. Divisi Pendidikan)"
                                        value={member.division}
                                        onChange={(e) => updateMember(idx, 'division', e.target.value)}
                                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <input
                                        type="text"
                                        placeholder="Prodi / Peran"
                                        value={member.role}
                                        onChange={(e) => updateMember(idx, 'role', e.target.value)}
                                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <input
                                        type="text"
                                        placeholder="URL foto (opsional)"
                                        value={member.photo}
                                        onChange={(e) => updateMember(idx, 'photo', e.target.value)}
                                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                                    />
                                </div>
                                <div className="flex justify-end sm:col-span-2 md:col-span-1">
                                    <button
                                        type="button"
                                        onClick={() => removeMember(idx)}
                                        aria-label="Hapus anggota"
                                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 md:p-2"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        <span className="md:hidden">Hapus</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-7 py-3 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
                    >
                        <Save className="h-4 w-4" />
                        <span>{processing ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
