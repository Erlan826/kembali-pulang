@extends('layouts.app')

@section('title', 'Serah Terima Barang — Kembali Pulang')

@section('content')
<div class="space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <div>
      <p class="text-[11px] font-bold uppercase tracking-wider text-[#00a472]">Loket Pengambilan Posko</p>
      <h1 class="text-[26px] sm:text-[30px] font-extrabold text-[#091426] tracking-tight mt-0.5">
        Serah Terima &amp; Berita Acara
      </h1>
      <p class="text-[13.5px] text-[#45474c] mt-1">
        Pindai QR tiket pengambilan, periksa kelengkapan fisik, lalu simpan tanda tangan kedua pihak untuk menerbitkan Berita Acara Penyerahan.
      </p>
    </div>
    <a href="{{ route('coordinator.index') }}" class="shrink-0 px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[13px] font-bold">
      ← Kembali ke Posko
    </a>
  </div>

  <!-- Item Selector -->
  <div class="bg-white rounded-2xl border border-[#eaedff] p-5 space-y-3">
    <form method="GET" action="{{ route('handover.index') }}" class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
      <div class="flex-1">
        <label for="selectItemId" class="block text-[12px] font-bold text-[#091426] mb-1.5">Pilih Barang Aktif</label>
        <select id="selectItemId" name="id" onchange="this.form.submit()"
                class="w-full h-11 px-4 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13.5px]">
          @forelse ($activeItems as $ai)
            <option value="{{ $ai->id }}" @selected($selectedItem && $selectedItem->id === $ai->id)>
              {{ $ai->id }} — {{ $ai->title }} ({{ $ai->status_label }})
            </option>
          @empty
            <option value="">Tidak ada barang aktif</option>
          @endforelse
        </select>
      </div>
      <button type="submit" class="h-11 px-5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[13px] font-bold">
        Muat Data
      </button>
    </form>
  </div>

  @if ($selectedItem)
    @php $claim = $selectedItem->approvedClaim; @endphp
    <div class="grid lg:grid-cols-12 gap-6 items-start">
      <!-- QR Scanner Column -->
      <section class="lg:col-span-5 bg-white rounded-3xl border border-[#eaedff] p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[#1d4ed8]">qr_code_scanner</span>
            <h2 class="text-[15px] font-extrabold text-[#091426]">Pindai QR Tiket</h2>
          </div>
          <span id="qrStatus" class="text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#f2f3ff] text-[#45474c]">Siaga</span>
        </div>

        <div class="relative aspect-square rounded-2xl bg-[#091426] overflow-hidden flex items-center justify-center">
          <video id="qrVideo" class="hidden w-full h-full object-cover" playsinline muted></video>
          <canvas id="qrCanvas" class="hidden"></canvas>
          <div id="qrPlaceholder" class="text-center px-6 space-y-2 text-[#dae2fd]">
            <span class="material-symbols-outlined text-[42px] text-[#6ffbbe]">photo_camera</span>
            <p class="text-[13px] font-semibold">Aktifkan kamera atau unggah gambar QR tiket mahasiswa.</p>
          </div>
          <div class="pointer-events-none absolute inset-10 border-2 border-[#6ffbbe]/70 rounded-2xl"></div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button type="button" id="startCamBtn" class="py-2.5 px-3 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[17px]">videocam</span>
            <span>Mulai Kamera</span>
          </button>
          <button type="button" id="stopCamBtn" class="hidden py-2.5 px-3 rounded-xl bg-[#fef2f2] text-[#ba1a1a] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5">
            <span class="material-symbols-outlined text-[17px]">videocam_off</span>
            <span>Hentikan</span>
          </button>
          <label class="py-2.5 px-3 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
            <span class="material-symbols-outlined text-[17px]">upload_file</span>
            <span>Unggah QR</span>
            <input id="qrFileInput" type="file" accept="image/*" class="hidden">
          </label>
        </div>

        <div id="qrResultBox" class="hidden rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] p-3 text-[12.5px] text-[#065f46]">
          <p class="font-bold">Hasil Pindai QR:</p>
          <p id="qrResultText" class="font-mono mt-0.5 break-all"></p>
        </div>

        <div class="rounded-2xl bg-[#faf8ff] border border-[#eaedff] p-3.5 space-y-2">
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#45474c]">Simulasi Cepat (Tanpa Kamera)</p>
          <div class="grid gap-1.5">
            <button type="button" data-sim="{{ $claim?->pickup_code ?? ('TKT-' . substr($selectedItem->id, -4)) }}"
                    class="sim-qr text-left px-3 py-2 rounded-lg bg-white hover:bg-[#f2f3ff] border border-[#dae2fd] text-[12px] font-mono font-bold text-[#091426]">
              Tiket Aktif: {{ $claim?->pickup_code ?? ('TKT-' . substr($selectedItem->id, -4)) }}
            </button>
            <button type="button" data-sim="{{ $selectedItem->id }}"
                    class="sim-qr text-left px-3 py-2 rounded-lg bg-white hover:bg-[#f2f3ff] border border-[#dae2fd] text-[12px] font-mono font-bold text-[#1d4ed8]">
              Barcode Rak: {{ $selectedItem->id }}
            </button>
          </div>
        </div>
      </section>

      <!-- Handover Form Column -->
      <form id="handoverForm" method="POST" action="{{ route('handover.store') }}" class="lg:col-span-7 bg-white rounded-3xl border border-[#eaedff] p-6 space-y-5">
        @csrf
        <input type="hidden" name="item_id" value="{{ $selectedItem->id }}">
        <input type="hidden" name="claim_id" value="{{ $claim?->id ?? '' }}">
        <input type="hidden" id="student_signature" name="student_signature" value="">
        <input type="hidden" id="officer_signature" name="officer_signature" value="">

        <div class="rounded-2xl bg-[#f2f3ff] border border-[#dae2fd] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p class="font-mono text-[11.5px] font-bold text-[#1d4ed8]">{{ $selectedItem->id }}</p>
            <h3 class="text-[16px] font-extrabold text-[#091426]">{{ $selectedItem->title }}</h3>
            <p class="text-[12px] text-[#45474c]">{{ $selectedItem->storage_location }}</p>
          </div>
          @if ($claim?->pickup_code)
            <span class="px-3 py-1.5 rounded-lg bg-white border border-[#dae2fd] font-mono text-[12px] font-bold text-[#00a472] shrink-0">
              {{ $claim->pickup_code }}
            </span>
          @endif
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label for="recipient_name" class="block text-[12.5px] font-bold text-[#091426] mb-1">Nama Penerima *</label>
            <input id="recipient_name" name="recipient_name" type="text" required maxlength="120"
                   value="{{ old('recipient_name', $claim?->claimant_name ?? '') }}"
                   class="w-full h-10 px-3.5 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13px]">
          </div>
          <div>
            <label for="recipient_nim" class="block text-[12.5px] font-bold text-[#091426] mb-1">NIM / NIP Penerima *</label>
            <input id="recipient_nim" name="recipient_nim" type="text" required maxlength="40"
                   value="{{ old('recipient_nim', $claim?->claimant_nim ?? '') }}"
                   class="w-full h-10 px-3.5 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13px]">
          </div>
          <div>
            <label for="recipient_major" class="block text-[12.5px] font-bold text-[#091426] mb-1">Program Studi / Unit</label>
            <input id="recipient_major" name="recipient_major" type="text" maxlength="120"
                   value="{{ old('recipient_major', $claim?->claimant_major ?? '') }}"
                   class="w-full h-10 px-3.5 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13px]">
          </div>
          <div>
            <label for="recipient_email" class="block text-[12.5px] font-bold text-[#091426] mb-1">Email Kampus</label>
            <input id="recipient_email" name="recipient_email" type="email" maxlength="120"
                   value="{{ old('recipient_email', $claim?->claimant_email ?? '') }}"
                   class="w-full h-10 px-3.5 rounded-xl bg-[#faf8ff] border border-[#dae2fd] text-[13px]">
          </div>
        </div>

        <div class="space-y-2.5 rounded-2xl bg-[#faf8ff] border border-[#eaedff] p-4">
          <p class="text-[12.5px] font-extrabold text-[#091426]">Checklist Verifikasi Loket *</p>
          <label class="flex items-start gap-2.5 text-[13px] text-[#353d50] cursor-pointer">
            <input type="checkbox" name="check_identity" value="1" required class="mt-0.5 w-4 h-4 rounded accent-[#00a472]">
            <span>Identitas asli penerima (KTM / KTP) telah diperiksa dan sesuai data klaim.</span>
          </label>
          <label class="flex items-start gap-2.5 text-[13px] text-[#353d50] cursor-pointer">
            <input type="checkbox" name="check_secret_clue" value="1" required class="mt-0.5 w-4 h-4 rounded accent-[#00a472]">
            <span>Ciri rahasia barang cocok langsung dengan keterangan pemilik.</span>
          </label>
          <label class="flex items-start gap-2.5 text-[13px] text-[#353d50] cursor-pointer">
            <input type="checkbox" name="check_condition" value="1" required class="mt-0.5 w-4 h-4 rounded accent-[#00a472]">
            <span>Kondisi fisik barang telah dicek bersama dan diterima lengkap.</span>
          </label>
        </div>

        <!-- Dual Signature Pads -->
        <div class="grid sm:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[12.5px] font-bold text-[#091426]">Tanda Tangan Penerima</span>
              <button type="button" data-clear="sigStudent" class="clear-sig text-[11.5px] font-bold text-[#ba1a1a] hover:underline">Hapus</button>
            </div>
            <canvas id="sigStudent" width="320" height="130" class="w-full h-[130px] rounded-xl bg-[#faf8ff] border border-[#dae2fd] touch-none cursor-crosshair"></canvas>
          </div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[12.5px] font-bold text-[#091426]">Tanda Tangan Petugas</span>
              <button type="button" data-clear="sigOfficer" class="clear-sig text-[11.5px] font-bold text-[#ba1a1a] hover:underline">Hapus</button>
            </div>
            <canvas id="sigOfficer" width="320" height="130" class="w-full h-[130px] rounded-xl bg-[#faf8ff] border border-[#dae2fd] touch-none cursor-crosshair"></canvas>
          </div>
        </div>

        <button type="submit" class="w-full py-3.5 px-6 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2">
          <span class="material-symbols-outlined text-[19px]">assignment_turned_in</span>
          <span>Selesaikan &amp; Terbitkan Berita Acara</span>
        </button>
      </form>
    </div>
  @else
    <div class="bg-white rounded-2xl border border-dashed border-[#dae2fd] p-12 text-center text-[14px] text-[#45474c]">
      Semua barang sudah selesai diserahkan.
    </div>
  @endif
</div>

<script src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js"></script>
<script>
  (function () {
    // QR Scanner (Live Camera + File Upload + Quick Simulation)
    const video = document.getElementById('qrVideo');
    const canvas = document.getElementById('qrCanvas');
    const placeholder = document.getElementById('qrPlaceholder');
    const startBtn = document.getElementById('startCamBtn');
    const stopBtn = document.getElementById('stopCamBtn');
    const fileInput = document.getElementById('qrFileInput');
    const statusEl = document.getElementById('qrStatus');
    const resultBox = document.getElementById('qrResultBox');
    const resultText = document.getElementById('qrResultText');

    let stream = null;
    let rafId = null;

    function showResult(text) {
      resultText.textContent = text;
      resultBox.classList.remove('hidden');
      statusEl.textContent = 'Terbaca';
      statusEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#ecfdf5] text-[#065f46]';
    }

    function stopCamera() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
      if (video) { video.srcObject = null; video.classList.add('hidden'); }
      if (placeholder) placeholder.classList.remove('hidden');
      if (startBtn) startBtn.classList.remove('hidden');
      if (stopBtn) stopBtn.classList.add('hidden');
    }

    function scanLoop() {
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        rafId = requestAnimationFrame(scanLoop);
        return;
      }
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      if (typeof window.jsQR === 'function') {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = window.jsQR(imgData.data, imgData.width, imgData.height);
        if (code && code.data) {
          showResult(code.data);
          stopCamera();
          return;
        }
      }
      rafId = requestAnimationFrame(scanLoop);
    }

    if (startBtn) {
      startBtn.addEventListener('click', async function () {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          video.srcObject = stream;
          await video.play();
          video.classList.remove('hidden');
          placeholder.classList.add('hidden');
          startBtn.classList.add('hidden');
          stopBtn.classList.remove('hidden');
          statusEl.textContent = 'Memindai...';
          statusEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#dbeafe] text-[#1d4ed8]';
          rafId = requestAnimationFrame(scanLoop);
        } catch (err) {
          statusEl.textContent = 'Kamera diblokir';
          statusEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#fef2f2] text-[#ba1a1a]';
        }
      });
    }
    if (stopBtn) stopBtn.addEventListener('click', stopCamera);

    if (fileInput) {
      fileInput.addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
          const img = new Image();
          img.onload = function () {
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            if (typeof window.jsQR === 'function') {
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = window.jsQR(imgData.data, imgData.width, imgData.height);
              if (code && code.data) {
                showResult(code.data);
              } else {
                statusEl.textContent = 'QR tidak ditemukan';
                statusEl.className = 'text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#fef2f2] text-[#ba1a1a]';
              }
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    document.querySelectorAll('.sim-qr').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showResult(btn.getAttribute('data-sim') || '');
      });
    });

    // Dual Signature Pads
    function setupPad(canvasId) {
      const el = document.getElementById(canvasId);
      if (!el) return null;
      const ctx = el.getContext('2d');
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#091426';
      let drawing = false;
      let dirty = false;

      function getPos(ev) {
        const rect = el.getBoundingClientRect();
        const pt = ev.touches ? ev.touches[0] : ev;
        return {
          x: (pt.clientX - rect.left) * (el.width / rect.width),
          y: (pt.clientY - rect.top) * (el.height / rect.height)
        };
      }
      function start(ev) {
        drawing = true;
        dirty = true;
        const p = getPos(ev);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      }
      function move(ev) {
        if (!drawing) return;
        ev.preventDefault();
        const p = getPos(ev);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      function end() { drawing = false; }

      el.addEventListener('mousedown', start);
      el.addEventListener('mousemove', move);
      window.addEventListener('mouseup', end);
      el.addEventListener('touchstart', start, { passive: false });
      el.addEventListener('touchmove', move, { passive: false });
      window.addEventListener('touchend', end);

      return {
        clear: function () { ctx.clearRect(0, 0, el.width, el.height); dirty = false; },
        toDataUrl: function () { return dirty ? el.toDataURL('image/png') : ''; }
      };
    }

    const pads = {
      sigStudent: setupPad('sigStudent'),
      sigOfficer: setupPad('sigOfficer')
    };

    document.querySelectorAll('.clear-sig').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const key = btn.getAttribute('data-clear');
        if (pads[key]) pads[key].clear();
      });
    });

    const form = document.getElementById('handoverForm');
    if (form) {
      form.addEventListener('submit', function () {
        const sInput = document.getElementById('student_signature');
        const oInput = document.getElementById('officer_signature');
        if (pads.sigStudent && sInput) sInput.value = pads.sigStudent.toDataUrl();
        if (pads.sigOfficer && oInput) oInput.value = pads.sigOfficer.toDataUrl();
      });
    }
  })();
</script>
@endsection
