import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Calendar,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ChevronRight,
  Settings,
  LogOut,
  AlertTriangle,
  FileBadge2,
  Users,
  Package,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ROUTE_META = [
  { path: '/dashboard', title: 'Dashboard', crumb: 'Overview' },
  { path: '/farmers', title: 'Farmer Management', crumb: 'Farmers' },
  { path: '/products', title: 'Product Management', crumb: 'Products' },
  { path: '/inventory', title: 'Stock & Inventory', crumb: 'Inventory' },
  { path: '/subsidy', title: 'Subsidy Management', crumb: 'Subsidy Tracker' },
  { path: '/billing/new', title: 'Create GST Invoice', crumb: 'Billing / New' },
  { path: '/billing', title: 'Billing & Invoices', crumb: 'Billing' },
  { path: '/suppliers', title: 'Supplier Management', crumb: 'Suppliers' },
  { path: '/purchases/new', title: 'New Purchase Entry', crumb: 'Purchases / New' },
  { path: '/purchases', title: 'Purchase Management', crumb: 'Purchases' },
  { path: '/expenses', title: 'Expenses & Payments', crumb: 'Expenses' },
  { path: '/reports', title: 'Reports & Analytics', crumb: 'Reports' },
  { path: '/settings', title: 'System Settings', crumb: 'Settings' },
];

export default function Header({ collapsed, onToggleCollapse, onOpenMobile }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { adminUser, products, subsidies, farmers, invoices, logout } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const routeInfo =
    ROUTE_META.find((r) => pathname.startsWith(r.path)) || {
      title: 'DripCare ERP',
      crumb: 'Workspace',
    };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const lowStockAlerts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock),
    [products]
  );

  const pendingSubsidies = useMemo(
    () =>
      subsidies.filter(
        (s) => !['Approved', 'Subsidy Received', 'Rejected'].includes(s.status)
      ),
    [subsidies]
  );

  const totalNotifs = lowStockAlerts.length + pendingSubsidies.length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    farmers
      .filter(
        (f) =>
          f.fullName.toLowerCase().includes(q) ||
          f.mobile.includes(q) ||
          f.village.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((f) =>
        results.push({
          id: f.id,
          label: f.fullName,
          sub: `Farmer • ${f.village}, ${f.district}`,
          icon: Users,
          to: `/farmers/${f.id}`,
        })
      );

    products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((p) =>
        results.push({
          id: p.id,
          label: p.name,
          sub: `Product • ${p.sku} • Stock: ${p.stock}`,
          icon: Package,
          to: '/products',
        })
      );

    invoices
      .filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.farmerName.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((i) =>
        results.push({
          id: i.id,
          label: i.id,
          sub: `Invoice • ${i.farmerName}`,
          icon: ReceiptIndianRupee,
          to: '/billing',
        })
      );

    subsidies
      .filter(
        (s) =>
          s.applicationNumber.toLowerCase().includes(q) ||
          s.farmerName.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((s) =>
        results.push({
          id: s.id,
          label: s.applicationNumber,
          sub: `Subsidy • ${s.farmerName} (${s.status})`,
          icon: FileBadge2,
          to: `/subsidy/${s.id}`,
        })
      );

    return results;
  }, [searchQuery, farmers, products, invoices, subsidies]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E5EBE6] px-4 lg:px-6 flex items-center justify-between gap-4 no-print">
      {/* Left: Toggle + Breadcrumb/Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl border border-[#E5EBE6] text-[#1B2B22] hover:bg-[#F5F7F5]"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex p-2 rounded-xl border border-[#E5EBE6] text-[#516258] hover:text-[#123B2A] hover:bg-[#F5F7F5] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#718078]">
            <Link to="/dashboard" className="hover:text-[#159B62] transition-colors">
              DripCare
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#159B62]">{routeInfo.crumb}</span>
          </div>
          <h2 className="text-sm sm:text-base font-semibold text-[#1B2B22] truncate leading-tight">
            {routeInfo.title}
          </h2>
        </div>
      </div>

      {/* Right: Global Search + Date + Notifications + Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-80">
          <Search className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search farmers, SKU, invoices, subsidy..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F5F7F5] border border-[#E5EBE6] rounded-xl text-[#1B2B22] placeholder:text-[#718078] focus:outline-none focus:bg-white focus:border-[#159B62] focus:ring-2 focus:ring-[#159B62]/15 transition-all"
          />

          {searchFocused && searchQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-[#E5EBE6] rounded-2xl shadow-xl overflow-hidden z-50">
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#718078]">
                  No matches found for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <ul className="divide-y divide-[#E5EBE6]/60 max-h-80 overflow-y-auto">
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={`${item.to}-${item.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(item.to);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#F5F7F5] transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#EBF7F1] text-[#159B62] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1B2B22] truncate">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-[#718078] truncate">
                              {item.sub}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Date Pill */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F7F5] border border-[#E5EBE6] text-xs font-medium text-[#516258]">
          <Calendar className="w-3.5 h-3.5 text-[#159B62]" />
          <span>{todayFormatted}</span>
        </div>

        {/* Notification Bell */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-xl border border-[#E5EBE6] bg-white text-[#516258] hover:text-[#123B2A] hover:bg-[#F5F7F5] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {totalNotifs > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {totalNotifs > 9 ? '9+' : totalNotifs}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5EBE6] rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#E5EBE6] flex items-center justify-between bg-[#FAFBF9]">
                <span className="text-xs font-semibold text-[#1B2B22]">
                  Alerts & Reminders
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF7F1] text-[#159B62]">
                  {totalNotifs} active
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E5EBE6]/70">
                {lowStockAlerts.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      navigate('/inventory');
                      setNotifOpen(false);
                    }}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-[#F5F7F5]"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1B2B22] truncate">
                        {p.stock === 0 ? 'Out of Stock' : 'Low Stock'}: {p.name}
                      </p>
                      <p className="text-[11px] text-[#718078]">
                        Available: {p.stock} {p.unit} (Min: {p.minStock})
                      </p>
                    </div>
                  </button>
                ))}
                {pendingSubsidies.slice(0, 3).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      navigate(`/subsidy/${s.id}`);
                      setNotifOpen(false);
                    }}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-[#F5F7F5]"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#EBF7F1] text-[#159B62] flex items-center justify-center shrink-0 mt-0.5">
                      <FileBadge2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1B2B22] truncate">
                        {s.farmerName} ({s.status})
                      </p>
                      <p className="text-[11px] text-[#718078] truncate">
                        App #{s.applicationNumber}
                      </p>
                    </div>
                  </button>
                ))}
                {totalNotifs === 0 && (
                  <div className="p-6 text-center text-xs text-[#718078]">
                    All stock & subsidy files are up to date.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5] transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-[#123B2A] text-[#A3D977] text-xs font-bold flex items-center justify-center shrink-0">
              {adminUser.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#1B2B22] max-w-[110px] truncate">
                {adminUser.name}
              </p>
              <p className="text-[10px] text-[#718078]">Admin</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#718078]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5EBE6] rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#E5EBE6] bg-[#FAFBF9]">
                <p className="text-xs font-semibold text-[#1B2B22] truncate">
                  {adminUser.name}
                </p>
                <p className="text-[11px] text-[#718078] truncate">
                  {adminUser.email}
                </p>
              </div>
              <div className="p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1B2B22] hover:bg-[#F5F7F5]"
                >
                  <Settings className="w-4 h-4 text-[#718078]" />
                  Shop & Profile Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
