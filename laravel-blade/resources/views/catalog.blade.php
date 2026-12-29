@extends('layouts.app')

@section('content')
<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <span class="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1d4ed8]">Katalog Resmi</span>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">Barang Temuan Kampus</h1>
    </div>
    <div class="flex items-center gap-2">
      <a href="{{ route('smart-match.index') }}" class="px-4 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[13px] font-bold inline-flex items-center gap-1.5 border border-[#eaedff]">
        <span class="material-symbols-outlined text-[17px] text-[#1d4ed8]">psychology</span>
        <span>Kecocokan Posko</span>
      </a>
      <a href="{{ route('report-lost.show') }}" class="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold">Lapor Hilang</a>
    </div>
  </div>

  <form method="GET" action="{{ route('catalog.index') }}" class="bg-white p-4 rounded-2xl border border-[#eaedff] flex flex-col sm:flex-row gap-3">
    <input type="text" name="q" value="{{ $q }}" placeholder="Cari nama barang, merk, atau lokasi..." class="flex-1 px-4 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[14px]">
    <select name="cat" class="sm:w-56 px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]">
      <option value="all">Semua Kategori</option>
      @foreach ($categories as $k => $lbl)
        <option value="{{ $k }}" {{ $cat === $k ? 'selected' : '' }}>{{ $lbl }}</option>
      @endforeach
    </select>
    <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-[13.5px] font-bold">Filter</button>
  </form>

  <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    @forelse ($items as $item)
      <article class="bg-white rounded-2xl border border-[#eaedff] overflow-hidden flex flex-col justify-between">
        <div>
          <div class="relative h-48 bg-[#f2f3ff] flex items-center justify-center overflow-hidden">
            <span class="material-symbols-outlined text-[36px] text-[#8590a6]">inventory_2</span>
            @if ($item->image_url && preg_match('/^https?:\/\//i', $item->image_url))
              <img src="{{ $item->image_url }}" alt="{{ $item->title }}" referrerpolicy="no-referrer" onerror="this.classList.add('hidden')" class="absolute inset-0 w-full h-full object-cover">
            @endif
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10.5px] font-bold {{ $item->status === 'selesai' ? 'bg-[#00301e] text-[#6ffbbe]' : 'bg-[#091426]/85 text-white' }}">
              {{ $item->status_label }}
            </span>
          </div>
          <div class="p-4 space-y-2">
            <div class="flex items-center justify-between text-[11px] font-mono text-[#45474c]">
              <span>#{{ $item->id }}</span>
              <span class="text-[#1d4ed8] font-sans font-bold">{{ $item->category_label }}</span>
            </div>
            <h2 class="text-[15.5px] font-bold text-[#091426] leading-snug">{{ $item->title }}</h2>
            <p class="text-[12.5px] text-[#45474c] flex items-center gap-1">
              <span class="material-symbols-outlined text-[15px] text-[#1d4ed8]">place</span>
              <span class="truncate">{{ $item->location }}</span>
            </p>
          </div>
        </div>
        <div class="p-4 pt-0">
          @if ($item->status !== 'selesai')
            <a href="{{ route('claim.show', $item->id) }}" class="w-full py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold flex items-center justify-center transition-colors">Ajukan Klaim</a>
          @else
            <div class="w-full py-2 rounded-xl bg-[#f2f3ff] text-[#45474c] text-[12.5px] font-bold text-center">Sudah Dikembalikan</div>
          @endif
        </div>
      </article>
    @empty
      <div class="col-span-full bg-white p-10 rounded-2xl border border-[#eaedff] text-center text-[#45474c]">Belum ada barang yang cocok.</div>
    @endforelse
  </section>
</div>
@endsection
