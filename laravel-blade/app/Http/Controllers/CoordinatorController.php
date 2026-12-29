<?php

namespace App\Http\Controllers;

use App\Models\Claim;
use App\Models\FoundItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class CoordinatorController extends Controller
{
    public function index(): View
    {
        $intakeItems = FoundItem::where('status', 'dilaporkan')->latest()->get();
        $claims = Claim::with('item')
            ->whereIn('status', ['menunggu', 'disetujui'])
            ->latest()->get();

        $readyCount = FoundItem::where('status', 'siap_ambil')->count();
        $activeCatalogCount = FoundItem::where('status', 'diverifikasi')->count();

        return view('coordinator', compact('intakeItems', 'claims', 'readyCount', 'activeCatalogCount'));
    }

    public function verifyIntake(string $id): RedirectResponse
    {
        $item = FoundItem::findOrFail($id);
        $item->update([
            'status' => 'diverifikasi',
            'status_label' => 'Diverifikasi (Siap Diklaim)',
            'verification_note' => 'Lolos verifikasi fisik barcode & segel posko',
        ]);

        return back()->with('success', "Barang #{$item->id} diverifikasi dan aktif di katalog.");
    }

    public function reviewClaim(Request $request, string $id): RedirectResponse
    {
        $data = $request->validate([
            'decision' => ['required', 'in:approve,reject'],
            'auditor_notes' => ['nullable', 'string', 'max:500'],
        ]);

        $claim = Claim::with('item')->findOrFail($id);

        DB::transaction(function () use ($claim, $data) {
            if ($data['decision'] === 'approve') {
                $ticket = $claim->pickup_code ?: ('TKT-' . random_int(1000, 9999));
                $claim->update([
                    'status' => 'disetujui',
                    'auditor_notes' => $data['auditor_notes'] ?? null,
                    'pickup_code' => $ticket,
                ]);
                $claim->item->update([
                    'status' => 'siap_ambil',
                    'status_label' => 'Siap Diambil di Posko',
                    'verification_note' => 'Disetujui Koordinator • Tiket pengambilan diterbitkan',
                ]);
            } else {
                $claim->update([
                    'status' => 'ditolak',
                    'auditor_notes' => $data['auditor_notes'] ?? null,
                ]);
                $claim->item->update([
                    'status' => 'diverifikasi',
                    'status_label' => 'Diverifikasi (Siap Diklaim)',
                    'verification_note' => 'Klaim sebelumnya ditolak koordinator posko',
                ]);
            }
        });

        return back()->with(
            'success',
            $data['decision'] === 'approve'
                ? "Klaim #{$claim->id} disetujui dan tiket pengambilan diterbitkan."
                : "Klaim #{$claim->id} ditolak."
        );
    }
}
