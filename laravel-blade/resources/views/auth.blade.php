@extends('layouts.app')

@section('content')
<div class="max-w-lg mx-auto">
  <div class="bg-white rounded-3xl border border-[#eaedff] p-6 sm:p-8 space-y-6 shadow-xs">
    <div class="rounded-2xl bg-[#091426] text-white p-5">
      <span class="text-[11px] font-bold uppercase tracking-widest text-[#6ffbbe]">Autentikasi</span>
      <h1 class="text-xl font-extrabold mt-0.5">Kembali Pulang</h1>
      <p class="text-[12.5px] text-[#b7c4ff] mt-0.5">Akses layanan temuan &amp; klaim barang kampus.</p>
    </div>

    <div class="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[12.5px] font-bold">
      <a href="{{ route('auth.show', ['tab' => 'login']) }}" class="flex-1 text-center py-2 rounded-lg {{ $tab === 'login' ? 'bg-white text-[#091426] shadow-xs' : 'text-[#45474c]' }}">Masuk</a>
      <a href="{{ route('auth.show', ['tab' => 'register']) }}" class="flex-1 text-center py-2 rounded-lg {{ $tab === 'register' ? 'bg-white text-[#091426] shadow-xs' : 'text-[#45474c]' }}">Daftar</a>
      @if (! $hasAdmin)
        <a href="{{ route('auth.show', ['tab' => 'setup']) }}" class="flex-1 text-center py-2 rounded-lg {{ $tab === 'setup' ? 'bg-[#1d4ed8] text-white shadow-xs' : 'text-[#1d4ed8]' }}">Setup Admin</a>
      @endif
    </div>

    @if ($tab === 'register')
      <form method="POST" action="{{ route('auth.register') }}" class="space-y-4">
        @csrf
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block text-[12.5px] font-bold mb-1">Nama Lengkap</label><input type="text" name="name" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
          <div><label class="block text-[12.5px] font-bold mb-1">NIM</label><input type="text" name="nim" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block text-[12.5px] font-bold mb-1">Email Kampus</label><input type="email" name="email" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
          <div><label class="block text-[12.5px] font-bold mb-1">WhatsApp</label><input type="text" name="phone" placeholder="0812..." class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        </div>
        <div><label class="block text-[12.5px] font-bold mb-1">Program Studi</label><input type="text" name="program" class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <div><label class="block text-[12.5px] font-bold mb-1">Password (min. 6 karakter)</label><input type="password" name="password" minlength="6" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px]">Daftar &amp; Masuk</button>
      </form>
    @elseif ($tab === 'setup' && ! $hasAdmin)
      <form method="POST" action="{{ route('auth.setup-admin') }}" class="space-y-4">
        @csrf
        <p class="text-[12.5px] text-[#45474c]">Muncul sekali sebelum akun Admin K3L pertama terdaftar.</p>
        <div>
          <label class="block text-[12.5px] font-bold mb-1">Peran</label>
          <select name="role" class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]">
            <option value="admin">Admin K3L</option>
            <option value="koordinator">Koordinator Posko</option>
          </select>
        </div>
        <div><label class="block text-[12.5px] font-bold mb-1">Nama Lengkap</label><input type="text" name="name" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <div><label class="block text-[12.5px] font-bold mb-1">Email</label><input type="email" name="email" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <div><label class="block text-[12.5px] font-bold mb-1">Password (min. 6 karakter)</label><input type="password" name="password" minlength="6" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold text-[13.5px]">Buat Akun &amp; Kunci Setup</button>
      </form>
    @else
      <form method="POST" action="{{ route('auth.login') }}" class="space-y-4">
        @csrf
        <div><label class="block text-[12.5px] font-bold mb-1">Email</label><input type="email" name="email" value="{{ old('email') }}" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <div><label class="block text-[12.5px] font-bold mb-1">Password</label><input type="password" name="password" required class="w-full px-3.5 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13.5px]"></div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px]">Masuk</button>
      </form>
    @endif
  </div>
</div>
@endsection
