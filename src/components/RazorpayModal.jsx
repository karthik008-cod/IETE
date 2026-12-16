import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Smartphone, CreditCard, Building, Loader2, CheckCircle2 } from 'lucide-react';

export default function RazorpayModal({ session, onClose }) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('student@okicici');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!session) return;
    setProcessing(false);
    const onKey = (e) => {
      if (e.key === 'Escape' && !processing) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, processing, onClose]);

  if (!session) return null;

  const handlePay = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      session.onSuccess({
        paymentId: `pay_CBIT_${randomHex}`,
        orderId: `order_ISF_${Date.now().toString().slice(-6)}`,
        method: method.toUpperCase(),
        mode: 'simulator',
      });
      setProcessing(false);
      onClose();
    }, 1100);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !processing && onClose()}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Razorpay-style Header */}
        <div className="bg-[#072654] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
              <img src="/IETE_Logo.png" alt="CBIT IETE" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base">CBIT IETE Student Forum</span>
                <span className="text-[10px] font-mono-tech uppercase px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Test Gateway
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate max-w-[230px]">{session.description}</p>
            </div>
          </div>
          <button
            onClick={() => !processing && onClose()}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Amount Banner */}
        <div className="bg-[#F3F6FA] px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono-tech uppercase text-slate-500">Payable Amount</div>
            <div className="font-display font-extrabold text-2xl text-[#072654]">
              ₹{session.amountInRupees.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <div className="font-semibold text-slate-700">{session.prefill?.name || 'CBIT Student'}</div>
            <div className="truncate max-w-[170px]">{session.prefill?.email || 'iete.isf@cbit.ac.in'}</div>
          </div>
        </div>

        {/* Payment Methods */}
        <form onSubmit={handlePay} className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'upi', label: 'UPI / QR', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
              { id: 'netbanking', label: 'Netbanking', icon: Building },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    method === m.id
                      ? 'border-[#072654] bg-[#072654]/5 text-[#072654]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {method === 'upi' && (
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Pay via UPI ID (GPay / PhonePe / Paytm)</span>
                <span className="text-emerald-700 font-mono-tech font-semibold">Instant</span>
              </div>
              <input
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okaxis"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#072654]"
              />
              <p className="text-[11px] text-slate-500">
                Simulated Razorpay checkout. Configure <code className="bg-slate-200 px-1 rounded">VITE_RAZORPAY_KEY_ID</code> for live merchant capture.
              </p>
            </div>
          )}

          {method === 'card' && (
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-2.5">
              <input
                type="text"
                defaultValue="4111 •••• •••• 1111"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                readOnly
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  defaultValue="12/29"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  readOnly
                />
                <input
                  type="password"
                  defaultValue="123"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  readOnly
                />
              </div>
            </div>
          )}

          {method === 'netbanking' && (
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70">
              <select className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg">
                <option>State Bank of India (SBI)</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 rounded-xl bg-[#072654] hover:bg-[#0b3573] disabled:opacity-70 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying Razorpay Payment...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Pay ₹{session.amountInRupees.toLocaleString('en-IN')} Securely
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secured by Razorpay Checkout Architecture</span>
          </div>
        </form>
      </div>
    </div>
  );
}
