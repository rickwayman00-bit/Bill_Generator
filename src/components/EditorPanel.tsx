import { useState } from 'react';
import {
  BookmarkCheck,
  ChevronDown,
  ChevronRight,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  BillData,
  LineItem,
  PaymentModeType,
  TemplateStyle,
} from '../types/bill';
import { ACCENT_SWATCHES } from '../data/presets';
import {
  calculateBillTotals,
  formatINR,
  generateBillRef,
} from '../utils/formatters';

interface EditorPanelProps {
  bill: BillData;
  onChange: (next: BillData) => void;
  hasSavedDefault: boolean;
  onSaveAsDefault: () => void;
  onApplyDefault: () => void;
  onClearDefault: () => void;
}

type SectionKey =
  | 'items'
  | 'basics'
  | 'customer'
  | 'shop'
  | 'more';

const inputClass =
  'w-full px-3 py-2 text-[13px] bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors';

const labelClass = 'block text-[11.5px] font-medium text-slate-600 mb-1';

export function EditorPanel({
  bill,
  onChange,
  hasSavedDefault,
  onSaveAsDefault,
  onApplyDefault,
  onClearDefault,
}: EditorPanelProps) {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    items: true,
    basics: true,
    customer: true,
    shop: true,
    more: false,
  });

  const totals = calculateBillTotals(bill);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateProvider = (patch: Partial<BillData['provider']>) => {
    onChange({ ...bill, provider: { ...bill.provider, ...patch } });
  };

  const updateCustomer = (patch: Partial<BillData['customer']>) => {
    onChange({ ...bill, customer: { ...bill.customer, ...patch } });
  };

  const updateRecharge = (patch: Partial<BillData['recharge']>) => {
    onChange({ ...bill, recharge: { ...bill.recharge, ...patch } });
  };

  const updateFuel = (patch: Partial<BillData['fuel']>) => {
    const nextFuel = { ...bill.fuel, ...patch };
    const rate = Math.max(0.01, Number(nextFuel.ratePerLitre) || 0);

    if ('ratePerLitre' in patch) {
      if (nextFuel.lastEdited === 'amount') {
        nextFuel.volumeLitres = Number((nextFuel.totalAmount / rate).toFixed(2));
      } else {
        nextFuel.totalAmount = Number((nextFuel.volumeLitres * rate).toFixed(2));
      }
    } else if ('volumeLitres' in patch) {
      nextFuel.lastEdited = 'volume';
      nextFuel.totalAmount = Number((Number(patch.volumeLitres || 0) * rate).toFixed(2));
    } else if ('totalAmount' in patch) {
      nextFuel.lastEdited = 'amount';
      nextFuel.volumeLitres = Number((Number(patch.totalAmount || 0) / rate).toFixed(2));
    }

    onChange({ ...bill, fuel: nextFuel });
  };

  const updateElectricity = (patch: Partial<BillData['electricity']>) => {
    onChange({ ...bill, electricity: { ...bill.electricity, ...patch } });
  };

  const updateWater = (patch: Partial<BillData['water']>) => {
    onChange({ ...bill, water: { ...bill.water, ...patch } });
  };

  const updatePayment = (patch: Partial<BillData['payment']>) => {
    onChange({ ...bill, payment: { ...bill.payment, ...patch } });
  };

  const updateLineItem = (id: string, patch: Partial<LineItem>) => {
    onChange({
      ...bill,
      lineItems: bill.lineItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const addLineItem = () => {
    const defaultUnit =
      bill.category === 'electricity'
        ? 'kWh'
        : bill.category === 'water'
          ? 'KL'
          : '';
    const defaultSac =
      bill.category === 'electricity'
        ? '2716'
        : bill.category === 'water'
          ? '2201'
          : '998413';
    onChange({
      ...bill,
      lineItems: [
        ...bill.lineItems,
        {
          id: `li_${Date.now()}`,
          description: '',
          hsnSac: defaultSac,
          quantity: 1,
          unit: defaultUnit,
          rate: 0,
        },
      ],
    });
  };

  const removeLineItem = (id: string) => {
    onChange({
      ...bill,
      lineItems: bill.lineItems.filter((item) => item.id !== id),
    });
  };

  const renderSectionHeader = (key: SectionKey, title: string, summary?: string) => {
    const isOpen = openSections[key];
    return (
      <button
        type="button"
        onClick={() => toggleSection(key)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="min-w-0">
          <div className="text-[13px] font-semibold text-slate-900">{title}</div>
          {!isOpen && summary && (
            <div className="text-[11.5px] text-slate-500 truncate mt-0.5">{summary}</div>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>
    );
  };

  return (
    <div className="divide-y divide-slate-200 bg-white">
      {/* DEFAULT VALUES BAR */}
      <div className="px-4 py-3 bg-slate-50/80 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-slate-900">Default Values</div>
            <div className="text-[11px] text-slate-500">
              {hasSavedDefault
                ? 'Saved for this bill type — loaded automatically next time.'
                : 'Save current values so you only change a few fields each time.'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onSaveAsDefault}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[12px] font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            Save as Default
          </button>
          {hasSavedDefault && (
            <>
              <button
                type="button"
                onClick={onApplyDefault}
                className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[12px] font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Load Default
              </button>
              <button
                type="button"
                onClick={onClearDefault}
                className="px-2.5 py-1.5 text-[12px] font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* 1. PLAN ITEMS & PRICING (TOP OF PAGE) */}
      <div>
        {renderSectionHeader(
          'items',
          bill.category === 'fuel'
            ? 'Fuel Type & Pricing'
            : 'Plan Items & Pricing',
          bill.category === 'fuel'
            ? `${bill.fuel.fuelType} · ₹${formatINR(totals.grandTotal)}`
            : `${bill.lineItems.length} ${bill.lineItems.length === 1 ? 'item' : 'items'} · ₹${formatINR(totals.lineItemsSubtotal)}`
        )}
        {openSections.items && (
          <div className="px-4 pb-4 space-y-3">
            {bill.category === 'fuel' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Fuel Type</label>
                    <select
                      value={bill.fuel.fuelType}
                      onChange={(e) => updateFuel({ fuelType: e.target.value })}
                      className={inputClass}
                    >
                      <option value="Petrol (MS)">Petrol (MS)</option>
                      <option value="Diesel (HSD)">Diesel (HSD)</option>
                      <option value="XP95 / Speed Petrol">XP95 / Speed Petrol</option>
                      <option value="CNG">CNG (kg)</option>
                      <option value="Power / Turbo">Power / Turbo</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Vehicle Reg. No.</label>
                    <input
                      type="text"
                      value={bill.fuel.vehicleNumber}
                      onChange={(e) =>
                        updateFuel({ vehicleNumber: e.target.value.toUpperCase() })
                      }
                      className={`${inputClass} font-mono uppercase`}
                      placeholder="HR 26 DK 4821"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 bg-slate-50 border border-slate-200 rounded-md p-3">
                  <div>
                    <label className={labelClass}>Rate (₹/L)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bill.fuel.ratePerLitre}
                      onChange={(e) => updateFuel({ ratePerLitre: Number(e.target.value) })}
                      className={`${inputClass} font-mono tabular-nums px-2`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Volume (L)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={bill.fuel.volumeLitres}
                      onChange={(e) => updateFuel({ volumeLitres: Number(e.target.value) })}
                      className={`${inputClass} font-mono tabular-nums px-2`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Total (₹)</label>
                    <input
                      type="number"
                      step="1"
                      value={bill.fuel.totalAmount}
                      onChange={(e) => updateFuel({ totalAmount: Number(e.target.value) })}
                      className={`${inputClass} font-mono font-semibold tabular-nums px-2`}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                {bill.lineItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 border border-slate-200 rounded-md bg-slate-50/70 space-y-2.5"
                  >
                    <div className="flex items-start gap-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateLineItem(item.id, { description: e.target.value })}
                        className={`${inputClass} flex-1`}
                        placeholder="Plan or item name (e.g. 2GB/Day 84 Days Plan)"
                      />
                      {bill.lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLineItem(item.id)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10.5px] text-slate-500">Qty / Units</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(item.id, { quantity: Number(e.target.value) })
                          }
                          className={`${inputClass} font-mono tabular-nums px-2 py-1.5`}
                        />
                      </div>
                      <div>
                        <label className="text-[10.5px] text-slate-500">Rate (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => updateLineItem(item.id, { rate: Number(e.target.value) })}
                          className={`${inputClass} font-mono tabular-nums px-2 py-1.5`}
                        />
                      </div>
                      <div>
                        <label className="text-[10.5px] text-slate-500">Amount (₹)</label>
                        <div className="px-2 py-1.5 text-[12.5px] font-mono font-semibold text-slate-900 bg-white border border-slate-200 rounded-md tabular-nums">
                          {formatINR(item.quantity * item.rate)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addLineItem}
                  className="w-full py-2 px-3 border border-dashed border-slate-300 rounded-md text-[12.5px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-700 hover:bg-blue-50/40 inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Plan / Item
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* 2. BILL BASICS, PAYMENT MODE & LAYOUT */}
      <div>
        {renderSectionHeader(
          'basics',
          'Bill Details & Payment Mode',
          `${bill.invoiceNumber || 'No number'} · ${bill.payment.paymentMode} · ${bill.templateStyle}`
        )}
        {openSections.basics && (
          <div className="px-4 pb-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11.5px] font-medium text-slate-600">
                    Invoice / Receipt Number
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const prefix =
                        bill.category === 'fuel'
                          ? 'RCPT'
                          : bill.category === 'recharge'
                            ? 'INV'
                            : bill.category === 'electricity'
                              ? 'EB'
                              : 'WTR';
                      onChange({ ...bill, invoiceNumber: generateBillRef(prefix) });
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-blue-700 hover:underline"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Auto
                  </button>
                </div>
                <input
                  type="text"
                  value={bill.invoiceNumber}
                  onChange={(e) => onChange({ ...bill, invoiceNumber: e.target.value })}
                  className={`${inputClass} font-mono`}
                  placeholder="Leave blank or enter number"
                />
              </div>

              <div>
                <label className={labelClass}>Bill Date</label>
                <input
                  type="date"
                  value={bill.invoiceDate}
                  onChange={(e) => onChange({ ...bill, invoiceDate: e.target.value })}
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              {(bill.category === 'electricity' || bill.category === 'water') && (
                <div>
                  <label className={labelClass}>Due Date</label>
                  <input
                    type="date"
                    value={bill.dueDate}
                    onChange={(e) => onChange({ ...bill, dueDate: e.target.value })}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              )}

              {bill.category === 'fuel' && (
                <div>
                  <label className={labelClass}>Time</label>
                  <input
                    type="text"
                    value={bill.fuel.receiptTime}
                    onChange={(e) => updateFuel({ receiptTime: e.target.value })}
                    className={`${inputClass} font-mono`}
                    placeholder="09:14"
                  />
                </div>
              )}
            </div>

            {/* Dedicated Payment Mode: Cash or Online */}
            <div>
              <span className={labelClass}>Payment Mode</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['Cash', 'Online'] as PaymentModeType[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updatePayment({ paymentMode: mode })}
                    className={`py-2 text-[13px] font-semibold rounded-md transition-colors ${
                      bill.payment.paymentMode === mode
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={labelClass}>Layout Style</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'modern', label: 'Modern A4' },
                    { id: 'classic', label: 'Classic A4' },
                    { id: 'thermal', label: 'Thermal 80mm' },
                  ] as Array<{ id: TemplateStyle; label: string }>
                ).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onChange({ ...bill, templateStyle: tpl.id })}
                    className={`px-2 py-1.5 text-[11.5px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      bill.templateStyle === tpl.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={labelClass}>Accent Color</span>
              <div className="flex items-center gap-2 flex-wrap">
                {ACCENT_SWATCHES.map((sw) => {
                  const active = bill.provider.accentColor.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      title={sw.label}
                      onClick={() => updateProvider({ accentColor: sw.hex })}
                      style={{ backgroundColor: sw.hex }}
                      className={`w-6 h-6 rounded-full transition-transform ${
                        active ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
                      }`}
                      aria-label={sw.label}
                    />
                  );
                })}
                <label
                  className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-600 cursor-pointer ml-1"
                  title="Pick custom color"
                >
                  <input
                    type="color"
                    value={bill.provider.accentColor}
                    onChange={(e) => updateProvider({ accentColor: e.target.value })}
                    className="w-6 h-6 rounded border border-slate-300 cursor-pointer p-0 bg-transparent"
                  />
                  <span className="font-mono text-[11px]">{bill.provider.accentColor}</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. CUSTOMER DETAILS */}
      <div>
        {renderSectionHeader(
          'customer',
          'Customer Details',
          [bill.customer.name, bill.customer.phone].filter(Boolean).join(' · ') || 'Empty'
        )}
        {openSections.customer && (
          <div className="px-4 pb-4 space-y-3">
            <div>
              <label className={labelClass}>Customer Name</label>
              <input
                type="text"
                value={bill.customer.name}
                onChange={(e) => updateCustomer({ name: e.target.value })}
                className={inputClass}
                placeholder="Enter customer name"
              />
            </div>

            <div>
              <label className={labelClass}>Customer Number</label>
              <input
                type="text"
                value={bill.customer.phone}
                onChange={(e) => updateCustomer({ phone: e.target.value })}
                className={`${inputClass} font-mono tabular-nums`}
                placeholder="Mobile or phone number"
              />
            </div>

            <div>
              <label className={labelClass}>Customer Address</label>
              <input
                type="text"
                value={bill.customer.address}
                onChange={(e) => updateCustomer({ address: e.target.value })}
                className={inputClass}
                placeholder="House no., street, locality"
              />
            </div>

            <div>
              <label className={labelClass}>City, State &amp; PIN (optional)</label>
              <input
                type="text"
                value={bill.customer.cityStatePin}
                onChange={(e) => updateCustomer({ cityStatePin: e.target.value })}
                className={inputClass}
                placeholder="Leave empty to hide automatically"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. SHOP / HEADER DETAILS */}
      <div>
        {renderSectionHeader(
          'shop',
          'Header Info (Shop)',
          [bill.provider.name || bill.provider.legalName, bill.provider.phone]
            .filter(Boolean)
            .join(' · ') || 'Shown in header — hidden if empty'
        )}
        {openSections.shop && (
          <div className="px-4 pb-4 space-y-3">
            <p className="text-[11px] text-slate-500">
              Appears directly at the top-left of the bill without a heading label.
            </p>
            <div>
              <label className={labelClass}>Shop Name</label>
              <input
                type="text"
                value={bill.provider.name}
                onChange={(e) => updateProvider({ name: e.target.value })}
                className={inputClass}
                placeholder="Leave empty to hide"
              />
            </div>

            <div>
              <label className={labelClass}>Shop Number</label>
              <input
                type="text"
                value={bill.provider.phone}
                onChange={(e) => updateProvider({ phone: e.target.value })}
                className={`${inputClass} font-mono tabular-nums`}
                placeholder="Shop phone number"
              />
            </div>

            <div>
              <label className={labelClass}>Shop Address</label>
              <input
                type="text"
                value={bill.provider.address}
                onChange={(e) => updateProvider({ address: e.target.value })}
                className={inputClass}
                placeholder="Shop address"
              />
            </div>

            <div>
              <label className={labelClass}>City, State &amp; PIN (optional)</label>
              <input
                type="text"
                value={bill.provider.cityStatePin}
                onChange={(e) => updateProvider({ cityStatePin: e.target.value })}
                className={inputClass}
                placeholder="Leave empty to hide automatically"
              />
            </div>

            <div>
              <label className={labelClass}>GSTIN (optional)</label>
              <input
                type="text"
                value={bill.provider.gstin}
                onChange={(e) => updateProvider({ gstin: e.target.value.toUpperCase() })}
                className={`${inputClass} font-mono`}
                placeholder="Optional"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. MORE OPTIONS (Tax, Readings, Notes, QR/Barcode) */}
      <div>
        {renderSectionHeader(
          'more',
          bill.category === 'electricity'
            ? 'Meter Readings, Charges & Notes'
            : bill.category === 'water'
              ? 'Water Meter, Sewerage & Notes'
              : bill.category === 'fuel'
                ? 'Pump Details, Codes & Notes'
                : 'GST Tax, Refs, QR & Notes',
          'Optional settings'
        )}
        {openSections.more && (
          <div className="px-4 pb-5 space-y-3">
            {bill.category === 'recharge' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>GST Rate (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={28}
                      value={bill.recharge.taxRate}
                      onChange={(e) => updateRecharge({ taxRate: Number(e.target.value) })}
                      className={`${inputClass} font-mono tabular-nums`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Tax Calculation</label>
                    <select
                      value={bill.recharge.taxMode}
                      onChange={(e) =>
                        updateRecharge({ taxMode: e.target.value as 'inclusive' | 'exclusive' })
                      }
                      className={inputClass}
                    >
                      <option value="inclusive">GST Inclusive</option>
                      <option value="exclusive">GST Exclusive (+Tax)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>GST Split</label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateRecharge({ gstSplit: 'cgst_sgst' })}
                      className={`py-1.5 text-[11.5px] font-medium rounded-md ${
                        bill.recharge.gstSplit === 'cgst_sgst'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      CGST + SGST
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRecharge({ gstSplit: 'igst' })}
                      className={`py-1.5 text-[11.5px] font-medium rounded-md ${
                        bill.recharge.gstSplit === 'igst'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      IGST
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Validity (optional)</label>
                    <input
                      type="text"
                      value={bill.recharge.validity}
                      onChange={(e) => updateRecharge({ validity: e.target.value })}
                      className={inputClass}
                      placeholder="e.g. 84 Days"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Transaction ID (optional)</label>
                    <input
                      type="text"
                      value={bill.recharge.transactionId}
                      onChange={(e) => updateRecharge({ transactionId: e.target.value })}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>
              </>
            )}

            {bill.category === 'fuel' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Pump No.</label>
                  <input
                    type="text"
                    value={bill.fuel.pumpNumber}
                    onChange={(e) => updateFuel({ pumpNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nozzle No.</label>
                  <input
                    type="text"
                    value={bill.fuel.nozzleNumber}
                    onChange={(e) => updateFuel({ nozzleNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Density</label>
                  <input
                    type="text"
                    value={bill.fuel.density}
                    onChange={(e) => updateFuel({ density: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Dealer Code</label>
                  <input
                    type="text"
                    value={bill.fuel.dealerCode}
                    onChange={(e) => updateFuel({ dealerCode: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>CST / VAT No.</label>
                  <input
                    type="text"
                    value={bill.fuel.cstVatNo}
                    onChange={(e) => updateFuel({ cstVatNo: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Txn ID</label>
                  <input
                    type="text"
                    value={bill.fuel.txnId}
                    onChange={(e) => updateFuel({ txnId: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>
            )}

            {bill.category === 'electricity' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Consumer / CA No.</label>
                  <input
                    type="text"
                    value={bill.customer.accountNumber}
                    onChange={(e) => updateCustomer({ accountNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Meter Number</label>
                  <input
                    type="text"
                    value={bill.electricity.meterNumber}
                    onChange={(e) => updateElectricity({ meterNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Prev Reading</label>
                  <input
                    type="number"
                    value={bill.electricity.previousReading}
                    onChange={(e) =>
                      updateElectricity({ previousReading: Number(e.target.value) })
                    }
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Curr Reading</label>
                  <input
                    type="number"
                    value={bill.electricity.currentReading}
                    onChange={(e) =>
                      updateElectricity({ currentReading: Number(e.target.value) })
                    }
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Billing Month</label>
                  <input
                    type="text"
                    value={bill.electricity.billingMonth}
                    onChange={(e) => updateElectricity({ billingMonth: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fixed Charges (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.electricity.fixedCharges}
                    onChange={(e) => updateElectricity({ fixedCharges: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>FAC / Fuel Adj. (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.electricity.facCharges}
                    onChange={(e) => updateElectricity({ facCharges: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Electricity Duty (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.electricity.electricityDuty}
                    onChange={(e) => updateElectricity({ electricityDuty: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Subsidy (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.electricity.subsidyRebate}
                    onChange={(e) => updateElectricity({ subsidyRebate: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Late Fee (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.electricity.latePaymentFee}
                    onChange={(e) => updateElectricity({ latePaymentFee: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>
            )}

            {bill.category === 'water' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Consumer / K.No.</label>
                  <input
                    type="text"
                    value={bill.customer.accountNumber}
                    onChange={(e) => updateCustomer({ accountNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Meter Number</label>
                  <input
                    type="text"
                    value={bill.water.meterNumber}
                    onChange={(e) => updateWater({ meterNumber: e.target.value })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Prev (KL)</label>
                  <input
                    type="number"
                    value={bill.water.previousReading}
                    onChange={(e) => updateWater({ previousReading: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Curr (KL)</label>
                  <input
                    type="number"
                    value={bill.water.currentReading}
                    onChange={(e) => updateWater({ currentReading: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Sewerage (%)</label>
                  <input
                    type="number"
                    value={bill.water.seweragePercent}
                    onChange={(e) =>
                      updateWater({ seweragePercent: Number(e.target.value), useSeweragePercent: true })
                    }
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Service Charge (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.water.serviceCharge}
                    onChange={(e) => updateWater({ serviceCharge: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Meter Maint. (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.water.meterMaintenance}
                    onChange={(e) => updateWater({ meterMaintenance: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Subsidy (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={bill.water.subsidyRebate}
                    onChange={(e) => updateWater({ subsidyRebate: Number(e.target.value) })}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2 text-[12.5px]">
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bill.payment.showAmountInWords}
                  onChange={(e) => updatePayment({ showAmountInWords: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Amount in Words
              </label>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bill.payment.showQrCode}
                  onChange={(e) => updatePayment({ showQrCode: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Show QR Code
              </label>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bill.payment.showBarcode}
                  onChange={(e) => updatePayment({ showBarcode: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Show Barcode
              </label>
            </div>

            {bill.payment.showQrCode && (
              <div>
                <label className={labelClass}>UPI ID (for QR Code)</label>
                <input
                  type="text"
                  value={bill.payment.upiId}
                  onChange={(e) => updatePayment({ upiId: e.target.value })}
                  className={`${inputClass} font-mono`}
                  placeholder="shop@upi"
                />
              </div>
            )}

            <div>
              <label className={labelClass}>Payment Reference (optional)</label>
              <input
                type="text"
                value={bill.payment.paymentRef}
                onChange={(e) => updatePayment({ paymentRef: e.target.value })}
                className={`${inputClass} font-mono`}
                placeholder="Optional UPI / txn ref"
              />
            </div>

            <div>
              <label className={labelClass}>Footer Note (optional)</label>
              <input
                type="text"
                value={bill.payment.notes}
                onChange={(e) => updatePayment({ notes: e.target.value })}
                className={inputClass}
                placeholder="e.g. Thank you!"
              />
            </div>

            <div>
              <label className={labelClass}>Terms (optional)</label>
              <input
                type="text"
                value={bill.payment.terms}
                onChange={(e) => updatePayment({ terms: e.target.value })}
                className={inputClass}
                placeholder="e.g. Computer-generated invoice."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
