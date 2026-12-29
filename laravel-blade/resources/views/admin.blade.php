@extends('layouts.app')

@section('title', 'Dashboard Admin K3L — Kembali Pulang')

@section('content')
<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">Pengawasan &amp; Arsip</p>
      <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
        Dashboard Admin K3L
      </h1>
      <p class="text-[13.5px] text-[#45474c] mt-1">
        Ringkasan statistik barang temuan kampus, arsip Berita Acara Penyerahan, dan ekspor laporan CSV.
      </p>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <a href="{{ route('admin.export') }}" class="px-4 py-2.5 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[13px] font-bold inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-[18px]">download</span>
        <span>Ekspor CSV</span>
      </a>
      <a href="{{ route('coordinator.index') }}" class="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold">
        Buka Posko
      </a>
    </div>
  </div>

  @php
    $rate = $totalFound > 0 ? (int) round(($completed / $totalFound) * 100) : 0;
  @endphp

  <!-- KPI Summary -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Total Barang Terdata</p>
      <p class="text-[28px] font-extrabold text-[#091426] mt-1">{{ $totalFound }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Klaim Menunggu</p>
      <p class="text-[28px] font-extrabold text-[#1d4ed8] mt-1">{{ $pendingClaims }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Selesai Dikembalikan</p>
      <p class="text-[28px] font-extrabold text-[#00a472] mt-1">{{ $completed }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Tingkat Pengembalian</p>
      <p class="text-[28px] font-extrabold text-[#091426] mt-1">{{ $rate }}%</p>
    </div>
  </div>

  <!-- Archive Table -->
  <section class="bg-white rounded-3xl border border-[#eaedff] overflow-hidden">
    <div class="px-6 py-4 border-b border-[#f2f3ff] flex items-center justify-between">
      <div>
        <h2 class="text-[16px] font-extrabold text-[#091426]">Arsip Berita Acara Penyerahan</h2>
        <p class="text-[12.5px] text-[#45474c]">Dokumen resmi serah terima yang telah diselesaikan di posko.</p>
      </div>
      <span class="px-2.5 py-1 rounded-lg bg-[#f2f3ff] font-mono text-[12px] font-bold text-[#091426]">{{ $records->count() }}</span>
    </div>

    @if ($records->isEmpty())
      <div class="p-10 text-center text-[13.5px] text-[#45474c]">Belum ada arsip Berita Acara Penyerahan.</div>
    @else
      <div class="overflow-x-auto">
        <table class="w-full text-left text-[13px]">
          <thead class="bg-[#faf8ff] text-[#45474c] text-[11.5px] uppercase tracking-wider">
            <tr>
              <th class="px-6 py-3 font-bold">No. Berita Acara</th>
              <th class="px-4 py-3 font-bold">Barang</th>
              <th class="px-4 py-3 font-bold">Penerima</th>
              <th class="px-4 py-3 font-bold">Petugas</th>
              <th class="px-4 py-3 font-bold">Tanggal</th>
              <th class="px-6 py-3 font-bold text-right">Dokumen</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#f2f3ff]">
            @foreach ($records as $rec)
              <tr>
                <td class="px-6 py-4 font-mono text-[12px] font-bold text-[#1d4ed8]">{{ $rec->bap_number }}</td>
                <td class="px-4 py-4">
                  <p class="font-bold text-[#091426]">{{ $rec->item?->title ?? $rec->item_id }}</p>
                  <p class="font-mono text-[11px] text-[#45474c]">{{ $rec->item_id }}</p>
                </td>
                <td class="px-4 py-4">
                  <p class="font-semibold text-[#091426]">{{ $rec->recipient_name }}</p>
                  <p class="font-mono text-[11px] text-[#45474c]">{{ $rec->recipient_nim }}</p>
                </td>
                <td class="px-4 py-4 text-[#45474c]">{{ $rec->officer_name }}</td>
                <td class="px-4 py-4 text-[#45474c] whitespace-nowrap">
                  {{ optional($rec->handed_over_at)->format('d/m/Y H:i') ?? '-' }}
                </td>
                <td class="px-6 py-4 text-right">
                  <a href="{{ route('bap.print', ['bap' => $rec->bap_number]) }}"
                     class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[12px] font-bold">
                    <span class="material-symbols-outlined text-[15px]">print</span>
                    <span>Cetak</span>
                  </a>
                </td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    @endif
  </section>
</div>
@endsection
