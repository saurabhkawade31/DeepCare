import React, { useState } from 'react';
import {
  Store,
  FileText,
  Lock,
  Palette,
  Upload,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';

export default function SettingsPage() {
  const { settings, passwordIsSet, updateSettings, changePassword, setInitialPassword, notify } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...settings });
  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });

  const activeData = isEditing ? form : settings;

  const startEditing = () => {
    setForm({ ...settings });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setForm({ ...settings });
    setIsEditing(false);
  };

  const handleSaveShop = async (e) => {
    e.preventDefault();
    if (!isEditing) return;
    setSaving(true);
    await updateSettings(form);
    setSaving(false);
    setIsEditing(false);
  };

  const handleLogoUpload = (e) => {
    if (!isEditing) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordIsSet && !passwords.current) {
      notify('Enter your current password.', 'error');
      return;
    }
    if (!passwords.next || passwords.next.length < 6) {
      notify('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      notify('New passwords do not match.', 'error');
      return;
    }
    const res = passwordIsSet
      ? await changePassword(passwords.current, passwords.next)
      : await setInitialPassword(passwords.next, true);
    if (res?.ok) {
      setPasswords({ current: '', next: '', confirm: '' });
    }
  };

  const inputCls = (extra = '') =>
    `w-full px-3.5 py-2 text-sm rounded-xl border transition-colors ${
      isEditing
        ? 'bg-white border-[#C7DACD] text-[#1B2B22] focus:outline-none focus:border-[#159B62] focus:ring-2 focus:ring-[#159B62]/15'
        : 'bg-[#FAFBF9] border-[#E5EBE6] text-[#1B2B22] cursor-default'
    } ${extra}`;

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="System Settings"
        subtitle="Configure shop profile, GSTIN, invoice numbering, currency, and admin security"
        actions={
          !isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
            >
              <Pencil className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5EBE6] bg-white text-xs sm:text-sm font-semibold text-[#516258] hover:bg-[#F5F7F5]"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                type="submit"
                form="shop-settings-form"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save All Changes'}
              </button>
            </div>
          )
        }
      />

      {/* Shop Profile & Logo */}
      <form id="shop-settings-form" onSubmit={handleSaveShop} className="card-surface p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[#E5EBE6] pb-3">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Shop Profile &amp; Business Details
            </h3>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
              isEditing
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-[#EBF7F1] text-[#159B62]'
            }`}
          >
            {isEditing ? 'Editing Mode' : 'View Only'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#123B2A] text-[#A3D977] flex items-center justify-center overflow-hidden border border-[#E5EBE6] shrink-0">
            {activeData.logoUrl ? (
              <img src={activeData.logoUrl} alt="Shop Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="font-display font-bold text-xl">DC</span>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#1B2B22]">Shop Logo</p>
            <p className="text-[11px] text-[#718078] mb-2">
              Displayed on GST invoices and printouts
            </p>
            {isEditing && (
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
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Shop / Enterprise Name
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={activeData.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className={inputCls()}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Owner / Admin Name
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={activeData.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className={inputCls()}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              disabled={!isEditing}
              value={activeData.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className={inputCls()}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              GSTIN
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={activeData.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              className={inputCls('font-mono')}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Shop Address
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={activeData.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={inputCls()}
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
                disabled={!isEditing}
                value={activeData.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                className={inputCls('font-mono')}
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
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] text-[#718078]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
                Default Low Stock Alert
              </label>
              <input
                type="number"
                disabled={!isEditing}
                value={activeData.lowStockDefaultThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockDefaultThreshold: Number(e.target.value) })
                }
                className={inputCls()}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
              Invoice Footer Declaration / Terms
            </label>
            <textarea
              rows={2}
              disabled={!isEditing}
              value={activeData.invoiceFooterNote}
              onChange={(e) => setForm({ ...form, invoiceFooterNote: e.target.value })}
              className={inputCls()}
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
                disabled={!isEditing}
                checked={activeData.compactTables}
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

        {isEditing && (
          <div className="flex justify-end gap-3 pt-2 border-t border-[#E5EBE6]">
            <button
              type="button"
              onClick={cancelEditing}
              className="px-4 py-2.5 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5] text-xs sm:text-sm font-semibold text-[#516258]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        )}
      </form>

      {/* Password Set / Change */}
      <form onSubmit={handlePasswordChange} className="card-surface p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E5EBE6] pb-3">
          <Lock className="w-4 h-4 text-[#159B62]" />
          <h3 className="text-base font-semibold text-[#1B2B22]">
            {passwordIsSet ? 'Change Admin Password' : 'Set Admin Password'}
          </h3>
        </div>
        <div className={`grid grid-cols-1 ${passwordIsSet ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
          {passwordIsSet && (
            <input
              type="password"
              placeholder="Current Password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
              className="px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          )}
          <input
            type="password"
            placeholder="New Password (min 6 chars)"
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
            {passwordIsSet ? 'Update Password' : 'Save Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
