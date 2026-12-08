<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;

test('newly registered users automatically receive the petani role', function () {
    $this->post('/register', [
        'name' => 'Petani Baru',
        'email' => 'petani.baru@agrisense.test',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertRedirect(route('dashboard', absolute: false));

    $user = User::where('email', 'petani.baru@agrisense.test')->firstOrFail();
    expect($user->role)->toBe('petani');
});

test('dashboard returns role-specific data for admin and petani', function () {
    $admin = User::factory()->admin()->create();
    $petani = User::factory()->create();

    $sensor = Sensor::create([
        'nama_sensor' => 'Sensor Uji 1',
        'jenis_sensor' => 'Suhu',
        'lokasi_lahan' => 'Pangalengan',
        'ambang_batas' => 30,
    ]);

    Laporan::create([
        'user_id' => $petani->id,
        'sensor_id' => $sensor->id,
        'deskripsi_laporan' => 'Pembacaan suhu meningkat drastis.',
    ]);

    $this->actingAs($admin)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('auth.user.role', 'admin')
            ->where('stats.sensors', 1)
            ->where('stats.reports', 1)
        );

    $this->actingAs($petani)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('auth.user.role', 'petani')
            ->has('reports', 1)
        );
});

test('petani gets 403 forbidden when accessing admin sensor routes', function () {
    $petani = User::factory()->create();
    $sensor = Sensor::create([
        'nama_sensor' => 'Sensor Kelembapan',
        'jenis_sensor' => 'Kelembapan tanah',
        'lokasi_lahan' => 'Ciwidey',
    ]);

    $this->actingAs($petani)->get('/sensor')->assertOk();
    $this->actingAs($petani)->get('/sensor/create')->assertForbidden();
    $this->actingAs($petani)->post('/sensor', [
        'nama_sensor' => 'Baru',
        'jenis_sensor' => 'pH',
        'lokasi_lahan' => 'Soreang',
    ])->assertForbidden();
    $this->actingAs($petani)->get("/sensor/{$sensor->id}/edit")->assertForbidden();
    $this->actingAs($petani)->put("/sensor/{$sensor->id}", [
        'nama_sensor' => 'Ubah',
        'jenis_sensor' => 'pH',
        'lokasi_lahan' => 'Soreang',
    ])->assertForbidden();
    $this->actingAs($petani)->delete("/sensor/{$sensor->id}")->assertForbidden();
});

test('admin can perform full sensor CRUD with validation and pagination', function () {
    $admin = User::factory()->admin()->create();

    foreach (range(1, 12) as $i) {
        Sensor::create([
            'nama_sensor' => "Sensor {$i}",
            'jenis_sensor' => 'pH',
            'lokasi_lahan' => "Blok {$i}",
            'ambang_batas' => 7,
        ]);
    }

    $this->actingAs($admin)
        ->get('/sensor')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Modules/Sensor/Index', false)
            ->has('sensors.data', 10)
        );

    expect(file_exists(base_path('Modules/Sensor/resources/js/pages/Index.tsx')))->toBeTrue();
    expect(file_exists(base_path('Modules/Sensor/resources/js/pages/Form.tsx')))->toBeTrue();

    $this->actingAs($admin)
        ->post('/sensor', [
            'nama_sensor' => '',
            'jenis_sensor' => 'Suhu',
            'lokasi_lahan' => '',
            'ambang_batas' => 'bukan-angka',
        ])
        ->assertSessionHasErrors(['nama_sensor', 'lokasi_lahan', 'ambang_batas']);

    $this->actingAs($admin)
        ->post('/sensor', [
            'nama_sensor' => 'Sensor Baru',
            'jenis_sensor' => 'Curah hujan',
            'lokasi_lahan' => 'Kertasari',
            'deskripsi' => 'Penakar hujan',
            'ambang_batas' => 85,
        ])
        ->assertRedirect(route('sensor.index'));

    $created = Sensor::where('nama_sensor', 'Sensor Baru')->firstOrFail();

    $this->actingAs($admin)
        ->put("/sensor/{$created->id}", [
            'nama_sensor' => 'Sensor Diperbarui',
            'jenis_sensor' => 'Curah hujan',
            'lokasi_lahan' => 'Kertasari Selatan',
            'ambang_batas' => 90,
        ])
        ->assertRedirect(route('sensor.index'));

    expect($created->fresh()->nama_sensor)->toBe('Sensor Diperbarui');

    $this->actingAs($admin)
        ->delete("/sensor/{$created->id}")
        ->assertRedirect(route('sensor.index'));

    expect($created->fresh())->toBeNull();
});

test('petani can create update and delete own reports via ajax json with file upload', function () {
    Storage::fake('public');

    $petaniA = User::factory()->create();
    $petaniB = User::factory()->create();
    $admin = User::factory()->admin()->create();

    $sensor = Sensor::create([
        'nama_sensor' => 'Sensor Tanah Pangalengan',
        'jenis_sensor' => 'Kelembapan tanah',
        'lokasi_lahan' => 'Pangalengan',
    ]);

    $this->actingAs($petaniA)
        ->postJson('/laporan', [
            'sensor_id' => '',
            'deskripsi_laporan' => '',
            'file_bukti' => UploadedFile::fake()->create('script.exe', 100),
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['sensor_id', 'deskripsi_laporan', 'file_bukti']);

    $createResponse = $this->actingAs($petaniA)
        ->post('/laporan', [
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Kabel sensor putus di blok timur.',
            'file_bukti' => UploadedFile::fake()->create('bukti.jpg', 100, 'image/jpeg'),
        ], ['Accept' => 'application/json'])
        ->assertStatus(201);

    $reportId = $createResponse->json('report.id');
    $storedPath = $createResponse->json('report.file_bukti');

    expect($storedPath)->not->toBeNull();
    Storage::disk('public')->assertExists($storedPath);

    // Petani B cannot update or delete Petani A's report
    $this->actingAs($petaniB)
        ->post("/laporan/{$reportId}", [
            '_method' => 'PUT',
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Coba ubah laporan orang lain',
        ], ['Accept' => 'application/json'])
        ->assertForbidden();

    $this->actingAs($petaniB)
        ->deleteJson("/laporan/{$reportId}")
        ->assertForbidden();

    // Petani A can update their own report via _method=PUT + FormData
    $this->actingAs($petaniA)
        ->post("/laporan/{$reportId}", [
            '_method' => 'PUT',
            'sensor_id' => $sensor->id,
            'deskripsi_laporan' => 'Kabel sudah disambung namun pembacaan tetap 0.',
            'file_bukti' => UploadedFile::fake()->create('dokumen.pdf', 120, 'application/pdf'),
        ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('report.deskripsi_laporan', 'Kabel sudah disambung namun pembacaan tetap 0.');

    // Admin can view and delete any report
    $this->actingAs($admin)
        ->get('/laporan')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Modules/Laporan/Index', false)
            ->where('isAdmin', true)
            ->has('reports', 1)
        );

    expect(file_exists(base_path('Modules/Laporan/resources/js/pages/Index.tsx')))->toBeTrue();

    $this->actingAs($admin)
        ->deleteJson("/laporan/{$reportId}")
        ->assertOk();

    expect(Laporan::find($reportId))->toBeNull();
});
