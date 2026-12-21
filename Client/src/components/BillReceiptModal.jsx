import React from 'react';
import { X, CheckCircle2, Receipt, Printer } from 'lucide-react';

export default function BillReceiptModal({ bill, businessName = 'AstroPrint Studio', onClose, onProceed }) {
  if (!bill) return null;

  const isPaid = bill.paid || bill.status === 'PAID' || Number(bill.amount) > 0;
  const dateText = bill.paidAt || bill.createdAt
    ? new Date(bill.paidAt || bill.createdAt).toLocaleString('en-IN')
    : 'Just now';

  return (
    <div className="no-print fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-800 to-orange-800 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-amber-200" />
            <div>
              <h3 className="text-sm font-bold">{businessName} — Bill Receipt</h3>
              <p className="text-[11px] text-amber-100/85">Payment &amp; Download Invoice</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 text-amber-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold">
                {Number(bill.amount) > 0 ? 'Payment Confirmed via Cashfree' : 'Free Download Recorded'}
              </p>
              <p className="text-emerald-700/85">
                Bill No: <strong>{bill.billNumber || bill.orderId}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50/70 divide-y divide-stone-200 text-xs">
            {[
              { label: 'Order ID', value: bill.orderId },
              { label: 'Customer Phone', value: bill.customerPhone },
              { label: 'Profile Name', value: bill.profileName || 'Astro Profile' },
              { label: 'Download Format', value: String(bill.downloadType || 'pdf').toUpperCase() },
              { label: 'Template', value: bill.templateId || '—' },
              { label: 'Language', value: String(bill.language || 'en').toUpperCase() },
              { label: 'Date & Time', value: dateText },
              { label: 'Status', value: isPaid && Number(bill.amount) > 0 ? 'PAID' : 'FREE' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between px-3.5 py-2 gap-3">
                <span className="text-stone-500 font-medium">{row.label}</span>
                <span className="text-stone-900 font-semibold text-right break-all">{row.value}</span>
              </div>
            ))}
            <div className="flex items-center justify-between px-3.5 py-3 bg-amber-50/80">
              <span className="text-amber-900 font-bold uppercase tracking-wider text-[11px]">
                Total Bill Amount
              </span>
              <span className="text-lg font-extrabold text-amber-900">
                ₹{Number(bill.amount || 0).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {onProceed ? (
              <button
                type="button"
                onClick={onProceed}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Download / Print {String(bill.downloadType || 'PDF').toUpperCase()} Now</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
