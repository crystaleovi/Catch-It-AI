import React, { useState, useEffect } from 'react';
import {
  Package,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  History,
  TrendingUp,
  TrendingDown,
  Trash2,
  Edit2,
  Trash,
  CheckCircle,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Clock,
  ShoppingCart,
  Award,
  Sparkles
} from 'lucide-react';
import { InventoryItem, InventoryTransaction, Supplier, StockStatus, PurchaseRecord } from '../types';
import BulkImportModal from './BulkImportModal';

interface InventoryViewProps {
  inventory: InventoryItem[];
  transactions: InventoryTransaction[];
  suppliers: Supplier[];
  purchaseHistory?: PurchaseRecord[];
  onAddInventoryItem: (item: Omit<InventoryItem, 'id' | 'stockStatus' | 'lastUpdated'>) => Promise<{ success: boolean; error?: string }>;
  onEditInventoryItem: (item: InventoryItem) => Promise<{ success: boolean; error?: string }>;
  onDeleteInventoryItem: (id: string) => void;
  onRecordTransaction: (transaction: Omit<InventoryTransaction, 'id' | 'date'>) => void;
  onBulkImportInventory?: (data: any[], resolutionMode: 'update' | 'create') => void;
  onRecordPurchase?: (purchase: Omit<PurchaseRecord, 'id' | 'purchaseDate'>, updatePreferredSupplier?: boolean) => void;
  onAddSupplier?: (supplier: Omit<Supplier, 'id' | 'suppliedItems'>) => Promise<Supplier>;
  categories?: string[];
  units?: string[];
  warehouses?: string[];
}

const ADJUSTMENT_REASONS = [
  'Recipe Batch',
  'Kitchen Preparation',
  'Spoilage',
  'Expired',
  'Staff Meal',
  'Internal Transfer',
  'Damaged',
  'Inventory Correction'
];

export default function InventoryView({
  inventory,
  transactions,
  suppliers,
  purchaseHistory = [],
  onAddInventoryItem,
  onEditInventoryItem,
  onDeleteInventoryItem,
  onRecordTransaction,
  onBulkImportInventory,
  onRecordPurchase,
  onAddSupplier,
  categories = [],
  units = [],
  warehouses = []
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortField, setSortField] = useState<keyof InventoryItem>('name');
  const [sortAsc, setSortAsc] = useState(true);

  // Expanded Row State
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // Forms Toggle State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [txPanelOpen, setTxPanelOpen] = useState(false);

  // Validation Error States
  const [addError, setAddError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (!addModalOpen) {
      setAddError(null);
    }
  }, [addModalOpen]);

  useEffect(() => {
    if (!editItem) {
      setEditError(null);
    }
  }, [editItem]);

  // 1. Duplicate Match State
  const [duplicateMatchItem, setDuplicateMatchItem] = useState<InventoryItem | null>(null);
  const [duplicateMatchFormDetails, setDuplicateMatchFormDetails] = useState<any>(null);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [duplicateReason, setDuplicateReason] = useState('Different formulation');

  // 2. Receive Stock State
  const [receiveStockModalOpen, setReceiveStockModalOpen] = useState(false);
  const [receiveIngredientId, setReceiveIngredientId] = useState('');
  const [receiveSupplierId, setReceiveSupplierId] = useState('');
  const [receiveQuantity, setReceiveQuantity] = useState(1);
  const [receivePrice, setReceivePrice] = useState(1.0);
  const [receiveInvoiceNumber, setReceiveInvoiceNumber] = useState('');
  const [receiveRemarks, setReceiveRemarks] = useState('');
  const [receiveUpdatePreferred, setReceiveUpdatePreferred] = useState(true);

  // 3. Add Supplier Modal State
  const [addSupplierModalOpen, setAddSupplierModalOpen] = useState(false);
  const [supplierFormName, setSupplierFormName] = useState('');
  const [supplierFormPhone, setSupplierFormPhone] = useState('');
  const [supplierFormEmail, setSupplierFormEmail] = useState('');
  const [supplierFormContactPerson, setSupplierFormContactPerson] = useState('');
  const [supplierFormCallback, setSupplierFormCallback] = useState<((id: string) => void) | null>(null);

  // Add Item Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Dairy');
  const [formCustomCategory, setFormCustomCategory] = useState('');
  const [formQuantity, setFormQuantity] = useState(1);
  const [formUnit, setFormUnit] = useState('kg');
  const [formSupplierId, setFormSupplierId] = useState('');
  const [formUnitCost, setFormUnitCost] = useState(1.0);
  const [formMinStock, setFormMinStock] = useState(5);

  useEffect(() => {
    if (!formSupplierId && suppliers.length > 0) {
      setFormSupplierId(suppliers[0].id);
    }
  }, [suppliers, formSupplierId]);

  // Combine default with existing raw inventory item categories dynamically
  const defaultRawCategories = ['Dairy', 'Baking Staples', 'Packaging', 'Coffee & Tea', 'Matcha & Tea', 'Syrups', 'Cold Items'];
  const baseCategoriesList = categories && categories.length > 0 ? categories : defaultRawCategories;
  const existingRawCategories = Array.from(new Set(inventory.map(i => i.category))).filter(Boolean);
  const rawCategories = Array.from(new Set([...baseCategoriesList, ...existingRawCategories]));

  // Combine default with custom units dynamically
  const defaultRawUnits = ['kg', 'litre', 'pcs', 'g', 'ml', 'box', 'pack', 'bottle', 'can'];
  const baseUnitsList = units && units.length > 0 ? units : defaultRawUnits;
  const rawUnits = Array.from(new Set([...defaultRawUnits, ...baseUnitsList]));

  // Stock Transaction Forms State
  const [txType, setTxType] = useState<'STOCK_IN' | 'STOCK_OUT' | 'WASTE'>('STOCK_IN');
  const [txItemId, setTxItemId] = useState('');
  const [txQty, setTxQty] = useState(5);
  const [txSupplierId, setTxSupplierId] = useState('');
  const [txSupplierName, setTxSupplierName] = useState('');
  const [txPurchasePrice, setTxPurchasePrice] = useState(1.0);
  const [txUsageReason, setTxUsageReason] = useState('Recipe Batch');
  const [txWasteReason, setTxWasteReason] = useState('Spoilage');

  // Calculate high quality metrics
  const totalItems = inventory.length;
  const lowStock = inventory.filter(i => i.stockStatus === 'Low Stock').length;
  const outOfStock = inventory.filter(i => i.stockStatus === 'Out of Stock').length;
  const totalValue = inventory.reduce((acc, curr) => acc + (curr.quantity * curr.unitCost), 0);

  // Filter & Sort Logic
  const handleSort = (field: keyof InventoryItem) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = catFilter === 'All' || item.category === catFilter;
    const matchesStatus = statusFilter === 'All' || item.stockStatus === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  }).sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortAsc ? valA - valB : valB - valA;
    }
    return 0;
  });

  const uiFilterCategories = ['All', ...new Set(inventory.map(i => i.category))];

  const normalizeIngredientName = (name: string): string => {
    return name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  };

  const normalizedFormName = normalizeIngredientName(formName);
  const matchedDuplicateItem = formName.trim() ? inventory.find(i => normalizeIngredientName(i.name) === normalizedFormName) : null;

  const normalizedEditName = editItem ? normalizeIngredientName(editItem.name) : '';
  const matchedEditDuplicateItem = (editItem && editItem.name.trim()) ? inventory.find(i => i.id !== editItem.id && normalizeIngredientName(i.name) === normalizedEditName) : null;

  // Forms Actions
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;
    setAddError(null);
    const categoryToUse = formCategory === '__NEW_CATEGORY__' ? (formCustomCategory.trim() || 'Other') : formCategory;
    
    const formDetails = {
      name: formName.trim(),
      category: categoryToUse,
      quantity: Number(formQuantity),
      unit: formUnit,
      preferredSupplierId: formSupplierId,
      unitCost: Number(formUnitCost),
      minStockLevel: Number(formMinStock)
    };

    // Check if ingredient already exists (normalized comparison)
    const normalizedNewName = normalizeIngredientName(formName);
    const existingMatch = inventory.find(i => normalizeIngredientName(i.name) === normalizedNewName);

    if (existingMatch) {
      // Strictly prevent entering the same ingredient to eliminate redundancy
      setDuplicateMatchItem(existingMatch);
      setDuplicateMatchFormDetails(formDetails);
      setDuplicateDialogOpen(true);
      setAddModalOpen(false);
    } else {
      const result = await onAddInventoryItem(formDetails);
      if (result && result.success === false) {
        setAddError(result.error || "Ingredient already exists.");
      } else {
        setFormName('');
        setFormCustomCategory('');
        setFormCategory('Dairy');
        setFormQuantity(1);
        setFormUnit('kg');
        setFormSupplierId(suppliers[0]?.id || '');
        setFormUnitCost(1.0);
        setFormMinStock(5);
        setAddModalOpen(false);
      }
    }
  };

  const handleReceiveStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = receiveIngredientId;
    if (!targetId) return;

    const matchedItem = inventory.find(i => i.id === targetId);
    if (!matchedItem) return;

    const chosenSupplier = suppliers.find(s => s.id === receiveSupplierId);

    if (onRecordPurchase) {
      onRecordPurchase({
        ingredientId: targetId,
        ingredientName: matchedItem.name,
        supplierId: receiveSupplierId,
        supplierName: chosenSupplier ? chosenSupplier.name : 'Unknown Supplier',
        quantityPurchased: Number(receiveQuantity),
        purchasePrice: Number(receivePrice),
        invoiceNumber: receiveInvoiceNumber,
        remarks: receiveRemarks
      }, receiveUpdatePreferred);
    }

    setReceiveIngredientId('');
    setReceiveSupplierId('');
    setReceiveQuantity(1);
    setReceivePrice(1.0);
    setReceiveInvoiceNumber('');
    setReceiveRemarks('');
    setReceiveUpdatePreferred(true);
    setReceiveStockModalOpen(false);
  };

  const handleAddNewSupplierInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierFormName.trim()) return;

    if (onAddSupplier) {
      try {
        const created = await onAddSupplier({
          name: supplierFormName.trim(),
          phone: supplierFormPhone.trim(),
          email: supplierFormEmail.trim(),
          contactPerson: supplierFormContactPerson.trim()
        });

        if (supplierFormCallback) {
          supplierFormCallback(created.id);
        }
      } catch (err) {
        console.error("Failed to add inline supplier:", err);
      }
    }

    setSupplierFormName('');
    setSupplierFormPhone('');
    setSupplierFormEmail('');
    setSupplierFormContactPerson('');
    setSupplierFormCallback(null);
    setAddSupplierModalOpen(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setEditError(null);

    // Check if renaming to an existing ingredient name (excluding self) to prevent redundancy
    const normalizedEditName = normalizeIngredientName(editItem.name);
    const isDuplicate = inventory.some(i => i.id !== editItem.id && normalizeIngredientName(i.name) === normalizedEditName);
    if (isDuplicate) {
      setEditError(`An ingredient named '${editItem.name}' already exists.`);
      return; // Block submission
    }

    // Recalculate status based on edit
    let stockStatus: StockStatus = 'In Stock';
    if (editItem.quantity <= 0) stockStatus = 'Out of Stock';
    else if (editItem.quantity <= editItem.minStockLevel) stockStatus = 'Low Stock';
    
    const result = await onEditInventoryItem({
      ...editItem,
      stockStatus
    });

    if (result && result.success === false) {
      setEditError(result.error || "An ingredient with that name already exists.");
    } else {
      setEditItem(null);
    }
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txItemId) return;
    const targetItem = inventory.find(i => i.id === txItemId);
    if (!targetItem) return;

    const chosenSupplier = suppliers.find(s => s.id === txSupplierId);

    onRecordTransaction({
      itemId: txItemId,
      itemName: targetItem.name,
      quantity: Number(txQty),
      type: txType,
      supplierId: txType === 'STOCK_IN' ? txSupplierId : undefined,
      supplierName: txType === 'STOCK_IN' ? (chosenSupplier?.name || txSupplierName || 'Sunrise Suppliers') : undefined,
      purchasePrice: txType === 'STOCK_IN' ? Number(txPurchasePrice) : undefined,
      usageReason: txType === 'STOCK_OUT' ? txUsageReason : undefined,
      wasteReason: txType === 'WASTE' ? txWasteReason || 'Unexplained spoil' : undefined,
    });

    setTxItemId('');
    setTxQty(5);
    setTxSupplierId('');
    setTxSupplierName('');
    setTxPurchasePrice(1.0);
    setTxPanelOpen(false);
  };

  return (
    <div className="space-y-6" id="inventory-view">
      
      {/* Upper Status summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" id="inventory-metrics">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Unique SKUs</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalItems}</div>
          <span className="text-[10px] text-slate-400 font-bold">Standard stock types</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Low Stock Triggers</span>
          <div className="text-2xl font-black text-amber-600 mt-1">{lowStock}</div>
          <span className="text-[10px] text-amber-500 font-bold">Reorder recommended</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Depleted (Out of Stock)</span>
          <div className="text-2xl font-black text-rose-600 mt-1">{outOfStock}</div>
          <span className="text-[10px] text-rose-500 font-bold">Critical production impacts</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Stock Hold Value</span>
          <div className="text-2xl font-black text-slate-900 mt-1">RM {totalValue.toFixed(2)}</div>
          <span className="text-[10px] text-slate-400 font-bold">Calculated raw value</span>
        </div>
      </div>

      {/* Control panel and filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-3 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Search raw items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-full px-3 py-2 text-xs bg-slate-50 hover:bg-slate-100/50 border border-slate-300 rounded-lg outline-none focus:bg-white focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20 transition-all font-semibold"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
            <Filter size={14} /> Filters:
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white focus:border-[#0D9488] outline-none font-semibold"
          >
            <option value="All">All Categories</option>
            {uiFilterCategories.filter(c => c !== 'All').map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white focus:border-[#0D9488] outline-none font-semibold"
          >
            <option value="All">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          {/* Buttons trigger */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTxPanelOpen(true)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
            >
              <History size={14} /> Stock Adjustments
            </button>
            <button
              onClick={() => setImportModalOpen(true)}
              className="bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-xs"
              id="btn-import-inventory-csv"
            >
              <FileSpreadsheet size={14} className="text-teal-600" /> Import CSV
            </button>
            <button
              onClick={() => {
                setReceiveIngredientId('');
                setReceiveSupplierId(suppliers[0]?.id || '');
                setReceiveQuantity(1);
                setReceivePrice(1.0);
                setReceiveInvoiceNumber('');
                setReceiveRemarks('');
                setReceiveUpdatePreferred(true);
                setReceiveStockModalOpen(true);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-sm"
              id="btn-receive-stock-direct"
            >
              <Plus size={14} /> Receive Stock
            </button>
            <button
              onClick={() => setAddModalOpen(true)}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold py-2 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-sm"
              id="btn-add-inventory-modal"
            >
              <Plus size={14} /> New Ingredient
            </button>
          </div>
        </div>
      </div>

      {/* MAIN DATA TABLE */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-200">
            <tr>
              <th className="p-3.5 w-10"></th>
              <th className="p-3.5 cursor-pointer hover:bg-slate-100/50" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">Ingredient Name <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-3.5 cursor-pointer hover:bg-slate-100/50" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1">Category <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-3.5 text-right cursor-pointer hover:bg-slate-100/50" onClick={() => handleSort('quantity')}>
                <div className="flex items-center justify-end gap-1 font-bold">Qty <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-3.5 text-right cursor-pointer hover:bg-slate-100/50" onClick={() => handleSort('unitCost')}>
                <div className="flex items-center justify-end gap-1">Average Cost <ArrowUpDown size={12} /></div>
              </th>
              <th className="p-3.5 text-center">Status</th>
              <th className="p-3.5 text-center">Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
            {filteredInventory.map(item => {
              const isExpanded = expandedItemId === item.id;
              const itemSuppliers = suppliers.filter(s => s.suppliedItems.some(si => si.itemId === item.id));

              // Find cheapest supplier
              let cheapestSupplier: Supplier | null = null;
              let cheapestPrice = Infinity;
              itemSuppliers.forEach(s => {
                const si = s.suppliedItems.find(x => x.itemId === item.id);
                if (si && si.currentPrice < cheapestPrice) {
                  cheapestPrice = si.currentPrice;
                  cheapestSupplier = s;
                }
              });

              return (
                <React.Fragment key={item.id}>
                  <tr className="hover:bg-slate-55/40 transition-colors border-b border-slate-100">
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                        className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded hover:bg-slate-100"
                        title={isExpanded ? "Collapse Suppliers" : "Expand Suppliers"}
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      <div className="flex flex-col">
                        <span>{item.name}</span>
                        {item.preferredSupplierId && (
                          <span className="text-[10px] text-teal-655 font-bold flex items-center gap-1 mt-0.5">
                            <Award size={11} className="text-teal-600" /> Preferred: {suppliers.find(s => s.id === item.preferredSupplierId)?.name || 'Unknown'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-bold">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-900">
                      <div className="flex items-center justify-end gap-2 pr-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity > 0) {
                              onRecordTransaction({
                                itemId: item.id,
                                itemName: item.name,
                                quantity: 1,
                                type: 'STOCK_OUT',
                                usageReason: 'Manual Quick Adjustment'
                              });
                            }
                          }}
                          className="w-5 h-5 bg-slate-55 hover:bg-rose-50 text-slate-450 hover:text-rose-600 rounded flex items-center justify-center font-bold text-xs select-none transition-all border border-slate-200 cursor-pointer shadow-3xs"
                          title="Deduct 1 unit (Quick balance count)"
                        >
                          -
                        </button>
                        <span className="font-extrabold text-slate-950 min-w-[50px] text-center inline-block">{item.quantity} {item.unit}</span>
                        <button
                          type="button"
                          onClick={() => {
                            onRecordTransaction({
                              itemId: item.id,
                              itemName: item.name,
                              quantity: 1,
                              type: 'STOCK_IN',
                              supplierName: 'Direct Quick Adjustment'
                            });
                          }}
                          className="w-5 h-5 bg-slate-55 hover:bg-emerald-50 text-slate-450 hover:text-emerald-600 rounded flex items-center justify-center font-bold text-xs select-none transition-all border border-slate-200 cursor-pointer shadow-3xs"
                          title="Add 1 unit (Quick balance count)"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-900">RM {item.unitCost.toFixed(2)}</td>
                    <td className="p-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-block border w-24 ${
                        item.stockStatus === 'In Stock'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-250'
                          : item.stockStatus === 'Low Stock'
                          ? 'bg-amber-50 text-amber-700 border-amber-250 animate-pulse'
                          : 'bg-red-50 text-red-700 border-red-250 animate-pulse'
                      }`}>
                        {item.stockStatus}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setReceiveIngredientId(item.id);
                            setReceiveSupplierId(item.preferredSupplierId || suppliers[0]?.id || '');
                            setReceiveQuantity(1);
                            setReceivePrice(item.unitCost);
                            setReceiveInvoiceNumber(`REC-${Date.now().toString().slice(-4)}`);
                            setReceiveRemarks(`Quick stock receipt`);
                            setReceiveUpdatePreferred(true);
                            setReceiveStockModalOpen(true);
                          }}
                          className="p-1 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors cursor-pointer"
                          title="Receive Stock for this item"
                        >
                          <ShoppingCart size={13} />
                        </button>
                        <button
                          onClick={() => setEditItem(item)}
                          className="p-1 text-slate-400 hover:text-teal-600 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Item"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => onDeleteInventoryItem(item.id)}
                          className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100 transition-colors"
                          title="Delete Item"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Row for Suppliers List */}
                  {isExpanded && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={7} className="p-4 border-b border-slate-200">
                        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3.5 shadow-sm">
                          <div className="flex justify-between items-center border-b pb-2">
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                              <Sparkles size={14} className="text-[#0D9488]" /> Procurement Wholesalers & Price Trend Comparison
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Choose best contract to update Preferred Supplier designations
                            </span>
                          </div>

                          {itemSuppliers.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-55/60 text-slate-500 font-bold">
                                  <tr>
                                    <th className="p-2.5">Distributor Name</th>
                                    <th className="p-2.5 text-right">Contract Price</th>
                                    <th className="p-2.5 text-right">Cost Trend (%)</th>
                                    <th className="p-2.5 text-center">Lead Time</th>
                                    <th className="p-2.5 text-center">Delivery Status</th>
                                    <th className="p-2.5 text-center">Contract Badges</th>
                                    <th className="p-2.5 text-right">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 font-medium">
                                  {itemSuppliers.map(s => {
                                    const si = s.suppliedItems.find(x => x.itemId === item.id)!;
                                    const increasePct = si.prevPrice > 0 
                                      ? Math.round(((si.currentPrice - si.prevPrice) / si.prevPrice) * 100)
                                      : 0;
                                    const isCheapest = s.id === cheapestSupplier?.id;
                                    const isPreferred = s.id === item.preferredSupplierId;

                                    return (
                                      <tr key={s.id} className="hover:bg-slate-50/30">
                                        <td className="p-2.5 font-bold text-slate-900">{s.name}</td>
                                        <td className="p-2.5 text-right font-mono text-slate-900 font-bold">RM {si.currentPrice.toFixed(2)} / {item.unit}</td>
                                        <td className={`p-2.5 text-right font-mono font-bold ${increasePct > 0 ? 'text-rose-600' : increasePct < 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                          {increasePct > 0 ? `+${increasePct}% ↑` : increasePct < 0 ? `${increasePct}% ↓` : 'Stable'}
                                        </td>
                                        <td className="p-2.5 text-center font-semibold text-slate-500">
                                          <span className="flex items-center justify-center gap-1 text-[11px]">
                                            <Clock size={11} className="text-slate-400" /> {si.leadTime || '3 days'}
                                          </span>
                                        </td>
                                        <td className="p-2.5 text-center">
                                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                            si.availability === 'In Stock'
                                              ? 'bg-emerald-50 text-emerald-700'
                                              : 'bg-amber-50 text-amber-700'
                                          }`}>
                                            {si.availability || 'In Stock'}
                                          </span>
                                        </td>
                                        <td className="p-2.5 text-center">
                                          <div className="flex items-center justify-center gap-1 flex-wrap">
                                            {isPreferred && (
                                              <span className="bg-teal-50 text-teal-700 border border-teal-200 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                                <Award size={10} /> Preferred
                                              </span>
                                            )}
                                            {isCheapest && (
                                              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                Cheapest
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="p-2.5 text-right">
                                          <div className="flex items-center justify-end gap-2">
                                            {!isPreferred && (
                                              <button
                                                onClick={() => onEditInventoryItem({ ...item, preferredSupplierId: s.id })}
                                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold py-1 px-2 rounded cursor-pointer transition-colors"
                                              >
                                                Use Preferred
                                              </button>
                                            )}
                                            <button
                                              onClick={() => {
                                                setReceiveIngredientId(item.id);
                                                setReceiveSupplierId(s.id);
                                                setReceiveQuantity(1);
                                                setReceivePrice(si.currentPrice);
                                                setReceiveInvoiceNumber(`REC-${Date.now().toString().slice(-4)}`);
                                                setReceiveRemarks(`Received from distributor ${s.name}`);
                                                setReceiveUpdatePreferred(true);
                                                setReceiveStockModalOpen(true);
                                              }}
                                              className="bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold py-1 px-2.5 rounded flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                                            >
                                              <ShoppingCart size={10} /> Receive Stock
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="p-6 text-center text-slate-400 italic text-[11px] bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                              No registered wholesalers provide this raw ingredient. Go to "Suppliers" view and link this ingredient.
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filteredInventory.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center p-8 text-slate-400 italic font-medium">
                  No matching raw items found. Change search parameters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* TRANSACTIONS HISTORY VIEW TABLE */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-800">Dynamic Transaction Ledger Logs</h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Historical verification log of manual stock in or wastage adjustment entries</p>
        </div>

        <div className="border border-slate-220 rounded-xl overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs bg-white">
            <thead className="bg-slate-50 text-slate-400 uppercase tracking-wider font-bold">
              <tr>
                <th className="p-3">Reference Item</th>
                <th className="p-3">Action Type</th>
                <th className="p-3 text-right font-bold">Change Qty</th>
                <th className="p-3">Logged Cause / Supplier info</th>
                <th className="p-3 text-right">Activity Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
              {transactions.slice().reverse().map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{tx.itemName}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block border text-center w-24 ${
                      tx.type === 'STOCK_IN' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                        : tx.type === 'STOCK_OUT'
                        ? 'bg-slate-50 text-slate-800 border-slate-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200 shadow-xs'
                    }`}>
                      {tx.type === 'STOCK_IN' ? 'Stock In ↑' : tx.type === 'STOCK_OUT' ? 'Stock Out ↓' : 'Wastage ⚠'}
                    </span>
                  </td>
                  <td className="p-3 text-right font-mono text-slate-900 font-bold">{tx.quantity} units</td>
                  <td className="p-3 max-w-xs truncate text-[11px] text-slate-500">
                    {tx.type === 'STOCK_IN' && `Received from ${tx.supplierName || 'Primary Wholesaler'}`}
                    {tx.type === 'STOCK_OUT' && `Dispatched for: ${tx.usageReason}`}
                    {tx.type === 'WASTE' && `WASTED: ${tx.wasteReason}`}
                  </td>
                  <td className="p-3 text-right font-mono text-slate-400">{new Date(tx.date).toLocaleDateString()} {new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: REGISTER STOCK ITEM */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full p-6 text-xs space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2">New Ingredient Setup</h3>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Ingredient Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 ${matchedDuplicateItem ? 'border-amber-400 bg-amber-50/30' : ''}`}
                  placeholder="e.g. Organic Cane Sugar"
                />

                {addError && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-slate-700 space-y-1 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold text-red-700">
                      <AlertTriangle size={14} className="text-red-600 shrink-0" />
                      <span>Validation Error</span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-600 font-medium">
                      {addError}
                    </p>
                  </div>
                )}

                {matchedDuplicateItem && (
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1.5 text-slate-700 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold text-amber-700">
                      <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                      <span>Ingredient Already Exists</span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-600 font-medium">
                      "{matchedDuplicateItem.name}" is already in catalog (Category: {matchedDuplicateItem.category}, Stock: {matchedDuplicateItem.quantity} {matchedDuplicateItem.unit}). Duplicate entries are not allowed to keep recipe costings and purchase records accurate.
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setReceiveIngredientId(matchedDuplicateItem.id);
                          setReceiveSupplierId(matchedDuplicateItem.preferredSupplierId || suppliers[0]?.id || '');
                          setReceiveQuantity(formQuantity || 1);
                          setReceivePrice(formUnitCost || 1.0);
                          setReceiveInvoiceNumber(`REC-${Date.now().toString().slice(-4)}`);
                          setReceiveRemarks(`Receive Stock link from creation request`);
                          setReceiveUpdatePreferred(true);
                          setReceiveStockModalOpen(true);
                          setAddModalOpen(false);
                        }}
                        className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-[10px] cursor-pointer flex items-center gap-1"
                      >
                        <ShoppingCart size={11} />
                        <span>Receive Stock Instead</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch(matchedDuplicateItem.name);
                          setAddModalOpen(false);
                        }}
                        className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded text-[10px] cursor-pointer"
                      >
                        View Card
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-white outline-none text-xs"
                  >
                    {rawCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__NEW_CATEGORY__" className="text-teal-600 font-semibold">+ Create New Category...</option>
                  </select>
                  {formCategory === '__NEW_CATEGORY__' && (
                    <div className="mt-1.5 p-1 bg-slate-50 border border-slate-100 rounded-lg animate-fadeIn">
                      <input
                        type="text"
                        required
                        value={formCustomCategory}
                        onChange={(e) => setFormCustomCategory(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-200 rounded text-[11px] bg-white outline-none focus:border-teal-500"
                        placeholder="e.g. Sauces, Toppings"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Unit</label>
                  <div className="space-y-1.5">
                    <select
                      value={defaultRawUnits.includes(formUnit) ? formUnit : (formUnit ? '__CUSTOM__' : 'kg')}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__CUSTOM__') {
                          setFormUnit('');
                        } else {
                          setFormUnit(val);
                        }
                      }}
                      className="w-full px-3 py-2 border rounded-lg bg-white outline-none focus:border-teal-500 font-medium text-xs text-slate-700"
                    >
                      {rawUnits.map((u, idx) => (
                        <option key={idx} value={u}>{u}</option>
                      ))}
                      <option value="__CUSTOM__">✍️ Custom Unit...</option>
                    </select>

                    {(!defaultRawUnits.includes(formUnit) || formUnit === '') && (
                      <input
                        type="text"
                        required
                        value={formUnit}
                        onChange={(e) => setFormUnit(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white outline-none focus:border-teal-500 animate-fadeIn font-medium text-slate-700"
                        placeholder="Type custom unit (e.g. carton, bag)"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Initial Quantity</label>
                  <input
                    type="number"
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Minimum Stock</label>
                  <input
                    type="number"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Purchase Price (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formUnitCost}
                    onChange={(e) => setFormUnitCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Preferred Supplier</label>
                {suppliers.length === 0 ? (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg flex flex-col gap-2">
                    <p className="text-2xs font-medium">No suppliers registered in Supplier Management. You must add at least one supplier to proceed.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierFormCallback(() => (newId: string) => {
                          setFormSupplierId(newId);
                        });
                        setAddSupplierModalOpen(true);
                      }}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-md transition-colors text-2xs self-start flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={12} /> + Add New Supplier
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select
                      value={formSupplierId}
                      onChange={(e) => setFormSupplierId(e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg bg-white outline-none"
                      required
                    >
                      <option value="">-- Choose Preferred Supplier --</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierFormCallback(() => (newId: string) => {
                          setFormSupplierId(newId);
                        });
                        setAddSupplierModalOpen(true);
                      }}
                      className="px-3 py-2 bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-700 font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Add Supplier
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 justify-end">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!matchedDuplicateItem}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-sm disabled:opacity-50 disabled:bg-slate-300 disabled:cursor-not-allowed"
                  id="btn-add-inventory-apply"
                >
                  Save Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT INGREDIENT */}
      {editItem && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full p-6 text-xs space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2">Edit Ingredient Stock Level</h3>
            <form onSubmit={handleEditSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Item Title</label>
                <input
                  type="text"
                  required
                  value={editItem.name}
                  onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                  className={`w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 ${matchedEditDuplicateItem ? 'border-red-400 bg-red-50/30 text-red-700' : ''}`}
                />
                
                {editError && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-slate-700 space-y-1 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold text-red-700">
                      <AlertTriangle size={14} className="text-red-600 shrink-0" />
                      <span>Validation Error</span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-600 font-medium">
                      {editError}
                    </p>
                  </div>
                )}
                
                {matchedEditDuplicateItem && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-slate-700 space-y-1 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold text-red-700">
                      <AlertTriangle size={14} className="text-red-600 shrink-0" />
                      <span>Name Collision Detected</span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-slate-600 font-medium">
                      Another ingredient named "{matchedEditDuplicateItem.name}" already exists in Category "{matchedEditDuplicateItem.category}". Duplicate entry names are strictly prohibited.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Qty Balance</label>
                  <input
                    type="number"
                    value={editItem.quantity}
                    onChange={(e) => setEditItem({ ...editItem, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Min Alarm Trigger</label>
                  <input
                    type="number"
                    value={editItem.minStockLevel}
                    onChange={(e) => setEditItem({ ...editItem, minStockLevel: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Unit Typology</label>
                  <div className="space-y-1.5">
                    <select
                      value={defaultRawUnits.includes(editItem.unit) ? editItem.unit : (editItem.unit ? '__CUSTOM__' : 'kg')}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__CUSTOM__') {
                          setEditItem({ ...editItem, unit: '' });
                        } else {
                          setEditItem({ ...editItem, unit: val });
                        }
                      }}
                      className="w-full px-3 py-2 border rounded-lg bg-white outline-none focus:border-teal-500 font-medium text-xs text-slate-700"
                    >
                      {rawUnits.map((u, idx) => (
                        <option key={idx} value={u}>{u}</option>
                      ))}
                      <option value="__CUSTOM__">✍️ Custom Unit...</option>
                    </select>

                    {(!defaultRawUnits.includes(editItem.unit) || editItem.unit === '') && (
                      <input
                        type="text"
                        required
                        value={editItem.unit}
                        onChange={(e) => setEditItem({ ...editItem, unit: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white outline-none focus:border-teal-500 animate-fadeIn font-medium text-slate-700"
                        placeholder="Type custom unit (e.g. carton, bag)"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Unit Cost (RM)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editItem.unitCost}
                    onChange={(e) => setEditItem({ ...editItem, unitCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 justify-end">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!matchedEditDuplicateItem}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-sm disabled:opacity-50 disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  Apply Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: LOG TRANSACTION PANEL */}
      {txPanelOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full p-6 text-xs space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2">Log Stock Adjustments</h3>
            
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg font-bold">
              <button
                type="button"
                onClick={() => setTxType('STOCK_IN')}
                className={`py-1.5 rounded-md text-center text-2xs transition-all cursor-pointer ${txType === 'STOCK_IN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Stock In
              </button>
              <button
                type="button"
                onClick={() => setTxType('STOCK_OUT')}
                className={`py-1.5 rounded-md text-center text-2xs transition-all cursor-pointer ${txType === 'STOCK_OUT' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Stock Out
              </button>
              <button
                type="button"
                onClick={() => setTxType('WASTE')}
                className={`py-1.5 rounded-md text-center text-2xs transition-all cursor-pointer ${txType === 'WASTE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-950'}`}
              >
                Waste Log
              </button>
            </div>

            <form onSubmit={handleTxSubmit} className="space-y-3 pt-2">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Target Ingredient</label>
                <select
                  required
                  value={txItemId}
                  onChange={(e) => {
                    const itemId = e.target.value;
                    setTxItemId(itemId);
                    const item = inventory.find(i => i.id === itemId);
                    if (item?.preferredSupplierId) {
                      setTxSupplierId(item.preferredSupplierId);
                      const sup = suppliers.find(s => s.id === item.preferredSupplierId);
                      const si = sup?.suppliedItems.find(x => x.itemId === itemId);
                      if (si) {
                        setTxPurchasePrice(si.currentPrice);
                      }
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg bg-white outline-none"
                >
                  <option value="">-- Choose item --</option>
                  {inventory.map(i => <option key={i.id} value={i.id}>{i.name} ({i.quantity} {i.unit} in-stock)</option>)}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Adjustment Quantity</label>
                <input
                  type="number"
                  required
                  value={txQty}
                  onChange={(e) => setTxQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-lg outline-none"
                />
              </div>

              {txType === 'STOCK_IN' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-500 uppercase mb-1">Select Wholesaler</label>
                    <select
                      value={txSupplierId}
                      onChange={(e) => {
                        setTxSupplierId(e.target.value);
                        // Pre-populate price if supplier provides this item
                        const sup = suppliers.find(s => s.id === e.target.value);
                        const si = sup?.suppliedItems.find(x => x.itemId === txItemId);
                        if (si) {
                          setTxPurchasePrice(si.currentPrice);
                        }
                      }}
                      required
                      className="w-full px-3 py-2 border rounded-lg bg-white outline-none"
                    >
                      <option value="">-- Choose distributor --</option>
                      {suppliers.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} {s.suppliedItems.some(si => si.itemId === txItemId) ? ' (Contract partner)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-500 uppercase mb-1">Purchase Price (RM per Unit)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={txPurchasePrice}
                      onChange={(e) => setTxPurchasePrice(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg outline-none"
                    />
                  </div>
                </>
              )}

              {(txType === 'STOCK_OUT' || txType === 'WASTE') && (
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Adjustment Reason</label>
                  <div className="space-y-1.5">
                    <select
                      value={
                        ADJUSTMENT_REASONS.includes(txType === 'STOCK_OUT' ? txUsageReason : txWasteReason)
                          ? (txType === 'STOCK_OUT' ? txUsageReason : txWasteReason)
                          : ((txType === 'STOCK_OUT' ? txUsageReason : txWasteReason) ? '__CUSTOM__' : (txType === 'STOCK_OUT' ? 'Recipe Batch' : 'Spoilage'))
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        const targetVal = val === '__CUSTOM__' ? '' : val;
                        if (txType === 'STOCK_OUT') {
                          setTxUsageReason(targetVal);
                        } else {
                          setTxWasteReason(targetVal);
                        }
                      }}
                      className="w-full px-3 py-2 border rounded-lg bg-white outline-none focus:border-teal-500 font-medium text-xs text-slate-700"
                    >
                      {ADJUSTMENT_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                      <option value="__CUSTOM__">✍️ Custom Reason...</option>
                    </select>

                    {(!ADJUSTMENT_REASONS.includes(txType === 'STOCK_OUT' ? txUsageReason : txWasteReason) || 
                      (txType === 'STOCK_OUT' ? txUsageReason : txWasteReason) === '') && (
                      <input
                        type="text"
                        required
                        value={txType === 'STOCK_OUT' ? txUsageReason : txWasteReason}
                        onChange={(e) => {
                          if (txType === 'STOCK_OUT') {
                            setTxUsageReason(e.target.value);
                          } else {
                            setTxWasteReason(e.target.value);
                          }
                        }}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs bg-white outline-none focus:border-teal-500 animate-fadeIn font-medium text-slate-700"
                        placeholder="Type custom adjustment reason (e.g. Catering order)"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-3 justify-end">
                <button
                  type="button"
                  onClick={() => setTxPanelOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-sm"
                  id="btn-inv-tx-submit"
                >
                  Post Ledger Tx
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL CHASSIS */}
      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        type="inventory"
        inventoryItems={inventory}
        recipes={[]}
        suppliers={suppliers}
        onImportConfirm={(data, mode) => {
          if (onBulkImportInventory) {
            onBulkImportInventory(data, mode);
          }
        }}
      />

      {/* DUPLICATE INGREDIENT DETECTION DIALOG */}
      {duplicateDialogOpen && duplicateMatchItem && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full p-6 text-xs space-y-4">
            <div className="flex items-center gap-2 text-amber-600 border-b pb-2">
              <AlertTriangle size={20} className="animate-pulse" />
              <h3 className="font-extrabold text-base text-slate-900">Duplicate Ingredient Detected</h3>
            </div>
            
            <p className="text-slate-600 leading-relaxed">
              An ingredient named <strong className="text-slate-900">"{duplicateMatchItem.name}"</strong> already exists in your inventory catalog (Category: <strong className="text-slate-900">{duplicateMatchItem.category}</strong>, Stock: <strong className="text-slate-900">{duplicateMatchItem.quantity} {duplicateMatchItem.unit}</strong>).
            </p>
            
            <p className="text-slate-500">
              Commercial restaurant practices recommend having only one record per unique ingredient to keep recipes, purchasing history, and audits fully consistent.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setReceiveIngredientId(duplicateMatchItem.id);
                  setReceiveSupplierId(duplicateMatchFormDetails?.preferredSupplierId || suppliers[0]?.id || '');
                  setReceiveQuantity(duplicateMatchFormDetails?.quantity || 1);
                  setReceivePrice(duplicateMatchFormDetails?.unitCost || 1.0);
                  setReceiveInvoiceNumber(`REC-${Date.now().toString().slice(-4)}`);
                  setReceiveRemarks(`Merged stock load for ${duplicateMatchItem.name}`);
                  setReceiveUpdatePreferred(true);
                  setReceiveStockModalOpen(true);
                  setDuplicateDialogOpen(false);
                }}
                className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
              >
                <ShoppingCart size={16} />
                <span>Receive Stock</span>
                <span className="text-[10px] font-normal opacity-90">Add to existing inventory</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearch(duplicateMatchItem.name);
                  setDuplicateDialogOpen(false);
                }}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold rounded-lg transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
              >
                <Search size={16} />
                <span>View Ingredient</span>
                <span className="text-[10px] font-normal text-slate-500">Inspect existing card</span>
              </button>
            </div>

            {/* Duplicate restriction notice */}
            <div className="border-t pt-2 mt-2">
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg space-y-1 animate-fadeIn">
                <p className="text-red-700 font-bold flex items-center gap-1">
                  <AlertTriangle size={14} /> Duplicate Prevention Enforced
                </p>
                <p className="text-slate-600 text-[10px] leading-snug">
                  To prevent inventory audits, menu profitability calculations, and purchase analytics from becoming corrupted, creating duplicate ingredient records is strictly prohibited.
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t pt-3">
              <button
                type="button"
                onClick={() => {
                  setDuplicateDialogOpen(false);
                  setShowAdvancedOptions(false);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
              >
                Cancel Setup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECEIVE STOCK MODAL */}
      {receiveStockModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border rounded-xl shadow-lg max-w-md w-full p-6 text-xs space-y-4">
            <h3 className="font-extrabold text-base text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <ShoppingCart size={18} className="text-amber-600" />
              <span>Receive New Stock Purchase</span>
            </h3>
            
            <form onSubmit={handleReceiveStockSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Target Ingredient</label>
                {receiveIngredientId ? (
                  <div className="w-full px-3 py-2 border rounded-lg bg-slate-50 text-slate-700 font-semibold flex justify-between items-center">
                    <span>{inventory.find(i => i.id === receiveIngredientId)?.name || 'Unknown Item'}</span>
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">Seeded</span>
                  </div>
                ) : (
                  <select
                    value={receiveIngredientId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      setReceiveIngredientId(selectedId);
                      const matchedItem = inventory.find(i => i.id === selectedId);
                      if (matchedItem) {
                        setReceivePrice(matchedItem.unitCost);
                        setReceiveSupplierId(matchedItem.preferredSupplierId || suppliers[0]?.id || '');
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg bg-white outline-none"
                    required
                  >
                    <option value="">-- Choose Ingredient to Receive --</option>
                    {inventory.map(i => (
                      <option key={i.id} value={i.id}>{i.name} ({i.quantity} {i.unit} in stock)</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Supplier</label>
                {suppliers.length === 0 ? (
                  <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-lg flex flex-col gap-2">
                    <p className="text-2xs font-medium">No suppliers registered in Supplier Management. You must add at least one supplier to record this purchase.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierFormCallback(() => (newId: string) => {
                          setReceiveSupplierId(newId);
                        });
                        setAddSupplierModalOpen(true);
                      }}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-md transition-colors text-2xs self-start flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={12} /> + Add New Supplier
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <select
                      value={receiveSupplierId}
                      onChange={(e) => setReceiveSupplierId(e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg bg-white outline-none"
                      required
                    >
                      <option value="">-- Choose Supplier --</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierFormCallback(() => (newId: string) => {
                          setReceiveSupplierId(newId);
                        });
                        setAddSupplierModalOpen(true);
                      }}
                      className="px-3 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-750 font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> Add Supplier
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Purchase Quantity</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={receiveQuantity}
                    onChange={(e) => setReceiveQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Purchase Price (RM/Unit)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={receivePrice}
                    onChange={(e) => setReceivePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Invoice Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. INV-99882"
                    value={receiveInvoiceNumber}
                    onChange={(e) => setReceiveInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 uppercase mb-1">Remarks</label>
                  <input
                    type="text"
                    placeholder="e.g. Standard batch"
                    value={receiveRemarks}
                    onChange={(e) => setReceiveRemarks(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="chk-update-preferred"
                  checked={receiveUpdatePreferred}
                  onChange={(e) => setReceiveUpdatePreferred(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                />
                <label htmlFor="chk-update-preferred" className="text-slate-600 cursor-pointer font-medium select-none">
                  Set this supplier as the preferred supplier for this ingredient
                </label>
              </div>

              <div className="flex gap-2 pt-3 justify-end border-t">
                <button
                  type="button"
                  onClick={() => {
                    setReceiveStockModalOpen(false);
                    setReceiveIngredientId('');
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!receiveIngredientId || !receiveSupplierId}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save & Update Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INLINE ADD SUPPLIER MODAL */}
      {addSupplierModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-55">
          <div className="bg-white border rounded-xl shadow-xl max-w-sm w-full p-6 text-xs space-y-4 animate-scaleUp">
            <h4 className="font-extrabold text-base text-slate-900 border-b pb-2 flex items-center gap-1.5">
              <Plus size={18} className="text-teal-600" />
              <span>Register New Supplier</span>
            </h4>
            
            <form onSubmit={handleAddNewSupplierInline} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Supplier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nestlé Professional"
                  value={supplierFormName}
                  onChange={(e) => setSupplierFormName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +603-1234567"
                  value={supplierFormPhone}
                  onChange={(e) => setSupplierFormPhone(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. ordering@nestle.com"
                  value={supplierFormEmail}
                  onChange={(e) => setSupplierFormEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 uppercase mb-1">Contact Person</label>
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={supplierFormContactPerson}
                  onChange={(e) => setSupplierFormContactPerson(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg outline-none focus:border-teal-500 text-xs font-medium"
                />
              </div>

              <div className="flex gap-2 pt-3 justify-end border-t">
                <button
                  type="button"
                  onClick={() => {
                    setAddSupplierModalOpen(false);
                    setSupplierFormCallback(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!supplierFormName.trim()}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg cursor-pointer shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create & Select
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
