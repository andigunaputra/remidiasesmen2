<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $sensorsByType = Sensor::query()
                ->selectRaw('jenis_sensor, count(*) as total')
                ->groupBy('jenis_sensor')
                ->pluck('total', 'jenis_sensor');

            $recentReports = Laporan::with(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name'])
                ->latest()
                ->take(5)
                ->get();

            return Inertia::render('dashboard', [
                'stats' => [
                    'sensors' => Sensor::count(),
                    'reports' => Laporan::count(),
                    'byType' => $sensorsByType,
                ],
                'recentReports' => $recentReports,
            ]);
        }

        return Inertia::render('dashboard', [
            'reports' => Laporan::with('sensor')
                ->where('user_id', $user->id)
                ->latest()
                ->get(),
            'sensorCount' => Sensor::count(),
        ]);
    }
}
