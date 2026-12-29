@extends('layouts.app')

@section('content')
<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1d4ed8]">
        <span class="material-symbols-outlined text-[15px]">psychology</span>
        Smart Match · Otomatis
      </span>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-[#091426]">Kecocokan Posko</h1>
    </div>
    <a href="{{ route('report-lost.show') }}" class="px-4 py-2 rounded-xl bg-white border border-[#eaedff] hover:bg-[#f2f3ff] text-[#091426] text-[13px] font-bold">← Kembali ke Form Lapor</a>
  </div>

  <form method="GET" action="{{ route('smart-match.index') }}" class="bg-white p-4 rounded-2xl border border-[#eaedff] flex flex-col sm:flex-row gap-3">
    <input type="text" name="q" value="{{ $q }}" placeholder="Ketik nama barang, merk, warna, atau lokasi..." class="flex-1 px-4 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[14px]">
    <select name="cat" class="sm:w-56 px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]">
      <option value="all">Semua Kategori</option>
      @foreach ($categories as $k => $lbl)
        <option value="{{ $k }}" {{ $cat === $k ? 'selected' : '' }}>{{ $lbl }}</option>
      @endforeach
    </select>
    <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-[13.5px] font-bold">Cocokkan</button>
  </form>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    @forelse ($matches as $m)
      @php $item = $m['item']; $score = $m['score']; @endphp
      <article class="bg-white p-4 rounded-2xl border {{ $score >= 88 ? 'border-[#1d4ed8]/35 shadow-sm' : 'border-[#eaedff]' }} flex flex-col justify-between gap-4">
        <div class="space-y-3">
          <div class="flex gap-3 items-start">
            <div class="relative w-20 h-20 rounded-xl bg-[#f2f3ff] overflow-hidden shrink-0 flex items-center justify-center border border-[#eaedff]">
              <span class="material-symbols-outlined text-[24px] text-[#8590a6]">inventory_2</span>
              @if ($item->image_url && preg_match('/^https?:\/\//i', $item->image_url))
                <img src="{{ $item->image_url }}" alt="{{ $item->title }}" referrerpolicy="no-referrer" onerror="this.classList.add('hidden')" class="absolute inset-0 w-full h-full object-cover">
              @endif
            </div>
            <div class="min-w-0">
              <span class="inline-block px-2 py-0.5 rounded text-[10px] font-bold {{ $score >= 88 ? 'bg-[#00301e] text-[#6ffbbe]' : 'bg-[#eaedff] text-[#45474c]' }}">
                {{ $score >= 88 ? "Cocok Tinggi ({$score}%)" : "Mirip ({$score}%)" }}
              </span>
              <h2 class="text-[15px] font-bold text-[#091426] mt-1">{{ $item->title }}</h2>
            </div>
          </div>
          <p class="text-[12px] text-[#45474c]">{{ $item->location }} · Disimpan: {{ $item->storage_location }}</p>
        </div>
        <a href="{{ route('claim.show', $item->id) }}" class="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[13px] font-bold text-center">Cocok, Ajukan Klaim Sekarang</a>
      </article>
    @empty
      <div class="col-span-full bg-white p-10 rounded-2xl border border-[#eaedff] text-center space-y-2">
        <p class="font-bold text-[#091426]">Belum ada kecocokan untuk kata kunci ini</p>
        <a href="{{ route('report-lost.show') }}" class="inline-block px-4 py-2 rounded-xl bg-[#091426] text-white text-[13px] font-bold">Buat Laporan Kehilangan</a>
      </div>
    @endforelse
  </div>

  <div class="bg-white p-4 rounded-2xl border border-[#eaedff] flex items-center justify-between text-[13px]">
    <span class="text-[#45474c]">Tingkat pengembalian aktif Posko K3L</span>
    <strong class="text-xl font-extrabold text-[#1d4ed8] tabular-nums">{{ $recoveryRate }}%</strong>
  </div>
</div>
@endsection
