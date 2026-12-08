<?php

namespace Modules\Laporan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'sensor_id' => ['required', 'exists:sensors,id'],
            'deskripsi_laporan' => ['required', 'string'],
            'file_bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'sensor_id.required' => 'Sensor wajib dipilih.',
            'sensor_id.exists' => 'Sensor yang dipilih tidak ditemukan.',
            'deskripsi_laporan.required' => 'Deskripsi kondisi sensor wajib diisi.',
            'file_bukti.file' => 'Bukti harus berupa berkas yang valid.',
            'file_bukti.mimes' => 'Format file bukti harus JPG, PNG, atau PDF.',
            'file_bukti.max' => 'Ukuran file bukti maksimal 2 MB.',
        ];
    }
}
