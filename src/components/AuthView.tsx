import React, { useState } from 'react';
import { UserProfile } from '../data/mockData';
import { AuthAbstractHeader } from './AbstractVisuals';

interface AuthViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onLoginSuccess: (role: 'mahasiswa' | 'koordinator' | 'admin') => void;
  onBackToPublic: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  userProfile,
  onUpdateProfile,
  onLoginSuccess,
  onBackToPublic,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<'mahasiswa' | 'koordinator' | 'admin'>('mahasiswa');
  const [identifier, setIdentifier] = useState(userProfile.nim || '13521098');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  const [regName, setRegName] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regUnit, setRegUnit] = useState('STEI-K');
  const [regWhatsapp, setRegWhatsapp] = useState('');

  const navigateByRole = (targetRole: 'mahasiswa' | 'koordinator' | 'admin') => {
    onLoginSuccess(targetRole);
  };

  const handleRoleChange = (newRole: 'mahasiswa' | 'koordinator' | 'admin') => {
    setRole(newRole);
    setAlertMsg('');
    if (newRole === 'mahasiswa') {
      setIdentifier(userProfile.nim || '13521098');
    } else if (newRole === 'koordinator') {
      setIdentifier('POSKO-K3L-042');
    } else {
      setIdentifier('k3l.pusat@kampus.ac.id');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'mahasiswa' && identifier.trim() && identifier.trim() !== userProfile.nim) {
      const cleanId = identifier.trim();
      onUpdateProfile({
        ...userProfile,
        nim: cleanId,
        email: cleanId.includes('@') ? cleanId : `${cleanId}@std.stei.ac.id`,
      });
    }
    setAlertMsg(`Masuk sebagai ${role}...`);
    setTimeout(() => {
      navigateByRole(role);
    }, 450);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNim.trim() || !regWhatsapp.trim()) return;
    const cleanNim = regNim.trim();
    const displayName = regName.trim() || `Pengguna ${cleanNim}`;
    if (role === 'mahasiswa') {
      onUpdateProfile({
        ...userProfile,
        name: displayName,
        nim: cleanNim,
        faculty: regUnit,
        program: `Program Studi ${regUnit}`,
        email: `${cleanNim}@std.${regUnit.toLowerCase().replace(/[^a-z]/g, '')}.ac.id`,
        phone: regWhatsapp.trim(),
      });
    }
    setAlertMsg(`Akun ${displayName} aktif. Mengalihkan...`);
    setTimeout(() => {
      navigateByRole(role);
    }, 600);
  };

  return (
    <div className="w-full min-h-[calc(100vh-80px)] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <button
          type="button"
          onClick={onBackToPublic}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[#45474c] hover:text-[#091426] hover:bg-[#f2f3ff] text-[13px] font-semibold transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Kembali</span>
        </button>

        <div className="w-full bg-white rounded-3xl border border-[#eaedff] p-6 space-y-5 shadow-sm">
          <AuthAbstractHeader />

          {/* Mode Tabs */}
          <div className="w-full p-1 bg-[#f2f3ff] rounded-xl flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAlertMsg('');
              }}
              className={`flex-1 py-2 px-3 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white text-[#091426] shadow-xs'
                  : 'text-[#45474c] hover:text-[#091426]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAlertMsg('');
              }}
              className={`flex-1 py-2 px-3 rounded-lg text-[13px] font-bold transition-all cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white text-[#091426] shadow-xs'
                  : 'text-[#45474c] hover:text-[#091426]'
              }`}
            >
              Daftar
            </button>
          </div>

          {/* Role Selector */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'mahasiswa' as const, label: 'Mahasiswa', icon: 'school' },
              { id: 'koordinator' as const, label: 'Posko', icon: 'local_police' },
              { id: 'admin' as const, label: 'Admin', icon: 'admin_panel_settings' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRoleChange(item.id)}
                className={`py-2.5 px-2 rounded-xl text-[12px] font-bold flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  role === item.id
                    ? 'bg-[#091426] text-white'
                    : 'bg-[#f2f3ff] text-[#45474c] hover:bg-[#e2e7ff]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[12px] font-bold text-[#131b2e] block">
                  {role === 'mahasiswa'
                    ? 'NIM / Akun SSO'
                    : role === 'koordinator'
                    ? 'ID Posko'
                    : 'Email Admin'}
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[#45474c] pointer-events-none text-[18px]">
                    alternate_email
                  </span>
                  <input
                    className="w-full pl-10 pr-4 py-2.5 bg-[#f2f3ff] rounded-xl text-[13.5px] text-[#131b2e] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] border border-[#eaedff]"
                    required
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-[#131b2e]">Kata Sandi</label>
                  <button
                    type="button"
                    onClick={() =>
                      setAlertMsg(`Tautan reset dikirim ke email akun "${identifier}".`)
                    }
                    className="text-[11px] text-[#1d4ed8] hover:underline font-semibold cursor-pointer"
                  >
                    Lupa sandi?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[#45474c] pointer-events-none text-[18px]">
                    lock
                  </span>
                  <input
                    className="w-full pl-10 pr-10 py-2.5 bg-[#f2f3ff] rounded-xl text-[13.5px] text-[#131b2e] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] border border-[#eaedff]"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-[#45474c] hover:text-[#091426] cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Masuk</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[#eaedff]" />
                <span className="px-3 bg-white text-[11px] text-[#45474c] relative">atau</span>
              </div>

              <button
                type="button"
                onClick={() => navigateByRole(role)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#131b2e] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
                <span>Masuk Google Kampus</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[12px] font-bold text-[#131b2e] block">Nama Lengkap</label>
                <input
                  className="w-full px-3.5 py-2.5 bg-[#f2f3ff] rounded-xl text-[13px] text-[#131b2e] border border-[#eaedff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                  placeholder="Nama sesuai KTM"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-bold text-[#131b2e] block">NIM / NIP</label>
                <input
                  className="w-full px-3.5 py-2.5 bg-[#f2f3ff] rounded-xl text-[13px] text-[#131b2e] border border-[#eaedff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                  placeholder="13522044"
                  value={regNim}
                  onChange={(e) => setRegNim(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[12px] font-bold text-[#131b2e] block">Unit</label>
                  <select
                    value={regUnit}
                    onChange={(e) => setRegUnit(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#f2f3ff] rounded-xl text-[13px] text-[#131b2e] border border-[#eaedff]"
                  >
                    <option value="STEI-K">STEI-K</option>
                    <option value="SBM">SBM</option>
                    <option value="FSRD">FSRD</option>
                    <option value="Direktorat K3L">K3L</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[12px] font-bold text-[#131b2e] block">WhatsApp</label>
                  <input
                    className="w-full px-3 py-2.5 bg-[#f2f3ff] rounded-xl text-[13px] text-[#131b2e] border border-[#eaedff]"
                    placeholder="0812..."
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1d4ed8] text-white font-bold text-[13.5px] hover:bg-[#1d4ed8]/90 transition-colors cursor-pointer"
              >
                Aktifkan Akun
              </button>
            </form>
          )}

          {alertMsg && (
            <div className="p-3 rounded-xl bg-[#f2f3ff] text-[#091426] text-[12px] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-[#00a472]">
                check_circle
              </span>
              <span>{alertMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
