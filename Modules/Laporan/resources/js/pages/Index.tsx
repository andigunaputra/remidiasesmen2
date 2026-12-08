import { AlertBanner, ConfirmDialog, FieldError, SensorTypeBadge } from '@/components/agrisense-ui';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import {
    ExternalLink,
    FileUp,
    Loader2,
    MapPin,
    Pencil,
    Search,
    Send,
    Trash2,
    User as UserIcon,
    X,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

interface SensorOption {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
}

interface ReportItem {
    id: number;
    user_id: number;
    sensor_id: number;
    deskripsi_laporan: string;
    file_bukti: string | null;
    nama_file: string | null;
    created_at: string;
    sensor?: SensorOption | null;
    user?: { id: number; name: string; email?: string } | null;
}

interface Props {
    sensors: SensorOption[];
    reports: ReportItem[];
    isAdmin: boolean;
}

interface FormErrors {
    sensor_id?: string;
    deskripsi_laporan?: string;
    file_bukti?: string;
}

export default function Index({ sensors, reports: initialReports, isAdmin }: Props) {
    const { auth } = usePage<SharedData>().props;
    const currentUserId = auth?.user?.id;

    const [reports, setReports] = useState<ReportItem[]>(initialReports ?? []);
    const [sensorId, setSensorId] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [editingReport, setEditingReport] = useState<ReportItem | null>(null);

    const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
    const [busy, setBusy] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<ReportItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [filterText, setFilterText] = useState('');

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    const resetForm = () => {
        setEditingReport(null);
        setSensorId('');
        setDescription('');
        setFile(null);
        setFieldErrors({});
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const startEdit = (report: ReportItem) => {
        setEditingReport(report);
        setSensorId(String(report.sensor_id));
        setDescription(report.deskripsi_laporan);
        setFile(null);
        setFieldErrors({});
        setFeedback(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setFieldErrors({});
        setFeedback(null);

        const data = new FormData();
        data.append('sensor_id', sensorId);
        data.append('deskripsi_laporan', description);
        if (file) {
            data.append('file_bukti', file);
        }
        if (editingReport) {
            data.append('_method', 'PUT');
        }

        const url = editingReport ? `/laporan/${editingReport.id}` : '/laporan';

        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken(),
                    Accept: 'application/json',
                },
                body: data,
            });

            const json = await res.json();

            if (!res.ok) {
                if (res.status === 422 && json.errors) {
                    setFieldErrors({
                        sensor_id: json.errors.sensor_id?.[0],
                        deskripsi_laporan: json.errors.deskripsi_laporan?.[0],
                        file_bukti: json.errors.file_bukti?.[0],
                    });
                    setFeedback({
                        type: 'error',
                        message: 'Periksa kembali isian form laporan Anda.',
                    });
                } else {
                    setFeedback({
                        type: 'error',
                        message: json.message ?? 'Gagal memproses laporan.',
                    });
                }
                return;
            }

            if (editingReport) {
                setReports((prev) => prev.map((r) => (r.id === json.report.id ? json.report : r)));
            } else {
                setReports((prev) => [json.report, ...prev]);
            }

            resetForm();
            setFeedback({
                type: 'success',
                message: json.message ?? 'Laporan berhasil disimpan.',
            });
        } catch {
            setFeedback({
                type: 'error',
                message: 'Terjadi gangguan jaringan saat mengirim laporan.',
            });
        } finally {
            setBusy(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        setFeedback(null);

        try {
            const res = await fetch(`/laporan/${deleteTarget.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': csrfToken(),
                    Accept: 'application/json',
                },
            });

            const json = await res.json().catch(() => ({}));

            if (!res.ok) {
                setFeedback({
                    type: 'error',
                    message: json.message ?? 'Gagal menghapus laporan.',
                });
                return;
            }

            setReports((prev) => prev.filter((r) => r.id !== deleteTarget.id));
            if (editingReport?.id === deleteTarget.id) {
                resetForm();
            }
            setFeedback({
                type: 'success',
                message: json.message ?? 'Laporan berhasil dihapus.',
            });
        } catch {
            setFeedback({
                type: 'error',
                message: 'Gagal menghubungi server saat menghapus laporan.',
            });
        } finally {
            setIsDeleting(false);
            setDeleteTarget(null);
        }
    };

    const visibleReports = reports.filter((r) => {
        if (!filterText.trim()) return true;
        const q = filterText.toLowerCase();
        return (
            r.deskripsi_laporan.toLowerCase().includes(q) ||
            (r.sensor?.nama_sensor ?? '').toLowerCase().includes(q) ||
            (r.sensor?.lokasi_lahan ?? '').toLowerCase().includes(q) ||
            (r.user?.name ?? '').toLowerCase().includes(q)
        );
    });

    const inputClass =
        'mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-emerald-500';

    return (
        <AgriSenseLayout>
            <Head title="Laporan Kondisi Sensor" />

            <div className="mb-5 border-b border-stone-200 pb-4 dark:border-stone-800">
                <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                    Laporan Kondisi Sensor
                </h1>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {isAdmin
                        ? 'Pantau seluruh laporan kondisi sensor yang dikirimkan petani beserta berkas bukti pendukung.'
                        : 'Kirim, ubah, atau hapus laporan kondisi sensor dan lampirkan bukti foto atau PDF secara langsung tanpa reload halaman.'}
                </p>
            </div>

            {feedback && (
                <AlertBanner
                    type={feedback.type}
                    message={feedback.message}
                    onClose={() => setFeedback(null)}
                />
            )}

            <div className={isAdmin ? 'space-y-4' : 'grid items-start gap-6 lg:grid-cols-12'}>
                {!isAdmin && (
                    <section className="rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-28 lg:col-span-5 dark:border-stone-800 dark:bg-[#131a15]">
                        <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800">
                            <div>
                                <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                                    {editingReport ? 'Ubah Laporan Kondisi' : 'Kirim Laporan Baru'}
                                </h2>
                                <p className="text-xs text-stone-500 dark:text-stone-400">
                                    {editingReport
                                        ? `Edit laporan untuk ${editingReport.sensor?.nama_sensor ?? 'sensor'}`
                                        : 'Pilih sensor, jelaskan kondisi, lalu unggah bukti.'}
                                </p>
                            </div>
                            {editingReport && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Batal
                                </button>
                            )}
                        </div>

                        <form onSubmit={submit} className="space-y-4" noValidate>
                            <div>
                                <label
                                    htmlFor="sensor_id"
                                    className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                                >
                                    Pilih Sensor <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="sensor_id"
                                    value={sensorId}
                                    onChange={(e) => {
                                        setSensorId(e.target.value);
                                        setFieldErrors((prev) => ({ ...prev, sensor_id: undefined }));
                                    }}
                                    className={inputClass}
                                >
                                    <option value="">-- Pilih sensor di lahan --</option>
                                    {sensors.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.nama_sensor} ({s.lokasi_lahan})
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={fieldErrors.sensor_id} />
                            </div>

                            <div>
                                <label
                                    htmlFor="deskripsi_laporan"
                                    className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                                >
                                    Deskripsi Kondisi Sensor <span className="text-red-600">*</span>
                                </label>
                                <textarea
                                    id="deskripsi_laporan"
                                    rows={4}
                                    value={description}
                                    onChange={(e) => {
                                        setDescription(e.target.value);
                                        setFieldErrors((prev) => ({ ...prev, deskripsi_laporan: undefined }));
                                    }}
                                    placeholder="Jelaskan kondisi sensor yang ditemukan di lapangan..."
                                    className={inputClass}
                                />
                                <FieldError message={fieldErrors.deskripsi_laporan} />
                            </div>

                            <div>
                                <label
                                    htmlFor="file_bukti"
                                    className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                                >
                                    Bukti Foto / Dokumen (JPG, PNG, PDF · Maks. 2 MB)
                                </label>
                                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-stone-300 bg-stone-50/70 px-3 py-2 dark:border-stone-700 dark:bg-stone-950">
                                    <FileUp className="h-4 w-4 shrink-0 text-stone-500" />
                                    <input
                                        ref={fileInputRef}
                                        id="file_bukti"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => {
                                            setFile(e.target.files?.[0] ?? null);
                                            setFieldErrors((prev) => ({ ...prev, file_bukti: undefined }));
                                        }}
                                        className="block w-full text-xs text-stone-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#166534] file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-[#14532d] dark:text-stone-300 dark:file:bg-emerald-700"
                                    />
                                </div>
                                {editingReport?.nama_file && !file && (
                                    <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                                        Lampiran saat ini: <span className="font-medium">{editingReport.nama_file}</span>
                                    </p>
                                )}
                                <FieldError message={fieldErrors.file_bukti} />
                            </div>

                            <div className="flex items-center gap-2.5 pt-1">
                                <button
                                    type="submit"
                                    disabled={busy}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#14532d] disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                                >
                                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                    {busy ? 'Memproses...' : editingReport ? 'Simpan Perubahan' : 'Kirim Laporan'}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className={isAdmin ? 'space-y-4' : 'space-y-4 lg:col-span-7'}>
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                            {isAdmin ? 'Semua Laporan Masuk' : 'Riwayat Laporan Saya'}{' '}
                            <span className="ml-1 font-mono text-xs text-stone-500">({visibleReports.length})</span>
                        </h2>

                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                value={filterText}
                                onChange={(e) => setFilterText(e.target.value)}
                                placeholder="Filter laporan..."
                                className="w-full rounded-lg border border-stone-300 bg-white py-1.5 pr-3 pl-8 text-xs text-stone-900 outline-none focus:border-emerald-700 dark:border-stone-700 dark:bg-[#131a15] dark:text-stone-100"
                            />
                        </div>
                    </div>

                    {visibleReports.length > 0 ? (
                        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white divide-y divide-stone-100 dark:divide-stone-800 dark:border-stone-800 dark:bg-[#131a15]">
                            {visibleReports.map((r) => {
                                const canEdit = !isAdmin && r.user_id === currentUserId;
                                const canDelete = isAdmin || r.user_id === currentUserId;

                                return (
                                    <article
                                        key={r.id}
                                        className={`p-5 transition ${
                                            editingReport?.id === r.id
                                                ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                                                : 'hover:bg-stone-50/60 dark:hover:bg-stone-900/20'
                                        }`}
                                    >
                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                                        {r.sensor?.nama_sensor ?? 'Sensor'}
                                                    </h3>
                                                    {r.sensor?.jenis_sensor && (
                                                        <SensorTypeBadge type={r.sensor.jenis_sensor} />
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                                                    <span className="inline-flex items-center gap-1">
                                                        <UserIcon className="h-3.5 w-3.5" />
                                                        {r.user?.name ?? 'Pengguna'}
                                                    </span>
                                                    {r.sensor?.lokasi_lahan && (
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin className="h-3.5 w-3.5" />
                                                            {r.sensor.lokasi_lahan}
                                                        </span>
                                                    )}
                                                    <span className="font-mono text-[11px]">
                                                        {new Date(r.created_at).toLocaleString('id-ID')}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1.5">
                                                {canEdit && (
                                                    <button
                                                        type="button"
                                                        onClick={() => startEdit(r)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                        Edit
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(r)}
                                                        className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 dark:border-stone-700 dark:text-red-400 dark:hover:bg-red-950/50"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        Hapus
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <p className="mt-2.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                                            {r.deskripsi_laporan}
                                        </p>

                                        {r.file_bukti && (
                                            <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                                <a
                                                    href={`/storage/${r.file_bukti}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-50 dark:border-stone-700 dark:bg-stone-900 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                                                >
                                                    Lihat Bukti
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                                {r.nama_file && (
                                                    <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400">
                                                        {r.nama_file}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500 dark:border-stone-800 dark:bg-[#131a15] dark:text-stone-400">
                            {filterText
                                ? 'Tidak ada laporan yang cocok dengan filter pencarian.'
                                : 'Belum ada laporan kondisi sensor.'}
                        </div>
                    )}
                </section>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Hapus Laporan Kondisi"
                description={
                    <>
                        Apakah Anda yakin ingin menghapus laporan untuk sensor{' '}
                        <strong className="text-stone-900 dark:text-stone-100">
                            {deleteTarget?.sensor?.nama_sensor ?? 'ini'}
                        </strong>
                        ? Berkas bukti terkait juga akan dihapus.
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
