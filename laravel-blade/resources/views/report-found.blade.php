@extends('layouts.app')

@section('title', 'Lapor Penemuan — Kembali Pulang')

@section('content')
@php
  $isStaff = auth()->user()?->isStaff() ?? false;
@endphp

<div class="max-w-3xl mx-auto space-y-6">
  <div>
    <p class="text-[11px] font-bold uppercase tracking-wider text-[#00a472]">
      {{ $isStaff ? 'Pencatatan Petugas Posko' : 'Laporan Warga Kampus' }}
    </p>
    <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
      {{ $isStaff ? 'Input Barang Temuan Baru' : 'Lapor Barang Ditemukan' }}
    </h1>
    <p class="text-[13.5px] text-[#45474c] mt-1">
      @if ($isStaff)
        Barang yang dicatat oleh petugas akan langsung berstatus <strong>Diverifikasi</strong> dan tampil di katalog mahasiswa.
      @else
        Barang temuan akan masuk ke antrean verifikasi fisik posko sebelum ditayangkan ke katalog publik.
      @endif
    </p>
  </div>

  <form method="POST" action="{{ route('report-found.store') }}" class="bg-white rounded-3xl border border-[#eaedff] shadow-sm p-6 sm:p-8 space-y-5">
    @csrf

    <div class="grid sm:grid-cols-2 gap-5">
      <div class="sm:col-span-2">
        <label for="title" class="block text-[13px] font-bold text-[#091426] mb-1.5">Nama Barang Temuan *</label>
        <input id="title" name="title" type="text" required maxlength="180"
               value="{{ old('title') }}"
               placeholder="Contoh: Botol Minum Corkcicle Hitam, TWS Sony, Kartu KTM"
               class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
      </div>

      <div>
        <label for="category" class="block text-[13px] font-bold text-[#091426] mb-1.5">Kategori Barang *</label>
        <select id="category" name="category" required
                class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
          @foreach ($categories as $key => $label)
            <option value="{{ $key }}" @selected(old('category') === $key)>{{ $label }}</option>
          @endforeach
        </select>
      </div>

      <div>
        <label for="location" class="block text-[13px] font-bold text-[#091426] mb-1.5">Lokasi Ditemukan *</label>
        <input id="location" name="location" type="text" required maxlength="180"
               value="{{ old('location') }}"
               placeholder="Contoh: Perpustakaan Pusat Lt. 2 Meja 14"
               class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
      </div>

      <div class="sm:col-span-2">
        <label for="storage_location" class="block text-[13px] font-bold text-[#091426] mb-1.5">Lokasi Penyimpanan / Posko</label>
        <input id="storage_location" name="storage_location" type="text" maxlength="180"
               value="{{ old('storage_location', 'Posko K3L Perpustakaan Pusat Lt. 1') }}"
               placeholder="Contoh: Loker B-04 Posko K3L Perpustakaan Pusat Lt. 1"
               class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
      </div>

      <div class="sm:col-span-2">
        <label for="image_url" class="block text-[13px] font-bold text-[#091426] mb-1.5">URL Foto Barang (Opsional)</label>
        <input id="image_url" name="image_url" type="url"
               value="{{ old('image_url') }}"
               placeholder="https://contoh.ac.id/foto-barang.jpg"
               class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
        <p class="text-[11.5px] text-[#45474c] mt-1">Hanya menerima tautan http:// atau https:// yang valid.</p>
      </div>
    </div>

    <div>
      <label for="public_desc" class="block text-[13px] font-bold text-[#091426] mb-1.5">Deskripsi Umum (Tampil Publik) *</label>
      <textarea id="public_desc" name="public_desc" rows="3" required
                placeholder="Hindari mencantumkan ciri rahasia atau nomor seri lengkap di sini..."
                class="w-full px-4 py-3 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">{{ old('public_desc') }}</textarea>
    </div>

    <div class="rounded-2xl bg-[#f2f3ff] border border-[#dae2fd] p-4 space-y-2">
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined text-[#1d4ed8] text-[19px]">verified_user</span>
        <label for="secret_clue_registered" class="text-[13px] font-bold text-[#091426]">Ciri Rahasia Barang (Disembunyikan dari Publik) *</label>
      </div>
      <p class="text-[12px] text-[#45474c]">
        Dicatat khusus untuk pembanding ketika ada mahasiswa mengajukan klaim kepemilikan.
      </p>
      <textarea id="secret_clue_registered" name="secret_clue_registered" rows="3" required
                placeholder="Contoh: Ada stiker kecil bertuliskan inisial di balik casing, isi 3 kartu tertentu, dll..."
                class="w-full px-4 py-3 rounded-xl bg-white border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">{{ old('secret_clue_registered') }}</textarea>
    </div>

    <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
      <a href="{{ $isStaff ? route('coordinator.index') : route('catalog.index') }}"
         class="px-5 py-3 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[13.5px] font-bold text-center">
        Batal
      </a>
      <button type="submit" class="px-6 py-3 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">inventory_2</span>
        <span>Simpan Barang Temuan</span>
      </button>
    </div>
  </form>
</div>
@endsection
