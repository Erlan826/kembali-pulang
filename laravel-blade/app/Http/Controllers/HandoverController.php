<?php

namespace App\Http\Controllers;

use App\Models\Claim;
use App\Models\FoundItem;
use App\Models\HandoverRecord;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class HandoverController extends Controller
{
    public function index(Request $request): View
    {
        $activeItems = FoundItem::with('approvedClaim')
            ->where('status', '!=', 'selesai')
            ->orderByRaw("FIELD(status, 'siap_ambil', 'dalam_klaim', 'diverifikasi', 'dilaporkan')")
            ->get();

        $selectedId = (string) $request->query('id', $activeItems->first()?->id ?? '');
        $selectedItem = $activeItems->firstWhere('id', $selectedId) ?? $activeItems->first();

        return view('handover', compact('activeItems', 'selectedItem'));
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'item_id' => ['required', 'string', 'exists:found_items,id'],
            'claim_id' => ['nullable', 'string'],
            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_nim' => ['required', 'string', 'max:40'],
            'recipient_major' => ['nullable', 'string', 'max:120'],
            'recipient_email' => ['nullable', 'email', 'max:120'],
            'check_identity' => ['accepted'],
            'check_secret_clue' => ['accepted'],
            'check_condition' => ['accepted'],
            'student_signature' => ['nullable', 'string'],
            'officer_signature' => ['nullable', 'string'],
        ]);

        $studentSig = $this->sanitizeSignature($data['student_signature'] ?? '');
        $officerSig = $this->sanitizeSignature($data['officer_signature'] ?? '');
        $bapNumber = 'BAP/K3L-UI/' . date('Y') . '/' . substr($data['item_id'], -4) . '-' . random_int(10, 99);
        $user = $request->user();

        DB::transaction(function () use ($data, $bapNumber, $user, $studentSig, $officerSig) {
            HandoverRecord::create([
                'bap_number' => $bapNumber,
                'item_id' => $data['item_id'],
                'claim_id' => $data['claim_id'] ?: null,
                'officer_user_id' => $user->id,
                'officer_name' => $user->name,
                'recipient_name' => $data['recipient_name'],
                'recipient_nim' => $data['recipient_nim'],
                'recipient_major' => $data['recipient_major'] ?? '',
                'recipient_email' => $data['recipient_email'] ?? '',
                'check_identity' => true,
                'check_secret_clue' => true,
                'check_condition' => true,
                'student_signature_url' => $studentSig,
                'officer_signature_url' => $officerSig,
            ]);

            FoundItem::where('id', $data['item_id'])->update([
                'status' => 'selesai',
                'status_label' => 'Selesai / Dikembalikan',
            ]);

            if (! empty($data['claim_id'])) {
                Claim::where('id', $data['claim_id'])->update(['status' => 'selesai']);
            }
        });

        return redirect()->route('bap.print', ['bap' => $bapNumber])
            ->with('success', "Serah terima selesai. Dokumen {$bapNumber} diterbitkan.");
    }

    public function printBap(Request $request): View
    {
        $bapNumber = (string) $request->query('bap', '');
        $record = HandoverRecord::with('item')->where('bap_number', $bapNumber)->firstOrFail();

        return view('bap-print', compact('record'));
    }

    private function sanitizeSignature(string $raw): ?string
    {
        $trimmed = trim($raw);
        if (preg_match('/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/', $trimmed)) {
            return $trimmed;
        }
        return null;
    }
}
