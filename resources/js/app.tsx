import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'AgriSense';

const appPages = import.meta.glob('./pages/**/*.tsx');
const modulePages = import.meta.glob('../../Modules/*/resources/js/pages/**/*.tsx');

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => {
        if (name.startsWith('Modules/')) {
            const [, moduleName, ...rest] = name.split('/');
            const modulePath = `../../Modules/${moduleName}/resources/js/pages/${rest.join('/')}.tsx`;
            return resolvePageComponent(modulePath, modulePages);
        }

        if (name.includes('::')) {
            const [moduleName, pagePath] = name.split('::');
            const modulePath = `../../Modules/${moduleName}/resources/js/pages/${pagePath}.tsx`;
            return resolvePageComponent(modulePath, modulePages);
        }

        return resolvePageComponent(`./pages/${name}.tsx`, appPages);
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#15803d',
    },
});

// This will set light / dark mode on load...
initializeTheme();
