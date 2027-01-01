import React, { useState } from 'react';
import {
  Store,
  FileText,
  Lock,
  Palette,
  Upload,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function SettingsPage() {
  const { settings, updateSettings, changePassword, resetDemoData, notify } = useApp();

  const [form, setForm] = useState({ ...settings });
  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveShop = (e) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoUrl: reader.result }));
      updateSettings({ logoUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.current || passwords.next.length < 6) {
      notify('Enter current password and a new password (min 6 characters).', 'error');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      notify('New passwords do not match.', 'error');
      return;
    }
    const res = await changePassword(passwords.current, passwords.next);
    if (res?.ok) {
      setPasswords({ current: '', next: '', confirm: '' });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="System Settings"
        subtitle="Configure shop profile, GSTIN, invoice numbering, currency, and admin security"
        actions={
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All Data
          </button>
        }
      />

      {/* Shop Profile & Logo */}
      <form onSubmit={handleSaveShop} className="card-surface p-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-[#E5EBE6] pb-3">
          <Store className="w-4 h-4 text-[#159B62]" />
          <h3 className="text-base font-semibold text-[#1B2B22]">
            Shop Profile &amp; Business Details
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#123B2A] text-[#A3D977] flex items-center justify-center overflow-hidden border border-[#E5EBE6] shrink-0">
            {form.logoUrl ? (
              <img src={form.logoUrl} alt="Shop Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="font-display font-bold text-xl">DC</span>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#1B2B22]">Shop Logo</p>
            <p className="text-[11px] text-[#718078] mb-2">
              Displayed on GST invoices and printouts
            </p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Logo
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Shop / Enterprise Name
            </label>
            <input
              type="text"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Owner / Admin Name
            </label>
            <input
              type="text"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              GSTIN
            </label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Shop Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
        </div>

        {/* Invoice & Currency Settings */}
        <div className="pt-4 border-t border-[#E5EBE6] space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#159B62]" />
            <h4 className="text-sm font-semibold text-[#1B2B22]">
              Invoice &amp; Currency Settings
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Invoice Prefix
              </label>
              <input
                type="text"
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-[#E5EBE6]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Currency
              </label>
              <input
                type="text"
                disabled
                value="INR (₹ Indian Rupee)"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F7F5] text-[#718078]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Default Low Stock Alert
              </label>
              <input
                type="number"
                value={form.lowStockDefaultThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockDefaultThreshold: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Invoice Footer Declaration / Terms
            </label>
            <textarea
              rows={2}
              value={form.invoiceFooterNote}
              onChange={(e) => setForm({ ...form, invoiceFooterNote: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
        </div>

        {/* Theme Settings */}
        <div className="pt-4 border-t border-[#E5EBE6] space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#159B62]" />
            <h4 className="text-sm font-semibold text-[#1B2B22]">Theme &amp; Display</h4>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1B2B22]">
              <input
                type="checkbox"
                checked={form.compactTables}
                onChange={(e) => setForm({ ...form, compactTables: e.target.checked })}
                className="rounded text-[#159B62]"
              />
              Use compact table row spacing
            </label>
            <span className="text-xs text-[#718078]">
              Palette: Forest Green (#123B2A) &amp; Emerald (#159B62)
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold shadow-sm"
          >
            <Save className="w-4 h-4" />
            Save All Settings
          </button>
        </div>
      </form>

      {/* Password Change */}
      <form onSubmit={handlePasswordChange} className="card-surface p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E5EBE6] pb-3">
          <Lock className="w-4 h-4 text-[#159B62]" />
          <h3 className="text-base font-semibold text-[#1B2B22]">Change Admin Password</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="password"
            placeholder="Current Password"
            value={passwords.current}
            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
          />
          <input
            type="password"
            placeholder="New Password"
            value={passwords.next}
            onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={passwords.confirm}
            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
            className="px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#123B2A] hover:bg-[#0D2B1E] text-white text-xs font-semibold"
          >
            Update Password
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setForm({ ...settings });
        }}
        title="Clear All Business Data"
        message="This will permanently delete all Farmers, Products, Stock Transactions, Invoices, Subsidies, Suppliers, Purchases, and Expenses from local storage while keeping your Shop Settings. Continue?"
        confirmLabel="Clear All Data"
      />
    </div>
  );
}
