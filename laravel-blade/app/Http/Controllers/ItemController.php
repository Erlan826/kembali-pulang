<?php

namespace App\Http\Controllers;

use App\Models\Claim;
use App\Models\FoundItem;
use App\Models\LostReport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class ItemController extends Controller
{
    public const CATEGORY_LABELS = [
        'elektronik' => 'Elektronik & Gadget',
        'identitas' => 'Dompet & Kartu Identitas',
        'kunci' => 'Kunci & Kendaraan',
        'buku' => 'Tas, Buku & Alat Lab',
        'aksesoris' => 'Botol & Aksesoris',
        'lainnya' => 'Lain-lain',
    ];

    public const LOCATION_LABELS = [
        'perpus-2' => 'Gedung Perpustakaan Pusat (Lt. 1 & 2)',
        'kantin-pusat' => 'Kantin Pusat / Foodcourt Barat',
        'lab-komputer' => 'Gedung Riset Komputer Lt. 3',
        'rektorat' => 'Plaza Rektorat & Selasar Barat',
        'masjid' => "Masjid Al-Jami' Kampus",
        'lapangan' => 'Stadion Olahraga & Hall Serbaguna',
    ];

    public function catalog(Request $request): View
    {
        $q = trim((string) $request->query('q', ''));
        $cat = (string) $request->query('cat', 'all');

        $query = FoundItem::select([
            'id', 'title', 'category', 'category_label', 'location',
            'storage_location', 'found_at', 'image_url', 'public_desc',
            'secret_clue_summary', 'status', 'status_label',
        ])->latest();

        if ($cat !== 'all' && isset(self::CATEGORY_LABELS[$cat])) {
            $query->where('category', $cat);
        }
        if ($q !== '') {
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('public_desc', 'like', "%{$q}%")
                    ->orWhere('location', 'like', "%{$q}%");
            });
        }

        $items = $query->get();
        $categories = self::CATEGORY_LABELS;

        return view('catalog', compact('items', 'q', 'cat', 'categories'));
    }

    public function smartMatch(Request $request): View
    {
        $q = trim((string) $request->query('q', ''));
        $cat = (string) $request->query('cat', 'all');
        $tokens = array_values(array_filter(
            preg_split('/\s+/', strtolower((string) preg_replace('/[^a-zA-Z0-9\s]/', ' ', $q))) ?: [],
            fn ($w) => strlen($w) >= 2
        ));

        $activeItems = FoundItem::select([
            'id', 'title', 'category', 'category_label', 'location',
            'storage_location', 'image_url', 'public_desc', 'status',
        ])->where('status', '!=', 'selesai')->latest()->get();

        $matches = $activeItems->map(function (FoundItem $item) use ($tokens, $cat) {
            $haystack = strtolower($item->title . ' ' . $item->public_desc . ' ' . $item->location);
            $catOk = $cat === 'all' || $item->category === $cat;
            $hits = 0;
            foreach ($tokens as $t) {
                if (str_contains($haystack, $t)) $hits++;
            }
            $isMatch = count($tokens) > 0 ? $hits > 0 : $catOk;
            if (! $isMatch) return null;

            $score = count($tokens) > 0
                ? (int) min(98, max(68, round(70 + ($hits / count($tokens)) * 22 + ($catOk ? 6 : 0))))
                : ($cat !== 'all' ? 88 : 80);

            return ['item' => $item, 'score' => $score];
        })->filter()->sortByDesc('score')->values();

        $totalFound = FoundItem::count();
        $recoveryRate = $totalFound > 0
            ? (int) round((FoundItem::where('status', 'selesai')->count() / $totalFound) * 100)
            : 0;
        $categories = self::CATEGORY_LABELS;

        return view('smart-match', compact('matches', 'q', 'cat', 'categories', 'recoveryRate'));
    }

    public function showClaim(string $id): View
    {
        $item = FoundItem::select([
            'id', 'title', 'category_label', 'location', 'storage_location',
            'found_at', 'image_url', 'public_desc', 'secret_clue_summary', 'status', 'status_label',
        ])->findOrFail($id);

        return view('claim', compact('item'));
    }

    public function submitClaim(Request $request, string $id): RedirectResponse
    {
        $data = $request->validate([
            'secret_answer' => ['required', 'string', 'min:15'],
            'pickup_method' => ['required', 'in:direct,proxy'],
        ]);

        $item = FoundItem::findOrFail($id);
        if ($item->status === 'selesai') {
            return redirect()->route('catalog.index')->with('error', 'Barang ini sudah selesai diserahkan.');
        }

        $user = $request->user();
        $claimId = 'CLM-' . random_int(1000, 9999);
        $score = $this->computeMatchScore($item->secret_clue_registered, $data['secret_answer']);

        DB::transaction(function () use ($claimId, $item, $user, $data, $score) {
            Claim::create([
                'id' => $claimId,
                'item_id' => $item->id,
                'claimant_user_id' => $user->id,
                'claimant_name' => $user->name,
                'claimant_nim' => $user->nim_or_nip,
                'claimant_phone' => $user->phone,
                'claimant_email' => $user->email,
                'claimant_major' => $user->program,
                'secret_answer' => $data['secret_answer'],
                'pickup_method' => $data['pickup_method'],
                'match_score' => $score,
                'status' => 'menunggu',
            ]);
            $item->update([
                'status' => 'dalam_klaim',
                'status_label' => 'Dalam Proses Klaim',
            ]);
        });

        return redirect()->route('activity.index')
            ->with('success', "Klaim #{$claimId} berhasil diajukan.");
    }

    public function showReportLost(): View
    {
        $categories = self::CATEGORY_LABELS;
        $locations = self::LOCATION_LABELS;

        return view('report-lost', compact('categories', 'locations'));
    }

    public function storeReportLost(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:50'],
            'location' => ['required', 'string', 'max:80'],
            'datetime' => ['required', 'date'],
            'public_desc' => ['required', 'string'],
            'secret_clue' => ['required', 'string'],
        ]);

        $user = $request->user();
        $id = 'REP-' . date('Y') . '-' . random_int(1000, 9999);

        LostReport::create([
            'id' => $id,
            'reporter_user_id' => $user->id,
            'title' => $data['title'],
            'category' => $data['category'],
            'location' => $data['location'],
            'location_label' => self::LOCATION_LABELS[$data['location']] ?? $data['location'],
            'lost_at' => $data['datetime'],
            'public_desc' => $data['public_desc'],
            'secret_clue' => $data['secret_clue'],
            'contact_wa' => $user->phone ?: env('POSKO_WHATSAPP', '6281123456789'),
            'contact_email' => $user->email,
            'status' => 'menunggu',
            'status_label' => 'Menunggu Pencocokan',
        ]);

        return redirect()->route('activity.index')
            ->with('success', "Laporan kehilangan #{$id} berhasil dikirim.");
    }

    public function cancelLostReport(Request $request, string $id): RedirectResponse
    {
        $user = $request->user();
        $report = LostReport::where('id', $id)
            ->where(function ($q) use ($user) {
                $q->where('reporter_user_id', $user->id)
                    ->orWhere('contact_email', $user->email);
            })->firstOrFail();

        $report->delete();

        return redirect()->route('activity.index')->with('success', "Laporan {$id} dibatalkan.");
    }

    public function showReportFound(): View
    {
        $categories = self::CATEGORY_LABELS;

        return view('report-found', compact('categories'));
    }

    public function storeReportFound(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'in:elektronik,identitas,kunci,buku,aksesoris,lainnya'],
            'location' => ['required', 'string', 'max:180'],
            'storage_location' => ['nullable', 'string', 'max:180'],
            'image_url' => ['nullable', 'url:http,https'],
            'public_desc' => ['required', 'string'],
            'secret_clue_registered' => ['required', 'string'],
        ]);

        $user = $request->user();
        $isStaff = $user->isStaff();
        $id = 'INV-' . date('Y') . '-' . random_int(1000, 9999);

        FoundItem::create([
            'id' => $id,
            'title' => $data['title'],
            'category' => $data['category'],
            'category_label' => self::CATEGORY_LABELS[$data['category']],
            'location' => $data['location'],
            'storage_location' => $data['storage_location'] ?: 'Posko K3L Perpustakaan Pusat Lt. 1',
            'found_at' => now(),
            'finder_user_id' => $user->id,
            'finder_name' => $user->name,
            'finder_role' => $isStaff ? 'Petugas Posko K3L' : 'Pelapor Mahasiswa',
            'image_url' => $data['image_url'] ?? null,
            'public_desc' => $data['public_desc'],
            'secret_clue_summary' => 'Ciri Rahasia Disamarkan',
            'secret_clue_registered' => $data['secret_clue_registered'],
            'status' => $isStaff ? 'diverifikasi' : 'dilaporkan',
            'status_label' => $isStaff ? 'Diverifikasi (Siap Diklaim)' : 'Verifikasi Awal Posko',
        ]);

        return redirect()->route($isStaff ? 'coordinator.index' : 'catalog.index')
            ->with('success', "Laporan temuan #{$id} berhasil disimpan.");
    }

    public function activity(Request $request): View
    {
        $user = $request->user();

        $lostReports = LostReport::where('reporter_user_id', $user->id)
            ->orWhere('contact_email', $user->email)
            ->latest()->get();

        $activeClaims = FoundItem::select([
            'found_items.id', 'found_items.title', 'found_items.image_url',
            'found_items.storage_location', 'found_items.status', 'found_items.status_label',
            'claims.id as claim_id', 'claims.pickup_code', 'claims.match_score',
        ])->join('claims', 'claims.item_id', '=', 'found_items.id')
            ->where(function ($q) use ($user) {
                $q->where('claims.claimant_user_id', $user->id)
                    ->orWhere('claims.claimant_email', $user->email);
            })
            ->whereIn('found_items.status', ['dalam_klaim', 'siap_ambil'])
            ->get();

        $completedItems = FoundItem::with('handover')
            ->where('status', 'selesai')
            ->latest()->get();

        return view('activity', compact('lostReports', 'activeClaims', 'completedItems'));
    }

    private function computeMatchScore(string $registered, string $answer): int
    {
        $clean = fn (string $s): array => array_values(array_filter(
            preg_split('/\s+/', strtolower((string) preg_replace('/[^a-zA-Z0-9\s]/', ' ', $s))) ?: [],
            fn ($w) => strlen($w) >= 3
        ));
        $regSet = array_flip($clean($registered));
        $ansWords = $clean($answer);
        if (empty($regSet) || empty($ansWords)) return 76;
        $hits = 0;
        foreach ($ansWords as $w) {
            if (isset($regSet[$w])) $hits++;
        }
        $ratio = $hits / max(3, min(count($regSet), 8));
        return (int) min(98, max(72, round(72 + $ratio * 26)));
    }
}
