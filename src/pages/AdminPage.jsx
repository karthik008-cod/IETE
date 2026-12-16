import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Ticket,
  ShoppingBag,
  Cpu,
  MessageCircle,
  CreditCard,
  Settings,
  Download,
  Upload,
  RotateCcw,
  Lock,
  LogOut,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { generateSiteDataModule, downloadTextFile } from '../utils/cmsExport';
import { EventsAdmin, FestAdmin, MerchAdmin } from '../components/admin/AdminCatalogEditors';
import {
  WingsAdmin,
  DirectoryAdmin,
  MembershipAdmin,
  SiteSettingsAdmin,
} from '../components/admin/AdminCommunityEditors';

const ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || 'cbit-iete-2026';

export default function AdminPage() {
  const { siteData, replaceAllData, resetToDefaults } = useSiteData();
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem('cbit_iete_admin_auth') === '1'
  );
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passInput.trim() === ADMIN_PASSCODE) {
      sessionStorage.setItem('cbit_iete_admin_auth', '1');
      setAuthed(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect admin passcode.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('cbit_iete_admin_auth');
    setAuthed(false);
  };

  const handleExportSiteDataJs = () => {
    const code = generateSiteDataModule(siteData);
    downloadTextFile('siteData.js', code, 'application/javascript;charset=utf-8');
    showToast('Downloaded updated src/data/siteData.js ready to commit!');
  };

  const handleExportJson = () => {
    downloadTextFile(
      'cbit-iete-cms-backup.json',
      JSON.stringify(siteData, null, 2),
      'application/json'
    );
    showToast('Downloaded JSON CMS backup.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        replaceAllData(parsed);
        showToast('CMS snapshot imported & applied live across the website!');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  if (!authed) {
    return (
      <div className="min-h-[75vh] bg-[#F7F8FA] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-[#14171F] text-white p-6 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#E31837] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
                CBIT IETE · COORDINATOR CMS
              </span>
              <h1 className="font-display font-bold text-xl">Admin Panel Login</h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Sign in to add or edit events, fest registrations, merch items, project wings,
              student/alumni contacts, and hero content live without editing code.
            </p>
            {authError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {authError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Coordinator Passcode
              </label>
              <input
                type="password"
                required
                placeholder="Enter passcode"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0028A8]"
              />
              {!import.meta.env.VITE_ADMIN_PASSCODE && (
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Default demo passcode: <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold">cbit-iete-2026</code> (override via{' '}
                  <code className="bg-slate-100 px-1 rounded">VITE_ADMIN_PASSCODE</code>).
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0028A8] hover:bg-[#001d7a] text-white font-semibold text-sm cursor-pointer"
            >
              Unlock Admin Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalProjects = siteData.projectWings.reduce((s, w) => s + w.projects.length, 0);
  const totalEvents = siteData.eventDivisions.reduce((s, d) => s + d.events.length, 0);

  const TABS = [
    { id: 'overview', label: 'Overview & Sync', icon: LayoutDashboard },
    { id: 'events', label: `Events (${totalEvents})`, icon: Calendar },
    { id: 'fest', label: `Fest Arena (${siteData.festEvents.length})`, icon: Ticket },
    { id: 'merch', label: `Merch (${siteData.merchProducts.length})`, icon: ShoppingBag },
    { id: 'wings', label: `Wings (${siteData.projectWings.length})`, icon: Cpu },
    { id: 'directory', label: `Student Chat (${siteData.directory.length})`, icon: MessageCircle },
    { id: 'membership', label: 'Membership', icon: CreditCard },
    { id: 'settings', label: 'Hero & About', icon: Settings },
  ];

  return (
    <div className="bg-[#F7F8FA] min-h-screen">
      {/* Top Admin Bar */}
      <div className="bg-[#11151E] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono-tech uppercase tracking-widest text-emerald-400 font-semibold">
              LIVE CMS ENABLED · CHANGES APPLY IMMEDIATELY
            </span>
            <h1 className="font-display font-extrabold text-2xl">
              CBIT IETE Website Admin Panel
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              View Live Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleExportSiteDataJs}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E31837] hover:bg-[#C0112C] text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export siteData.js
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#14171F] text-white px-4 py-3 rounded-xl shadow-2xl border border-emerald-500/40 flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-3 space-y-1 lg:sticky lg:top-28">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0028A8] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-[#F7F8FA]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#1B1F27]">
                  Dashboard Overview &amp; Publishing
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Every edit you make here updates the live website tabs immediately in your browser.
                  Use <strong>Export siteData.js</strong> when ready to push updates permanently to
                  GitHub / hosting.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Events Listed', val: totalEvents, tab: 'events' },
                  { label: 'Fest Arena Events', val: siteData.festEvents.length, tab: 'fest' },
                  { label: 'Merch Products', val: siteData.merchProducts.length, tab: 'merch' },
                  { label: 'Project Wings', val: siteData.projectWings.length, tab: 'wings' },
                  { label: 'Wing Projects', val: totalProjects, tab: 'wings' },
                  { label: 'Student/Alumni Contacts', val: siteData.directory.length, tab: 'directory' },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    onClick={() => setActiveTab(kpi.tab)}
                    className="bg-white rounded-xl border border-slate-200 p-5 text-left hover:border-[#E31837] hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="font-display font-extrabold text-3xl text-[#1B1F27]">
                      {kpi.val}
                    </div>
                    <div className="text-xs font-semibold text-slate-600 mt-1">{kpi.label}</div>
                    <div className="text-[11px] text-[#0028A8] font-semibold mt-2">Manage →</div>
                  </button>
                ))}
              </div>

              {/* Publish / Backup / Reset Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h3 className="font-display font-bold text-lg text-[#1B1F27]">
                  Backup, Restore &amp; Permanent Deployment
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Local CMS edits persist automatically in your browser storage. To share edits across
                  all students on the deployed website without manually writing code, export{' '}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded">siteData.js</code> and
                  replace <code className="bg-slate-100 px-1.5 py-0.5 rounded">src/data/siteData.js</code>{' '}
                  before deploying—or export/import a JSON backup below.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={handleExportSiteDataJs}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0028A8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Download Updated siteData.js
                  </button>

                  <button
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Export JSON Backup
                  </button>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" /> Import JSON Backup
                    <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
                  </label>

                  <button
                    onClick={() => {
                      if (window.confirm('Reset all CMS changes back to default starter data?')) {
                        resetToDefaults();
                        showToast('Reset website data to defaults.');
                      }
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset Defaults
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'events' && <EventsAdmin />}
          {activeTab === 'fest' && <FestAdmin />}
          {activeTab === 'merch' && <MerchAdmin />}
          {activeTab === 'wings' && <WingsAdmin />}
          {activeTab === 'directory' && <DirectoryAdmin />}
          {activeTab === 'membership' && <MembershipAdmin />}
          {activeTab === 'settings' && <SiteSettingsAdmin />}
        </div>
      </div>
    </div>
  );
}
