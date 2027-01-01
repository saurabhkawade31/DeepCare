import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, CreditCard, ShoppingCart, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PAYMENT_METHODS } from '../../data/seedData';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDate, formatINR } from '../../utils/formatters';

export default function SupplierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { suppliers, purchases, recordSupplierPayment } = useApp();

  const supplier = suppliers.find((s) => s.id === id);
  const supplierPurchases = useMemo(
    () => purchases.filter((p) => p.supplierId === id),
    [purchases, id]
  );

  const [payOpen, setPayOpen] = useState(false);
  const [payAmt, setPayAmt] = useState('');
  const [payMethod, setPayMethod] = useState('Bank Transfer');
  const [payRef, setPayRef] = useState('');

  if (!supplier) {
    return (
      <div className="card-surface p-10 text-center space-y-3">
        <p className="text-base font-semibold">Supplier not found.</p>
        <button
          type="button"
          onClick={() => navigate('/suppliers')}
          className="px-4 py-2 rounded-xl bg-[#159B62] text-white text-sm font-semibold"
        >
          Back to Suppliers
        </button>
      </div>
    );
  }

  const handlePay = (e) => {
    e.preventDefault();
    if (!payAmt || Number(payAmt) <= 0) return;
    recordSupplierPayment(supplier.id, {
      amount: Number(payAmt),
      method: payMethod,
      reference: payRef,
    });
    setPayOpen(false);
    setPayAmt('');
    setPayRef('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/suppliers')}
            className="p-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#1B2B22]">{supplier.companyName}</h1>
            <p className="text-xs text-[#718078]">
              Contact: {supplier.name} • GSTIN: <span className="font-mono">{supplier.gstin || '—'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {supplier.outstandingBalance > 0 && (
            <button
              type="button"
              onClick={() => {
                setPayAmt(String(supplier.outstandingBalance));
                setPayOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123B2A] text-white text-xs font-semibold hover:bg-[#0D2B1E]"
            >
              <CreditCard className="w-3.5 h-3.5 text-[#A3D977]" />
              Record Payment
            </button>
          )}
          <Link
            to="/purchases/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#159B62] text-white text-xs font-semibold hover:bg-[#118252]"
          >
            <Plus className="w-3.5 h-3.5" />
            New Purchase
          </Link>
        </div>
      </div>

      {/* Info + Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-surface p-5 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-[#718078]">
            Supplier Contact
          </p>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Phone className="w-4 h-4 text-[#159B62]" />
            +91 {supplier.mobile}
          </div>
          <div className="flex items-start gap-2 text-[#516258]">
            <MapPin className="w-4 h-4 text-[#159B62] shrink-0 mt-0.5" />
            <span>{supplier.address || '—'}</span>
          </div>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#718078]">
            Total Purchases
          </p>
          <p className="mt-2 text-2xl font-bold text-[#1B2B22] tabular-nums">
            {formatINR(supplier.totalPurchases)}
          </p>
          <p className="text-xs text-[#718078] mt-1">
            Across {supplierPurchases.length} recent purchase orders
          </p>
        </div>

        <div className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#718078]">
            Outstanding Balance
          </p>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              supplier.outstandingBalance > 0 ? 'text-rose-600' : 'text-[#159B62]'
            }`}
          >
            {formatINR(supplier.outstandingBalance)}
          </p>
          <p className="text-xs text-[#718078] mt-1">
            {supplier.outstandingBalance === 0 ? 'All dues settled' : 'Payable to supplier'}
          </p>
        </div>
      </div>

      {/* Purchase History & Payment History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EBE6] flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Purchase History ({supplierPurchases.length})
            </h3>
          </div>
          <div className="divide-y divide-[#E5EBE6]/70">
            {supplierPurchases.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#718078]">
                No purchases logged with this supplier yet.
              </p>
            ) : (
              supplierPurchases.map((po) => (
                <div key={po.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#123B2A] font-mono">{po.id}</p>
                    <p className="text-xs text-[#718078]">
                      {formatDate(po.date)} • {po.items.length} line items
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-bold tabular-nums">{formatINR(po.grandTotal)}</p>
                    <StatusBadge status={po.paymentStatus} size="xs" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EBE6] flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#159B62]" />
            <h3 className="text-base font-semibold text-[#1B2B22]">
              Payment History ({supplier.payments?.length || 0})
            </h3>
          </div>
          <div className="divide-y divide-[#E5EBE6]/70">
            {(!supplier.payments || supplier.payments.length === 0) ? (
              <p className="p-6 text-center text-xs text-[#718078]">
                No supplier payments recorded yet.
              </p>
            ) : (
              supplier.payments.map((pay) => (
                <div key={pay.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#1B2B22]">{pay.method}</p>
                    <p className="text-xs text-[#718078]">
                      {formatDate(pay.date)} • Ref: {pay.reference}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#159B62] tabular-nums">
                    {formatINR(pay.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        title="Record Supplier Payment"
        subtitle={`Paying ${supplier.companyName}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePay} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Amount (Outstanding: {formatINR(supplier.outstandingBalance)})
            </label>
            <input
              type="number"
              required
              min="1"
              max={supplier.outstandingBalance}
              value={payAmt}
              onChange={(e) => setPayAmt(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Reference / UTR</label>
            <input
              type="text"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="NEFT / RTGS reference"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPayOpen(false)}
              className="px-4 py-2 text-sm rounded-xl border border-[#E5EBE6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white"
            >
              Save Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
