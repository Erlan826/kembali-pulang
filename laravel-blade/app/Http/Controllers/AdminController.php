<?php

namespace App\Http\Controllers;

use App\Models\Claim;
use App\Models\FoundItem;
use App\Models\HandoverRecord;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    public function index(): View
    {
        $totalFound = FoundItem::count();
        $pendingClaims = Claim::where('status', 'menunggu')->count();
        $completed = FoundItem::where('status', 'selesai')->count();
        $records = HandoverRecord::with('item')->latest('handed_over_at')->get();

        return view('admin', compact('totalFound', 'pendingClaims', 'completed', 'records'));
    }

    public function exportCsv(): StreamedResponse
    {
        $items = FoundItem::with('handover')->latest()->get();

        return response()->streamDownload(function () use ($items) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['ID Inventaris', 'Nama Barang', 'Kategori', 'Lokasi Temuan', 'Status', 'No BAP']);
            foreach ($items as $item) {
                fputcsv($out, [
                    $item->id,
                    $item->title,
                    $item->category_label,
                    $item->location,
                    $item->status_label,
                    $item->handover?->bap_number ?? '-',
                ]);
            }
            fclose($out);
        }, 'laporan-kembali-pulang.csv', ['Content-Type' => 'text/csv; charset=utf-8']);
    }
}
