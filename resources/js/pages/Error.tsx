import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-900">
            <main className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <span className="inline-flex rounded-full bg-emerald-50 px-3.5 py-1 text-sm font-bold text-emerald-700">
                    Error {error.status}
                </span>
                <h1 className="mt-4 text-xl font-bold text-slate-900">
                    {error.status === 404 ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan'}
                </h1>
                <p className="mt-2 text-sm text-slate-600">{error.message}</p>
                <div className="mt-6">
                    <Link
                        href="/kkn/"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali ke Beranda</span>
                    </Link>
                </div>
            </main>
        </div>
    );
}
