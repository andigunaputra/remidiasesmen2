import { FieldError } from '@/components/agrisense-ui';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { FormEvent } from 'react';

interface Sensor {
    id: number;
    nama_sensor: string;
    jenis_sensor: string;
    lokasi_lahan: string;
    deskripsi: string | null;
    ambang_batas: number | null;
}

interface Props {
    sensor: Sensor | null;
}

const SENSOR_TYPES = ['Kelembapan tanah', 'Suhu', 'pH', 'Curah hujan'];

export default function Form({ sensor }: Props) {
    const isEdit = Boolean(sensor);

    const form = useForm({
        nama_sensor: sensor?.nama_sensor ?? '',
        jenis_sensor: sensor?.jenis_sensor ?? 'Kelembapan tanah',
        lokasi_lahan: sensor?.lokasi_lahan ?? '',
        deskripsi: sensor?.deskripsi ?? '',
        ambang_batas:
            sensor?.ambang_batas !== null && sensor?.ambang_batas !== undefined ? String(sensor.ambang_batas) : '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (sensor) {
            form.put(`/sensor/${sensor.id}`);
        } else {
            form.post('/sensor');
        }
    };

    const inputClass =
        'mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-emerald-500';

    return (
        <AgriSenseLayout>
            <Head title={isEdit ? 'Edit Sensor' : 'Tambah Sensor'} />

            <div className="mx-auto max-w-2xl">
                <Link
                    href="/sensor"
                    className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800 dark:text-stone-400 dark:hover:text-emerald-400"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Daftar Sensor
                </Link>

                <div className="rounded-xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-[#131a15]">
                    <div className="mb-5 border-b border-stone-100 pb-4 dark:border-stone-800">
                        <h1 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                            {isEdit ? 'Ubah Data Sensor' : 'Tambah Sensor Baru'}
                        </h1>
                        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                            Isi spesifikasi perangkat sensor beserta lokasi dan ambang batas pembacaannya.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-4" noValidate>
                        <div>
                            <label
                                htmlFor="nama_sensor"
                                className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                            >
                                Nama Sensor <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="nama_sensor"
                                type="text"
                                value={form.data.nama_sensor}
                                onChange={(e) => form.setData('nama_sensor', e.target.value)}
                                placeholder="Contoh: SN-PNG-01 Kelembapan Blok A"
                                className={inputClass}
                            />
                            <FieldError message={form.errors.nama_sensor} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="jenis_sensor"
                                    className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                                >
                                    Jenis Sensor <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="jenis_sensor"
                                    value={form.data.jenis_sensor}
                                    onChange={(e) => form.setData('jenis_sensor', e.target.value)}
                                    className={inputClass}
                                >
                                    {SENSOR_TYPES.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.jenis_sensor} />
                            </div>

                            <div>
                                <label
                                    htmlFor="ambang_batas"
                                    className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                                >
                                    Ambang Batas (Angka)
                                </label>
                                <input
                                    id="ambang_batas"
                                    type="number"
                                    value={form.data.ambang_batas}
                                    onChange={(e) => form.setData('ambang_batas', e.target.value)}
                                    placeholder="Contoh: 45"
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.ambang_batas} />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="lokasi_lahan"
                                className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                            >
                                Lokasi Lahan <span className="text-red-600">*</span>
                            </label>
                            <input
                                id="lokasi_lahan"
                                type="text"
                                value={form.data.lokasi_lahan}
                                onChange={(e) => form.setData('lokasi_lahan', e.target.value)}
                                placeholder="Contoh: Pangalengan - Kebun Kentang Blok A"
                                className={inputClass}
                            />
                            <FieldError message={form.errors.lokasi_lahan} />
                        </div>

                        <div>
                            <label
                                htmlFor="deskripsi"
                                className="block text-sm font-medium text-stone-800 dark:text-stone-200"
                            >
                                Deskripsi
                            </label>
                            <textarea
                                id="deskripsi"
                                rows={3}
                                value={form.data.deskripsi}
                                onChange={(e) => form.setData('deskripsi', e.target.value)}
                                placeholder="Catatan penempatan atau fungsi pemantauan sensor..."
                                className={inputClass}
                            />
                            <FieldError message={form.errors.deskripsi} />
                        </div>

                        <div className="flex items-center gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#166534] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#14532d] disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                            >
                                {form.processing ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                {form.processing ? 'Menyimpan...' : isEdit ? 'Perbarui Sensor' : 'Simpan Sensor'}
                            </button>
                            <Link
                                href="/sensor"
                                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AgriSenseLayout>
    );
}
