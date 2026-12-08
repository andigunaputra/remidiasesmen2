<?php

namespace Modules\Laporan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Modules\Laporan\Http\Requests\StoreLaporanRequest;
use Modules\Laporan\Http\Requests\UpdateLaporanRequest;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;

class LaporanController extends Controller
{
    private function visibleReports(Request $request)
    {
        return Laporan::with(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name,email'])
            ->when($request->user()->role !== 'admin', fn ($q) => $q->where('user_id', $request->user()->id));
    }

    public function index(Request $request)
    {
        return inertia('Modules/Laporan/Index', [
            'sensors' => Sensor::orderBy('nama_sensor')->get(['id', 'nama_sensor', 'jenis_sensor', 'lokasi_lahan']),
            'reports' => $this->visibleReports($request)->latest()->get(),
            'isAdmin' => $request->user()->role === 'admin',
        ]);
    }

    public function store(StoreLaporanRequest $request)
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('file_bukti')) {
            $file = $request->file('file_bukti');
            $data['file_bukti'] = $file->store('bukti-laporan', 'public');
            $data['nama_file'] = $file->getClientOriginalName();
        }

        $report = Laporan::create($data)->load(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name,email']);

        return response()->json([
            'message' => 'Laporan berhasil ditambahkan.',
            'report' => $report,
        ], 201);
    }

    public function update(UpdateLaporanRequest $request, Laporan $laporan)
    {
        abort_unless($request->user()->role === 'admin' || $laporan->user_id === $request->user()->id, 403);

        $data = $request->validated();

        if ($request->hasFile('file_bukti')) {
            if ($laporan->file_bukti) {
                Storage::disk('public')->delete($laporan->file_bukti);
            }
            $file = $request->file('file_bukti');
            $data['file_bukti'] = $file->store('bukti-laporan', 'public');
            $data['nama_file'] = $file->getClientOriginalName();
        }

        $laporan->update($data);

        return response()->json([
            'message' => 'Laporan berhasil diperbarui.',
            'report' => $laporan->fresh()->load(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name,email']),
        ]);
    }

    public function destroy(Request $request, Laporan $laporan)
    {
        abort_unless($request->user()->role === 'admin' || $laporan->user_id === $request->user()->id, 403);

        if ($laporan->file_bukti) {
            Storage::disk('public')->delete($laporan->file_bukti);
        }

        $laporan->delete();

        return response()->json(['message' => 'Laporan berhasil dihapus.']);
    }
}
