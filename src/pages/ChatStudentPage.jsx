import React, { useState } from 'react';
import {
  MessageCircle,
  Search,
  Linkedin,
  Instagram,
  Mail,
  Send,
  X,
  CheckCircle2,
  Copy,
  UserPlus,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

const FILTERS = ['All', 'Core Committee', 'Alumni', 'VLSI & Silicon', 'Embedded & IoT', 'RF & Telecom'];

export default function ChatStudentPage() {
  const { siteData, updateSection } = useSiteData();
  const directory = siteData.directory;

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [chatTarget, setChatTarget] = useState(null);
  const [msgForm, setMsgForm] = useState({ senderName: '', senderContact: '', topic: '', message: '' });
  const [msgSent, setMsgSent] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [addProfileOpen, setAddProfileOpen] = useState(false);
  const [newProfile, setNewProfile] = useState({
    name: '',
    roleType: 'Alumni',
    title: '',
    batch: '',
    wing: 'VLSI & Silicon',
    topics: '',
    bio: '',
    linkedin: '',
    instagram: '',
    email: '',
  });

  const filtered = directory.filter((p) => {
    const matchesFilter = filter === 'All' || p.roleType === filter || p.wing === filter;
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.topics.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const copyEmail = (id, email) => {
    navigator.clipboard?.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const openChatModal = (person) => {
    setChatTarget(person);
    setMsgSent(false);
    setMsgForm({
      senderName: '',
      senderContact: '',
      topic: person.topics[0] || 'General Guidance',
      message: '',
    });
  };

  const handleAddProfile = (e) => {
    e.preventDefault();
    const parts = newProfile.name.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    const created = {
      id: `person-${Date.now()}`,
      name: newProfile.name,
      roleType: newProfile.roleType,
      title: newProfile.title,
      batch: newProfile.batch,
      org: 'CBIT IETE Network',
      wing: newProfile.wing,
      initials: initials || 'CI',
      avatarColor: 'from-[#0028A8] to-[#14171F]',
      availability: 'Open to DM',
      topics: newProfile.topics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      bio: newProfile.bio,
      linkedin: newProfile.linkedin || 'https://www.linkedin.com/',
      instagram: newProfile.instagram || 'https://www.instagram.com/',
      github: 'https://github.com/',
      email: newProfile.email || 'iete.isf@cbit.ac.in',
    };
    updateSection('directory', (prev) => [created, ...prev]);
    setAddProfileOpen(false);
  };

  return (
    <div className="bg-[#F8F9FB] min-h-screen">
      <section className="bg-[#11151E] text-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#ff6b81] font-semibold mb-3">
              Core Committee &amp; Alumni Directory
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight mb-4">
              Chat with a Student or Alumni
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Reach out directly via LinkedIn, Instagram, or an intro message for help with core
              placements, internships, MS/GATE, or joining an IETE wing.
            </p>
          </div>

          <button
            onClick={() => setAddProfileOpen(true)}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-[#E31837] border border-white/20 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add Your Profile
          </button>
        </div>
      </section>

      {/* Clean Search & Filter Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, VLSI, GATE, PCB..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0028A8]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  filter === f ? 'bg-[#0028A8] text-white' : 'bg-[#F8F9FB] text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Spacious 3-Column Mentor Directory */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((person) => (
            <article
              key={person.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-7 flex flex-col hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${person.avatarColor} text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
                >
                  {person.initials}
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#1B1F27]">{person.name}</h2>
                  <p className="text-xs text-[#E31837] font-medium">{person.batch}</p>
                </div>
              </div>

              <div className="text-sm font-semibold text-[#1B1F27] mb-1">{person.title}</div>
              <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">{person.bio}</p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {person.topics.slice(0, 3).map((topic) => (
                  <span
                    key={topic}
                    className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#F8F9FB] text-slate-600 border border-slate-200/70"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <a
                      href={person.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A66C2]/10 hover:bg-[#0A66C2] text-[#0A66C2] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                    </a>
                    <a
                      href={person.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E1306C]/10 hover:bg-[#E1306C] text-[#E1306C] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5" /> Insta
                    </a>
                  </div>
                  <button
                    onClick={() => copyEmail(person.id, person.email)}
                    className="text-xs text-slate-400 hover:text-[#1B1F27] inline-flex items-center gap-1 cursor-pointer"
                    title={person.email}
                  >
                    {copiedId === person.id ? (
                      <span className="text-emerald-600 font-semibold">Copied</span>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <Copy className="w-3 h-3" />
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => openChatModal(person)}
                  className="w-full py-2.5 rounded-xl bg-[#1B1F27] hover:bg-[#E31837] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Send Message
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Send Message Modal */}
      {chatTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setChatTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#14171F] text-white p-5 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">Message {chatTarget.name}</h3>
                <p className="text-xs text-slate-300">{chatTarget.title}</p>
              </div>
              <button onClick={() => setChatTarget(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {msgSent ? (
                <div className="text-center py-4 space-y-4">
                  <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                  <h4 className="font-display font-bold text-lg">Message Sent!</h4>
                  <p className="text-xs text-slate-600">
                    You can also reach out directly on LinkedIn or Instagram:
                  </p>
                  <div className="flex justify-center gap-3">
                    <a
                      href={chatTarget.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#0A66C2] text-white text-xs font-semibold"
                    >
                      LinkedIn
                    </a>
                    <a
                      href={chatTarget.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-lg bg-[#E1306C] text-white text-xs font-semibold"
                    >
                      Instagram
                    </a>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMsgSent(true);
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={msgForm.senderName}
                    onChange={(e) => setMsgForm({ ...msgForm, senderName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Your Email or LinkedIn"
                    value={msgForm.senderContact}
                    onChange={(e) => setMsgForm({ ...msgForm, senderContact: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Write your question..."
                    value={msgForm.message}
                    onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#E31837] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" /> Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Profile Modal */}
      {addProfileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddProfileOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0028A8] text-white p-5 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">List Core / Alumni Profile</h3>
              <button onClick={() => setAddProfileOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddProfile} className="p-6 space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newProfile.name}
                onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newProfile.roleType}
                  onChange={(e) => setNewProfile({ ...newProfile, roleType: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option>Alumni</option>
                  <option>Core Committee</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Batch (e.g. ECE '24)"
                  value={newProfile.batch}
                  onChange={(e) => setNewProfile({ ...newProfile, batch: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Current Role / Designation"
                value={newProfile.title}
                onChange={(e) => setNewProfile({ ...newProfile, title: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                required
                placeholder="Topics (e.g. VLSI, PCB, GATE)"
                value={newProfile.topics}
                onChange={(e) => setNewProfile({ ...newProfile, topics: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="url"
                  placeholder="LinkedIn URL"
                  value={newProfile.linkedin}
                  onChange={(e) => setNewProfile({ ...newProfile, linkedin: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <input
                  type="url"
                  placeholder="Instagram URL"
                  value={newProfile.instagram}
                  onChange={(e) => setNewProfile({ ...newProfile, instagram: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short bio..."
                value={newProfile.bio}
                onChange={(e) => setNewProfile({ ...newProfile, bio: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#E31837] text-white font-semibold text-sm cursor-pointer"
              >
                Publish Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
