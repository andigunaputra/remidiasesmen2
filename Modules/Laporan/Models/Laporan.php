<?php

namespace Modules\Laporan\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Modules\Sensor\Models\Sensor;

class Laporan extends Model
{
    protected $table = 'laporans';
    protected $fillable = ['user_id', 'sensor_id', 'deskripsi_laporan', 'file_bukti', 'nama_file'];
    public function sensor() { return $this->belongsTo(Sensor::class); }
    public function user() { return $this->belongsTo(User::class); }
}
