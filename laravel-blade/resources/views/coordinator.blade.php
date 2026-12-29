@extends('layouts.app')

@section('title', 'Dashboard Posko — Kembali Pulang')

@section('content')
<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">Operasional Koordinator</p>
      <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
        Dashboard Posko K3L
      </h1>
      <p class="text-[13.5px] text-[#45474c] mt-1">
        Verifikasi barang temuan masuk dan bandingkan ciri rahasia klaim mahasiswa sebelum menerbitkan tiket pengambilan.
      </p>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <a href="{{ route('report-found.show') }}" class="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-[18px]">add_box</span>
        <span>Input Temuan</span>
      </a>
      <a href="{{ route('handover.index') }}" class="px-4 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold inline-flex items-center gap-1.5">
        <span class="material-symbols-outlined text-[18px]">qr_code_scanner</span>
        <span>Serah Terima</span>
      </a>
    </div>
  </div>

  <!-- KPI Cards -->
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Perlu Verifikasi Fisik</p>
      <p class="text-[28px] font-extrabold text-[#091426] mt-1">{{ $intakeItems->count() }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Klaim Menunggu / Aktif</p>
      <p class="text-[28px] font-extrabold text-[#1d4ed8] mt-1">{{ $claims->count() }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Siap Diambil di Loket</p>
      <p class="text-[28px] font-extrabold text-[#00a472] mt-1">{{ $readyCount }}</p>
    </div>
    <div class="bg-white rounded-2xl border border-[#eaedff] p-5">
      <p class="text-[12px] font-semibold text-[#45474c]">Katalog Publik Aktif</p>
      <p class="text-[28px] font-extrabold text-[#091426] mt-1">{{ $activeCatalogCount }}</p>
    </div>
  </div>

  <!-- Intake Verification Table -->
  <section class="bg-white rounded-3xl border border-[#eaedff] overflow-hidden">
    <div class="px-6 py-4 border-b border-[#f2f3ff] flex items-center justify-between">
      <div>
        <h2 class="text-[16px] font-extrabold text-[#091426]">Antrean Verifikasi Temuan Masuk</h2>
        <p class="text-[12.5px] text-[#45474c]">Pastikan fisik barang diterima dan diberi label rak sebelum tampil di katalog.</p>
      </div>
      <span class="px-2.5 py-1 rounded-lg bg-[#f2f3ff] text-[#091426] font-mono text-[12px] font-bold">{{ $intakeItems->count() }}</span>
    </div>

    @if ($intakeItems->isEmpty())
      <div class="p-8 text-center text-[13px] text-[#45474c]">Tidak ada temuan baru yang menunggu verifikasi fisik.</div>
    @else
      <div class="overflow-x-auto">
        <table class="w-full text-left text-[13px]">
          <thead class="bg-[#faf8ff] text-[#45474c] text-[11.5px] uppercase tracking-wider">
            <tr>
              <th class="px-6 py-3 font-bold">ID &amp; Barang</th>
              <th class="px-4 py-3 font-bold">Kategori</th>
              <th class="px-4 py-3 font-bold">Lokasi Temuan</th>
              <th class="px-4 py-3 font-bold">Pelapor</th>
              <th class="px-6 py-3 font-bold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#f2f3ff]">
            @foreach ($intakeItems as $item)
              <tr>
                <td class="px-6 py-4">
                  <p class="font-mono text-[11px] font-bold text-[#1d4ed8]">{{ $item->id }}</p>
                  <p class="font-bold text-[#091426]">{{ $item->title }}</p>
                </td>
                <td class="px-4 py-4 text-[#45474c]">{{ $item->category_label }}</td>
                <td class="px-4 py-4 text-[#45474c]">{{ $item->location }}</td>
                <td class="px-4 py-4 text-[#45474c]">{{ $item->finder_name }}</td>
                <td class="px-6 py-4 text-right">
                  <form method="POST" action="{{ route('coordinator.verify', $item->id) }}">
                    @csrf
                    <button type="submit" class="px-4 py-2 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[12px] font-bold">
                      Verifikasi &amp; Tayangkan
                    </button>
                  </form>
                </td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    @endif
  </section>

  <!-- Side-by-side Claim Verification -->
  <section class="space-y-4">
    <div>
      <h2 class="text-[18px] font-extrabold text-[#091426]">Perbandingan Klaim &amp; Ciri Rahasia</h2>
      <p class="text-[13px] text-[#45474c]">Cocokkan catatan rahasia barang dengan jawaban pengklaim.</p>
    </div>

    @forelse ($claims as $claim)
      <article class="bg-white rounded-3xl border border-[#eaedff] p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f2f3ff] pb-4">
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-[12px] font-bold text-[#1d4ed8]">{{ $claim->id }}</span>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-bold {{ $claim->status === 'disetujui' ? 'bg-[#ecfdf5] text-[#065f46]' : 'bg-[#fef3c7] text-[#92400e]' }}">
                {{ $claim->status === 'disetujui' ? 'Disetujui • Siap Ambil' : 'Menunggu Tinjauan' }}
              </span>
              @if ($claim->pickup_code)
                <span class="font-mono text-[11.5px] font-bold text-[#091426] bg-[#f2f3ff] px-2 py-0.5 rounded">{{ $claim->pickup_code }}</span>
              @endif
            </div>
            <h3 class="text-[16px] font-extrabold text-[#091426] truncate">
              {{ $claim->item?->title ?? $claim->item_id }}
            </h3>
            <p class="text-[12.5px] text-[#45474c]">
              Pengklaim: <strong class="text-[#091426]">{{ $claim->claimant_name }}</strong> ({{ $claim->claimant_nim }}) — {{ $claim->claimant_email }}
            </p>
          </div>
          <div class="text-left sm:text-right shrink-0">
            <p class="text-[11px] font-semibold text-[#45474c]">Skor Otomatis</p>
            <p class="font-mono text-[22px] font-extrabold text-[#00a472]">{{ $claim->match_score }}%</p>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="rounded-2xl bg-[#f2f3ff] border border-[#dae2fd] p-4 space-y-1.5">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">Ciri Rahasia Tercatat (Posko)</p>
            <p class="text-[13.5px] text-[#091426] leading-relaxed">{{ $claim->item?->secret_clue_registered ?? '-' }}</p>
          </div>
          <div class="rounded-2xl bg-[#faf8ff] border border-[#eaedff] p-4 space-y-1.5">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#00a472]">Jawaban Rahasia Pengklaim</p>
            <p class="text-[13.5px] text-[#091426] leading-relaxed">{{ $claim->secret_answer }}</p>
          </div>
        </div>

        @if ($claim->status === 'menunggu')
          <form method="POST" action="{{ route('coordinator.review-claim', $claim->id) }}" class="flex flex-col sm:flex-row gap-3 pt-1">
            @csrf
            <input name="auditor_notes" type="text" maxlength="500"
                   placeholder="Catatan petugas (opsional, misal: sesuai stiker & warna dalam)"
                   class="flex-1 h-10 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13px]">
            <button type="submit" name="decision" value="reject"
                    class="px-4 py-2 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] text-[#ba1a1a] text-[13px] font-bold">
              Tolak Klaim
            </button>
            <button type="submit" name="decision" value="approve"
                    class="px-5 py-2 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[13px] font-bold">
              Setujui &amp; Terbitkan Tiket
            </button>
          </form>
        @else
          <div class="flex items-center justify-between gap-3 pt-1">
            <p class="text-[12.5px] text-[#45474c]">
              {{ $claim->auditor_notes ? 'Catatan: ' . $claim->auditor_notes : 'Menunggu pengambilan di loket posko.' }}
            </p>
            <a href="{{ route('handover.index', ['id' => $claim->item_id]) }}"
               class="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[12.5px] font-bold shrink-0">
              Proses Serah Terima →
            </a>
          </div>
        @endif
      </article>
    @empty
      <div class="bg-white rounded-2xl border border-dashed border-[#dae2fd] p-10 text-center text-[13.5px] text-[#45474c]">
        Belum ada klaim yang menunggu verifikasi saat ini.
      </div>
    @endforelse
  </section>
</div>
@endsection
