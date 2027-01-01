import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileBadge2,
  ReceiptIndianRupee,
  Truck,
  ShoppingCart,
  Wallet,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  X,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/farmers', label: 'Farmer Management', icon: Users },
      { to: '/subsidy', label: 'Subsidy Management', icon: FileBadge2 },
    ],
  },
  {
    label: 'Catalog & Stock',
    items: [
      { to: '/products', label: 'Product Management', icon: Package },
      { to: '/inventory', label: 'Stock & Inventory', icon: Boxes },
      { to: '/suppliers', label: 'Supplier Management', icon: Truck },
      { to: '/purchases', label: 'Purchases', icon: ShoppingCart },
    ],
  },
  {
    label: 'Finance & Control',
    items: [
      { to: '/billing', label: 'Billing & Invoices', icon: ReceiptIndianRupee },
      { to: '/expenses', label: 'Expenses & Payments', icon: Wallet },
      { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function DripCareLogo({ collapsed = false }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-9 h-9 rounded-xl bg-[#123B2A] flex items-center justify-center shrink-0 shadow-sm">
        <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
          <path
            d="M16 5C16 5 8.5 14 8.5 19.5C8.5 23.642 11.858 27 16 27C20.142 27 23.5 23.642 23.5 19.5C23.5 14 16 5 16 5Z"
            fill="#159B62"
          />
          <path
            d="M16 12C16 12 12.5 16.5 12.5 19.5C12.5 21.433 14.067 23 16 23C17.933 23 19.5 21.433 19.5 19.5C19.5 16.5 16 12 16 12Z"
            fill="#A3D977"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="leading-tight truncate">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base font-bold text-[#123B2A] tracking-tight">
              DripCare
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EBF7F1] text-[#159B62]">
              ERP
            </span>
          </div>
          <p className="text-[11px] text-[#718078] truncate">
            Smart Irrigation SaaS
          </p>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
  onOpenHelp,
  onLogout,
  lowStockCount,
  pendingSubsidyCount,
}) {
  const renderNavContent = (isCollapsed) => (
    <div className="flex flex-col h-full bg-white border-r border-[#E5EBE6]">
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-[#E5EBE6] px-4 shrink-0 ${
          isCollapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <DripCareLogo collapsed={isCollapsed} />
        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#718078] hover:bg-[#F5F7F5]"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#718078]/80">
                {group.label}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const badge =
                  item.to === '/inventory' && lowStockCount > 0
                    ? { count: lowStockCount, cls: 'bg-amber-100 text-amber-800' }
                    : item.to === '/subsidy' && pendingSubsidyCount > 0
                      ? { count: pendingSubsidyCount, cls: 'bg-[#EBF7F1] text-[#159B62]' }
                      : null;

                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => mobileOpen && onCloseMobile()}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                          isCollapsed ? 'justify-center' : ''
                        } ${
                          isActive
                            ? 'bg-[#EBF7F1] text-[#123B2A] font-semibold shadow-[inset_3px_0_0_0_#159B62]'
                            : 'text-[#516258] hover:bg-[#F5F7F5] hover:text-[#123B2A]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#159B62]'
                                : 'text-[#718078] group-hover:text-[#123B2A]'
                            }`}
                          />
                          {!isCollapsed && (
                            <span className="truncate flex-1">{item.label}</span>
                          )}
                          {!isCollapsed && badge && (
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums ${badge.cls}`}
                            >
                              {badge.count}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-[#E5EBE6] space-y-1 shrink-0 bg-[#FAFBF9]">
        <button
          type="button"
          onClick={onOpenHelp}
          title={isCollapsed ? 'Help & Support' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-[#516258] hover:bg-[#F5F7F5] hover:text-[#123B2A] transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <HelpCircle className="w-[18px] h-[18px] text-[#718078] shrink-0" />
          {!isCollapsed && <span>Help & Support</span>}
        </button>

        <button
          type="button"
          onClick={onLogout}
          title={isCollapsed ? 'Logout' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-rose-600 hover:bg-rose-50 transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 no-print ${
          collapsed ? 'w-[74px]' : 'w-[258px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(collapsed)}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#123B2A]/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[268px] h-full shadow-2xl">
            {renderNavContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
