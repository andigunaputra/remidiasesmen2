<?php

namespace Modules\Sensor\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Modules\Sensor\Http\Requests\StoreSensorRequest;
use Modules\Sensor\Http\Requests\UpdateSensorRequest;
use Modules\Sensor\Models\Sensor;

class SensorController extends Controller
{
    public function index(Request $request)
    {
        $sensors = Sensor::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('nama_sensor', 'like', "%{$search}%")
                        ->orWhere('jenis_sensor', 'like', "%{$search}%")
                        ->orWhere('lokasi_lahan', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Modules/Sensor/Index', [
            'sensors' => $sensors,
            'filters' => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('Modules/Sensor/Form', ['sensor' => null]);
    }

    public function store(StoreSensorRequest $request)
    {
        Sensor::create($request->validated());

        return redirect()->route('sensor.index')->with('success', 'Sensor berhasil ditambahkan.');
    }

    public function edit(Sensor $sensor)
    {
        return Inertia::render('Modules/Sensor/Form', ['sensor' => $sensor]);
    }

    public function update(UpdateSensorRequest $request, Sensor $sensor)
    {
        $sensor->update($request->validated());

        return redirect()->route('sensor.index')->with('success', 'Sensor berhasil diperbarui.');
    }

    public function destroy(Sensor $sensor)
    {
        $sensor->delete();

        return redirect()->route('sensor.index')->with('success', 'Sensor berhasil dihapus.');
    }
}
