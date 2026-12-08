import { useAppearance } from '@/hooks/use-appearance';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    FileText,
    LayoutDashboard,
    Loader2,
    LogOut,
    Menu,
    Moon,
    Sprout,
    Sun,
    User,
    X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

type Props = {
    children: ReactNode;
};

export default function AgriSenseLayout({ children }: Props) {
    const page = usePage<SharedData>();
    const user = page.props.auth?.user;
    const role = user?.role ?? 'petani';
    const currentUrl = page.url;

    const { appearance, updateAppearance } = useAppearance();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [navigating, setNavigating] = useState(false);

    useEffect(() => {
        const removeStart = router.on('start', () => setNavigating(true));
        const removeFinish = router.on('finish', () => {
            setNavigating(false);
            setMobileOpen(false);
        });
        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    const isDarkActive =
        appearance === 'dark' ||
        (appearance === 'system' &&
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    const toggleTheme = () => {
        updateAppearance(isDarkActive ? 'light' : 'dark');
    };

    const navItems = [
        {
            href: '/dashboard',
            label: 'Dashboard',
            icon: LayoutDashboard,
            active: currentUrl.startsWith('/dashboard'),
        },
        {
            href: '/sensor',
            label: 'Sensor',
            icon: Activity,
            active: currentUrl.startsWith('/sensor'),
        },
        {
            href: '/laporan',
            label: 'Laporan',
            icon: FileText,
            active: currentUrl.startsWith('/laporan'),
        },
        {
            href: '/settings/profile',
            label: 'Profile',
            icon: User,
            active: currentUrl.startsWith('/settings'),
        },
    ];

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8f5] text-stone-900 dark:bg-[#0d120e] dark:text-stone-100">
            {navigating && (
                <div className="fixed top-0 right-0 left-0 z-50 h-0.5 bg-emerald-200 dark:bg-emerald-950">
                    <div className="h-full w-1/2 animate-pulse bg-emerald-700 dark:bg-emerald-400" />
                </div>
            )}

            <header className="sticky top-0 z-40 border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-[#131a15]">
                <div className="border-b border-emerald-950/10 bg-[#143322] text-emerald-50 dark:border-stone-800 dark:bg-[#09150e]">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] sm:px-6">
                        <span className="font-medium tracking-wide text-emerald-200/90">
                            DINAS PERTANIAN KABUPATEN BANDUNG
                        </span>
                        <span className="hidden font-mono text-emerald-200/75 sm:inline">
                            SISTEM PERTANIAN PRESISI
                        </span>
                    </div>
                </div>

                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                    <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#166534] text-white dark:bg-emerald-700">
                            <Sprout className="h-4.5 w-4.5" />
                        </div>
                        <span className="truncate text-sm font-bold tracking-tight text-stone-900 sm:text-base dark:text-stone-100">
                            AgriSense – Monitoring Sensor Pertanian Kabupaten Bandung
                        </span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {navigating && (
                            <span className="hidden items-center gap-1.5 text-xs font-medium text-emerald-700 sm:inline-flex dark:text-emerald-400">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Memuat
                            </span>
                        )}

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                            title={isDarkActive ? 'Mode Terang' : 'Mode Gelap'}
                            aria-label="Toggle mode terang atau gelap"
                        >
                            {isDarkActive ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                        </button>

                        <div className="hidden items-center gap-2 border-l border-stone-200 pl-3 text-xs sm:flex dark:border-stone-800">
                            <span className="max-w-36 truncate font-medium text-stone-800 dark:text-stone-200">
                                {user?.name}
                            </span>
                            <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                                    role === 'admin'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                        : 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                                }`}
                            >
                                {role}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 text-stone-700 hover:bg-stone-100 md:hidden dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                            aria-label="Menu navigasi"
                        >
                            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
                        </button>
                    </div>
                </div>

                <nav
                    aria-label="Navigasi Utama"
                    className={`${mobileOpen ? 'block' : 'hidden'} border-t border-stone-100 md:block dark:border-stone-800/80`}
                >
                    <div className="mx-auto flex max-w-7xl flex-col justify-between px-4 sm:px-6 md:flex-row md:items-center">
                        <div className="flex flex-col md:flex-row md:items-center md:gap-6">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`inline-flex items-center gap-2 border-b-2 py-2.5 text-sm font-medium transition md:py-3 ${
                                            item.active
                                                ? 'border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300'
                                                : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between border-t border-stone-100 py-2.5 md:border-t-0 md:py-0 dark:border-stone-800">
                            <span className="text-xs text-stone-500 sm:hidden dark:text-stone-400">
                                {user?.name} ({role})
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-red-50 hover:text-red-700 dark:text-stone-400 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                </nav>
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">{children}</main>

            <footer className="border-t border-stone-200 bg-white px-4 py-4 text-center text-xs text-stone-500 sm:px-6 dark:border-stone-800 dark:bg-[#131a15] dark:text-stone-400">
                © 2025 AgriSense Bandung
            </footer>
        </div>
    );
}
