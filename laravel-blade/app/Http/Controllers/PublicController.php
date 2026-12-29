<?php

namespace App\Http\Controllers;

use App\Models\FoundItem;
use App\Models\LostReport;
use Illuminate\View\View;

class PublicController extends Controller
{
    public function index(): View
    {
        $totalFound = FoundItem::count();
        $readyToClaim = FoundItem::whereIn('status', ['dilaporkan', 'diverifikasi'])->count();
        $inVerification = FoundItem::whereIn('status', ['dalam_klaim', 'siap_ambil'])->count();
        $completed = FoundItem::where('status', 'selesai')->count();
        $activeLost = LostReport::where('status', '!=', 'selesai')->count();
        $recoveryPct = $totalFound > 0 ? (int) round(($completed / $totalFound) * 100) : 0;

        $categoryDistribution = FoundItem::selectRaw('category_label, COUNT(*) as total')
            ->groupBy('category_label')
            ->orderByDesc('total')
            ->get();

        return view('public', compact(
            'totalFound',
            'readyToClaim',
            'inVerification',
            'completed',
            'activeLost',
            'recoveryPct',
            'categoryDistribution'
        ));
    }
}
