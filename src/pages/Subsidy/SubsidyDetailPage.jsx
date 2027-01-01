import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Upload,
  FileText,
  Image as ImageIcon,
  Eye,
  Trash2,
  Send,
  ReceiptIndianRupee,
  XCircle,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBSIDY_STATUSES } from '../../data/seedData';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { formatDate, formatINR, generateId } from '../../utils/formatters';

const PIPELINE_STEPS = SUBSIDY_STATUSES.filter((s) => s !== 'Rejected');

export default function SubsidyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    subsidies,
    farmers,
    invoices,
    updateSubsidy,
    updateSubsidyStatus,
    addSubsidyNote,
    addSubsidyDocument,
    removeSubsidyDocument,
  } = useApp();

  const subsidy = subsidies.find((s) => s.id === id);

  const [selectedStatus, setSelectedStatus] = useState(subsidy?.status || 'New Registration');
  const [statusRemark, setStatusRemark] = useState('');
  const [approvedInput, setApprovedInput] = useState(subsidy?.approvedSubsidy || 0);
  const [noteInput, setNoteInput] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);

  if (!subsidy) {
    return (
      <div className="card-surface p-10 text-center space-y-3">
        <p className="text-base font-semibold">Subsidy application not found.</p>
        <button
          type="button"
          onClick={() => navigate('/subsidy')}
          className="px-4 py-2 rounded-xl bg-[#159B62] text-white text-sm font-semibold"
        >
          Back to Subsidy Tracker
        </button>
      </div>
    );
  }

  const farmer = farmers.find((f) => f.id === subsidy.farmerId);
  const linkedInvoice = invoices.find((inv) => inv.id === subsidy.invoiceId);
  const currentStepIdx = PIPELINE_STEPS.indexOf(subsidy.status);
  const isRejected = subsidy.status === 'Rejected';

  const handleStatusUpdate = (e) => {
    e.preventDefault();
    updateSubsidyStatus(subsidy.id, selectedStatus, statusRemark);
    if (
      ['Approved', 'Subsidy Received'].includes(selectedStatus) &&
      Number(approvedInput) >= 0
    ) {
      updateSubsidy(subsidy.id, { approvedSubsidy: Number(approvedInput) });
    }
    setStatusRemark('');
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addSubsidyNote(subsidy.id, noteInput.trim());
    setNoteInput('');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      addSubsidyDocument(subsidy.id, {
        id: generateId('DOC'),
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        uploadedAt: new Date().toISOString().slice(0, 10),
        previewUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/subsidy')}
            className="p-2 rounded-xl border border-[#E5EBE6] bg-white hover:bg-[#F5F7F5]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold text-[#1B2B22] font-mono">
                {subsidy.applicationNumber}
              </h1>
              <StatusBadge status={subsidy.status} />
            </div>
            <p className="text-xs text-[#718078] mt-0.5">
              {subsidy.scheme} • Applied {formatDate(subsidy.appliedDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Visual Application Progress Timeline */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#1B2B22]">
            Internal Milestone Timeline
          </h3>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#718078]">
            <Info className="w-3.5 h-3.5 text-[#159B62]" />
            Internal tracking log only
          </span>
        </div>

        {isRejected ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-sm font-medium">
            <XCircle className="w-5 h-5 shrink-0" />
            Application marked as Rejected. See status history below for remarks.
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="flex items-start justify-between min-w-[780px] gap-2">
              {PIPELINE_STEPS.map((step, idx) => {
                const done = idx < currentStepIdx;
                const active = idx === currentStepIdx;
                return (
                  <div key={step} className="flex-1 flex flex-col items-center text-center relative">
                    {idx < PIPELINE_STEPS.length - 1 && (
                      <div
                        className={`absolute top-3.5 left-1/2 w-full h-0.5 ${
                          done ? 'bg-[#159B62]' : 'bg-[#E5EBE6]'
                        }`}
                      />
                    )}
                    <div
                      className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                        done
                          ? 'bg-[#159B62] border-[#159B62] text-white'
                          : active
                            ? 'bg-[#123B2A] border-[#123B2A] text-[#A3D977]'
                            : 'bg-white border-[#CBD7CE] text-[#718078]'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Circle className="w-2.5 h-2.5 fill-current" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-[11px] leading-tight px-1 ${
                        active
                          ? 'font-bold text-[#123B2A]'
                          : done
                            ? 'font-semibold text-[#159B62]'
                            : 'text-[#718078]'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Farmer, Amounts, Invoice, Status Transition */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-surface p-5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#123B2A]">
              Farmer &amp; Subsidy Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6]">
                <p className="text-[#718078]">Farmer</p>
                <p className="font-semibold text-[#1B2B22] mt-0.5">{subsidy.farmerName}</p>
                <p className="text-[#718078] mt-0.5">+91 {subsidy.mobile}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6]">
                <p className="text-[#718078]">Plot / Area</p>
                <p className="font-semibold text-[#1B2B22] mt-0.5">
                  {subsidy.gatNumber || '—'}
                </p>
                <p className="text-[#718078] mt-0.5">
                  {subsidy.landAreaAcres || farmer?.lands?.[0]?.areaAcres || '—'} Acres
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#EBF7F1] border border-[#BDE5CF]">
                <p className="text-[#123B2A]">Estimated Subsidy</p>
                <p className="text-base font-bold text-[#159B62] mt-0.5 tabular-nums">
                  {formatINR(subsidy.estimatedSubsidy)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#123B2A] text-white">
                <p className="text-white/75">Approved Subsidy</p>
                <p className="text-base font-bold text-[#A3D977] mt-0.5 tabular-nums">
                  {formatINR(subsidy.approvedSubsidy)}
                </p>
              </div>
            </div>

            {/* Linked Invoice */}
            <div className="p-3.5 rounded-xl border border-[#E5EBE6] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ReceiptIndianRupee className="w-4 h-4 text-[#159B62]" />
                <div>
                  <p className="text-xs font-semibold text-[#1B2B22]">
                    Attached GST Invoice
                  </p>
                  <p className="text-[11px] text-[#718078]">
                    {linkedInvoice
                      ? `${linkedInvoice.id} • ${formatINR(linkedInvoice.grandTotal)}`
                      : 'No invoice attached yet'}
                  </p>
                </div>
              </div>
              <select
                value={subsidy.invoiceId || ''}
                onChange={(e) =>
                  updateSubsidy(subsidy.id, { invoiceId: e.target.value })
                }
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E5EBE6] bg-white"
              >
                <option value="">None</option>
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Update Tracking Status */}
          <div className="card-surface p-5">
            <h3 className="text-sm font-semibold text-[#1B2B22] mb-3">
              Update Tracking Status
            </h3>
            <form onSubmit={handleStatusUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#516258] mb-1">
                  Stage
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] bg-white focus:outline-none focus:border-[#159B62]"
                >
                  {SUBSIDY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {['Approved', 'Subsidy Received'].includes(selectedStatus) && (
                <div>
                  <label className="block text-xs font-semibold text-[#516258] mb-1">
                    Approved Subsidy Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={approvedInput}
                    onChange={(e) => setApprovedInput(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#516258] mb-1">
                  Remark
                </label>
                <input
                  type="text"
                  value={statusRemark}
                  onChange={(e) => setStatusRemark(e.target.value)}
                  placeholder="e.g. Geo-tag photos verified by Taluka officer"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#159B62] hover:bg-[#118252] text-white text-sm font-semibold transition-colors"
              >
                Update Status Log
              </button>
            </form>
          </div>
        </div>

        {/* Right: Documents Upload & Preview + Follow-up Notes + Status History */}
        <div className="lg:col-span-7 space-y-5">
          {/* Documents */}
          <div className="card-surface p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#1B2B22]">
                  Subsidy Documents ({subsidy.documents?.length || 0})
                </h3>
                <p className="text-xs text-[#718078]">
                  Upload and preview 7/12 extract, Aadhaar, bank passbook, or geo-tagged PDF/image files
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBF7F1] text-[#159B62] text-xs font-semibold hover:bg-[#D5EFE2] cursor-pointer">
                <Upload className="w-4 h-4" />
                Upload PDF / Image
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {(!subsidy.documents || subsidy.documents.length === 0) ? (
              <div className="p-6 rounded-xl border border-dashed border-[#CBD7CE] text-center text-xs text-[#718078]">
                No documents uploaded yet. Click &ldquo;Upload PDF / Image&rdquo; to attach files.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subsidy.documents.map((doc) => {
                  const isImg = doc.type?.startsWith('image/');
                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-[#E5EBE6] bg-[#FAFBF9] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-[#E5EBE6] flex items-center justify-center shrink-0 text-[#159B62]">
                          {isImg ? (
                            <ImageIcon className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1B2B22] truncate">
                            {doc.name}
                          </p>
                          <p className="text-[11px] text-[#718078]">
                            {doc.size} • {formatDate(doc.uploadedAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 rounded-lg text-[#159B62] hover:bg-[#EBF7F1]"
                          title="Preview Document"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSubsidyDocument(subsidy.id, doc.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Follow-up Notes */}
          <div className="card-surface p-5">
            <h3 className="text-base font-semibold text-[#1B2B22] mb-3">
              Follow-up Notes
            </h3>
            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Log phone call, officer follow-up, or pending KYC note..."
                className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-[#E5EBE6] focus:outline-none focus:border-[#159B62]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#123B2A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#0D2B1E]"
              >
                <Send className="w-3.5 h-3.5" />
                Add
              </button>
            </form>

            <div className="space-y-2.5">
              {(subsidy.notes || []).length === 0 ? (
                <p className="text-xs text-[#718078]">No follow-up notes recorded yet.</p>
              ) : (
                subsidy.notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6] text-xs"
                  >
                    <div className="flex items-center justify-between text-[#718078] mb-1">
                      <span className="font-semibold text-[#123B2A]">{n.author}</span>
                      <span>{formatDate(n.date)}</span>
                    </div>
                    <p className="text-[#1B2B22]">{n.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Status History */}
          <div className="card-surface p-5">
            <h3 className="text-base font-semibold text-[#1B2B22] mb-3">
              Status History Log
            </h3>
            <div className="space-y-3">
              {[...(subsidy.history || [])].reverse().map((h, i) => (
                <div
                  key={`${h.status}-${i}`}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5EBE6]/70 last:border-none last:pb-0"
                >
                  <div className="space-y-1">
                    <StatusBadge status={h.status} size="xs" />
                    <p className="text-xs text-[#516258]">{h.remark}</p>
                  </div>
                  <span className="text-[11px] text-[#718078] whitespace-nowrap">
                    {formatDate(h.date)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Document Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name || 'Document Preview'}
        subtitle={`${previewDoc?.size || ''} • Uploaded ${formatDate(previewDoc?.uploadedAt)}`}
        maxWidth="max-w-3xl"
      >
        {previewDoc && (
          <div>
            {previewDoc.previewUrl ? (
              previewDoc.type?.startsWith('image/') ? (
                <img
                  src={previewDoc.previewUrl}
                  alt={previewDoc.name}
                  className="max-h-[65vh] mx-auto rounded-xl border border-[#E5EBE6]"
                />
              ) : (
                <iframe
                  src={previewDoc.previewUrl}
                  title={previewDoc.name}
                  className="w-full h-[65vh] rounded-xl border border-[#E5EBE6]"
                />
              )
            ) : (
              <div className="p-8 rounded-xl bg-[#FAFBF9] border border-[#E5EBE6] text-center space-y-2">
                <FileText className="w-10 h-10 text-[#159B62] mx-auto" />
                <p className="text-sm font-semibold text-[#1B2B22]">
                  {previewDoc.name}
                </p>
                <p className="text-xs text-[#718078]">
                  Sample seeded document metadata ({previewDoc.size}). Upload a local PDF or image file above to preview live file contents directly in the browser.
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
