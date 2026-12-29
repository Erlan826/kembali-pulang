@extends('layouts.app')

@section('title', 'Berita Acara Penyerahan — ' . $record->bap_number)

@section('content')
@php
  $sigPattern = '/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/';
  $studentSig = ($record->student_signature_url && preg_match($sigPattern, $record->student_signature_url))
    ? $record->student_signature_url
    : null;
  $officerSig = ($record->officer_signature_url && preg_match($sigPattern, $record->officer_signature_url))
    ? $record->officer_signature_url
    : null;
@endphp

<div class="max-w-3xl mx-auto space-y-5">
  <div class="no-print flex items-center justify-between gap-3">
    <a href="{{ route('handover.index') }}" class="px-4 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold">
      ← Kembali ke Loket
    </a>
    <button type="button" onclick="window.print()" class="px-5 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold inline-flex items-center gap-2">
      <span class="material-symbols-outlined text-[18px]">print</span>
      <span>Cetak / Simpan PDF</span>
    </button>
  </div>

  <!-- Minimalist Monochrome A4 Sheet -->
  <article class="bg-white border border-neutral-300 text-neutral-900 p-8 sm:p-12 space-y-7">
    <header class="border-b-2 border-neutral-900 pb-4 flex items-start justify-between gap-4">
      <div>
        <p class="text-[11px] font-bold uppercase tracking-widest text-neutral-600">Layanan Temuan Kampus • Unit K3L</p>
        <h1 class="text-[22px] font-extrabold tracking-tight mt-1">BERITA ACARA PENYERAHAN BARANG</h1>
        <p class="font-mono text-[12.5px] mt-1">Nomor: {{ $record->bap_number }}</p>
      </div>
      <div class="text-right text-[12px] text-neutral-700 shrink-0">
        <p class="font-bold">Kembali Pulang</p>
        <p>{{ optional($record->handed_over_at)->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i') }} WIB</p>
      </div>
    </header>

    <p class="text-[13.5px] leading-relaxed text-neutral-800">
      Pada hari ini telah dilakukan serah terima barang temuan kampus yang sebelumnya disimpan di Posko K3L dalam keadaan baik dan telah diverifikasi bersama oleh kedua belah pihak.
    </p>

    <section class="space-y-2">
      <h2 class="text-[12px] font-bold uppercase tracking-wider border-b border-neutral-300 pb-1">1. Identitas Barang</h2>
      <table class="w-full text-[13px]">
        <tbody>
          <tr>
            <td class="py-1.5 w-44 text-neutral-600">ID Inventaris</td>
            <td class="py-1.5 font-mono font-bold">{{ $record->item_id }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Nama Barang</td>
            <td class="py-1.5 font-bold">{{ $record->item?->title ?? '-' }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Kategori</td>
            <td class="py-1.5">{{ $record->item?->category_label ?? '-' }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Lokasi Penyimpanan</td>
            <td class="py-1.5">{{ $record->item?->storage_location ?? '-' }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="space-y-2">
      <h2 class="text-[12px] font-bold uppercase tracking-wider border-b border-neutral-300 pb-1">2. Identitas Penerima &amp; Verifikasi</h2>
      <table class="w-full text-[13px]">
        <tbody>
          <tr>
            <td class="py-1.5 w-44 text-neutral-600">Nama Lengkap</td>
            <td class="py-1.5 font-bold">{{ $record->recipient_name }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">NIM / NIP</td>
            <td class="py-1.5 font-mono">{{ $record->recipient_nim }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Program Studi / Unit</td>
            <td class="py-1.5">{{ $record->recipient_major ?: '-' }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Email</td>
            <td class="py-1.5">{{ $record->recipient_email ?: '-' }}</td>
          </tr>
          <tr>
            <td class="py-1.5 text-neutral-600">Petugas Penyerah</td>
            <td class="py-1.5">{{ $record->officer_name }}</td>
          </tr>
        </tbody>
      </table>
      <ul class="pt-2 text-[12.5px] space-y-1 text-neutral-800">
        <li>[{{ $record->check_identity ? '✓' : ' ' }}] Identitas asli penerima telah diverifikasi</li>
        <li>[{{ $record->check_secret_clue ? '✓' : ' ' }}] Ciri rahasia kepemilikan cocok dengan data barang</li>
        <li>[{{ $record->check_condition ? '✓' : ' ' }}] Kondisi fisik barang lengkap dan diterima baik</li>
      </ul>
    </section>

    <section class="grid grid-cols-2 gap-8 pt-6">
      <div class="text-center space-y-2">
        <p class="text-[12.5px] font-bold">Pihak Penerima,</p>
        <div class="h-24 flex items-center justify-center border-b border-neutral-400">
          @if ($studentSig)
            <img src="{{ $studentSig }}" alt="Tanda tangan penerima" class="max-h-20 object-contain">
          @endif
        </div>
        <p class="text-[13px] font-bold">{{ $record->recipient_name }}</p>
        <p class="text-[11.5px] font-mono text-neutral-600">{{ $record->recipient_nim }}</p>
      </div>

      <div class="text-center space-y-2">
        <p class="text-[12.5px] font-bold">Petugas Posko K3L,</p>
        <div class="h-24 flex items-center justify-center border-b border-neutral-400">
          @if ($officerSig)
            <img src="{{ $officerSig }}" alt="Tanda tangan petugas" class="max-h-20 object-contain">
          @endif
        </div>
        <p class="text-[13px] font-bold">{{ $record->officer_name }}</p>
        <p class="text-[11.5px] text-neutral-600">Unit K3L Kampus</p>
      </div>
    </section>

    <footer class="pt-4 border-t border-neutral-200 text-[11px] text-neutral-500 flex items-center justify-between">
      <span>Dokumen sah arsip Kembali Pulang</span>
      <span class="font-mono">{{ $record->bap_number }}</span>
    </footer>
  </article>
</div>
@endsection
