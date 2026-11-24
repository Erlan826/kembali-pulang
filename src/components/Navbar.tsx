import React, { useEffect, useRef, useState } from 'react';
import { UserProfile, getInitials } from '../data/mockData';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, itemId?: string) => void;
  isAuthenticated: boolean;
  activeRole: 'mahasiswa' | 'koordinator' | 'admin';
  onLogout: () => void;
  claimCount: number;
  userProfile: UserProfile;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  isAuthenticated,
  activeRole,
  onLogout,
  claimCount,
  userProfile,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    onLogout();
  };

  interface NavItem {
    id: string;
    label: string;
    icon: string;
    badge?: number;
    matchViews: string[];
  }

  const mahasiswaNavItems: NavItem[] = [
    { id: 'catalog', label: 'Beranda', icon: 'home', matchViews: ['catalog', 'claim'] },
    { id: 'report-lost', label: 'Lapor Kehilangan', icon: 'campaign', matchViews: ['report-lost'] },
    { id: 'report-found', label: 'Lapor Penemuan', icon: 'add_a_photo', matchViews: ['report-found'] },
    {
      id: 'activity',
      label: 'Aktivitas & Klaim',
      icon: 'assignment',
      badge: claimCount,
      matchViews: ['activity'],
    },
    { id: 'profile', label: 'Profil SSO', icon: 'account_circle', matchViews: ['profile'] },
  ];

  const poskoNavItems: NavItem[] = [
    { id: 'coordinator', label: 'Dashboard Posko', icon: 'security', matchViews: ['coordinator'] },
    { id: 'side-by-side', label: 'Validasi Klaim', icon: 'compare', matchViews: ['side-by-side'] },
    { id: 'bast', label: 'Serah Terima BAST', icon: 'description', matchViews: ['bast'] },
    { id: 'report-found', label: 'Input Temuan Posko', icon: 'add_a_photo', matchViews: ['report-found'] },
  ];

  const adminNavItems: NavItem[] = [
    {
      id: 'admin',
      label: 'Dashboard Admin & Analitik K3L',
      icon: 'analytics',
      matchViews: ['admin'],
    },
  ];

  const roleNavItems =
    activeRole === 'mahasiswa'
      ? mahasiswaNavItems
      : activeRole === 'koordinator'
      ? poskoNavItems
      : adminNavItems;

  const homeView =
    activeRole === 'mahasiswa'
      ? 'catalog'
      : activeRole === 'koordinator'
      ? 'coordinator'
      : 'admin';

  const shortStudentName = userProfile.name.split(' ').slice(0, 2).join(' ');
  const studentInitials = getInitials(userProfile.name);

  const actorDisplay =
    activeRole === 'mahasiswa'
      ? {
          shortName: shortStudentName,
          fullName: userProfile.name,
          subtitle: `NIM: ${userProfile.nim}`,
          email: userProfile.email,
          initials: studentInitials,
          roleBadge: 'MAHASISWA • SSO TERVERIFIKASI',
        }
      : activeRole === 'koordinator'
      ? {
          shortName: 'Bripka Sunarto',
          fullName: 'Bripka Sunarto',
          subtitle: 'ID: POSKO-K3L-042',
          email: 'posko.utama@kampus.ac.id',
          initials: 'BS',
          roleBadge: 'PETUGAS POSKO • OTORITAS TERVERIFIKASI',
        }
      : {
          shortName: 'Drs. H. Sudirman, M.Si',
          fullName: 'Drs. H. Sudirman, M.Si',
          subtitle: 'Admin Otoritas K3L',
          email: 'k3l.pusat@kampus.ac.id',
          initials: 'SD',
          roleBadge: 'ADMIN K3L • OTORITAS TERPUSAT',
        };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#eaedff] shadow-sm">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleNavClick(isAuthenticated ? homeView : 'public')}
            className="flex items-center gap-2.5 text-left transition-opacity whitespace-nowrap hover:opacity-90 cursor-pointer"
          >
            <img
              src="/assets/aistudio/Image_18_7b9afcbe.png"
              alt="Logo Kembali Pulang"
              className="w-9 h-9 object-contain rounded-xl shadow-sm shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).classList.add('hidden');
              }}
            />
            <div className="flex flex-col">
              <span className="text-[16px] font-bold text-[#091426] leading-tight tracking-tight whitespace-nowrap">
                Kembali Pulang
              </span>
              <span className="text-[10px] font-semibold text-[#45474c] uppercase tracking-wider leading-tight hidden sm:inline-block whitespace-nowrap">
                {!isAuthenticated
                  ? currentView === 'auth'
                    ? 'Gerbang Login SSO Terpadu'
                    : 'Portal Publik Layanan Temuan Kampus'
                  : activeRole === 'mahasiswa'
                  ? 'Portal Mahasiswa'
                  : activeRole === 'koordinator'
                  ? 'Portal Operasional Posko'
                  : 'Portal Admin & Analitik K3L'}
              </span>
            </div>
          </button>
        </div>

        {/* Unauthenticated Header Actions */}
        {!isAuthenticated && (
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => handleNavClick('auth')}
              className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs ${
                currentView === 'auth'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#091426] hover:bg-[#1d4ed8] text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">login</span>
              <span>Masuk / Daftar</span>
            </button>
          </div>
        )}

        {/* Role-Isolated Navigation Links */}
        {isAuthenticated && (
          <nav
            aria-label="Navigasi Peran Aktif"
            className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#f2f3ff] border border-[#e2e7ff]/70 shrink-0"
          >
            {roleNavItems.map((item) => {
              const isActive = item.matchViews.includes(currentView);
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`h-9 px-3 xl:px-3.5 rounded-lg text-[12.5px] xl:text-[13px] whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#091426] shadow-sm font-bold ring-1 ring-[#dae2fd]'
                      : 'text-[#45474c] font-semibold hover:bg-[#e2e7ff]/70 hover:text-[#091426]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#1d4ed8] text-white text-[10px] font-bold leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right Actions (Only when Authenticated — NO cross-role switcher) */}
        {isAuthenticated && (
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Notifications Icon scoped to activeRole */}
            <button
              onClick={() =>
                handleNavClick(activeRole === 'mahasiswa' ? 'activity' : homeView)
              }
              title={
                activeRole === 'mahasiswa'
                  ? 'Pemberitahuan Klaim & Verifikasi'
                  : 'Antrean & Aktivitas Peran Aktif'
              }
              className="relative w-9 h-9 flex items-center justify-center rounded-full text-[#45474c] hover:bg-[#f2f3ff] hover:text-[#091426] transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[21px]">notifications</span>
              {claimCount > 0 && activeRole !== 'admin' && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ba1a1a] ring-2 ring-white" />
              )}
            </button>

            {/* User Profile Dropdown */}
            <div className="relative shrink-0" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 pl-1 hover:opacity-85 transition-opacity cursor-pointer text-left"
                aria-expanded={profileDropdownOpen}
                aria-haspopup="menu"
              >
                <div className="hidden xl:flex flex-col text-right whitespace-nowrap">
                  <span className="text-[13px] font-bold text-[#091426] leading-tight">
                    {actorDisplay.shortName}
                  </span>
                  <span className="text-[11px] text-[#45474c] leading-tight mt-0.5">
                    {actorDisplay.subtitle}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#091426] text-white flex items-center justify-center font-bold text-[12px] shadow-sm shrink-0">
                  {actorDisplay.initials}
                </div>
              </button>

              {/* Dropdown Menu — strictly isolated to current role */}
              {profileDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-[#eaedff] py-2 z-50 text-[13px]">
                  <div className="px-4 py-2.5 border-b border-[#eaedff]">
                    <p className="font-bold text-[#091426]">{actorDisplay.fullName}</p>
                    <p className="text-[12px] text-[#45474c]">{actorDisplay.email}</p>
                    <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#dce1ff] text-[#001551]">
                      <span className="material-symbols-outlined text-[12px] text-[#00a472]">
                        verified_user
                      </span>
                      {actorDisplay.roleBadge}
                    </span>
                  </div>

                  <div className="py-1">
                    {roleNavItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className="w-full text-left px-4 py-2 hover:bg-[#f2f3ff] text-[#131b2e] flex items-center gap-2.5 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#45474c]">
                          {item.icon}
                        </span>
                        {item.label}
                      </button>
                    ))}

                    <div className="border-t border-[#eaedff] my-1" />

                    <button
                      onClick={handleLogoutClick}
                      className="w-full text-left px-4 py-2 hover:bg-[#ffdad6] text-[#ba1a1a] flex items-center gap-2.5 font-semibold cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      Keluar Akun (Logout SSO)
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile/Tablet Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg bg-[#f2f3ff] text-[#091426] hover:bg-[#e2e7ff] transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile / Tablet Navigation Drawer (Strictly scoped to current role) */}
      {isAuthenticated && mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#eaedff] px-4 py-3 shadow-lg space-y-2">
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {roleNavItems.map((item) => {
              const isActive = item.matchViews.includes(currentView);
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3.5 py-2.5 rounded-lg text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#dae2fd] text-[#091426] font-bold'
                      : 'bg-[#f2f3ff]/60 text-[#45474c] font-semibold hover:bg-[#e2e7ff]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#1d4ed8] text-white text-[11px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-2 border-t border-[#eaedff]">
            <button
              onClick={handleLogoutClick}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#ffdad6]/70 text-[#ba1a1a] text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Keluar Akun (Logout SSO)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
