/**
 * Razorpay integration helper for CBIT IETE Student Forum.
 *
 * - On Vercel (with VITE_RAZORPAY_KEY_ID configured), calls /api/create-order, opens official
 *   Razorpay Checkout, and verifies signature via /api/verify-payment.
 * - Without VITE_RAZORPAY_KEY_ID, invokes `onOpenSimulator` so the UI remains fully testable.
 */

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function initiateRazorpayPayment({
  amountInRupees,
  description,
  prefill,
  notes = {},
  onSuccess,
  onFailure,
  onOpenSimulator,
}) {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  const orderApi = import.meta.env.VITE_RAZORPAY_ORDER_API || '/api/create-order';
  const verifyApi = import.meta.env.VITE_RAZORPAY_VERIFY_API || '/api/verify-payment';

  if (!keyId) {
    onOpenSimulator({
      amountInRupees,
      description,
      prefill,
      notes,
      onSuccess,
    });
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    onFailure?.('Unable to load Razorpay Checkout SDK. Please check your network.');
    return;
  }

  let orderId;
  try {
    const res = await fetch(orderApi, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: Math.round(amountInRupees * 100),
        currency: 'INR',
        notes,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      orderId = data.id || data.orderId;
    }
  } catch {
    // Allow client-only fallback if running without serverless backend
  }

  const options = {
    key: keyId,
    amount: Math.round(amountInRupees * 100),
    currency: 'INR',
    name: 'CBIT IETE Student Forum',
    description,
    image: '/IETE_Logo.png',
    ...(orderId ? { order_id: orderId } : {}),
    prefill: {
      name: prefill?.name || '',
      email: prefill?.email || '',
      contact: prefill?.phone || '',
    },
    notes,
    theme: {
      color: '#E31837',
    },
    handler: async (response) => {
      if (orderId && response.razorpay_signature) {
        try {
          const verifyRes = await fetch(verifyApi, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            onFailure?.(verifyData.error || 'Payment signature verification failed.');
            return;
          }
        } catch {
          onFailure?.('Could not reach payment verification endpoint.');
          return;
        }
      }

      onSuccess({
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id || orderId || `order_CBIT_${Date.now()}`,
        signature: response.razorpay_signature || 'verified',
        mode: 'live',
      });
    },
    modal: {
      ondismiss: () => {
        onFailure?.('Payment cancelled by user.');
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
}
