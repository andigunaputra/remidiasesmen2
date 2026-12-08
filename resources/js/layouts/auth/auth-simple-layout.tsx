import { useAppearance } from '@/hooks/use-appearance';
import { Link } from '@inertiajs/react';
import { Moon, Sprout, Sun } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    const { appearance, updateAppearance } = useAppearance();
    const isDarkActive =
        appearance === 'dark' ||
        (appearance === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center bg-[#f7f8f5] p-6 text-stone-900 md:p-10 dark:bg-[#0d120e] dark:text-stone-100">
            <button
                type="button"
                onClick={() => updateAppearance(isDarkActive ? 'light' : 'dark')}
                className="absolute top-5 right-5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 dark:border-stone-800 dark:bg-[#131a15] dark:text-stone-300 dark:hover:bg-stone-800"
                title={isDarkActive ? 'Mode Terang' : 'Mode Gelap'}
                aria-label="Toggle mode terang atau gelap"
            >
                {isDarkActive ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-7 sm:p-8 dark:border-stone-800 dark:bg-[#131a15]">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-3 text-center">
                        <Link href={route('home')} className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#166534] text-white dark:bg-emerald-700">
                                <Sprout className="h-4.5 w-4.5" />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-bold text-stone-900 dark:text-stone-100">AgriSense</p>
                                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                                    Dinas Pertanian Kab. Bandung
                                </p>
                            </div>
                        </Link>

                        <div className="mt-1 space-y-1">
                            <h1 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                                {title}
                            </h1>
                            <p className="text-sm text-stone-500 dark:text-stone-400">{description}</p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>

            <p className="mt-6 text-center text-xs text-stone-500 dark:text-stone-400">© 2025 AgriSense Bandung</p>
        </div>
    );
}
