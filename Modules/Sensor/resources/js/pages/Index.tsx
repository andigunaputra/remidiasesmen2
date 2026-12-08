import { AlertBanner, ConfirmDialog, SensorTypeBadge } from '@/components/agrisense-ui';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Loader2, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface Sensor {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
    deskripsi: string | null;
    ambang_batas: number | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedSensors {
    data: Sensor[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

interface Props {
    sensors: PaginatedSensors;
    filters?: {
        search?: string | null;
    };
}

export default function Index({ sensors, filters }: Props) {
    const { auth, flash } = usePage<SharedData>().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [search, setSearch] = useState(filters?.search ?? '');
    const [isSearching, setIsSearching] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Sensor | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [dismissFlash, setDismissFlash] = useState(false);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        setIsSearching(true);
        router.get(
            '/sensor',
            { search: search.trim() || undefined },
            {
                preserveState: true,
                onFinish: () => setIsSearching(false),
            },
        );
    };

    const handleResetSearch = () => {
        setSearch('');
        setIsSearching(true);
        router.get(
            '/sensor',
            {},
            {
                preserveState: true,
                onFinish: () => setIsSearching(false),
            },
        );
    };

    const handlePageVisit = (url: string | null) => {
        if (!url) return;
        setIsSearching(true);
        router.visit(url, {
            preserveState: true,
            onFinish: () => setIsSearching(false),
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setDismissFlash(false);
        router.delete(`/sensor/${deleteTarget.id}`, {
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const formatLinkLabel = (label: string) => {
        if (label.includes('Previous')) return '‹ Sebelumnya';
        if (label.includes('Next')) return 'Berikutnya ›';
        return label;
    };

    return (
        <AgriSenseLayout>
            <Head title="Data Sensor Pertanian" />

            {flash?.success && !dismissFlash && (
                <AlertBanner type="success" message={flash.success} onClose={() => setDismissFlash(true)} />
            )}
            {flash?.error && !dismissFlash && (
                <AlertBanner type="error" message={flash.error} onClose={() => setDismissFlash(true)} />
            )}

            <div className="mb-5 flex flex-col justify-between gap-4 border-b border-stone-200 pb-4 sm:flex-row sm:items-end dark:border-stone-800">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Data Sensor Pertanian
                    </h1>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                        Inventaris sensor lapangan beserta parameter pemantauan, lokasi lahan, dan ambang batasnya.
                    </p>
                </div>

                {isAdmin && (
                    <Link
                        href="/sensor/create"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#166534] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#14532d] dark:bg-emerald-700 dark:hover:bg-emerald-600"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Sensor
                    </Link>
                )}
            </div>

            <form onSubmit={handleSearch} className="mb-4 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama sensor, jenis (suhu, pH, kelembapan), atau lokasi lahan..."
                        className="w-full rounded-lg border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-stone-700 dark:bg-[#131a15] dark:text-stone-100 dark:focus:border-emerald-500"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={handleResetSearch}
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                            title="Reset pencarian"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={isSearching}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-60 dark:bg-stone-800 dark:hover:bg-stone-700"
                >
                    {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    Cari
                </button>
            </form>

            <div className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131a15]">
                {sensors.data.length > 0 ? (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-400">
                                    <tr>
                                        <th className="px-4 py-3">Nama Sensor</th>
                                        <th className="px-4 py-3">Jenis Sensor</th>
                                        <th className="px-4 py-3">Lokasi Lahan</th>
                                        <th className="px-4 py-3">Ambang Batas</th>
                                        {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                                    {sensors.data.map((sensor) => (
                                        <tr
                                            key={sensor.id}
                                            className="transition hover:bg-stone-50/80 dark:hover:bg-stone-900/30"
                                        >
                                            <td className="px-4 py-3.5 align-top">
                                                <div className="font-semibold text-stone-900 dark:text-stone-100">
                                                    {sensor.nama_sensor}
                                                </div>
                                                {sensor.deskripsi && (
                                                    <p className="mt-0.5 max-w-md text-xs text-stone-500 dark:text-stone-400">
                                                        {sensor.deskripsi}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 align-top whitespace-nowrap">
                                                <SensorTypeBadge type={sensor.jenis_sensor} />
                                            </td>
                                            <td className="px-4 py-3.5 align-top text-stone-700 dark:text-stone-300">
                                                <span className="inline-flex items-start gap-1.5">
                                                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
                                                    <span>{sensor.lokasi_lahan}</span>
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 align-top font-mono text-xs font-semibold tabular-nums text-stone-800 dark:text-stone-200">
                                                {sensor.ambang_batas !== null ? sensor.ambang_batas : '—'}
                                            </td>
                                            {isAdmin && (
                                                <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Link
                                                            href={`/sensor/${sensor.id}/edit`}
                                                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                                                        >
                                                            <Pencil className="h-3 w-3" />
                                                            Edit
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(sensor)}
                                                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 dark:border-stone-700 dark:text-red-400 dark:hover:bg-red-950/50"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="divide-y divide-stone-100 md:hidden dark:divide-stone-800">
                            {sensors.data.map((sensor) => (
                                <div key={sensor.id} className="space-y-2 p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="font-semibold text-stone-900 dark:text-stone-100">
                                            {sensor.nama_sensor}
                                        </h2>
                                        <SensorTypeBadge type={sensor.jenis_sensor} />
                                    </div>
                                    <p className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400">
                                        <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                                        {sensor.lokasi_lahan}
                                    </p>
                                    {sensor.deskripsi && (
                                        <p className="text-xs text-stone-500 dark:text-stone-400">{sensor.deskripsi}</p>
                                    )}
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-xs text-stone-500 dark:text-stone-400">
                                            Ambang batas:{' '}
                                            <strong className="font-mono text-stone-800 dark:text-stone-200">
                                                {sensor.ambang_batas ?? '—'}
                                            </strong>
                                        </span>
                                        {isAdmin && (
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/sensor/${sensor.id}/edit`}
                                                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 dark:border-stone-700 dark:text-stone-300"
                                                >
                                                    <Pencil className="h-3 w-3" /> Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(sensor)}
                                                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-red-600 dark:border-stone-700 dark:text-red-400"
                                                >
                                                    <Trash2 className="h-3 w-3" /> Hapus
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col items-center justify-between gap-3 border-t border-stone-200 bg-stone-50/70 px-4 py-3 text-xs text-stone-600 sm:flex-row dark:border-stone-800 dark:bg-stone-900/40 dark:text-stone-400">
                            <span className="font-mono">
                                {sensors.from ?? 0}–{sensors.to ?? 0} dari {sensors.total} sensor
                            </span>

                            {sensors.last_page > 1 && (
                                <div className="flex flex-wrap items-center gap-1">
                                    {sensors.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={!link.url || isSearching}
                                            onClick={() => handlePageVisit(link.url)}
                                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                                link.active
                                                    ? 'bg-[#166534] text-white dark:bg-emerald-700'
                                                    : link.url
                                                      ? 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800'
                                                      : 'cursor-not-allowed text-stone-400 dark:text-stone-600'
                                            }`}
                                        >
                                            {formatLinkLabel(link.label)}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="p-10 text-center">
                        <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                            {filters?.search
                                ? `Tidak ada sensor yang cocok dengan kata kunci "${filters.search}".`
                                : 'Belum ada data sensor yang tercatat.'}
                        </p>
                        {filters?.search && (
                            <button
                                type="button"
                                onClick={handleResetSearch}
                                className="mt-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                            >
                                Tampilkan semua sensor
                            </button>
                        )}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Hapus Data Sensor"
                description={
                    <>
                        Apakah Anda yakin ingin menghapus sensor{' '}
                        <strong className="text-stone-900 dark:text-stone-100">{deleteTarget?.nama_sensor}</strong>?
                        Laporan yang terkait dengan sensor ini juga akan terhapus.
                    </>
                }
                confirmLabel="Ya, Hapus"
                busy={isDeleting}
                onConfirm={confirmDelete}
                onCancel={() => !isDeleting && setDeleteTarget(null)}
            />
        </AgriSenseLayout>
    );
}
