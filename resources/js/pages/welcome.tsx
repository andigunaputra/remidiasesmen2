import { useAppearance } from '@/hooks/use-appearance';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Moon, Sprout, Sun } from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const { appearance, updateAppearance } = useAppearance();

    const isDarkActive =
        appearance === 'dark' ||
        (appearance === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    const sampleStations = [
        { code: 'SN-PNG-01', area: 'Pangalengan', type: 'Kelembapan tanah', threshold: '45%', dot: 'bg-teal-600' },
        { code: 'SN-CWD-02', area: 'Ciwidey', type: 'Suhu', threshold: '28 °C', dot: 'bg-amber-600' },
        { code: 'SN-KRT-03', area: 'Kertasari', type: 'pH', threshold: '6.0 pH', dot: 'bg-emerald-600' },
        { code: 'SN-SRG-04', area: 'Soreang', type: 'Curah hujan', threshold: '80 mm', dot: 'bg-sky-600' },
        { code: 'SN-MJL-05', area: 'Majalaya', type: 'Kelembapan tanah', threshold: '60%', dot: 'bg-teal-600' },
    ];

    return (
        <>
            <Head title="AgriSense – Monitoring Sensor Pertanian Kabupaten Bandung" />
            <div className="flex min-h-screen flex-col bg-[#f7f8f5] text-stone-900 dark:bg-[#0d120e] dark:text-stone-100">
                <div className="bg-[#143322] text-emerald-100 dark:bg-[#09150e]">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-[11px] sm:px-6">
                        <span className="font-medium tracking-wide">DINAS PERTANIAN KABUPATEN BANDUNG</span>
                        <span className="hidden font-mono text-emerald-200/75 sm:inline">PORTAL PERTANIAN PRESISI</span>
                    </div>
                </div>

                <header className="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131a15]">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#166534] text-white dark:bg-emerald-700">
                                <Sprout className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-sm font-bold tracking-tight text-stone-900 sm:text-base dark:text-stone-100">
                                AgriSense – Monitoring Sensor Pertanian Kabupaten Bandung
                            </span>
                        </div>

                        <nav className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateAppearance(isDarkActive ? 'light' : 'dark')}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                                aria-label="Toggle mode terang atau gelap"
                            >
                                {isDarkActive ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                            </button>

                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                >
                                    Dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-lg bg-[#166534] px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                    >
                                        Register
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-12 sm:px-6">
                    <div className="grid w-full items-start gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="space-y-6 lg:col-span-6">
                            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                                Wilayah Layanan · Kabupaten Bandung
                            </p>

                            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl lg:leading-[1.15] dark:text-stone-100">
                                Sistem Informasi Sensor Lahan &amp; Pelaporan Kondisi Lapangan
                            </h1>

                            <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                                Platform operasional bagi admin Dinas Pertanian untuk mengelola inventaris sensor
                                (kelembapan tanah, suhu, pH, curah hujan) dan bagi petani untuk melaporkan kondisi
                                perangkat di lapangan beserta bukti foto atau dokumen.
                            </p>

                            <div className="flex flex-wrap gap-3 pt-1">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                    >
                                        Masuk ke Dashboard
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="inline-flex items-center gap-2 rounded-lg bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                        >
                                            Masuk ke Akun
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                                        >
                                            Daftar Sebagai Petani
                                        </Link>
                                    </>
                                )}
                            </div>

                            <div className="grid grid-cols-3 divide-x divide-stone-200 border-t border-stone-200 pt-5 dark:divide-stone-800 dark:border-stone-800">
                                <div className="pr-4">
                                    <p className="font-mono text-lg font-bold text-stone-900 dark:text-stone-100">4</p>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Jenis Parameter</p>
                                </div>
                                <div className="px-4">
                                    <p className="font-mono text-lg font-bold text-stone-900 dark:text-stone-100">2 Role</p>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Admin &amp; Petani</p>
                                </div>
                                <div className="pl-4">
                                    <p className="font-mono text-lg font-bold text-stone-900 dark:text-stone-100">2 MB</p>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Bukti JPG/PNG/PDF</p>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs dark:border-stone-800 dark:bg-[#131a15]">
                                <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-4 py-3 dark:border-stone-800 dark:bg-stone-900/60">
                                    <span className="font-mono text-xs font-semibold text-stone-700 dark:text-stone-300">
                                        CONTOH REGISTRASI TITIK SENSOR
                                    </span>
                                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                                        KAB. BANDUNG
                                    </span>
                                </div>
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-stone-100 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:text-stone-400">
                                        <tr>
                                            <th className="px-4 py-2.5">Kode</th>
                                            <th className="px-4 py-2.5">Wilayah</th>
                                            <th className="px-4 py-2.5">Parameter</th>
                                            <th className="px-4 py-2.5 text-right">Ambang</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                                        {sampleStations.map((st) => (
                                            <tr key={st.code}>
                                                <td className="px-4 py-3 font-mono font-medium text-stone-900 dark:text-stone-100">
                                                    {st.code}
                                                </td>
                                                <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                                                    {st.area}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="inline-flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                                                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                                                        {st.type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono font-medium text-stone-800 dark:text-stone-200">
                                                    {st.threshold}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>

                <footer className="border-t border-stone-200 bg-white px-4 py-4 text-center text-xs text-stone-500 dark:border-stone-800 dark:bg-[#131a15] dark:text-stone-400">
                    © 2025 AgriSense Bandung
                </footer>
            </div>
        </>
    );
}
