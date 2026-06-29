import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Mail,
  Phone,
  AlertTriangle,
  TrendingUp,
  Percent,
  CheckCircle,
  TrendingDown,
  ExternalLink,
  Trash2,
  Sliders,
  DollarSign,
  FileSpreadsheet,
  Pencil,
  Link,
  PlusCircle,
  FolderPlus
} from 'lucide-react';
import { Supplier, InventoryItem } from '../types';
import BulkImportModal from './BulkImportModal';

interface SuppliersViewProps {
  suppliers: Supplier[];
  inventory: InventoryItem[];
  onAddSupplier: (supplier: Omit<Supplier, 'id' | 'suppliedItems'>) => Promise<any>;
  onDeleteSupplier: (id: string) => void;
  onUpdateSupplierPrice: (supplierId: string, itemId: string, newPrice: number) => void;
  onBulkImportSuppliers?: (data: any[], resolutionMode: 'update' | 'create') => void;
  onUpdateSupplier?: (supplier: Supplier) => Promise<any>;
  onAddInventoryItem?: (item: Omit<InventoryItem, 'id' | 'stockStatus' | 'lastUpdated'>) => void;
  onEditInventoryItem?: (item: InventoryItem) => void;
}

export default function SuppliersView({
  suppliers,
  inventory,
  onAddSupplier,
  onDeleteSupplier,
  onUpdateSupplierPrice,
  onBulkImportSuppliers,
  onUpdateSupplier,
  onAddInventoryItem,
  onEditInventoryItem
}: SuppliersViewProps) {
  const [search, setSearch] = useState('');
  const [activeSupplierId, setActiveSupplierId] = useState<string>(suppliers[0]?.id || '');

  // Add Supplier Form States
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Edit Supplier Form States
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // Add/Link Ingredient modal State
  const [addIngredientModalOpen, setAddIngredientModalOpen] = useState(false);
  const [ingredientTab, setIngredientTab] = useState<'LINK' | 'CREATE'>('LINK');
  
  // Link Existing selection
  const [linkItemId, setLinkItemId] = useState('');
  const [linkPrice, setLinkPrice] = useState(1.0);

  // Create & Link form states
  const [newIngName, setNewIngName] = useState('');
  const [newIngCategory, setNewIngCategory] = useState('Dairy');
  const [newIngCustomCategory, setNewIngCustomCategory] = useState('');
  const [newIngUnit, setNewIngUnit] = useState('kg');
  const [newIngQty, setNewIngQty] = useState(1);
  const [newIngMinAlert, setNewIngMinAlert] = useState(5);
  const [newIngCost, setNewIngCost] = useState(1.0);

  // Update Supplier Price helper states
  const [priceItemEditId, setPriceItemEditId] = useState<string | null>(null);
  const [priceTemp, setPriceTemp] = useState<number>(0);

  // Validation errors
  const [addError, setAddError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const activeSupplier = suppliers.find(s => s.id === activeSupplierId);

  // Filter list
  const filteredSuppliers = suppliers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contactPerson.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setAddError(null);

    // Frontend normalization & duplicate check
    const normalizedNew = name.trim().toLowerCase().replace(/\s+/g, ' ');
    const exists = suppliers.some(s => s.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (exists) {
      setAddError(`An ingredient/supplier named '${name.trim()}' already exists. Please select the existing supplier or enter a different name.`);
      return;
    }

    try {
      await onAddSupplier({
        name: name.trim(),
        contactPerson: contact.trim() || 'General Enquiries',
        email: email.trim() || 'orders@wholesaler-hub.com',
        phone: phone.trim() || '+1 (555) 000-1111'
      });
      setName('');
      setContact('');
      setEmail('');
      setPhone('');
      setAddModalOpen(false);
    } catch (err: any) {
      setAddError(err.message || "Failed to add supplier.");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier || !onUpdateSupplier) return;
    setEditError(null);

    // Frontend normalization & duplicate check
    const normalizedNew = editName.trim().toLowerCase().replace(/\s+/g, ' ');
    const exists = suppliers.some(s => s.id !== activeSupplier.id && s.name.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (exists) {
      setEditError(`A supplier named '${editName.trim()}' already exists.`);
      return;
    }

    try {
      await onUpdateSupplier({
        ...activeSupplier,
        name: editName.trim(),
        contactPerson: editContact.trim() || 'General Enquiries',
        email: editEmail.trim() || 'orders@wholesaler-hub.com',
        phone: editPhone.trim() || '+1 (555) 000-1111'
      });
      setEditModalOpen(false);
    } catch (err: any) {
      setEditError(err.message || "Failed to update supplier.");
    }
  };

  const handleLinkExistingIngredientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier || !linkItemId) return;
    const item = inventory.find(i => i.id === linkItemId);
    if (item && onEditInventoryItem) {
      onEditInventoryItem({
        ...item,
        preferredSupplierId: item.preferredSupplierId || activeSupplier.id,
        unitCost: item.unitCost || Number(linkPrice)
      });
    }
    onUpdateSupplierPrice(activeSupplier.id, linkItemId, Number(linkPrice));
    
    setLinkItemId('');
    setLinkPrice(1.0);
    setAddIngredientModalOpen(false);
  };

  const handleCreateAndLinkIngredientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSupplier || !newIngName || !onAddInventoryItem) return;

    const categoryToUse = newIngCategory === '__NEW_CATEGORY__' ? (newIngCustomCategory.trim() || 'Other') : newIngCategory;

    onAddInventoryItem({
      name: newIngName,
      category: categoryToUse,
      quantity: Number(newIngQty),
      unit: newIngUnit,
      preferredSupplierId: activeSupplier.id,
      minStockLevel: Number(newIngMinAlert),
      unitCost: Number(newIngCost)
    });

    setNewIngName('');
    setNewIngCustomCategory('');
    setNewIngCategory('Dairy');
    setNewIngUnit('kg');
    setNewIngQty(1);
    setNewIngMinAlert(5);
    setNewIngCost(1.0);
    setAddIngredientModalOpen(false);
  };

  const handleSavePriceEdit = (itemId: string) => {
    if (!activeSupplierId) return;
    onUpdateSupplierPrice(activeSupplierId, itemId, Number(priceTemp));
    setPriceItemEditId(null);
  };

  // Inflation metric: count items that increased in price by > 5%
  const inflatedItemsCount = suppliers.reduce((acc, sup) => {
    const itemsCount = sup.suppliedItems.filter(item => {
      if (item.prevPrice === 0) return false;
      const increase = ((item.currentPrice - item.prevPrice) / item.prevPrice) * 100;
      return increase >= 5.0;
    }).length;
    return acc + itemsCount;
  }, 0);

  return (
    <div className="space-y-6" id="suppliers-view">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" id="supplier-metrics">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400">Distributor Network</span>
          <div className="text-2xl font-black text-slate-800 mt-1">{suppliers.length}</div>
          <span className="text-[10px] text-slate-400 font-bold">Standard regional supply channels</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400">Cost Creep Alerts</span>
          <div className="text-2xl font-black text-rose-600 mt-1">{inflatedItemsCount}</div>
          <span className="text-[10px] text-red-500 font-bold">Price leaps &gt; 5% warning</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400">Average Supplier price change</span>
          <div className="text-2xl font-black text-rose-500 mt-1">+9.8%</div>
          <span className="text-[10px] text-slate-400 font-bold">Recorded Year-to-Date inflation</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 text-teal-700 rounded-lg">
            <DollarSign size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Purchase Volume</span>
            <div className="text-sm font-bold text-slate-900 mt-0.5">RM 3,450.00 / mo</div>
          </div>
        </div>
      </div>

      {/* Main Layout split */}
      <div className="grid lg:grid-cols-12 gap-5" id="suppliers-split">
        
        {/* Left lists (4 columns) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 max-h-[550px] overflow-hidden flex flex-col shadow-xs">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-2.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Find supplier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 w-full px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:border-teal-500 font-medium"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setImportModalOpen(true)}
                className="w-1/2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all shadow-xs"
                id="btn-import-suppliers-csv"
              >
                <FileSpreadsheet size={13} className="text-teal-600" /> Import CSV
              </button>
              <button
                onClick={() => setAddModalOpen(true)}
                className="w-1/2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                id="btn-add-supplier-modal"
              >
                <Plus size={13} /> New Vendor
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
            {filteredSuppliers.map((s) => {
              const isActive = s.id === activeSupplierId;
              return (
                <div
                  key={s.id}
                  onClick={() => setActiveSupplierId(s.id)}
                  className={`p-3.5 cursor-pointer flex flex-col gap-1 text-xs border-r-4 transition-colors ${
                    isActive ? 'bg-teal-50/50 border-teal-500' : 'hover:bg-slate-50/30 border-transparent'
                  }`}
                >
                  <h3 className="font-bold text-slate-900 leading-snug">{s.name}</h3>
                  <p className="text-[10px] text-slate-500">Contact: <strong className="text-slate-700">{s.contactPerson}</strong></p>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1 font-mono">
                    <Mail size={10} /> {s.email}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right side pricing monitoring & catalog (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {activeSupplier ? (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5 shadow-xs leading-normal">
              
              {/* Header profile info */}
              <div className="border-b pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">Supplier Account #{activeSupplier.id}</span>
                  <h2 className="text-lg font-bold text-slate-900">{activeSupplier.name}</h2>
                  <div className="flex flex-wrap gap-4 pt-1 text-[11px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><Mail size={12} className="text-slate-400" /> {activeSupplier.email}</span>
                    <span className="flex items-center gap-1"><Phone size={12} className="text-slate-400" /> {activeSupplier.phone}</span>
                    <span className="flex items-center gap-1"><Users size={12} className="text-slate-400" /> Contact person: <strong className="text-slate-700">{activeSupplier.contactPerson}</strong></span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditName(activeSupplier.name);
                      setEditContact(activeSupplier.contactPerson);
                      setEditEmail(activeSupplier.email);
                      setEditPhone(activeSupplier.phone);
                      setEditModalOpen(true);
                    }}
                    className="p-2 border border-slate-200 hover:text-teal-600 hover:border-teal-300 text-slate-450 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    title="Edit wholesaler profile"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => onDeleteSupplier(activeSupplier.id)}
                    className="p-2 border border-slate-200 hover:text-red-500 hover:border-red-300 text-slate-400 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    title="Remove account"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* SUPPLIER PRICE MONITORING: Actual Catalogue prices table representing Expected vs Current */}
              <div className="space-y-3.5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-bold text-slate-700">
                  <h3 className="uppercase tracking-wider flex items-center gap-1.5 text-slate-800">
                    <Sliders size={14} className="text-teal-600 animate-pulse" /> Active Catalog Prices & Cost Creep Log
                  </h3>
                  <button
                    onClick={() => setAddIngredientModalOpen(true)}
                    className="bg-teal-50 hover:bg-teal-100 text-teal-850 px-2.5 py-1.5 rounded-lg text-2xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all border border-teal-200 shadow-3xs"
                  >
                    <PlusCircle size={12} /> Link / Add Ingredient
                  </button>
                </div>

                <div className="border border-slate-220 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs bg-white">
                    <thead className="bg-slate-50 text-slate-450 uppercase font-bold border-b">
                      <tr>
                        <th className="p-3">Ingredient Item</th>
                        <th className="p-3 text-right">Previous Price</th>
                        <th className="p-3 text-right">Current Invoice Price</th>
                        <th className="p-3 text-right">Cost Change (%)</th>
                        <th className="p-3 text-center">Threat Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-semibold text-slate-700">
                      {inventory.filter(i => activeSupplier.suppliedItems.some(si => si.itemId === i.id)).map((item) => {
                        // Find matching suppline info
                        const supItem = activeSupplier.suppliedItems.find(x => x.itemId === item.id) || {
                          currentPrice: item.unitCost,
                          prevPrice: item.unitCost
                        };

                        const increasePct = supItem.prevPrice > 0 
                          ? Math.round(((supItem.currentPrice - supItem.prevPrice) / supItem.prevPrice) * 100)
                          : 0;
                        const isEdit = priceItemEditId === item.id;

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-900">{item.name}</td>
                            <td className="p-3 text-right font-mono text-slate-500">RM {supItem.prevPrice.toFixed(2)} / {item.unit}</td>
                            <td className="p-3 text-right">
                              {isEdit ? (
                                <div className="flex justify-end items-center gap-1.5 focus-within:ring-1 focus-within:ring-teal-500 rounded">
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={priceTemp}
                                    onChange={(e) => setPriceTemp(Number(e.target.value))}
                                    className="w-16 px-1.5 py-0.5 border text-right font-mono bg-slate-50 outline-none text-slate-900 font-bold"
                                  />
                                  <button
                                    onClick={() => handleSavePriceEdit(item.id)}
                                    className="text-xs font-bold text-teal-600 bg-teal-50 border border-teal-200 px-1 py-0.5 rounded cursor-pointer"
                                  >
                                    OK
                                  </button>
                                </div>
                              ) : (
                                <div className="flex justify-end items-center gap-1.5 group cursor-pointer" onClick={() => { setPriceItemEditId(item.id); setPriceTemp(supItem.currentPrice); }}>
                                  <span className="font-mono text-slate-900 font-bold hover:underline">RM {supItem.currentPrice.toFixed(2)} / {item.unit}</span>
                                  <span className="text-[10px] text-slate-350 opacity-0 group-hover:opacity-100 transition-opacity">(Click Edit)</span>
                                </div>
                              )}
                            </td>
                            <td className={`p-3 text-right font-mono font-bold ${increasePct >= 10 ? 'text-rose-600' : increasePct > 0 ? 'text-amber-600' : 'text-emerald-700'}`}>
                              {increasePct > 0 ? `+${increasePct}% ↑` : increasePct < 0 ? `${increasePct}% ↓` : '0% (Stable)'}
                            </td>
                            <td className="p-3 text-center">
                              {increasePct >= 10 ? (
                                <span className="bg-red-50 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded border border-red-200 animate-pulse inline-block w-24">
                                  Threat Warning
                                </span>
                              ) : increasePct > 0 ? (
                                <span className="bg-amber-50 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded border border-amber-200 inline-block w-24">
                                  Moderate Creep
                                </span>
                              ) : (
                                <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-200 inline-block w-24">
                                  Cost Guard OK
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {inventory.filter(i => activeSupplier.suppliedItems.some(si => si.itemId === i.id)).length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center p-8 text-slate-400 italic font-medium text-xs">
                            No inventory items currently linked to this wholesaler. Connect ingredients inside the inventory list tab.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price comparison helper alert card representation */}
              <div className="bg-amber-50 border border-amber-150 p-4 rounded-xl flex items-start gap-3">
                <AlertTriangle className="text-amber-600 mt-0.5 flex-shrink-0" size={16} />
                <div className="text-xs leading-relaxed text-amber-800">
                  <strong className="font-extrabold uppercase text-[10px] block mb-1">Contract Buffer alert</strong>
                  Modifying "Current Invoice Prices" directly triggers the heuristic detection system. If you input pricing that deviates by over 5%, a "Supplier Cost Increase" incident will write automatically to your main Dashboard alerts queue!
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-20 text-center text-slate-400 italic text-xs">
              Select a supply entity from the left list to review pricing logs.
            </div>
          )}
        </div>

      </div>

      {/* MODAL: ADD SUPPLIER */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-sm w-full p-6 text-xs space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2">Register Supplier Entity</h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              {addError && (
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-2xs font-semibold">
                  {addError}
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Company Title</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. Premium Baker Supplies"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Account Representative</label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. Elena Mercer"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Order Desk Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. orders@premiumbakers.com"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Telephone line</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. +1 (555) 321-4567"
                />
              </div>

              <div className="flex gap-2 pt-3 justify-end border-t">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Entity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SUPPLIER */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border rounded-xl shadow-lg max-w-sm w-full p-6 text-xs space-y-4 font-sans">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <Pencil size={16} className="text-teal-600" /> Edit Wholesaler Details
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-3">
              {editError && (
                <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-2xs font-semibold">
                  {editError}
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Company Title</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. Premium Baker Supplies"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Account Representative</label>
                <input
                  type="text"
                  required
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. Elena Mercer"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Order Desk Email Address</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. orders@premiumbakers.com"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-400 uppercase mb-1">Telephone line</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-xs"
                  placeholder="e.g. +1 (555) 321-4567"
                />
              </div>

              <div className="flex gap-2 pt-3 justify-end border-t">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LINK / ADD INGREDIENT */}
      {addIngredientModalOpen && activeSupplier && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full overflow-hidden flex flex-col text-xs font-sans">
            
            {/* Header */}
            <div className="bg-slate-50 p-4 border-b">
              <h3 className="font-extrabold text-sm text-slate-900">
                Manage Supply Catalog for <span className="text-teal-700">{activeSupplier.name}</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Link or register wholesale items to this distributor</p>
            </div>

            {/* Tabs */}
            <div className="flex border-b text-center text-xs font-bold bg-slate-50/30">
              <button
                type="button"
                onClick={() => setIngredientTab('LINK')}
                className={`w-1/2 py-2.5 flex items-center justify-center gap-1.5 transition-all outline-none border-b-2 ${
                  ingredientTab === 'LINK'
                    ? 'border-teal-500 text-teal-800 bg-white'
                    : 'border-transparent text-slate-400 hover:text-slate-650'
                }`}
              >
                <Link size={13} /> Link Existing Ingredient
              </button>
              <button
                type="button"
                onClick={() => setIngredientTab('CREATE')}
                className={`w-1/2 py-2.5 flex items-center justify-center gap-1.5 transition-all outline-none border-b-2 ${
                  ingredientTab === 'CREATE'
                    ? 'border-teal-500 text-teal-800 bg-white'
                    : 'border-transparent text-slate-400 hover:text-slate-650'
                }`}
              >
                <PlusCircle size={13} /> Register New Ingredient
              </button>
            </div>

            <div className="p-5 flex-1 max-h-[400px] overflow-y-auto">
              {ingredientTab === 'LINK' ? (
                <form onSubmit={handleLinkExistingIngredientSubmit} className="space-y-4">
                  <div>
                    <label className="block font-bold text-slate-500 uppercase mb-1">Select Ingredient SKU</label>
                    <select
                      value={linkItemId}
                      onChange={(e) => {
                        setLinkItemId(e.target.value);
                        const selectedItem = inventory.find(i => i.id === e.target.value);
                        if (selectedItem) {
                          setLinkPrice(selectedItem.unitCost);
                        }
                      }}
                      required
                      className="w-full px-3 py-2 border rounded-lg bg-white outline-none font-medium text-xs text-slate-800 focus:border-teal-500"
                    >
                      <option value="">-- Choose ingredient from stock --</option>
                      {inventory
                        .filter(item => !activeSupplier.suppliedItems.some(si => si.itemId === item.id))
                        .map(item => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({item.unit}) — Preferred: {suppliers.find(s => s.id === item.preferredSupplierId)?.name || 'None'}
                          </option>
                        ))
                      }
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">This will transfer the ingredient supplier designation to this current wholesaler.</p>
                  </div>

                  {linkItemId && (
                    <div className="animate-fadeIn">
                      <label className="block font-bold text-slate-500 uppercase mb-1">Wholesale Purchase Price (RM)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 top-2.5 font-bold text-slate-400">RM</span>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={linkPrice}
                          onChange={(e) => setLinkPrice(Number(e.target.value))}
                          className="pl-8 w-full px-3 py-2 border rounded-lg text-xs font-mono font-bold"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-3 justify-end border-t mt-4">
                    <button
                      type="button"
                      onClick={() => setAddIngredientModalOpen(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!linkItemId}
                      className="px-4 py-2 bg-teal-600 disabled:opacity-50 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer"
                    >
                      Confirm Catalog Link
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCreateAndLinkIngredientSubmit} className="space-y-3.5">
                  <div>
                    <label className="block font-bold text-slate-400 uppercase mb-1">Item Title</label>
                    <input
                      type="text"
                      required
                      value={newIngName}
                      onChange={(e) => setNewIngName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg text-xs"
                      placeholder="e.g. Organic Cane Sugar"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">Category</label>
                      <select
                        value={newIngCategory}
                        onChange={(e) => setNewIngCategory(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg bg-white outline-none text-xs"
                      >
                        <option value="Dairy">Dairy</option>
                        <option value="Baking Staples">Baking Staples</option>
                        <option value="Packaging">Packaging</option>
                        <option value="Coffee & Tea">Coffee & Tea</option>
                        <option value="Matcha & Tea">Matcha & Tea</option>
                        <option value="Syrups">Syrups</option>
                        <option value="Cold Items">Cold Items</option>
                        <option value="__NEW_CATEGORY__">+ Create Custom Category...</option>
                      </select>
                      {newIngCategory === '__NEW_CATEGORY__' && (
                        <div className="mt-1.5 p-1 bg-slate-50 border border-slate-100 rounded-lg animate-fadeIn">
                          <input
                            type="text"
                            required
                            value={newIngCustomCategory}
                            onChange={(e) => setNewIngCustomCategory(e.target.value)}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded text-[11px] bg-white outline-none focus:border-teal-500"
                            placeholder="e.g. Spices, Toppings"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">Unit Typology</label>
                      <input
                        type="text"
                        required
                        value={newIngUnit}
                        onChange={(e) => setNewIngUnit(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg text-xs"
                        placeholder="e.g. kg, liter, pc"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">Starting Qty</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newIngQty}
                        onChange={(e) => setNewIngQty(Number(e.target.value))}
                        className="w-full px-3 py-2 border rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">Min Alert Qty</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newIngMinAlert}
                        onChange={(e) => setNewIngMinAlert(Number(e.target.value))}
                        className="w-full px-3 py-2 border rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-450 uppercase mb-1">Unit Cost (RM)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        min="0.01"
                        value={newIngCost}
                        onChange={(e) => setNewIngCost(Number(e.target.value))}
                        className="w-full px-3 py-2 border rounded-lg text-xs font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 justify-end border-t mt-4">
                    <button
                      type="button"
                      onClick={() => setAddIngredientModalOpen(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer"
                    >
                      Register & Link SKU
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL CHASSIS */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        type="suppliers"
        inventoryItems={inventory}
        recipes={[]}
        suppliers={suppliers}
        onImportConfirm={(data, mode) => {
          if (onBulkImportSuppliers) {
            onBulkImportSuppliers(data, mode);
          }
        }}
      />

    </div>
  );
}
