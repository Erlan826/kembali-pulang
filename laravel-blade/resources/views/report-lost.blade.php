@extends('layouts.app')

@section('title', 'Lapor Kehilangan — Kembali Pulang')

@section('content')
<div class="max-w-3xl mx-auto space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">Pelaporan Mahasiswa</p>
      <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
        Lapor Barang Hilang
      </h1>
      <p class="text-[13.5px] text-[#45474c] mt-1">
        Isi detail barang yang hilang agar petugas posko dapat segera mencocokkan dengan barang temuan masuk.
      </p>
    </div>
    <a id="smartMatchLink"
       href="{{ route('smart-match.index') }}"
       class="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold">
      <span class="material-symbols-outlined text-[18px] text-[#1d4ed8]">travel_explore</span>
      <span>Cek Kecocokan Posko</span>
    </a>
  </div>

  <div class="rounded-2xl bg-[#f2f3ff] border border-[#dae2fd] p-4 flex items-start gap-3">
    <span class="material-symbols-outlined text-[#00a472] text-[20px] shrink-0 mt-0.5">lightbulb</span>
    <p class="text-[13px] text-[#353d50]">
      Sebelum mengirim laporan baru, Anda dapat mengecek halaman <strong>Kecocokan Posko</strong> menggunakan nama dan kategori barang yang sedang diketik.
    </p>
  </div>

  <form method="POST" action="{{ route('report-lost.store') }}" class="bg-white rounded-3xl border border-[#eaedff] shadow-sm p-6 sm:p-8 space-y-5">
    @csrf

    <div class="grid sm:grid-cols-2 gap-5">
      <div class="sm:col-span-2">
        <label for="title" class="block text-[13px] font-bold text-[#091426] mb-1.5">Nama Barang *</label>
        <input id="title" name="title" type="text" required maxlength="180"
               value="{{ old('title') }}"
               placeholder="Contoh: iPad Air 5 Abu-abu, Dompet Kulit Hitam, Kunci Motor Honda"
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
        <label for="datetime" class="block text-[13px] font-bold text-[#091426] mb-1.5">Perkiraan Waktu Hilang *</label>
        <input id="datetime" name="datetime" type="datetime-local" required
               value="{{ old('datetime', now()->format('Y-m-d\TH:i')) }}"
               class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
      </div>

      <div class="sm:col-span-2">
        <label for="location" class="block text-[13px] font-bold text-[#091426] mb-1.5">Lokasi Terakhir Terlihat *</label>
        <select id="location" name="location" required
                class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">
          @foreach ($locations as $key => $label)
            <option value="{{ $key }}" @selected(old('location') === $key)>{{ $label }}</option>
          @endforeach
        </select>
      </div>
    </div>

    <div>
      <label for="public_desc" class="block text-[13px] font-bold text-[#091426] mb-1.5">Ciri Umum Barang (Publik) *</label>
      <textarea id="public_desc" name="public_desc" rows="3" required
                placeholder="Deskripsikan warna, merek, ukuran, atau kondisi luar barang yang mudah dikenali..."
                class="w-full px-4 py-3 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">{{ old('public_desc') }}</textarea>
    </div>

    <div class="rounded-2xl bg-[#faf8ff] border border-[#dae2fd] p-4 space-y-2">
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined text-[#1d4ed8] text-[19px]">lock</span>
        <label for="secret_clue" class="text-[13px] font-bold text-[#091426]">Ciri Rahasia Kepemilikan (Privat) *</label>
      </div>
      <p class="text-[12px] text-[#45474c]">
        Hanya petugas posko yang dapat melihat bagian ini untuk mencegah klaim palsu. Contoh: isi wallpaper, goresan khusus, gantungan, atau inisial di dalam barang.
      </p>
      <textarea id="secret_clue" name="secret_clue" rows="3" required
                placeholder="Tuliskan ciri rahasia yang hanya diketahui pemilik asli..."
                class="w-full px-4 py-3 rounded-xl bg-white border border-[#dae2fd] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]">{{ old('secret_clue') }}</textarea>
    </div>

    <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
      <a href="{{ route('catalog.index') }}" class="px-5 py-3 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[13.5px] font-bold text-center">
        Batal
      </a>
      <button type="submit" class="px-6 py-3 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2">
        <span class="material-symbols-outlined text-[18px]">send</span>
        <span>Kirim Laporan Kehilangan</span>
      </button>
    </div>
  </form>
</div>

<script>
  (function () {
    const baseUrl = @json(route('smart-match.index'));
    const titleEl = document.getElementById('title');
    const catEl = document.getElementById('category');
    const linkEl = document.getElementById('smartMatchLink');
    function updateLink() {
      const params = new URLSearchParams();
      const q = (titleEl.value || '').trim();
      const cat = catEl.value || 'all';
      if (q) params.set('q', q);
      if (cat && cat !== 'all') params.set('cat', cat);
      const qs = params.toString();
      linkEl.href = qs ? baseUrl + '?' + qs : baseUrl;
    }
    titleEl.addEventListener('input', updateLink);
    catEl.addEventListener('change', updateLink);
    updateLink();
  })();
</script>
@endsection
