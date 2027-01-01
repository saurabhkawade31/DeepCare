import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

export default function StockAdjustModal({
  isOpen,
  onClose,
  products,
  defaultType = 'Inward',
  defaultProductId = '',
  onSave,
}) {
  const [productId, setProductId] = useState(defaultProductId || (products[0]?.id || ''));
  const [type, setType] = useState(defaultType);
  const [quantity, setQuantity] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setType(defaultType);
    setProductId(defaultProductId || (products[0]?.id || ''));
    setQuantity('');
    setReference('');
    setNotes('');
  }, [isOpen, defaultType, defaultProductId, products]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productId || !quantity || Number(quantity) === 0) return;
    onSave({ productId, type, quantity: Number(quantity), reference, notes });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Stock Movement"
      subtitle="Log manual stock inward, outward, or physical audit adjustment"
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="stock-adjust-form"
            className="px-5 py-2 text-sm font-semibold rounded-xl bg-[#159B62] text-white hover:bg-[#118252]"
          >
            Save Movement
          </button>
        </>
      }
    >
      <form id="stock-adjust-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Movement Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['Inward', 'Outward', 'Adjustment'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  type === t
                    ? 'bg-[#123B2A] text-white border-[#123B2A]'
                    : 'bg-white text-[#516258] border-[#E5EBE6] hover:bg-[#F5F7F5]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Product
          </label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name} (Cur: {p.stock} {p.unit})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            {type === 'Adjustment'
              ? 'Adjustment Delta (use negative e.g. -5 to reduce)'
              : 'Quantity'}
          </label>
          <input
            type="number"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={type === 'Adjustment' ? 'e.g. -5 or 10' : 'e.g. 20'}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Reference Number (Optional)
          </label>
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. ADJ-2026-019"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1B2B22] mb-1">
            Reason / Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Warehouse audit, sample demo kit, damaged roll..."
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
          />
        </div>
      </form>
    </Modal>
  );
}
