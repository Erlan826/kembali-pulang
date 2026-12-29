@extends('layouts.app')

@section('content')
<div class="max-w-4xl mx-auto space-y-6">
  <a href="{{ route('catalog.index') }}" class="inline-flex items-center gap-1 text-[13px] font-bold text-[#45474c] hover:text-[#091426]">
    <span class="material-symbols-outlined text-[16px]">arrow_back</span>
    <span>Kembali ke Katalog</span>
  </a>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <aside class="lg:col-span-5 bg-white rounded-2xl border border-[#eaedff] p-4 space-y-3">
      <div class="relative h-52 rounded-xl bg-[#f2f3ff] overflow-hidden flex items-center justify-center">
        <span class="material-symbols-outlined text-[38px] text-[#8590a6]">inventory_2</span>
        @if ($item->image_url && preg_match('/^https?:\/\//i', $item->image_url))
          <img src="{{ $item->image_url }}" alt="{{ $item->title }}" referrerpolicy="no-referrer" onerror="this.classList.add('hidden')" class="absolute inset-0 w-full h-full object-cover">
        @endif
      </div>
      <span class="text-[11px] font-bold uppercase text-[#1d4ed8]">{{ $item->category_label }}</span>
      <h1 class="text-[18px] font-extrabold text-[#091426]">{{ $item->title }}</h1>
      <p class="text-[12.5px] text-[#45474c]">{{ $item->public_desc }}</p>
      <p class="text-[12px] text-[#45474c] border-t border-[#f2f3ff] pt-2">
        <strong>Ditemukan:</strong> {{ $item->location }}<br>
        <strong>Disimpan:</strong> {{ $item->storage_location }}
      </p>
    </aside>

    <section class="lg:col-span-7 bg-white rounded-2xl border border-[#eaedff] p-6">
      <h2 class="text-[17px] font-bold text-[#091426] mb-4">Formulir Klaim Kepemilikan</h2>
      <form method="POST" action="{{ route('claim.submit', $item->id) }}" class="space-y-4">
        @csrf
        <div>
          <label class="block text-[13px] font-bold mb-1">Ciri Rahasia Barang Anda *</label>
          <textarea name="secret_answer" rows="4" required minlength="15" placeholder="Sebutkan stiker, lecet khusus, wallpaper, nama Bluetooth, atau isi barang..." class="w-full p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]">{{ old('secret_answer') }}</textarea>
          <span class="text-[11px] text-[#45474c]">Minimal 15 karakter. Hanya dilihat petugas posko saat validasi.</span>
        </div>
        <div>
          <label class="block text-[13px] font-bold mb-1">Metode Pengambilan</label>
          <select name="pickup_method" class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]">
            <option value="direct">Ambil Sendiri di Posko (Bawa KTM/KTP Asli)</option>
            <option value="proxy">Diwakilkan dengan Surat Kuasa</option>
          </select>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-[13.5px]">Kirim Pengajuan Klaim</button>
      </form>
    </section>
  </div>
</div>
@endsection
