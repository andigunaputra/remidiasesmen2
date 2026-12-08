import { AlertBanner, SensorTypeBadge } from '@/components/agrisense-ui';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, ExternalLink, MapPin, Plus } from 'lucide-react';

interface SensorItem {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
}

interface ReportItem {
    id: number;
    deskripsi_laporan: string;
    file_bukti: string | null;
    nama_file: string | null;
    created_at: string;
    sensor?: SensorItem | null;
    user?: { id: number; name: string } | null;
}

interface Props {
    stats?: {
        sensors: number;
        reports: number;
        byType?: Record<string, number>;
    };
    recentReports?: ReportItem[];
    reports?: ReportItem[];
    sensorCount?: number;
}

export default function Dashboard({ stats, recentReports = [], reports = [], sensorCount = 0 }: Props) {
    const { auth, flash } = usePage<SharedData>().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';

    const sensorTypes = ['Kelembapan tanah', 'Suhu', 'pH', 'Curah hujan'];

    return (
        <AgriSenseLayout>
            <Head title={`Dashboard ${isAdmin ? 'Admin' : 'Petani'}`} />

            {flash?.success && <AlertBanner type="success" message={flash.success} />}
            {flash?.error && <AlertBanner type="error" message={flash.error} />}

            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end dark:border-stone-800">
                <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        {isAdmin ? 'Ringkasan Operasional · Admin' : 'Ringkasan Lahan · Petani'}
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Halo, {user?.name}
                    </h1>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/sensor"
                        className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                        Daftar Sensor
                    </Link>
                    {isAdmin ? (
                        <Link
                            href="/sensor/create"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Sensor
                        </Link>
                    ) : (
                        <Link
                            href="/laporan"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                        >
                            <Plus className="h-4 w-4" />
                            Buat Laporan
                        </Link>
                    )}
                </div>
            </div>

            {isAdmin ? (
                <div className="space-y-6">
                    <div className="grid divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 dark:divide-stone-800 dark:border-stone-800 dark:bg-[#131a15]">
                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                    Jumlah Sensor
                                </span>
                                <Link
                                    href="/sensor"
                                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    Kelola <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                                {stats?.sensors ?? 0}
                            </p>
                            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                Perangkat aktif tersebar di lahan pertanian Kabupaten Bandung
                            </p>
                        </div>

                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                    Jumlah Laporan
                                </span>
                                <Link
                                    href="/laporan"
                                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    Tinjau <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <p className="mt-2 font-mono text-4xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                                {stats?.reports ?? 0}
                            </p>
                            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                Total laporan kondisi lapangan dari seluruh petani
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-12">
                        <section className="rounded-xl border border-stone-200 bg-white p-5 lg:col-span-4 dark:border-stone-800 dark:bg-[#131a15]">
                            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                Distribusi Jenis Sensor
                            </h2>
                            <div className="mt-4 space-y-3.5">
                                {sensorTypes.map((type) => {
                                    const count = stats?.byType?.[type] ?? 0;
                                    const total = stats?.sensors || 1;
                                    const percent = Math.round((count / total) * 100);
                                    return (
                                        <div key={type} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs">
                                                <SensorTypeBadge type={type} />
                                                <span className="font-mono font-semibold text-stone-700 dark:text-stone-300">
                                                    {count}
                                                </span>
                                            </div>
                                            <div className="h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                                                <div
                                                    className="h-full bg-[#166534] dark:bg-emerald-500"
                                                    style={{ width: `${stats?.sensors ? percent : 0}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="overflow-hidden rounded-xl border border-stone-200 bg-white lg:col-span-8 dark:border-stone-800 dark:bg-[#131a15]">
                            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5 dark:border-stone-800">
                                <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                    Laporan Kondisi Terbaru
                                </h2>
                                <Link
                                    href="/laporan"
                                    className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    Lihat semua →
                                </Link>
                            </div>

                            {recentReports.length > 0 ? (
                                <div className="divide-y divide-stone-100 dark:divide-stone-800">
                                    {recentReports.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-medium text-stone-900 dark:text-stone-100">
                                                        {item.sensor?.nama_sensor ?? 'Sensor'}
                                                    </span>
                                                    {item.sensor?.jenis_sensor && (
                                                        <SensorTypeBadge type={item.sensor.jenis_sensor} />
                                                    )}
                                                </div>
                                                <p className="mt-1 line-clamp-1 text-xs text-stone-600 dark:text-stone-400">
                                                    {item.deskripsi_laporan}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-stone-400">
                                                    {item.user?.name ?? '-'} ·{' '}
                                                    {new Date(item.created_at).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                            {item.file_bukti && (
                                                <a
                                                    href={`/storage/${item.file_bukti}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-stone-50 dark:border-stone-700 dark:text-emerald-400 dark:hover:bg-stone-800"
                                                >
                                                    Lihat Bukti <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center text-sm text-stone-500 dark:text-stone-400">
                                    Belum ada laporan kondisi sensor yang masuk.
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 dark:divide-stone-800 dark:border-stone-800 dark:bg-[#131a15]">
                        <div className="p-5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                Laporan Saya
                            </span>
                            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                                {reports.length}
                            </p>
                            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                Laporan kondisi sensor yang Anda kirimkan
                            </p>
                        </div>

                        <div className="p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                    Sensor Terpasang
                                </span>
                                <Link
                                    href="/sensor"
                                    className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    Lihat daftar →
                                </Link>
                            </div>
                            <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-stone-900 dark:text-stone-100">
                                {sensorCount}
                            </p>
                            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                Unit sensor aktif yang dapat dilaporkan
                            </p>
                        </div>
                    </div>

                    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131a15]">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-5 py-3.5 dark:border-stone-800">
                            <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                Daftar Laporan Kondisi Saya
                            </h2>
                            <Link
                                href="/laporan"
                                className="text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                            >
                                Kelola &amp; kirim laporan →
                            </Link>
                        </div>

                        {reports.length > 0 ? (
                            <div className="divide-y divide-stone-100 dark:divide-stone-800">
                                {reports.map((report) => (
                                    <div
                                        key={report.id}
                                        className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-start"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                                    {report.sensor?.nama_sensor ?? 'Sensor'}
                                                </h3>
                                                {report.sensor?.jenis_sensor && (
                                                    <SensorTypeBadge type={report.sensor.jenis_sensor} />
                                                )}
                                            </div>
                                            {report.sensor?.lokasi_lahan && (
                                                <p className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {report.sensor.lokasi_lahan}
                                                </p>
                                            )}
                                            <p className="pt-1 text-sm text-stone-700 dark:text-stone-300">
                                                {report.deskripsi_laporan}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 flex-row items-center gap-3 sm:flex-col sm:items-end">
                                            <span className="font-mono text-[11px] text-stone-400">
                                                {new Date(report.created_at).toLocaleDateString('id-ID')}
                                            </span>
                                            {report.file_bukti ? (
                                                <a
                                                    href={`/storage/${report.file_bukti}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-stone-50 dark:border-stone-700 dark:text-emerald-400 dark:hover:bg-stone-800"
                                                >
                                                    Lihat Bukti <ExternalLink className="h-3 w-3" />
                                                </a>
                                            ) : (
                                                <span className="text-xs text-stone-400">Tanpa bukti</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <p className="text-sm text-stone-500 dark:text-stone-400">
                                    Belum ada laporan yang Anda kirimkan.
                                </p>
                                <Link
                                    href="/laporan"
                                    className="mt-2 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                                >
                                    Buat laporan pertama →
                                </Link>
                            </div>
                        )}
                    </section>
                </div>
            )}
        </AgriSenseLayout>
    );
}
