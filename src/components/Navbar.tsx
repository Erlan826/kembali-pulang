import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FoundItem, LostReport, UserProfile, getInitials } from '../data/mockData';

const READ_NOTIFS_STORAGE_KEY = 'kp_read_notifs_v1';

interface NotificationEntry {
  id: string;
  icon: string;
  tone: 'blue' | 'green' | 'amber' | 'slate';
  title: string;
  meta: string;
  targetView: string;
  targetItemId?: string;
}

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, itemId?: string) => void;
  isAuthenticated: boolean;
  activeRole: 'mahasiswa' | 'koordinator' | 'admin';
  onLogout: () => void;
  claimCount: number;
  userProfile: UserProfile;
  foundItems: FoundItem[];
  lostReports: LostReport[];
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  isAuthenticated,
  activeRole,
  onLogout,
  claimCount,
  userProfile,
  foundItems,
  lostReports,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(READ_NOTIFS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(readIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [readIds]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileDropdownOpen(false);
        setNotifDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (view: string, itemId?: string) => {
    onNavigate(view, itemId);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotifDropdownOpen(false);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotifDropdownOpen(false);
    onLogout();
  };

  const notifications = useMemo<NotificationEntry[]>(() => {
    const entries: NotificationEntry[] = [];

    if (activeRole === 'mahasiswa') {
      foundItems
        .filter((i) => i.status === 'siap_ambil')
        .slice(0, 3)
        .forEach((item) => {
          entries.push({
            id: `m-ready-${item.id}`,
            icon: 'hail',
            tone: 'green',
            title: `Siap diambil: ${item.title}`,
            meta: `${item.pickupCode || item.id} · ${item.storageLocation}`,
            targetView: 'activity',
            targetItemId: item.id,
          });
        });
      foundItems
        .filter((i) => i.status === 'dalam_klaim')
        .slice(0, 3)
        .forEach((item) => {
          entries.push({
            id: `m-claim-${item.id}`,
            icon: 'hourglass_top',
            tone: 'blue',
            title: `Klaim diverifikasi: ${item.title}`,
            meta: `${item.claimId || item.id} · Sedang ditinjau posko`,
            targetView: 'activity',
            targetItemId: item.id,
          });
        });
      lostReports
        .filter((r) => r.status === 'cocok')
        .slice(0, 2)
        .forEach((rep) => {
          entries.push({
            id: `m-match-${rep.id}`,
            icon: 'auto_awesome',
            tone: 'green',
            title: `Cocok ditemukan: ${rep.title}`,
            meta: `${rep.id} · Cek katalog posko`,
            targetView: 'catalog',
          });
        });
      lostReports
        .filter((r) => r.status === 'menunggu')
        .slice(0, 2)
        .forEach((rep) => {
          entries.push({
            id: `m-lost-${rep.id}`,
            icon: 'radar',
            tone: 'slate',
            title: `Laporan dipantau: ${rep.title}`,
            meta: `${rep.id} · Smart Match aktif`,
            targetView: 'activity',
          });
        });
    } else if (activeRole === 'koordinator') {
      foundItems
        .filter((i) => i.status === 'dalam_klaim')
        .slice(0, 4)
        .forEach((item) => {
          entries.push({
            id: `k-claim-${item.id}`,
            icon: 'fact_check',
            tone: 'blue',
            title: `Audit klaim: ${item.title}`,
            meta: `${item.claimantName || 'Mahasiswa'} · #${item.id}`,
            targetView: 'side-by-side',
            targetItemId: item.id,
          });
        });
      foundItems
        .filter((i) => i.status === 'siap_ambil')
        .slice(0, 2)
        .forEach((item) => {
          entries.push({
            id: `k-bast-${item.id}`,
            icon: 'description',
            tone: 'green',
            title: `Menunggu serah terima: ${item.title}`,
            meta: `${item.pickupCode || item.id} · Siap serah terima`,
            targetView: 'bast',
            targetItemId: item.id,
          });
        });
      foundItems
        .filter((i) => i.status === 'dilaporkan')
        .slice(0, 2)
        .forEach((item) => {
          entries.push({
            id: `k-new-${item.id}`,
            icon: 'inventory_2',
            tone: 'amber',
            title: `Temuan baru masuk: ${item.title}`,
            meta: `#${item.id} · Perlu verifikasi`,
            targetView: 'coordinator',
            targetItemId: item.id,
          });
        });
      lostReports
        .filter((r) => r.status === 'menunggu')
        .slice(0, 2)
        .forEach((rep) => {
          entries.push({
            id: `k-lost-${rep.id}`,
            icon: 'person_search',
            tone: 'slate',
            title: `Laporan hilang: ${rep.title}`,
            meta: `${rep.id} · ${rep.locationLabel || rep.location}`,
            targetView: 'coordinator',
          });
        });
    } else {
      const completed = foundItems.filter((i) => i.status === 'selesai').length;
      const pendingClaims = foundItems.filter((i) => i.status === 'dalam_klaim').length;
      const openLost = lostReports.filter((r) => r.status !== 'selesai').length;
      entries.push({
        id: `a-summary-claims-${pendingClaims}`,
        icon: 'fact_check',
        tone: 'blue',
        title: `${pendingClaims} klaim aktif dalam audit`,
        meta: 'Ringkasan antrean Posko K3L',
        targetView: 'admin',
      });
      entries.push({
        id: `a-summary-done-${completed}`,
        icon: 'task_alt',
        tone: 'green',
        title: `${completed} barang tuntas dikembalikan`,
        meta: 'Berita acara tercatat pada sistem',
        targetView: 'admin',
      });
      if (openLost > 0) {
        entries.push({
          id: `a-summary-lost-${openLost}`,
          icon: 'campaign',
          tone: 'amber',
          title: `${openLost} laporan kehilangan aktif`,
          meta: 'Menunggu pencocokan posko',
          targetView: 'admin',
        });
      }
    }

    return entries;
  }, [activeRole, foundItems, lostReports]);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    setReadIds((prev) => Array.from(new Set([...prev, ...notifications.map((n) => n.id)])));
  };

  const handleNotificationClick = (entry: NotificationEntry) => {
    if (!readIds.includes(entry.id)) {
      setReadIds((prev) => [...prev, entry.id]);
    }
    handleNavClick(entry.targetView, entry.targetItemId);
  };

  const getToneClass = (tone: NotificationEntry['tone']) => {
    if (tone === 'green') return 'bg-[#00a472]/15 text-[#00a472]';
    if (tone === 'blue') return 'bg-[#dce1ff] text-[#1d4ed8]';
    if (tone === 'amber') return 'bg-[#ffdad6]/70 text-[#ba1a1a]';
    return 'bg-[#f2f3ff] text-[#45474c]';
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
    {
      id: 'report-lost',
      label: 'Lapor Kehilangan',
      icon: 'campaign',
      matchViews: ['report-lost', 'smart-match'],
    },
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
    { id: 'bast', label: 'Serah Terima', icon: 'description', matchViews: ['bast'] },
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
    <header className="fixed top-0 left-0 right-0 z-50 print:hidden bg-white/95 backdrop-blur-md border-b border-[#eaedff] shadow-sm">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleNavClick(isAuthenticated ? homeView : 'public')}
            className="flex items-center gap-2.5 text-left transition-opacity whitespace-nowrap hover:opacity-85 cursor-pointer"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/Image_18_7b9afcbe.png`}
              alt="Logo Kembali Pulang"
              className="w-8 h-8 object-contain rounded-lg shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).classList.add('hidden');
              }}
            />
            <span className="text-[16px] font-bold text-[#091426] tracking-tight whitespace-nowrap">
              Kembali Pulang
            </span>
          </button>
        </div>

        {/* Unauthenticated Header Actions */}
        {!isAuthenticated && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleNavClick('auth')}
              className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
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
            {/* Notifications Popover scoped to activeRole */}
            <div className="relative shrink-0" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifDropdownOpen((prev) => !prev);
                  setProfileDropdownOpen(false);
                }}
                aria-label="Buka notifikasi"
                aria-expanded={notifDropdownOpen}
                aria-haspopup="menu"
                title="Notifikasi"
                className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  notifDropdownOpen
                    ? 'bg-[#dce1ff] text-[#1d4ed8]'
                    : 'text-[#45474c] hover:bg-[#f2f3ff] hover:text-[#091426]'
                }`}
              >
                <span className="material-symbols-outlined text-[21px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ba1a1a] ring-2 ring-white" />
                )}
              </button>

              {notifDropdownOpen && (
                <div
                  role="menu"
                  className="fixed sm:absolute right-4 sm:right-0 top-[72px] sm:top-full sm:mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-white rounded-2xl shadow-xl border border-[#eaedff] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-[#f2f3ff] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-[#091426]">Notifikasi</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-bold font-mono tabular-nums text-[#1d4ed8]">
                          {unreadCount} baru
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-bold text-[#1d4ed8] hover:underline cursor-pointer"
                      >
                        Tandai dibaca
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#f2f3ff]">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center space-y-1">
                        <span className="material-symbols-outlined text-[26px] text-[#94a3b8]">
                          notifications_off
                        </span>
                        <p className="text-[12px] font-medium text-[#45474c]">
                          Belum ada notifikasi
                        </p>
                      </div>
                    ) : (
                      notifications.map((entry) => {
                        const isUnread = !readIds.includes(entry.id);
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => handleNotificationClick(entry)}
                            className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                              isUnread
                                ? 'bg-[#faf8ff] hover:bg-[#f2f3ff]'
                                : 'bg-white hover:bg-[#f2f3ff]/60 opacity-80'
                            }`}
                          >
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${getToneClass(
                                entry.tone
                              )}`}
                            >
                              <span className="material-symbols-outlined text-[17px]">
                                {entry.icon}
                              </span>
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-[12.5px] font-bold text-[#091426] leading-snug truncate">
                                {entry.title}
                              </p>
                              <p className="text-[11px] text-[#45474c] mt-0.5 truncate">
                                {entry.meta}
                              </p>
                            </div>
                            {isUnread && (
                              <span className="w-2 h-2 rounded-full bg-[#1d4ed8] shrink-0 mt-1.5" />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative shrink-0" ref={dropdownRef}>
              <button
                onClick={() => {
                  setProfileDropdownOpen(!profileDropdownOpen);
                  setNotifDropdownOpen(false);
                }}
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
