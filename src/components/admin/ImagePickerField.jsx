import React, { useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

const PRESET_IMAGES = [
  { label: 'ECE Lab', url: '/images/hero-electronics-lab.jpg' },
  { label: 'PCB Workshop', url: '/images/pcb-hardware-workshop.jpg' },
  { label: 'VLSI Wafer', url: '/images/vlsi-semiconductor-clean.jpg' },
  { label: 'Seminar Hall', url: '/images/campus-auditorium-seminar.jpg' },
  { label: 'IoT Showcase', url: '/images/iot-robotics-showcase.jpg' },
  { label: 'Black Hoodie', url: '/images/merch-hoodie-black.jpg' },
  { label: 'Cobalt Tee', url: '/images/merch-tshirt-royal.jpg' },
  { label: 'Varsity Jacket', url: '/images/merch-varsity-jacket.jpg' },
  { label: 'Maker Bundle', url: '/images/merch-tech-bundle.jpg' },
];

export default function ImagePickerField({ label = 'Image', value, onChange }) {
  const [uploadNote, setUploadNote] = useState('');

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setUploadNote('Image over 1.5 MB; compressing or prefer smaller file for local storage.');
    } else {
      setUploadNote(`Loaded: ${file.name}`);
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/pcb-hardware-workshop.jpg or https://..."
          className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#0028A8]"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
          <Upload className="w-3.5 h-3.5" />
          Upload Photo
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>

      {/* Preset strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        {PRESET_IMAGES.map((preset) => (
          <button
            type="button"
            key={preset.url}
            onClick={() => {
              onChange(preset.url);
              setUploadNote('');
            }}
            className={`px-2 py-1 rounded text-[11px] font-medium shrink-0 border cursor-pointer ${
              value === preset.url
                ? 'border-[#E31837] bg-[#E31837]/10 text-[#E31837]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {uploadNote && <p className="text-[11px] text-amber-700">{uploadNote}</p>}
    </div>
  );
}
