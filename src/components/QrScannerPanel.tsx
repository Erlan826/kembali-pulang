import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { FoundItem } from '../data/mockData';

interface QrScannerPanelProps {
  foundItems: FoundItem[];
  onMatchedItem: (item: FoundItem, rawCode: string) => void;
  onClose: () => void;
}

type CameraState = 'idle' | 'starting' | 'active' | 'denied' | 'unavailable' | 'error';

function normalizeQrPayload(raw: string): string {
  const trimmed = raw.trim();
  // Extract code/ticket/id query parameter if QR encodes a URL
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const param =
        url.searchParams.get('code') ||
        url.searchParams.get('ticket') ||
        url.searchParams.get('id') ||
        url.pathname.split('/').filter(Boolean).pop();
      if (param) return param.trim().toLowerCase().replace(/^#/, '');
    }
  } catch {
    // Not a URL, fall through
  }
  return trimmed
    .replace(/^(tiket|ticket|kp|inv|clm|bast)\s*[:\-]\s*/i, '')
    .replace(/^#/, '')
    .trim()
    .toLowerCase();
}

function findMatchingItem(foundItems: FoundItem[], raw: string): FoundItem | undefined {
  const normalized = normalizeQrPayload(raw);
  const compact = normalized.replace(/[^a-z0-9]/g, '');
  if (!compact) return undefined;

  return foundItems.find((item) => {
    const candidates = [item.pickupCode, item.claimId, item.id, item.bastNumber].filter(
      Boolean
    ) as string[];
    return candidates.some((c) => {
      const normCandidate = c.trim().toLowerCase().replace(/^#/, '');
      const compactCandidate = normCandidate.replace(/[^a-z0-9]/g, '');
      return (
        normCandidate === normalized ||
        compactCandidate === compact ||
        (normalized.length >= 4 && compact.includes(compactCandidate))
      );
    });
  });
}

export const QrScannerPanel: React.FC<QrScannerPanelProps> = ({
  foundItems,
  onMatchedItem,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastScanRef = useRef<{ value: string; time: number }>({ value: '', time: 0 });

  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{
    type: 'success' | 'unmatched';
    raw: string;
    message: string;
  } | null>(null);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleDecodedPayload = useCallback(
    (rawValue: string) => {
      const now = Date.now();
      if (lastScanRef.current.value === rawValue && now - lastScanRef.current.time < 2000) {
        return;
      }
      lastScanRef.current = { value: rawValue, time: now };

      const matched = findMatchingItem(foundItems, rawValue);
      if (matched) {
        setScanResult({
          type: 'success',
          raw: rawValue,
          message: `Tiket cocok: #${matched.id} — ${matched.title}`,
        });
        stopCamera();
        window.setTimeout(() => {
          onMatchedItem(matched, rawValue);
        }, 450);
      } else {
        setScanResult({
          type: 'unmatched',
          raw: rawValue,
          message: `Kode "${rawValue}" terbaca, tetapi tidak cocok dengan tiket aktif.`,
        });
      }
    },
    [foundItems, onMatchedItem, stopCamera]
  );

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          handleDecodedPayload(code.data);
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }, [handleDecodedPayload]);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopCamera();
      setScanResult(null);
      setErrorMessage(null);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraState('unavailable');
        setErrorMessage('Browser ini tidak mendukung akses kamera. Gunakan unggah gambar QR atau simulasi di bawah.');
        return;
      }

      setCameraState('starting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        streamRef.current = stream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.setAttribute('playsinline', 'true');
          await video.play();
        }
        setCameraState('active');
        rafRef.current = requestAnimationFrame(scanFrame);
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraState('denied');
          setErrorMessage('Izin kamera ditolak. Izinkan akses kamera di browser, atau unggah gambar QR.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setCameraState('unavailable');
          setErrorMessage('Kamera tidak terdeteksi pada perangkat ini. Gunakan unggah gambar QR atau simulasi.');
        } else {
          setCameraState('error');
          setErrorMessage('Kamera gagal dibuka. Pastikan tidak dipakai aplikasi lain, atau gunakan unggah gambar QR.');
        }
      }
    },
    [scanFrame, stopCamera]
  );

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      stopCamera();
    };
  }, [facingMode, startCamera, stopCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setScanResult(null);
    setErrorMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setErrorMessage('Gagal membaca gambar QR.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          handleDecodedPayload(code.data);
        } else {
          setScanResult({
            type: 'unmatched',
            raw: '',
            message: 'Kode QR tidak ditemukan di gambar tersebut. Pastikan gambar jelas dan tidak terpotong.',
          });
        }
      };
      img.onerror = () => setErrorMessage('Format gambar tidak didukung.');
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const simulationTargets = foundItems.filter((i) => i.status !== 'selesai').slice(0, 3);

  const statusLabel =
    cameraState === 'active'
      ? 'Kamera Aktif — Arahkan ke QR Tiket'
      : cameraState === 'starting'
      ? 'Membuka kamera perangkat...'
      : cameraState === 'denied'
      ? 'Izin kamera diperlukan'
      : cameraState === 'unavailable'
      ? 'Kamera tidak tersedia'
      : 'Scanner QR Tiket Pengambilan';

  return (
    <div className="bg-[#091426] text-white rounded-2xl p-4 sm:p-5 relative overflow-hidden space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2 text-[12px] font-semibold">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              cameraState === 'active'
                ? 'bg-[#00a472]'
                : cameraState === 'starting'
                ? 'bg-[#4069f2]'
                : 'bg-[#f59e0b]'
            }`}
          />
          <span>{statusLabel}</span>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup scanner QR"
          className="text-[#8590a6] hover:text-white cursor-pointer p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Camera Viewfinder */}
      <div className="relative w-full max-w-md mx-auto aspect-[4/3] bg-black/40 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full h-full object-cover ${cameraState === 'active' ? 'block' : 'hidden'}`}
        />

        {/* Minimal corner guide frame when camera active */}
        {cameraState === 'active' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-xl border border-white/20">
              <span className="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-[3px] border-l-[3px] border-[#00a472] rounded-tl-lg" />
              <span className="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-[3px] border-r-[3px] border-[#00a472] rounded-tr-lg" />
              <span className="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-[3px] border-l-[3px] border-[#00a472] rounded-bl-lg" />
              <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-[3px] border-r-[3px] border-[#00a472] rounded-br-lg" />
            </div>
          </div>
        )}

        {/* Starting / Error / Unavailable fallback */}
        {cameraState !== 'active' && (
          <div className="p-6 text-center space-y-2.5 max-w-xs">
            <span className="material-symbols-outlined text-[36px] text-[#dce1ff]">
              {cameraState === 'starting' ? 'photo_camera' : 'no_photography'}
            </span>
            <p className="text-[12px] text-[#dce1ff] leading-relaxed">
              {errorMessage || 'Menunggu izin kamera dari browser...'}
            </p>
            {(cameraState === 'denied' || cameraState === 'error' || cameraState === 'unavailable') && (
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="mt-1 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold cursor-pointer transition-colors"
              >
                Coba Buka Kamera Lagi
              </button>
            )}
          </div>
        )}
      </div>

      {/* Scan feedback banner */}
      {scanResult && (
        <div
          className={`max-w-md mx-auto rounded-xl px-3.5 py-2.5 text-[12px] flex items-center justify-between gap-2 ${
            scanResult.type === 'success'
              ? 'bg-[#00301e] text-[#6ffbbe] border border-[#00a472]/40'
              : 'bg-amber-950/70 text-amber-200 border border-amber-500/30'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-[18px] shrink-0">
              {scanResult.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span className="truncate font-semibold">{scanResult.message}</span>
          </div>
          {scanResult.type === 'unmatched' && cameraState === 'active' && (
            <button
              type="button"
              onClick={() => {
                setScanResult(null);
                rafRef.current = requestAnimationFrame(scanFrame);
              }}
              className="text-[11px] font-bold underline shrink-0 cursor-pointer"
            >
              Pindai Lagi
            </button>
          )}
        </div>
      )}

      {/* Action controls: Upload QR image + Flip Camera */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3.5 py-2 rounded-lg bg-white text-[#091426] hover:bg-[#eaedff] text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-[17px]">upload_file</span>
          <span>Unggah Gambar QR</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
          }
          className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-[17px]">cameraswitch</span>
          <span>{facingMode === 'environment' ? 'Kamera Depan' : 'Kamera Belakang'}</span>
        </button>
      </div>

      {/* Simulation Fallback */}
      {simulationTargets.length > 0 && (
        <div className="pt-3 border-t border-white/10 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8590a6] text-center">
            Atau Simulasi Cepat Tanpa Kamera
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {simulationTargets.map((qrTarget) => (
              <button
                key={qrTarget.id}
                type="button"
                onClick={() => {
                  stopCamera();
                  onMatchedItem(qrTarget, qrTarget.pickupCode || qrTarget.claimId || qrTarget.id);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[11px] font-bold cursor-pointer transition-colors"
              >
                Simulasi #{qrTarget.id}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
