<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;

class AuthController extends Controller
{
    public function show(Request $request): View
    {
        $hasAdmin = User::where('role', 'admin')->exists();
        $tab = in_array($request->query('tab'), ['login', 'register', 'setup'], true)
            ? $request->query('tab')
            : 'login';

        return view('auth', compact('hasAdmin', 'tab'));
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials)) {
            return back()->with('error', 'Email atau password salah.')->withInput($request->only('email'));
        }

        $request->session()->regenerate();
        $role = $request->user()->role;

        return redirect()->route(
            $role === 'admin' ? 'admin.index' : ($role === 'koordinator' ? 'coordinator.index' : 'catalog.index')
        );
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'nim' => ['required', 'string', 'max:40', 'unique:users,nim_or_nip'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'program' => ['nullable', 'string', 'max:120'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'nim_or_nip' => $data['nim'],
            'sso_id' => 'IDN-UNIV-' . random_int(1000000, 9999999),
            'email' => strtolower($data['email']),
            'phone' => $data['phone'] ?? '',
            'program' => $data['program'] ?? '',
            'role' => 'mahasiswa',
            'status_label' => 'Mahasiswa Reguler Aktif',
            'password' => Hash::make($data['password']),
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('catalog.index')->with('success', 'Akun berhasil dibuat.');
    }

    public function setupAdmin(Request $request): RedirectResponse
    {
        if (User::where('role', 'admin')->exists()) {
            return redirect()->route('auth.show')->with('error', 'Setup admin pertama sudah terkunci.');
        }

        $data = $request->validate([
            'role' => ['required', 'in:admin,koordinator'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        User::create([
            'name' => $data['name'],
            'nim_or_nip' => ($data['role'] === 'admin' ? 'ADMIN-' : 'K3L-') . random_int(100, 999),
            'email' => strtolower($data['email']),
            'role' => $data['role'],
            'status_label' => $data['role'] === 'admin' ? 'Admin Otoritas K3L' : 'Petugas Posko K3L',
            'password' => Hash::make($data['password']),
        ]);

        return redirect()->route('auth.show', ['tab' => 'login'])
            ->with('success', 'Akun ' . strtoupper($data['role']) . ' berhasil dibuat. Silakan masuk.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('public.home');
    }
}
