<?php

namespace Modules\Laporan\Providers;

use Illuminate\Support\ServiceProvider;

class LaporanServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__ . '/../database/migrations');
    }
}
