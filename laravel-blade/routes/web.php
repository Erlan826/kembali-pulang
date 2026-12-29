<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CoordinatorController;
use App\Http\Controllers\HandoverController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

// Publik
Route::get('/', [PublicController::class, 'index'])->name('public.home');
Route::get('/auth', [AuthController::class, 'show'])->name('auth.show');
Route::post('/auth/login', [AuthController::class, 'login'])->name('auth.login');
Route::post('/auth/register', [AuthController::class, 'register'])->name('auth.register');
Route::post('/auth/setup-admin', [AuthController::class, 'setupAdmin'])->name('auth.setup-admin');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

// Mahasiswa & Terautentikasi
Route::middleware('auth')->group(function () {
    Route::get('/katalog', [ItemController::class, 'catalog'])->name('catalog.index');
    Route::get('/kecocokan', [ItemController::class, 'smartMatch'])->name('smart-match.index');
    Route::get('/klaim/{id}', [ItemController::class, 'showClaim'])->name('claim.show');
    Route::post('/klaim/{id}', [ItemController::class, 'submitClaim'])->name('claim.submit');
    Route::get('/lapor-hilang', [ItemController::class, 'showReportLost'])->name('report-lost.show');
    Route::post('/lapor-hilang', [ItemController::class, 'storeReportLost'])->name('report-lost.store');
    Route::delete('/lapor-hilang/{id}', [ItemController::class, 'cancelLostReport'])->name('report-lost.cancel');
    Route::get('/lapor-temuan', [ItemController::class, 'showReportFound'])->name('report-found.show');
    Route::post('/lapor-temuan', [ItemController::class, 'storeReportFound'])->name('report-found.store');
    Route::get('/aktivitas', [ItemController::class, 'activity'])->name('activity.index');
});

// Koordinator Posko & Admin
Route::middleware(['auth', 'role:koordinator,admin'])->group(function () {
    Route::get('/posko', [CoordinatorController::class, 'index'])->name('coordinator.index');
    Route::post('/posko/verifikasi/{id}', [CoordinatorController::class, 'verifyIntake'])->name('coordinator.verify');
    Route::post('/posko/klaim/{id}', [CoordinatorController::class, 'reviewClaim'])->name('coordinator.review-claim');
    Route::get('/serah-terima', [HandoverController::class, 'index'])->name('handover.index');
    Route::post('/serah-terima', [HandoverController::class, 'store'])->name('handover.store');
    Route::get('/bap/cetak', [HandoverController::class, 'printBap'])->name('bap.print');
});

// Admin K3L
Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/admin', [AdminController::class, 'index'])->name('admin.index');
    Route::get('/admin/export-csv', [AdminController::class, 'exportCsv'])->name('admin.export');
});
