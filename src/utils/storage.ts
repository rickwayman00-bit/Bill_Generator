import type { BillCategory, BillData, SavedDraft } from '../types/bill';
import { calculateBillTotals } from './formatters';

const DRAFTS_KEY = 'billcraft_india_drafts_v2';
const ACTIVE_KEY = 'billcraft_india_active_v5';
const DEFAULTS_KEY = 'billcraft_india_defaults_v1';

export type CategoryDefaultsMap = Partial<Record<BillCategory, BillData>>;

export function loadDrafts(): SavedDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDraft(bill: BillData, customName?: string): SavedDraft[] {
  const drafts = loadDrafts();
  const totals = calculateBillTotals(bill);
  const draft: SavedDraft = {
    id: bill.id,
    name: (customName ?? bill.title).trim() || bill.invoiceNumber || bill.customer.name || 'Untitled Bill',
    category: bill.category,
    invoiceNumber: bill.invoiceNumber,
    totalAmount: totals.grandTotal,
    updatedAt: new Date().toISOString(),
    data: {
      ...bill,
      title: (customName ?? bill.title).trim() || bill.title,
      updatedAt: new Date().toISOString(),
    },
  };
  const existingIdx = drafts.findIndex((d) => d.id === bill.id);
  const updated =
    existingIdx >= 0
      ? [draft, ...drafts.filter((_, i) => i !== existingIdx)]
      : [draft, ...drafts];
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(updated.slice(0, 40)));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function deleteDraft(id: string): SavedDraft[] {
  const updated = loadDrafts().filter((d) => d.id !== id);
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function saveActiveBill(bill: BillData): void {
  try {
    localStorage.setItem(ACTIVE_KEY, JSON.stringify(bill));
  } catch {
    // ignore
  }
}

export function loadActiveBill(): BillData | null {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.category &&
      parsed.provider &&
      parsed.customer &&
      parsed.payment &&
      (parsed.payment.paymentMode === 'Cash' || parsed.payment.paymentMode === 'Online')
    ) {
      return parsed as BillData;
    }
    return null;
  } catch {
    return null;
  }
}

function loadAllDefaults(): CategoryDefaultsMap {
  try {
    const raw = localStorage.getItem(DEFAULTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as CategoryDefaultsMap) : {};
  } catch {
    return {};
  }
}

export function loadCategoryDefaults(category: BillCategory): BillData | null {
  const all = loadAllDefaults();
  const saved = all[category];
  if (saved && saved.category === category && saved.provider && saved.customer) {
    return saved;
  }
  return null;
}

export function saveCategoryDefaults(bill: BillData): void {
  try {
    const all = loadAllDefaults();
    all[bill.category] = {
      ...bill,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(DEFAULTS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function clearCategoryDefaults(category: BillCategory): void {
  try {
    const all = loadAllDefaults();
    delete all[category];
    localStorage.setItem(DEFAULTS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function hasCategoryDefaults(category: BillCategory): boolean {
  return loadCategoryDefaults(category) !== null;
}

export function instantiateFromDefaults(saved: BillData): BillData {
  return {
    ...saved,
    id: `bill_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    provider: { ...saved.provider },
    customer: { ...saved.customer },
    lineItems: saved.lineItems.map((i) => ({ ...i })),
    recharge: { ...saved.recharge },
    fuel: { ...saved.fuel },
    electricity: { ...saved.electricity },
    water: { ...saved.water },
    payment: { ...saved.payment },
    updatedAt: new Date().toISOString(),
  };
}
