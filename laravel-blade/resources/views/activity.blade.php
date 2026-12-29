@extends('layouts.app')

@section('title', 'Aktivitas & Klaim — Kembali Pulang')

@section('content')
@php
  $poskoWa = preg_replace('/\D+/', '', (string) env('POSKO_WHATSAPP', '6281123456789'));
  $poskoEmail = (string) env('POSKO_EMAIL', 'lostfound@univ.ac.id');
  $primaryClaim = $activeClaims->first();
  $claimStage = $primaryClaim ? ($primaryClaim->status === 'siap_ambil' ? 4 : 3) : 0;
  $steps = [
    1 => 'Dilaporkan',
    2 => 'Verifikasi',
    3 => 'Klaim',
    4 => 'Siap Ambil',
    5 => 'Selesai',
  ];
  $safeImg = fn (?string $u) => ($u && preg_match('/^https?:\/\//i', $u)) ? $u : null;
@endphp

<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">Riwayat Akun</p>
      <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
        Aktivitas &amp; Klaim
      </h1>
      <p class="text-[13.5px] text-[#45474c] mt-1">
        Pantau laporan kehilangan, status klaim aktif, dan riwayat barang yang telah kembali.
      </p>
    </div>
    <a href="{{ route('report-lost.show') }}" class="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold">
      <span class="material-symbols-outlined text-[18px]">add</span>
      <span>Lapor Kehilangan</span>
    </a>
  </div>

  <!-- Slim 5-step tracker for real active claim -->
  @if ($primaryClaim)
    <div class="bg-white rounded-2xl border border-[#dae2fd] p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#00a472]">Progres Klaim Aktif</p>
          <h2 class="text-[16px] font-extrabold text-[#091426] truncate">{{ $primaryClaim->title }}</h2>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          @if ($primaryClaim->pickup_code)
            <span class="px-3 py-1 rounded-lg bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] font-mono text-[12px] font-bold">
              Tiket: {{ $primaryClaim->pickup_code }}
            </span>
          @endif
          <span class="px-3 py-1 rounded-lg bg-[#f2f3ff] border border-[#dae2fd] text-[#091426] font-mono text-[12px] font-bold">
            {{ $primaryClaim->claim_id }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-5 gap-2">
        @foreach ($steps as $num => $label)
          @php $done = $num <= $claimStage; @endphp
          <div class="space-y-1.5">
            <div class="h-1.5 rounded-full {{ $done ? 'bg-[#00a472]' : 'bg-[#eaedff]' }}"></div>
            <div class="flex items-center gap-1">
              <span class="w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center {{ $done ? 'bg-[#00a472] text-white' : 'bg-[#f2f3ff] text-[#45474c]' }}">
                {{ $num }}
              </span>
              <span class="text-[11px] font-semibold truncate {{ $done ? 'text-[#091426]' : 'text-[#45474c]' }}">
                {{ $label }}
              </span>
            </div>
          </div>
        @endforeach
      </div>
    </div>
  @endif

  <div class="grid lg:grid-cols-12 gap-6 items-start">
    <!-- Main tabbed column -->
    <div class="lg:col-span-8 space-y-4">
      <div class="inline-flex p-1 rounded-xl bg-[#f2f3ff] border border-[#dae2fd] gap-1" role="tablist">
        <button type="button" data-tab="laporan" class="tab-btn h-9 px-4 rounded-lg text-[13px] font-bold bg-white text-[#091426] shadow-sm ring-1 ring-[#dae2fd]">
          Laporan ({{ $lostReports->count() }})
        </button>
        <button type="button" data-tab="klaim" class="tab-btn h-9 px-4 rounded-lg text-[13px] font-semibold text-[#45474c] hover:text-[#091426]">
          Klaim ({{ $activeClaims->count() }})
        </button>
        <button type="button" data-tab="selesai" class="tab-btn h-9 px-4 rounded-lg text-[13px] font-semibold text-[#45474c] hover:text-[#091426]">
          Selesai ({{ $completedItems->count() }})
        </button>
      </div>

      <!-- Tab: Laporan Kehilangan -->
      <div id="panel-laporan" class="tab-panel space-y-3">
        @forelse ($lostReports as $rep)
          <article class="bg-white rounded-2xl border border-[#eaedff] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-[11.5px] font-bold text-[#1d4ed8]">{{ $rep->id }}</span>
                <span class="px-2 py-0.5 rounded-md bg-[#f2f3ff] text-[#353d50] text-[11px] font-semibold">
                  {{ $rep->status_label }}
                </span>
              </div>
              <h3 class="text-[15px] font-bold text-[#091426] truncate">{{ $rep->title }}</h3>
              <p class="text-[12.5px] text-[#45474c] flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">location_on</span>
                <span class="truncate">{{ $rep->location_label }}</span>
              </p>
              <p class="text-[12.5px] text-[#45474c] line-clamp-2">{{ $rep->public_desc }}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <a href="{{ route('smart-match.index', ['q' => $rep->title, 'cat' => $rep->category]) }}"
                 class="px-3.5 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[12px] font-bold">
                Cari Cocok
              </a>
              <form method="POST" action="{{ route('report-lost.cancel', $rep->id) }}">
                @csrf
                @method('DELETE')
                <button type="submit" class="px-3.5 py-2 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] text-[#ba1a1a] text-[12px] font-bold">
                  Batalkan
                </button>
              </form>
            </div>
          </article>
        @empty
          <div class="bg-white rounded-2xl border border-dashed border-[#dae2fd] p-10 text-center space-y-2">
            <span class="material-symbols-outlined text-[32px] text-[#9aa5b8]">search_off</span>
            <p class="text-[14px] font-bold text-[#091426]">Belum ada laporan kehilangan</p>
            <p class="text-[12.5px] text-[#45474c]">Jika ada barang hilang di kampus, buat laporan agar posko membantu mencocokkan.</p>
          </div>
        @endforelse
      </div>

      <!-- Tab: Klaim Aktif -->
      <div id="panel-klaim" class="tab-panel hidden space-y-3">
        @forelse ($activeClaims as $cl)
          @php $img = $safeImg($cl->image_url); @endphp
          <article class="bg-white rounded-2xl border border-[#eaedff] p-5 flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-[#f2f3ff] border border-[#dae2fd] overflow-hidden shrink-0 flex items-center justify-center">
              @if ($img)
                <img src="{{ $img }}" alt="{{ $cl->title }}" referrerpolicy="no-referrer" class="w-full h-full object-cover">
              @else
                <span class="material-symbols-outlined text-[#9aa5b8]">inventory_2</span>
              @endif
            </div>
            <div class="flex-1 min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-[11.5px] font-bold text-[#1d4ed8]">{{ $cl->claim_id }}</span>
                <span class="px-2 py-0.5 rounded-md text-[11px] font-bold {{ $cl->status === 'siap_ambil' ? 'bg-[#ecfdf5] text-[#065f46]' : 'bg-[#f2f3ff] text-[#353d50]' }}">
                  {{ $cl->status_label }}
                </span>
              </div>
              <h3 class="text-[15px] font-bold text-[#091426] truncate">{{ $cl->title }}</h3>
              <p class="text-[12.5px] text-[#45474c] truncate">{{ $cl->storage_location }}</p>
            </div>
            <div class="text-right shrink-0 space-y-1">
              <p class="text-[11px] font-semibold text-[#45474c]">Skor Kecocokan</p>
              <p class="font-mono text-[15px] font-extrabold text-[#00a472]">{{ $cl->match_score }}%</p>
              @if ($cl->pickup_code)
                <p class="font-mono text-[11px] font-bold text-[#091426] bg-[#f2f3ff] px-2 py-0.5 rounded">{{ $cl->pickup_code }}</p>
              @endif
            </div>
          </article>
        @empty
          <div class="bg-white rounded-2xl border border-dashed border-[#dae2fd] p-10 text-center space-y-2">
            <span class="material-symbols-outlined text-[32px] text-[#9aa5b8]">fact_check</span>
            <p class="text-[14px] font-bold text-[#091426]">Belum ada klaim aktif</p>
            <p class="text-[12.5px] text-[#45474c]">Jelajahi katalog barang temuan untuk mengajukan klaim kepemilikan.</p>
            <a href="{{ route('catalog.index') }}" class="inline-block mt-2 px-4 py-2 rounded-xl bg-[#091426] text-white text-[12.5px] font-bold">
              Buka Katalog
            </a>
          </div>
        @endforelse
      </div>

      <!-- Tab: Selesai -->
      <div id="panel-selesai" class="tab-panel hidden space-y-3">
        @forelse ($completedItems as $doneItem)
          <article class="bg-white rounded-2xl border border-[#eaedff] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-[11.5px] font-bold text-[#00a472]">{{ $doneItem->id }}</span>
                <span class="px-2 py-0.5 rounded-md bg-[#ecfdf5] text-[#065f46] text-[11px] font-bold">Selesai / Dikembalikan</span>
              </div>
              <h3 class="text-[15px] font-bold text-[#091426] truncate">{{ $doneItem->title }}</h3>
              <p class="text-[12.5px] text-[#45474c]">
                @if ($doneItem->handover)
                  No. Berita Acara: <span class="font-mono font-semibold text-[#091426]">{{ $doneItem->handover->bap_number }}</span>
                @else
                  Diselesaikan di posko kampus.
                @endif
              </p>
            </div>
            <span class="material-symbols-outlined text-[#00a472] text-[24px] shrink-0">task_alt</span>
          </article>
        @empty
          <div class="bg-white rounded-2xl border border-dashed border-[#dae2fd] p-10 text-center space-y-2">
            <span class="material-symbols-outlined text-[32px] text-[#9aa5b8]">history</span>
            <p class="text-[14px] font-bold text-[#091426]">Belum ada riwayat selesai</p>
          </div>
        @endforelse
      </div>
    </div>

    <!-- Sidebar Posko Contact -->
    <aside class="lg:col-span-4 space-y-4">
      <div class="bg-white rounded-2xl border border-[#eaedff] p-5 space-y-3">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-[#1d4ed8]">support_agent</span>
          <h2 class="text-[15px] font-extrabold text-[#091426]">Loket Posko K3L</h2>
        </div>
        <p class="text-[13px] text-[#45474c]">
          Bawa KTM asli atau identitas resmi saat mengambil barang berstatus <strong>Siap Ambil</strong> di posko.
        </p>
        <div class="text-[12.5px] text-[#353d50] bg-[#faf8ff] border border-[#eaedff] rounded-xl p-3 space-y-1">
          <p class="font-bold text-[#091426]">Jam Operasional</p>
          <p>Senin – Jumat: 08.00 – 16.30 WIB</p>
          <p>Perpustakaan Pusat Lt. 1</p>
        </div>
        <div class="grid gap-2 pt-1">
          <a target="_blank" rel="noopener noreferrer"
             href="https://wa.me/{{ $poskoWa }}?text={{ rawurlencode('Halo Posko K3L Kembali Pulang, saya ingin menanyakan status laporan/klaim saya.') }}"
             class="w-full py-2.5 px-4 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[18px]">chat</span>
            <span>WhatsApp Posko</span>
          </a>
          <a href="mailto:{{ $poskoEmail }}?subject={{ rawurlencode('[Kembali Pulang] Status Klaim') }}"
             class="w-full py-2.5 px-4 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold inline-flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[18px] text-[#1d4ed8]">mail</span>
            <span>Kirim Email</span>
          </a>
        </div>
      </div>
    </aside>
  </div>
</div>

<script>
  (function () {
    const btns = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.tab-panel');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-tab');
        btns.forEach(function (b) {
          b.className = 'tab-btn h-9 px-4 rounded-lg text-[13px] font-semibold text-[#45474c] hover:text-[#091426]';
        });
        btn.className = 'tab-btn h-9 px-4 rounded-lg text-[13px] font-bold bg-white text-[#091426] shadow-sm ring-1 ring-[#dae2fd]';
        panels.forEach(function (p) {
          p.classList.toggle('hidden', p.id !== 'panel-' + target);
        });
      });
    });
  })();
</script>
@endsection
