import React, { useState, useMemo } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Modal from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { Phone, Mail, ShieldCheck, BookOpen, AlertTriangle, RefreshCw } from 'lucide-react';

export default function AdminLayout() {
  const { products, subsidies, logout, settings, apiConnected, refreshBootstrap } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= p.minStock).length,
    [products]
  );

  const pendingSubsidyCount = useMemo(
    () =>
      subsidies.filter(
        (s) => !['Approved', 'Subsidy Received', 'Rejected'].includes(s.status)
      ).length,
    [subsidies]
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7F5] text-[#1B2B22]">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenHelp={() => setHelpOpen(true)}
        onLogout={logout}
        lowStockCount={lowStockCount}
        pendingSubsidyCount={pendingSubsidyCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {!apiConnected && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 no-print">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Django API Offline:</strong> Start the backend server in{' '}
                  <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono">
                    d:\DeepCare\backend
                  </code>{' '}
                  so your entries save to the database.
                </span>
              </div>
              <button
                type="button"
                onClick={refreshBootstrap}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Help & Support Modal */}
      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="DripCare Help & Support"
        subtitle="Dealer assistance, GST billing guide, and subsidy tracking workflow"
      >
        <div className="space-y-4 text-sm text-[#1B2B22]">
          <div className="p-4 rounded-xl bg-[#EBF7F1] border border-[#BDE5CF] flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#159B62] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#123B2A]">Internal Subsidy Tracking Notice</p>
              <p className="text-xs text-[#516258] mt-1 leading-relaxed">
                DripCare tracks farmer subsidy dossiers, pre-sanction copies, inspection dates, and document uploads internally for your shop. Official portal submissions must still be completed on the respective state DBT portal (e.g. MahaDBT / PMKSY).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#123B2A] mb-1">
                <BookOpen className="w-4 h-4 text-[#159B62]" />
                Automatic Inventory Sync
              </div>
              <p className="text-xs text-[#718078]">
                Creating a GST Invoice automatically deducts stock; completing a Supplier Purchase automatically adds stock inward entries.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#123B2A] mb-1">
                <Phone className="w-4 h-4 text-[#159B62]" />
                Dealer Support Desk
              </div>
              <p className="text-xs text-[#718078]">
                Store: {settings.shopName}
                <br />
                Helpline: +91 {settings.mobile}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#718078] pt-1">
            <Mail className="w-4 h-4 text-[#159B62]" />
            <span>Technical Support: support@dripcare.in • Local demo data persists in browser storage.</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
