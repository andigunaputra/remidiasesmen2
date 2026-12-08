import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import type { ReactNode } from 'react';

export function SensorTypeBadge({ type }: { type: string }) {
    const normalized = type.toLowerCase();

    let dotColor = 'bg-sky-600 dark:bg-sky-400';
    let textColor = 'text-stone-700 dark:text-stone-300';

    if (normalized.includes('kelembapan')) {
        dotColor = 'bg-teal-600 dark:bg-teal-400';
    } else if (normalized.includes('suhu')) {
        dotColor = 'bg-amber-600 dark:bg-amber-400';
    } else if (normalized.includes('ph')) {
        dotColor = 'bg-emerald-600 dark:bg-emerald-400';
    }

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-xs font-medium dark:border-stone-800 dark:bg-stone-900/80 ${textColor}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
            {type}
        </span>
    );
}

export function AlertBanner({
    type,
    message,
    onClose,
}: {
    type: 'success' | 'error';
    message: string;
    onClose?: () => void;
}) {
    const isSuccess = type === 'success';

    return (
        <div
            role="alert"
            className={`mb-5 flex items-start justify-between gap-3 rounded-lg border border-l-4 px-4 py-3 text-sm ${
                isSuccess
                    ? 'border-stone-200 border-l-emerald-700 bg-white text-stone-800 dark:border-stone-800 dark:border-l-emerald-500 dark:bg-[#131a15] dark:text-stone-200'
                    : 'border-stone-200 border-l-red-600 bg-white text-stone-800 dark:border-stone-800 dark:border-l-red-500 dark:bg-[#131a15] dark:text-stone-200'
            }`}
        >
            <div className="flex items-start gap-2.5">
                {isSuccess ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <span>{message}</span>
            </div>
            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    className="rounded p-0.5 text-stone-400 transition hover:text-stone-700 dark:hover:text-stone-200"
                    aria-label="Tutup pesan"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Hapus',
    busy = false,
    onConfirm,
    onCancel,
}: {
    open: boolean;
    title: string;
    description: ReactNode;
    confirmLabel?: string;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
            role="dialog"
            aria-modal="true"
        >
            <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-lg dark:border-stone-800 dark:bg-[#131a15]">
                <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{description}</p>
                <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onConfirm}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                        {busy ? 'Memproses...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">{message}</p>;
}
