<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Sensor\Models\Sensor;

class AgriSenseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@agrisense.test'],
            [
                'name' => 'Admin AgriSense',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'petani@agrisense.test'],
            [
                'name' => 'Petani AgriSense',
                'password' => Hash::make('password'),
                'role' => 'petani',
                'email_verified_at' => now(),
            ]
        );

        $sensors = [
            [
                'nama_sensor' => 'SN-PNG-01 Kelembapan Blok A',
                'jenis_sensor' => 'Kelembapan tanah',
                'lokasi_lahan' => 'Pangalengan - Kebun Kentang Blok A',
                'deskripsi' => 'Sensor kelembapan tanah kedalaman 20 cm untuk irigasi tetes.',
                'ambang_batas' => 45,
            ],
            [
                'nama_sensor' => 'SN-CWD-02 Suhu Stroberi',
                'jenis_sensor' => 'Suhu',
                'lokasi_lahan' => 'Ciwidey - Lahan Stroberi Rancabali',
                'deskripsi' => 'Pemantauan suhu udara mikro di rumah kaca dataran tinggi.',
                'ambang_batas' => 28,
            ],
            [
                'nama_sensor' => 'SN-KRT-03 pH Tanah Kopi',
                'jenis_sensor' => 'pH',
                'lokasi_lahan' => 'Kertasari - Perkebunan Kopi Arabika',
                'deskripsi' => 'Mengukur tingkat keasaman tanah pada blok pembibitan kopi.',
                'ambang_batas' => 6,
            ],
            [
                'nama_sensor' => 'SN-SRG-04 Curah Hujan Padi',
                'jenis_sensor' => 'Curah hujan',
                'lokasi_lahan' => 'Soreang - Persawahan Cingcin',
                'deskripsi' => 'Penakar curah hujan otomatis untuk jadwal tanam padi.',
                'ambang_batas' => 80,
            ],
            [
                'nama_sensor' => 'SN-MJL-05 Kelembapan Sawah',
                'jenis_sensor' => 'Kelembapan tanah',
                'lokasi_lahan' => 'Majalaya - Sawah Irigasi Utara',
                'deskripsi' => 'Sensor kadar air tanah fase vegetatif tanaman padi.',
                'ambang_batas' => 60,
            ],
            [
                'nama_sensor' => 'SN-RCK-06 Suhu Lahan Bawang',
                'jenis_sensor' => 'Suhu',
                'lokasi_lahan' => 'Rancaekek - Lahan Hortikultura Timur',
                'deskripsi' => 'Monitoring suhu permukaan lahan bawang daun.',
                'ambang_batas' => 30,
            ],
            [
                'nama_sensor' => 'SN-AJS-07 pH Lahan Tomat',
                'jenis_sensor' => 'pH',
                'lokasi_lahan' => 'Arjasari - Blok Terasering Barat',
                'deskripsi' => 'Sensor pH media tanam tomat ceri.',
                'ambang_batas' => 7,
            ],
            [
                'nama_sensor' => 'SN-CPR-08 Curah Hujan Hilir',
                'jenis_sensor' => 'Curah hujan',
                'lokasi_lahan' => 'Ciparay - Kawasan Pertanian Terpadu',
                'deskripsi' => 'Sensor curah hujan untuk peringatan dini genangan lahan.',
                'ambang_batas' => 100,
            ],
            [
                'nama_sensor' => 'SN-PCT-09 Kelembapan Kubis',
                'jenis_sensor' => 'Kelembapan tanah',
                'lokasi_lahan' => 'Pacet - Lahan Sayuran Blok C',
                'deskripsi' => 'Pemantauan kelembapan akar tanaman kubis dataran tinggi.',
                'ambang_batas' => 50,
            ],
            [
                'nama_sensor' => 'SN-BJR-10 Suhu Cabai Merah',
                'jenis_sensor' => 'Suhu',
                'lokasi_lahan' => 'Banjaran - Kebun Cabai Kelompok Tani',
                'deskripsi' => 'Sensor suhu ambien area pertanaman cabai merah keriting.',
                'ambang_batas' => 32,
            ],
            [
                'nama_sensor' => 'SN-CMY-11 pH Kebun Teh',
                'jenis_sensor' => 'pH',
                'lokasi_lahan' => 'Cimenyan - Lereng Utara Bandung',
                'deskripsi' => 'Pengukuran pH tanah berkala pada lahan hortikultura lereng.',
                'ambang_batas' => 5,
            ],
            [
                'nama_sensor' => 'SN-IBN-12 Curah Hujan Hulu',
                'jenis_sensor' => 'Curah hujan',
                'lokasi_lahan' => 'Ibun - Lahan Pertanian Kamojang',
                'deskripsi' => 'Sensor curah hujan intensitas tinggi area hulu.',
                'ambang_batas' => 90,
            ],
        ];

        foreach ($sensors as $sensor) {
            Sensor::firstOrCreate(
                ['nama_sensor' => $sensor['nama_sensor']],
                $sensor
            );
        }
    }
}
