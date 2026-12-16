import React, { useState, useEffect } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, Download, UserCheck } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { initiateRazorpayPayment } from '../utils/razorpay';

export default function MembershipPage({ onOpenSimulator }) {
  const { siteData } = useSiteData();
  const { membershipPlans, projectWings } = siteData;
  const [selectedPlanId, setSelectedPlanId] = useState(membershipPlans[0]?.id || '');
  const selectedPlan =
    membershipPlans.find((p) => p.id === selectedPlanId) || membershipPlans[0];

  const [form, setForm] = useState({
    name: '',
    rollNo: '',
    branch: 'ECE',
    year: '2nd Year',
    email: '',
    phone: '',
    wing: projectWings[0]?.name || 'VLSI & Semiconductor Wing',
    tshirtSize: 'M',
  });
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(() => {
    try {
      const saved = localStorage.getItem('cbit_iete_membership');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (receipt) {
      localStorage.setItem('cbit_iete_membership', JSON.stringify(receipt));
    }
  }, [receipt]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.rollNo.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please complete all required student fields.');
      return;
    }

    await initiateRazorpayPayment({
      amountInRupees: selectedPlan.price,
      description: `${selectedPlan.name} (${form.rollNo})`,
      prefill: { name: form.name, email: form.email, phone: form.phone },
      notes: {
        roll_number: form.rollNo,
        branch: form.branch,
        year: form.year,
        wing: form.wing,
        plan_id: selectedPlan.id,
      },
      onOpenSimulator,
      onFailure: (msg) => setError(msg),
      onSuccess: (payInfo) => {
        const isfId = `CBIT-ISF-26-${Math.floor(1000 + Math.random() * 9000)}`;
        const issued = {
          isfId,
          plan: selectedPlan.name,
          amount: selectedPlan.price,
          ...form,
          ...payInfo,
          issuedAt: new Date().toLocaleString('en-IN'),
        };
        setReceipt(issued);
        try {
          const existing = JSON.parse(localStorage.getItem('cbit_iete_memberships_list') || '[]');
          localStorage.setItem('cbit_iete_memberships_list', JSON.stringify([issued, ...existing]));
        } catch {
          // ignore
        }
      },
    });
  };

  return (
    <div className="bg-[#F8F9FB] min-h-screen">
      <section className="bg-[#11151E] text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#ff6b81] font-semibold mb-3">
            Membership · Razorpay Checkout
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight mb-4">
            Join the CBIT IETE Student Forum
          </h1>
          <p className="text-slate-300 max-w-xl text-base sm:text-lg leading-relaxed">
            Pick a student tier below and complete instant enrollment via Razorpay.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
        {receipt ? (
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="bg-[#14171F] text-white p-6 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono-tech text-emerald-400 font-semibold">
                  ACTIVE MEMBER · PAYMENT VERIFIED
                </p>
                <h2 className="font-display font-bold text-xl mt-1">
                  CBIT IETE Membership Pass
                </h2>
              </div>
              <UserCheck className="w-7 h-7 text-emerald-400 shrink-0" />
            </div>

            <div className="p-8 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">ISF ID</div>
                  <div className="font-mono-tech font-bold text-[#0028A8]">{receipt.isfId}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Payment ID</div>
                  <div className="font-mono-tech font-semibold">{receipt.paymentId}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Student</div>
                  <div className="font-semibold">
                    {receipt.name} ({receipt.rollNo})
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Amount Paid</div>
                  <div className="font-bold text-emerald-700">₹{receipt.amount}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B1F27] text-white text-sm font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Save Pass
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('cbit_iete_membership');
                    setReceipt(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#E31837] cursor-pointer"
                >
                  Enroll Another Student
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Step 1: 3 Calm Tier Cards */}
            <div>
              <h2 className="font-display font-bold text-xl text-[#1B1F27] mb-6">
                1. Choose a Membership Plan
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {membershipPlans.map((plan) => {
                  const isSelected = selectedPlan?.id === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`rounded-2xl border-2 p-6 bg-white cursor-pointer transition-all flex flex-col ${
                        isSelected
                          ? 'border-[#E31837] shadow-md'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono-tech uppercase text-[#0028A8] font-bold">
                          {plan.badge}
                        </span>
                        <span className="font-display font-extrabold text-2xl text-[#1B1F27]">
                          ₹{plan.price}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#1B1F27] mb-1">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-slate-500 mb-4">{plan.duration}</p>
                      <ul className="space-y-2 text-xs text-slate-600 flex-1">
                        {plan.perks.slice(0, 3).map((perk) => (
                          <li key={perk} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#E31837] shrink-0 mt-0.5" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Clean Spacious Registration Form */}
            <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 shadow-xs">
              <div className="flex items-baseline justify-between pb-5 border-b border-slate-100 mb-6">
                <div>
                  <h2 className="font-display font-bold text-xl text-[#1B1F27]">
                    2. Student Details &amp; Checkout
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{selectedPlan?.name}</p>
                </div>
                <span className="font-display font-extrabold text-2xl text-[#0028A8]">
                  ₹{selectedPlan?.price}
                </span>
              </div>

              {error && (
                <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleCheckout} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0028A8]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="CBIT Roll Number *"
                    value={form.rollNo}
                    onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0028A8]"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <select
                    value={form.branch}
                    onChange={(e) => setForm({ ...form, branch: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option>ECE</option>
                    <option>EEE</option>
                    <option>CSE</option>
                    <option>CSM / AIML</option>
                    <option>IT</option>
                  </select>
                  <select
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <select
                  value={form.wing}
                  onChange={(e) => setForm({ ...form, wing: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {projectWings.map((w) => (
                    <option key={w.slug} value={w.name}>
                      Primary Wing: {w.name}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#E31837] hover:bg-[#C0112C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay ₹{selectedPlan?.price} with Razorpay
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Supports UPI, Debit/Credit Cards &amp; Netbanking</span>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
