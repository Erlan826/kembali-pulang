@extends('layouts.app')

@section('content')
<div class="space-y-8">
  <!-- Minimalist Hero -->
  <section class="bg-white rounded-3xl border border-[#eaedff] p-6 sm:p-10">
    <div class="max-w-2xl space-y-5">
      <p class="text-[12px] font-semibold text-[#1d4ed8]">
        Layanan Temuan Kampus · K3L &amp; Kemahasiswaan
      </p>
      <h1 class="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#091426] tracking-tight leading-[1.15]">
        Barang Hilang Kampus, Kembali Lebih Cepat.
      </h1>
      <p class="text-[15px] text-[#45474c] leading-relaxed max-w-lg">
        Pantau statistik temuan secara terbuka. Masuk akun untuk melihat katalog &amp; mengajukan klaim.
      </p>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <a href="{{ route('auth.show') }}" class="px-5 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px] inline-flex items-center gap-2 transition-colors">
          <span class="material-symbols-outlined text-[18px]">login</span>
          <span>Masuk / Daftar</span>
        </a>
        <a href="#posko-flow" class="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] font-semibold text-[13.5px] inline-flex items-center gap-1.5 transition-colors">
          <span class="material-symbols-outlined text-[18px] text-[#1d4ed8]">location_on</span>
          <span>Lokasi Posko</span>
        </a>
      </div>
    </div>
  </section>

  <!-- Live Stats -->
  <section class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-[16px] font-bold text-[#091426]">Statistik Hari Ini</h2>
      <span class="text-[12px] text-[#45474c]">Data Real-Time</span>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
        <div>
          <span class="text-[12px] text-[#45474c] block">Ditemukan</span>
          <span class="text-3xl font-extrabold text-[#091426] tabular-nums mt-1 block">{{ $totalFound }}</span>
          <span class="text-[11px] text-[#1d4ed8] font-semibold mt-1 block">{{ $readyToClaim }} siap klaim</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#f2f3ff] text-[#1d4ed8] flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">inventory_2</span></div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
        <div>
          <span class="text-[12px] text-[#45474c] block">Hilang Aktif</span>
          <span class="text-3xl font-extrabold text-[#ba1a1a] tabular-nums mt-1 block">{{ $activeLost }}</span>
          <span class="text-[11px] text-[#45474c] mt-1 block">Dalam pantauan</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#ffdad6]/50 text-[#ba1a1a] flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">campaign</span></div>
      </div>
      <div class="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
        <div>
          <span class="text-[12px] text-[#45474c] block">Verifikasi</span>
          <span class="text-3xl font-extrabold text-[#1d4ed8] tabular-nums mt-1 block">{{ $inVerification }}</span>
          <span class="text-[11px] text-[#45474c] mt-1 block">Audit loket</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-[#f2f3ff] text-[#1d4ed8] flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">fact_check</span></div>
      </div>
      <div class="bg-[#091426] text-white p-5 rounded-2xl flex items-center justify-between">
        <div>
          <span class="text-[12px] text-[#b7c4ff] block">Dikembalikan</span>
          <span class="text-3xl font-extrabold text-white tabular-nums mt-1 block">{{ $completed }}</span>
          <span class="text-[11px] text-[#6ffbbe] font-semibold mt-1 block">{{ $recoveryPct }}% tuntas</span>
        </div>
        <div class="w-10 h-10 rounded-xl bg-white/10 text-[#6ffbbe] flex items-center justify-center"><span class="material-symbols-outlined text-[20px]">task_alt</span></div>
      </div>
    </div>
  </section>

  <!-- Flow & Posko -->
  <section id="posko-flow" class="grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-24">
    <div class="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#eaedff] space-y-5">
      <h2 class="text-[16px] font-bold text-[#091426]">Alur Pengambilan</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
          <div class="flex items-center justify-between"><span class="text-[12px] font-mono font-bold text-[#1d4ed8]">01</span><span class="material-symbols-outlined text-[20px]">login</span></div>
          <p class="text-[14px] font-bold text-[#091426]">Masuk Akun</p>
          <p class="text-[12px] text-[#45474c]">Cek katalog &amp; klaim</p>
        </div>
        <div class="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
          <div class="flex items-center justify-between"><span class="text-[12px] font-mono font-bold text-[#1d4ed8]">02</span><span class="material-symbols-outlined text-[20px]">verified_user</span></div>
          <p class="text-[14px] font-bold text-[#091426]">Cocokkan Ciri</p>
          <p class="text-[12px] text-[#45474c]">Validasi petugas</p>
        </div>
        <div class="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
          <div class="flex items-center justify-between"><span class="text-[12px] font-mono font-bold text-[#1d4ed8]">03</span><span class="material-symbols-outlined text-[20px]">qr_code_2</span></div>
          <p class="text-[14px] font-bold text-[#091426]">Ambil di Posko</p>
          <p class="text-[12px] text-[#45474c]">KTM asli + QR</p>
        </div>
      </div>
    </div>

    <div class="lg:col-span-5 bg-[#091426] text-white p-6 rounded-2xl flex flex-col justify-between gap-5">
      <div class="space-y-1.5">
        <span class="text-[12px] font-semibold text-[#6ffbbe] block">Posko Utama K3L</span>
        <h3 class="text-[18px] font-bold">Perpustakaan Pusat Lt. 1</h3>
        <p class="text-[13px] text-[#b7c4ff]">Sen–Jum 08.00–16.30 · Sab 09.00–13.00 WIB</p>
      </div>
      <div class="flex items-center gap-2">
        <a href="{{ route('auth.show') }}" class="flex-1 text-center py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[13px] font-bold">Masuk / Daftar</a>
      </div>
    </div>
  </section>
</div>
@endsection
