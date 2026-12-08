<?php

namespace Modules\Sensor\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSensorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'nama_sensor' => ['required', 'string', 'max:255'],
            'jenis_sensor' => ['required', 'string', 'max:100'],
            'lokasi_lahan' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'ambang_batas' => ['nullable', 'integer'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_sensor.required' => 'Nama sensor wajib diisi.',
            'nama_sensor.max' => 'Nama sensor maksimal 255 karakter.',
            'jenis_sensor.required' => 'Jenis sensor wajib dipilih.',
            'lokasi_lahan.required' => 'Lokasi lahan wajib diisi.',
            'lokasi_lahan.max' => 'Lokasi lahan maksimal 255 karakter.',
            'ambang_batas.integer' => 'Ambang batas harus berupa angka bulat.',
        ];
    }
}
