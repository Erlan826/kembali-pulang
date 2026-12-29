@php
  $user = auth()->user();
  $poskoWa = preg_replace('/\D+/', '', (string) env('POSKO_WHATSAPP', '6281123456789'));
  $poskoEmail = (string) env('POSKO_EMAIL', 'lostfound@univ.ac.id');
  $routeName = request()->route()?->getName() ?? '';
  $notifCount = $user
    ? ($user->isStaff()
        ? \App\Models\FoundItem::whereIn('status', ['dilaporkan', 'dalam_klaim', 'siap_ambil'])->count()
        : \App\Models\FoundItem::where('status', 'siap_ambil')->count())
    : 0;
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>@yield('title', 'Kembali Pulang - Layanan Temuan Kampus')</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: { sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'] }
        }
      }
    }
  </script>
  <style>
    @page { size: A4; margin: 14mm; }
    @media print {
      .no-print { display: none !important; }
      body { background: #fff !important; }
      main { padding-top: 0 !important; }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-[#faf8ff] text-[#131b2e] font-sans">
  <!-- Navbar -->
  <header class="no-print fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#eaedff] shadow-sm">
    <div class="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      <a href="{{ $user ? route($user->role === 'admin' ? 'admin.index' : ($user->role === 'koordinator' ? 'coordinator.index' : 'catalog.index')) : route('public.home') }}"
         class="flex items-center gap-2.5 whitespace-nowrap shrink-0">
        @if (file_exists(public_path('images/logo.png')))
          <img src="{{ asset('images/logo.png') }}" alt="Logo Kembali Pulang" class="w-8 h-8 object-contain rounded-lg">
        @else
          <span class="w-8 h-8 rounded-lg bg-[#091426] text-[#6ffbbe] font-extrabold text-[12px] flex items-center justify-center">KP</span>
        @endif
        <span class="text-[16px] font-bold text-[#091426] tracking-tight">Kembali Pulang</span>
      </a>

      @if ($user)
        <nav class="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#f2f3ff] border border-[#e2e7ff]/70 shrink-0">
          @if ($user->role === 'mahasiswa')
            <a href="{{ route('catalog.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ in_array($routeName, ['catalog.index', 'claim.show']) ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Beranda</a>
            <a href="{{ route('report-lost.show') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ in_array($routeName, ['report-lost.show', 'smart-match.index']) ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Lapor Kehilangan</a>
            <a href="{{ route('report-found.show') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'report-found.show' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Lapor Penemuan</a>
            <a href="{{ route('activity.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'activity.index' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Aktivitas &amp; Klaim</a>
          @elseif ($user->role === 'koordinator')
            <a href="{{ route('coordinator.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'coordinator.index' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Dashboard Posko</a>
            <a href="{{ route('handover.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ in_array($routeName, ['handover.index', 'bap.print']) ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Serah Terima</a>
            <a href="{{ route('report-found.show') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'report-found.show' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Input Temuan</a>
          @else
            <a href="{{ route('admin.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'admin.index' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Dashboard Admin K3L</a>
            <a href="{{ route('coordinator.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ $routeName === 'coordinator.index' ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Posko</a>
            <a href="{{ route('handover.index') }}" class="h-9 px-3.5 rounded-lg text-[13px] flex items-center {{ in_array($routeName, ['handover.index', 'bap.print']) ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]' : 'text-[#45474c] font-semibold hover:text-[#091426]' }}">Serah Terima</a>
          @endif
        </nav>

        <div class="flex items-center gap-2 shrink-0">
          <!-- Notification Bell -->
          <div class="relative">
            <button type="button" onclick="document.getElementById('notifMenu').classList.toggle('hidden')" class="relative w-9 h-9 rounded-full flex items-center justify-center text-[#45474c] hover:bg-[#f2f3ff] hover:text-[#091426]">
              <span class="material-symbols-outlined text-[21px]">notifications</span>
              @if ($notifCount > 0)
                <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ba1a1a] ring-2 ring-white"></span>
              @endif
            </button>
            <div id="notifMenu" class="hidden absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#eaedff] p-4 space-y-2 text-[12.5px]">
              <div class="flex items-center justify-between border-b border-[#f2f3ff] pb-2">
                <strong class="text-[#091426]">Notifikasi</strong>
                <span class="font-mono text-[11px] text-[#1d4ed8] font-bold">{{ $notifCount }} aktif</span>
              </div>
              <p class="text-[#45474c]">
                @if ($user->isStaff())
                  Ada {{ $notifCount }} barang/klaim yang perlu ditinjau atau diserahkan di loket posko.
                @else
                  Ada {{ $notifCount }} barang siap diambil di loket posko.
                @endif
              </p>
              <a href="{{ $user->isStaff() ? route('coordinator.index') : route('activity.index') }}" class="inline-block text-[#1d4ed8] font-bold hover:underline">Buka Halaman →</a>
            </div>
          </div>

          <span class="hidden sm:inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-[#f2f3ff] border border-[#eaedff] text-[12px]">
            <span class="w-7 h-7 rounded-full bg-[#091426] text-white text-[11px] font-bold flex items-center justify-center">{{ $user->initials() }}</span>
            <span class="font-bold text-[#091426] truncate max-w-[120px]">{{ $user->name }}</span>
          </span>

          <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button type="submit" class="px-3 py-1.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[12px] font-bold">Keluar</button>
          </form>
        </div>
      @else
        <a href="{{ route('auth.show') }}" class="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold inline-flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[17px]">login</span>
          <span>Masuk / Daftar</span>
        </a>
      @endif
    </div>
  </header>

  <main class="flex-1 pt-24 pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      @if (session('success'))
        <div class="no-print mb-5 px-4 py-3 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-[13px] font-semibold">
          {{ session('success') }}
        </div>
      @endif
      @if (session('error'))
        <div class="no-print mb-5 px-4 py-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[13px] font-semibold">
          {{ session('error') }}
        </div>
      @endif
      @if ($errors->any())
        <div class="no-print mb-5 px-4 py-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[13px]">
          <ul class="list-disc pl-5 space-y-0.5">
            @foreach ($errors->all() as $err)
              <li>{{ $err }}</li>
            @endforeach
          </ul>
        </div>
      @endif

      @yield('content')
    </div>
  </main>

  <footer class="no-print border-t border-[#eaedff] bg-white py-6">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#45474c]">
      <span>&copy; {{ date('Y') }} Kembali Pulang — Layanan Temuan Kampus</span>
      <div class="flex items-center gap-2">
        <a target="_blank" rel="noopener noreferrer"
           href="https://wa.me/{{ $poskoWa }}?text={{ rawurlencode('Halo Posko K3L Kembali Pulang, saya ingin menanyakan barang kampus.') }}"
           class="px-3.5 py-1.5 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white font-bold inline-flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[15px]">chat</span>
          <span>WhatsApp Posko</span>
        </a>
        <a href="mailto:{{ $poskoEmail }}?subject={{ rawurlencode('[Kembali Pulang] Pertanyaan Posko K3L') }}"
           class="px-3.5 py-1.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] font-bold inline-flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[15px] text-[#1d4ed8]">mail</span>
          <span>Email</span>
        </a>
      </div>
    </div>
  </footer>
</body>
</html>
