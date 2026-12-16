/**
 * Razorpay integration helper for CBIT IETE Student Forum.
 *
 * - If VITE_RAZORPAY_KEY_ID is configured, loads https://checkout.razorpay.com/v1/checkout.js
 *   and opens the official Razorpay Checkout modal (optionally fetching an order_id from VITE_RAZORPAY_ORDER_API).
 * - If no live key is configured, invokes `onOpenSimulator` so students & organizers can
 *   test the full end-to-end payment + receipt experience immediately.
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
  const orderApi = import.meta.env.VITE_RAZORPAY_ORDER_API;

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
  if (orderApi) {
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
      const data = await res.json();
      orderId = data.id || data.orderId;
    } catch {
      onFailure?.('Failed to initialize Razorpay order on server.');
      return;
    }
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
    handler: (response) => {
      onSuccess({
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id || `order_CBIT_${Date.now()}`,
        signature: response.razorpay_signature || 'verified_client_demo',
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
