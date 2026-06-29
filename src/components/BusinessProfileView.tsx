import React, { useState } from 'react';
import { Save, CheckCircle, Store, Shield, Phone, Mail, MapPin, Award, FileText, Upload, Image, Link, Trash2 } from 'lucide-react';
import { BusinessProfile } from '../types';

interface BusinessProfileViewProps {
  profile: BusinessProfile;
  onUpdateProfile: (p: BusinessProfile) => void;
}

export default function BusinessProfileView({
  profile,
  onUpdateProfile
}: BusinessProfileViewProps) {
  // Local edit states
  const [name, setName] = useState(profile.name || 'Matcha-Kita');
  const [type, setType] = useState(profile.type || 'Café');
  const [regNumber, setRegNumber] = useState(profile.registrationNumber || 'SS-2026-98745-M');
  const [manager, setManager] = useState(profile.managerName || 'Najwa Mohd Amin');
  const [email, setEmail] = useState(profile.email || 'najwamohdamin4@gmail.com');
  const [phone, setPhone] = useState(profile.contactNumber || '+60 6-765-4321');
  const [address, setAddress] = useState(profile.address || '18 Jalan Dato Bandar Tunggal, 70000 Seremban, Negeri Sembilan, Malaysia');
  const [tagline, setTagline] = useState(profile.tagline || 'Catch Hidden Losses, Protect Your Profit');
  const [currency, setCurrency] = useState(profile.currency || 'RM');
  const [branches, setBranches] = useState(profile.branchesCount || 1);
  const [logo, setLogo] = useState(profile.logo || 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=120&auto=format&fit=crop&q=60&ixlib=rb-4.0.3');

  const [dragActive, setDragActive] = useState(false);
  const [logoInputMode, setLogoInputMode] = useState<'UPLOAD' | 'URL'>(() => {
    if (profile.logo && profile.logo.startsWith('data:image/')) {
      return 'UPLOAD';
    }
    return 'URL';
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLogo(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLogo(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    // Simulate saving delay prior to locking state updates
    setTimeout(() => {
      onUpdateProfile({
        name,
        type,
        registrationNumber: regNumber,
        managerName: manager,
        email,
        contactNumber: phone,
        address,
        tagline,
        currency,
        branchesCount: Number(branches),
        logo
      });
      setSaving(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6" id="business-profile-viewport">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
          Registry & Company Profile
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Review legal structures, manager assignments, brand alignments, and operational parameters.
        </p>
      </div>

      {success && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-4 rounded-xl text-xs flex items-center gap-2.5 shadow-xs animate-bounce">
          <CheckCircle className="text-emerald-600" size={16} />
          <span className="font-bold">Registry Updated: Business profile coordinates successfully saved and committed to operations ledger.</span>
        </div>
      )}

      {/* Main Grid split */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Left Profile Card preview */}
        <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between align-middle text-center space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#0F172A]"></div>
          
          <div className="space-y-3 flex flex-col items-center">
            {/* Logo */}
            <div className="w-20 h-20 rounded-2xl bg-teal-50 border border-teal-200 overflow-hidden flex items-center justify-center shadow-xs">
              {logo ? (
                <img src={logo} alt="Brand Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <Store size={32} className="text-[#0D9488]" />
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-lg font-black text-slate-900">{name}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold border">
                {type} Operation
              </span>
              <p className="text-[10px] text-slate-500 italic mt-1 px-4 leading-normal">
                "{tagline}"
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3.5 text-left text-[11px] font-semibold text-slate-600">
            <div className="flex items-center gap-2.5">
              <Shield size={14} className="text-slate-400" />
              <span>Manager: <strong className="text-slate-800">{manager}</strong></span>
            </div>
            <div className="flex items-center gap-2.5">
              <FileText size={14} className="text-slate-400" />
              <span>Reg Code: <strong className="text-slate-800">{regNumber}</strong></span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone size={14} className="text-slate-400" />
              <span>Phone: <strong className="text-slate-800">{phone}</strong></span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail size={14} className="text-slate-400" />
              <span className="truncate">Email: <strong className="text-slate-800">{email}</strong></span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />
              <span className="leading-normal">Address: <strong className="text-slate-800 lg:line-clamp-2" title={address}>{address}</strong></span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 text-center border">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Account Tier</span>
            <span className="text-xs font-black text-teal-700 block mt-0.5">Enterprise Premium Premium</span>
          </div>
        </div>

        {/* Right Form segment */}
        <div className="lg:col-span-2 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#0D9488]"></div>

          <form onSubmit={handleSubmit} className="space-y-5 text-xs font-semibold">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest border-b pb-2 mb-4">
              Authorized Business Registration Details
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Legal Business Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Industry Sector</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2 border rounded-lg bg-white outline-none"
                >
                  <option value="Café">Café</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Cloud Kitchen">Cloud Kitchen</option>
                  <option value="Food Truck">Food Truck</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Commercial Reg Code Number</label>
                <input
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Operation Principal Manager</label>
                <input
                  type="text"
                  required
                  value={manager}
                  onChange={(e) => setManager(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Enterprise Contact Telephone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">F&B Dispatch Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Primary Corporate Brand Tagline</label>
                <input
                  type="text"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div className="sm:col-span-2 bg-slate-50/50 p-4 border border-slate-200 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-slate-200/80 pb-2">
                  <label className="block text-slate-800 uppercase font-black tracking-wider text-[10px]">
                    Brand Representative Logo
                  </label>
                  <div className="flex bg-slate-200/60 p-0.5 rounded-lg text-[9px] font-bold">
                    <button
                      type="button"
                      onClick={() => setLogoInputMode('UPLOAD')}
                      className={`px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${logoInputMode === 'UPLOAD' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      <Upload size={10} />
                      <span>Upload Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoInputMode('URL')}
                      className={`px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${logoInputMode === 'URL' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      <Link size={10} />
                      <span>Image URL</span>
                    </button>
                  </div>
                </div>

                {logoInputMode === 'UPLOAD' ? (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-4 transition-all text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${
                      dragActive
                        ? 'border-[#0D9488] bg-teal-50/20'
                        : logo
                        ? 'border-slate-250 bg-white hover:border-slate-350'
                        : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                  >
                    <input
                      type="file"
                      id="logo-upload"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {logo ? (
                      <div className="flex items-center gap-4 w-full px-2" onClick={(e) => e.stopPropagation()}>
                        <img
                          src={logo}
                          alt="Logo Preview"
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 text-left min-w-0">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Current Selected Image</span>
                          <span className="text-2xs text-slate-500 block truncate max-w-[180px] font-mono leading-relaxed mt-0.5">
                            {logo.startsWith('data:') ? 'Base64 Local Image File' : logo}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => document.getElementById('logo-upload')?.click()}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer border shadow-2xs"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setLogo('')}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer border border-rose-200/50"
                            title="Remove image"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => document.getElementById('logo-upload')?.click()}
                        className="w-full h-full flex flex-col items-center justify-center py-2"
                      >
                        <Upload size={20} className="text-slate-400 animate-pulse mb-1.5" />
                        <p className="text-[11px] text-slate-600 font-semibold leading-none">
                          Drag and drop logo or <span className="text-[#0D9488] hover:underline font-bold">browse file</span>
                        </p>
                        <span className="text-[9.5px] text-slate-400 font-medium block mt-1">
                          PNG, JPG, SVG are accepted
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={logo}
                          onChange={(e) => setLogo(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg outline-none text-xs font-semibold"
                        />
                        <Link size={12} className="absolute left-2.5 top-3 text-slate-400" />
                      </div>
                      {logo && (
                        <button
                          type="button"
                          onClick={() => setLogo('')}
                          className="px-3 bg-rose-50 hover:bg-rose-100 border border-rose-250/60 text-rose-650 font-bold rounded-lg transition-colors text-[10px] cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <span className="text-[9.5px] text-slate-400 block leading-relaxed italic">
                      Provide a premium CDN, Unsplash, or absolute web hosting image tag link.
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Ledger Deficit Standard Currency</label>
                <input
                  type="text"
                  required
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Commercial Branches Registered</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={branches}
                  onChange={(e) => setBranches(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 uppercase mb-1 font-bold">Physical Headquarters Registry Address</label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none font-semibold text-xs leading-normal"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-black hover:bg-slate-800 text-white font-extrabold py-2.5 px-5 rounded-lg flex items-center gap-1.5 shadow-sm cursor-pointer transition-all disabled:bg-slate-300"
            >
              <Save size={14} />
              <span>{saving ? 'Committing Coordinates...' : 'Commit Registry Details'}</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
