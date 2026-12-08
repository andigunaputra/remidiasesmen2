<?php

namespace Modules\Sensor\Providers;

use Illuminate\Support\ServiceProvider;

class SensorServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->loadMigrationsFrom(__DIR__ . '/../database/migrations');
    }
}
