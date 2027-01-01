import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, Download, CreditCard, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PAYMENT_METHODS } from '../../data/seedData';
import StatusBadge from '../common/StatusBadge';
import { formatDate, formatINR, numberToINRWords } from '../../utils/formatters';

function InvoiceSheetContent({ invoice, settings, farmer, balance, isPrint = false }) {
  return (
    <div
      className={`bg-white text-[#1B2B22] ${
        isPrint
          ? 'invoice-print-sheet text-[11px] leading-snug'
          : 'border border-[#D5E1D8] rounded-xl p-5 sm:p-7 text-sm shadow-sm'
      }`}
    >
      {/* Top Banner Header */}
      <div
        className={`flex justify-between items-start gap-4 border-b-2 border-[#123B2A] ${
          isPrint ? 'pb-3 mb-3' : 'pb-4 mb-4 flex-col sm:flex-row'
        }`}
      >
        <div className="flex items-start gap-3">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.shopName}
              className={`rounded-xl object-cover border border-[#E5EBE6] shrink-0 ${
                isPrint ? 'w-11 h-11' : 'w-12 h-12'
              }`}
            />
          ) : (
            <div
              className={`rounded-xl bg-[#123B2A] flex items-center justify-center shrink-0 ${
                isPrint ? 'w-11 h-11' : 'w-12 h-12'
              }`}
            >
              <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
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
          )}

          <div>
            <h2
              className={`font-display font-bold text-[#123B2A] tracking-tight ${
                isPrint ? 'text-lg leading-tight' : 'text-xl'
              }`}
            >
              {settings.shopName}
            </h2>
            <p className="text-[11px] text-[#45564D] max-w-md mt-0.5">{settings.address}</p>
            <p className="text-[11px] text-[#45564D] mt-0.5">
              <span className="font-semibold text-[#123B2A]">GSTIN:</span>{' '}
              <span className="font-mono font-semibold text-[#1B2B22]">{settings.gstin}</span>
              {'  •  '}
              <span className="font-semibold text-[#123B2A]">Mobile:</span> +91 {settings.mobile}
              {settings.email ? `  •  ${settings.email}` : ''}
            </p>
          </div>
        </div>

        <div className={isPrint ? 'text-right shrink-0' : 'sm:text-right shrink-0'}>
          <span className="inline-block px-2.5 py-1 rounded-md bg-[#123B2A] text-[#A3D977] text-[10px] font-bold tracking-wider uppercase">
            Tax Invoice (GST)
          </span>
          <p className="text-sm font-bold font-mono text-[#123B2A] mt-1.5">{invoice.id}</p>
          <p className="text-[11px] text-[#516258]">Date: {formatDate(invoice.date)}</p>
          <p className="text-[11px] text-[#516258]">
            Place of Supply: {settings.state} ({settings.stateCode})
          </p>
        </div>
      </div>

      {/* Billed To & Payment Meta */}
      <div
        className={`grid grid-cols-2 gap-3 bg-[#F7FAF8] border border-[#DCE6DF] rounded-lg ${
          isPrint ? 'p-2.5 mb-3' : 'p-3.5 mb-4'
        }`}
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#516258]">
            Billed To (Customer / Farmer)
          </p>
          <p className="text-xs font-bold text-[#123B2A] mt-0.5">{invoice.farmerName}</p>
          {farmer && (
            <>
              <p className="text-[11px] text-[#45564D] mt-0.5">
                {farmer.address ? `${farmer.address}, ` : ''}
                {farmer.village}, Tal. {farmer.taluka}, Dist. {farmer.district}
                {farmer.pinCode ? ` - ${farmer.pinCode}` : ''}
              </p>
              <p className="text-[11px] text-[#45564D]">
                Mobile: +91 {farmer.mobile}
                {farmer.lands?.[0]?.gatNumber ? ` • ${farmer.lands[0].gatNumber}` : ''}
              </p>
            </>
          )}
        </div>

        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#516258]">
            Payment &amp; Settlement
          </p>
          <p className="text-[11px] text-[#45564D] mt-0.5">
            Mode:{' '}
            <span className="font-semibold text-[#1B2B22]">{invoice.paymentMethod}</span>
            {'  •  '}
            Status:{' '}
            <span
              className={`font-bold ${
                invoice.paymentStatus === 'Paid'
                  ? 'text-[#159B62]'
                  : invoice.paymentStatus === 'Partial'
                    ? 'text-amber-700'
                    : 'text-rose-600'
              }`}
            >
              {invoice.paymentStatus}
            </span>
          </p>
          <p className="text-[11px] text-[#45564D] mt-0.5">
            Paid:{' '}
            <span className="font-semibold text-[#159B62] tabular-nums">
              {formatINR(invoice.paidAmount)}
            </span>
            {'  •  '}
            Balance:{' '}
            <span className="font-semibold text-rose-600 tabular-nums">
              {formatINR(balance)}
            </span>
          </p>
        </div>
      </div>

      {/* GST Line Items Table */}
      <div className={`border border-[#CBD8CF] rounded-lg overflow-hidden ${isPrint ? 'mb-3' : 'mb-4 overflow-x-auto'}`}>
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#123B2A] text-white">
              <th className="px-2.5 py-2 font-semibold w-7">#</th>
              <th className="px-2.5 py-2 font-semibold">Description of Goods</th>
              <th className="px-2.5 py-2 font-semibold">SKU</th>
              <th className="px-2 py-2 font-semibold text-right">Qty</th>
              <th className="px-2.5 py-2 font-semibold text-right">Rate</th>
              <th className="px-2.5 py-2 font-semibold text-right">Taxable</th>
              <th className="px-2 py-2 font-semibold text-right">CGST</th>
              <th className="px-2 py-2 font-semibold text-right">SGST</th>
              <th className="px-2.5 py-2 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE6DF]">
            {invoice.items.map((item, idx) => {
              const base = Number(item.qty) * Number(item.unitPrice);
              const gstAmt = (base * Number(item.gstPercent)) / 100;
              const halfGst = gstAmt / 2;
              return (
                <tr key={`${item.productId}-${idx}`} className="odd:bg-white even:bg-[#FAFBF9]">
                  <td className="px-2.5 py-2 text-[#516258]">{idx + 1}</td>
                  <td className="px-2.5 py-2 font-semibold text-[#1B2B22]">{item.name}</td>
                  <td className="px-2.5 py-2 font-mono text-[10px] text-[#516258]">{item.sku}</td>
                  <td className="px-2 py-2 text-right tabular-nums font-medium">{item.qty}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">
                    {formatINR(item.unitPrice)}
                  </td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatINR(base)}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-[10px]">
                    {formatINR(halfGst)}{' '}
                    <span className="text-[#718078]">({item.gstPercent / 2}%)</span>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums text-[10px]">
                    {formatINR(halfGst)}{' '}
                    <span className="text-[#718078]">({item.gstPercent / 2}%)</span>
                  </td>
                  <td className="px-2.5 py-2 text-right font-bold tabular-nums text-[#123B2A]">
                    {formatINR(base + gstAmt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals & Words */}
      <div className={`grid grid-cols-12 gap-3 items-stretch print-avoid-break ${isPrint ? 'mb-3' : 'mb-4'}`}>
        <div className="col-span-7 flex flex-col justify-between gap-2">
          <div className="p-2.5 rounded-lg bg-[#F7FAF8] border border-[#DCE6DF]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#516258]">
              Amount Chargeable (In Words)
            </p>
            <p className="text-xs font-bold text-[#123B2A] mt-0.5">
              INR {numberToINRWords(invoice.grandTotal)}
            </p>
          </div>
          {invoice.notes && (
            <p className="text-[11px] text-[#45564D]">
              <span className="font-semibold text-[#123B2A]">Note:</span> {invoice.notes}
            </p>
          )}
          <p className="text-[10px] text-[#516258] leading-relaxed">
            <span className="font-semibold text-[#1B2B22]">Declaration / Terms:</span>{' '}
            {settings.invoiceFooterNote}
          </p>
        </div>

        <div className="col-span-5 p-3 rounded-lg bg-[#F7FAF8] border border-[#DCE6DF] flex flex-col justify-between">
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#516258]">Taxable Subtotal</span>
              <span className="font-semibold tabular-nums">{formatINR(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#516258]">Total CGST</span>
              <span className="font-medium tabular-nums">
                {formatINR(Math.round(invoice.gstTotal / 2))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#516258]">Total SGST</span>
              <span className="font-medium tabular-nums">
                {formatINR(Math.round(invoice.gstTotal / 2))}
              </span>
            </div>
            {Number(invoice.discount) > 0 && (
              <div className="flex justify-between text-[#159B62]">
                <span>Discount</span>
                <span className="font-semibold tabular-nums">-{formatINR(invoice.discount)}</span>
              </div>
            )}
          </div>

          <div className="border-t-2 border-[#123B2A] pt-2 mt-2 flex justify-between items-center text-sm font-bold text-[#123B2A]">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatINR(invoice.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Signatory Footer */}
      <div className="pt-3 border-t border-[#DCE6DF] flex items-end justify-between text-[10px] text-[#516258] print-avoid-break">
        <div>
          <p className="font-semibold text-[#1B2B22]">Customer&apos;s Signature</p>
          <p className="mt-5 border-t border-dashed border-[#9DB3A4] w-36 pt-1">
            Received Goods in Good Condition
          </p>
        </div>
        <div className="text-center text-[#718078]">
          <p>Computer Generated Tax Invoice</p>
          <p className="font-semibold text-[#159B62]">DripCare Agro ERP</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-[#123B2A]">For {settings.shopName}</p>
          <p className="mt-5 border-t border-dashed border-[#9DB3A4] w-40 ml-auto pt-1">
            Authorised Signatory
          </p>
        </div>
      </div>
    </div>
  );
}

export default function InvoicePreviewModal({ invoice, onClose }) {
  const { settings, farmers, recordInvoicePayment } = useApp();
  const [payOpen, setPayOpen] = useState(false);
  const [payAmt, setPayAmt] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payRef, setPayRef] = useState('');

  useEffect(() => {
    if (invoice) {
      document.body.classList.add('printing-invoice');
    } else {
      document.body.classList.remove('printing-invoice');
    }
    return () => {
      document.body.classList.remove('printing-invoice');
    };
  }, [invoice]);

  if (!invoice) return null;

  const farmer = farmers.find((f) => f.id === invoice.farmerId);
  const balance = Math.max(0, Number(invoice.grandTotal) - Number(invoice.paidAmount || 0));

  const handlePrint = () => {
    document.body.classList.add('printing-invoice');
    window.print();
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!payAmt || Number(payAmt) <= 0) return;
    recordInvoicePayment(invoice.id, {
      amount: Number(payAmt),
      method: payMethod,
      reference: payRef,
    });
    setPayOpen(false);
    setPayAmt('');
    setPayRef('');
  };

  return (
    <>
      {/* Modal Preview on Screen */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#123B2A]/45 backdrop-blur-[2px] no-print">
        <div className="fixed inset-0" onClick={onClose} />

        <div className="relative z-10 w-full max-w-4xl bg-white rounded-2xl border border-[#E5EBE6] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
          {/* Top Toolbar */}
          <div className="px-6 py-4 border-b border-[#E5EBE6] flex flex-wrap items-center justify-between gap-3 bg-[#FAFBF9]">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-[#1B2B22]">{invoice.id}</h3>
              <StatusBadge status={invoice.paymentStatus} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {balance > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPayAmt(String(Math.round(balance)));
                    setPayOpen((o) => !o);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Record Payment
                </button>
              )}
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E5EBE6] bg-white text-xs font-semibold text-[#1B2B22] hover:bg-[#F5F7F5]"
              >
                <Printer className="w-3.5 h-3.5 text-[#159B62]" />
                Print Invoice (1 Page A4)
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#159B62] text-white text-xs font-semibold hover:bg-[#118252]"
              >
                <Download className="w-3.5 h-3.5" />
                Save HD PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#718078] hover:text-[#1B2B22]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Inline Payment Form */}
          {payOpen && (
            <form
              onSubmit={handleRecordPayment}
              className="px-6 py-4 bg-[#EBF7F1] border-b border-[#BDE5CF] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] font-semibold text-[#123B2A] mb-1">
                  Amount (Max {formatINR(balance)})
                </label>
                <input
                  type="number"
                  max={balance}
                  min="1"
                  required
                  value={payAmt}
                  onChange={(e) => setPayAmt(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#BDE5CF] bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#123B2A] mb-1">
                  Method
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#BDE5CF] bg-white"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#123B2A] mb-1">
                  Reference / UTR
                </label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="UPI / UTR ref"
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#BDE5CF] bg-white"
                />
              </div>
              <button
                type="submit"
                className="py-2 px-4 rounded-lg bg-[#123B2A] text-white text-xs font-semibold hover:bg-[#0D2B1E]"
              >
                Confirm Payment
              </button>
            </form>
          )}

          {/* Scrollable Screen Preview Body */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-[#F5F7F5]">
            <InvoiceSheetContent
              invoice={invoice}
              settings={settings}
              farmer={farmer}
              balance={balance}
              isPrint={false}
            />

            {/* Screen-only Payment History */}
            {invoice.payments && invoice.payments.length > 0 && (
              <div className="bg-white border border-[#E5EBE6] rounded-xl p-4">
                <p className="text-xs font-semibold text-[#1B2B22] mb-2">
                  Payment History (Internal Log)
                </p>
                <div className="space-y-1.5">
                  {invoice.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#F5F7F5]"
                    >
                      <span>
                        {formatDate(p.date)} • {p.method} ({p.reference})
                      </span>
                      <span className="font-bold text-[#159B62] tabular-nums">
                        {formatINR(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Isolated HD Vector Print Portal (renders strictly on 1 A4 page during window.print()) */}
      {createPortal(
        <div className="hidden invoice-print-root">
          <InvoiceSheetContent
            invoice={invoice}
            settings={settings}
            farmer={farmer}
            balance={balance}
            isPrint={true}
          />
        </div>,
        document.body
      )}
    </>
  );
}
