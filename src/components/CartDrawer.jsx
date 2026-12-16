import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, CheckCircle2, CreditCard, Tag } from 'lucide-react';
import { initiateRazorpayPayment } from '../utils/razorpay';

export default function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOpenSimulator,
}) {
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [orderReceipt, setOrderReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.15) : 0;
  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promo.trim().toUpperCase() === 'IETE15') {
      setPromoApplied(true);
      setError('');
    } else {
      setError('Invalid code. Try IETE15 for 15% ISF Member discount.');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    if (!rollNo.trim() || !email.trim()) {
      setError('Please enter your CBIT Roll No. and Email for campus pickup notification.');
      return;
    }

    await initiateRazorpayPayment({
      amountInRupees: total,
      description: `CBIT IETE Merch Order (${cart.reduce((s, i) => s + i.qty, 0)} items)`,
      prefill: { name: rollNo, email },
      notes: { roll_number: rollNo, items: cart.map((c) => `${c.id}:${c.size}:${c.qty}`).join(',') },
      onOpenSimulator,
      onFailure: (msg) => setError(msg),
      onSuccess: (payInfo) => {
        setOrderReceipt({
          orderCode: `MERCH-${Math.floor(10000 + Math.random() * 90000)}`,
          total,
          rollNo,
          email,
          ...payInfo,
        });
        onClearCart();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#14171F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FFD814]" />
            <h2 className="font-display font-bold text-lg">Your Merch Bag</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#E31837] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderReceipt ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3 mt-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-display font-bold text-xl text-emerald-950">
                Merch Order Confirmed!
              </h3>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Order <strong>{orderReceipt.orderCode}</strong> ({orderReceipt.paymentId}) for{' '}
                <strong>₹{orderReceipt.total}</strong> is confirmed. Show this receipt at the CBIT
                ECE IETE Desk for pickup.
              </p>
              <button
                onClick={() => {
                  setOrderReceipt(null);
                  onClose();
                }}
                className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="font-semibold text-slate-700">Your merch bag is empty</p>
              <p className="text-xs mt-1">Add hoodies, tees, or maker bundles from the Merch store.</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.color}`}
                className="flex gap-3.5 p-3.5 rounded-xl border border-slate-200 bg-[#F7F8FA]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-bold text-sm text-[#1B1F27] line-clamp-1">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Size: <strong>{item.size}</strong> · {item.color}
                  </p>
                  <div className="font-bold text-sm text-[#1B1F27] mt-1">
                    ₹{item.price * item.qty}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                      <button
                        onClick={() => onUpdateQty(item, -1)}
                        className="p-1 text-slate-600 hover:text-black cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                      <button
                        onClick={() => onUpdateQty(item, 1)}
                        className="p-1 text-slate-600 hover:text-black cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => onRemove(item)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && !orderReceipt && (
          <div className="border-t border-slate-200 p-5 bg-white space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Promo code (try IETE15)"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Apply
              </button>
            </form>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>ISF Promo (IETE15 · 15% Off)</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Campus Pickup (CBIT ECE Block)</span>
                <span className="text-emerald-700 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between text-base font-display font-extrabold text-[#1B1F27] pt-2 border-t border-slate-200">
                <span>Order Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-2.5">
              <input
                type="text"
                required
                placeholder="CBIT Roll No. (for pickup tag)"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <input
                type="email"
                required
                placeholder="Email for Razorpay receipt"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                Proceed to Buy (₹{total} via Razorpay)
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
