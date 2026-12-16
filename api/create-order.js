/**
 * Vercel Serverless Function: POST /api/create-order
 * Creates a Razorpay Order using RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
 * stored securely in Vercel Environment Variables.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({
      error: 'Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in Vercel Environment Variables.',
    });
  }

  try {
    const { amount, currency = 'INR', notes = {}, receipt } = req.body || {};
    if (!amount || Number(amount) < 100) {
      return res.status(400).json({ error: 'Invalid order amount (minimum 100 paise).' });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(Number(amount)),
        currency,
        receipt: receipt || `cbit_iete_${Date.now()}`,
        notes,
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(rzpRes.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    return res.status(200).json({
      id: data.id,
      amount: data.amount,
      currency: data.currency,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
