import type { BillData } from '../types/bill';
import { CATEGORY_LABELS } from '../data/presets';

export function formatINR(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatDateDisplay(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Number(m) - 1;
  if (monthIdx < 0 || monthIdx > 11) return iso;
  return `${d} ${months[monthIdx]} ${y}`;
}

export interface CalculatedTotals {
  lineItemsSubtotal: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  consumptionUnits: number;
  sewerageCharge: number;
  grossBeforeSubsidy: number;
  subsidy: number;
  grandTotal: number;
  payableAfterDue: number;
  roundOff: number;
}

export function calculateBillTotals(bill: BillData): CalculatedTotals {
  const lineItemsSubtotal = bill.lineItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    0
  );

  if (bill.category === 'recharge') {
    const rate = Math.max(0, Number(bill.recharge.taxRate) || 0);
    let taxableValue = lineItemsSubtotal;
    let totalTax = 0;
    let grandTotal = lineItemsSubtotal;

    if (bill.recharge.taxMode === 'inclusive') {
      taxableValue = rate > 0 ? lineItemsSubtotal / (1 + rate / 100) : lineItemsSubtotal;
      totalTax = lineItemsSubtotal - taxableValue;
      grandTotal = lineItemsSubtotal;
    } else {
      taxableValue = lineItemsSubtotal;
      totalTax = (lineItemsSubtotal * rate) / 100;
      grandTotal = taxableValue + totalTax;
    }

    const cgst = bill.recharge.gstSplit === 'cgst_sgst' ? totalTax / 2 : 0;
    const sgst = bill.recharge.gstSplit === 'cgst_sgst' ? totalTax / 2 : 0;
    const igst = bill.recharge.gstSplit === 'igst' ? totalTax : 0;

    return {
      lineItemsSubtotal,
      taxableValue,
      cgst,
      sgst,
      igst,
      totalTax,
      consumptionUnits: 0,
      sewerageCharge: 0,
      grossBeforeSubsidy: grandTotal,
      subsidy: 0,
      grandTotal,
      payableAfterDue: grandTotal,
      roundOff: 0,
    };
  }

  if (bill.category === 'fuel') {
    const total = Math.max(0, Number(bill.fuel.totalAmount) || 0);
    return {
      lineItemsSubtotal: total,
      taxableValue: total,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalTax: 0,
      consumptionUnits: Math.max(0, Number(bill.fuel.volumeLitres) || 0),
      sewerageCharge: 0,
      grossBeforeSubsidy: total,
      subsidy: 0,
      grandTotal: total,
      payableAfterDue: total,
      roundOff: 0,
    };
  }

  if (bill.category === 'electricity') {
    const e = bill.electricity;
    const diff = Math.max(0, (Number(e.currentReading) || 0) - (Number(e.previousReading) || 0));
    const mf = Math.max(1, Number(e.multiplyingFactor) || 1);
    const consumptionUnits = diff * mf;
    const grossBeforeSubsidy =
      lineItemsSubtotal +
      (Number(e.fixedCharges) || 0) +
      (Number(e.wheelingCharges) || 0) +
      (Number(e.facCharges) || 0) +
      (Number(e.electricityDuty) || 0) +
      (Number(e.meterRent) || 0) +
      (Number(e.arrears) || 0);
    const subsidy = Number(e.subsidyRebate) || 0;
    const rawNet = Math.max(0, grossBeforeSubsidy - subsidy);
    const grandTotal = Math.round(rawNet);
    const roundOff = grandTotal - rawNet;
    const payableAfterDue = grandTotal + Math.max(0, Number(e.latePaymentFee) || 0);

    return {
      lineItemsSubtotal,
      taxableValue: lineItemsSubtotal,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalTax: 0,
      consumptionUnits,
      sewerageCharge: 0,
      grossBeforeSubsidy,
      subsidy,
      grandTotal,
      payableAfterDue,
      roundOff,
    };
  }

  const w = bill.water;
  const consumptionUnits = Math.max(0, (Number(w.currentReading) || 0) - (Number(w.previousReading) || 0));
  const sewerageCharge = w.useSeweragePercent
    ? (lineItemsSubtotal * (Number(w.seweragePercent) || 0)) / 100
    : Number(w.sewerageFixed) || 0;
  const grossBeforeSubsidy =
    lineItemsSubtotal +
    sewerageCharge +
    (Number(w.serviceCharge) || 0) +
    (Number(w.meterMaintenance) || 0) +
    (Number(w.arrears) || 0);
  const subsidy = Number(w.subsidyRebate) || 0;
  const rawNet = Math.max(0, grossBeforeSubsidy - subsidy);
  const grandTotal = Math.round(rawNet);
  const roundOff = grandTotal - rawNet;
  const payableAfterDue = grandTotal + Math.max(0, Number(w.latePaymentFee) || 0);

  return {
    lineItemsSubtotal,
    taxableValue: lineItemsSubtotal,
    cgst: 0,
    sgst: 0,
    igst: 0,
    totalTax: 0,
    consumptionUnits,
    sewerageCharge,
    grossBeforeSubsidy,
    subsidy,
    grandTotal,
    payableAfterDue,
    roundOff,
  };
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o > 0 ? `${TENS[t]} ${ONES[o]}` : TENS[t];
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h > 0 && rem > 0) return `${ONES[h]} Hundred ${twoDigitsToWords(rem)}`;
  if (h > 0) return `${ONES[h]} Hundred`;
  return twoDigitsToWords(rem);
}

export function numberToIndianWords(amount: number): string {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const rupees = Math.floor(safe);
  const paise = Math.round((safe - rupees) * 100);

  const convertInt = (n: number): string => {
    if (n === 0) return 'Zero';
    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const rest = n % 1000;

    const parts: string[] = [];
    if (crore > 0) parts.push(`${convertInt(crore)} Crore`);
    if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    if (rest > 0) parts.push(threeDigitsToWords(rest));
    return parts.join(' ').trim();
  };

  let result = `Rupees ${convertInt(rupees)}`;
  if (paise > 0) {
    result += ` and ${twoDigitsToWords(paise)} Paise`;
  }
  return `${result} Only`;
}

export function formatWhatsAppMessage(bill: BillData): string {
  const totals = calculateBillTotals(bill);
  const catLabel = CATEGORY_LABELS[bill.category];
  const shopTitle = bill.provider.name.trim() || bill.provider.legalName.trim();
  const lines: string[] = [
    shopTitle ? `*${shopTitle} — ${catLabel}*` : `*${catLabel}*`,
  ];

  if (bill.invoiceNumber.trim()) lines.push(`Invoice / Receipt No: ${bill.invoiceNumber.trim()}`);
  if (bill.invoiceDate) lines.push(`Bill Date: ${formatDateDisplay(bill.invoiceDate)}`);
  if (bill.customer.name.trim()) lines.push(`Customer: ${bill.customer.name.trim()}`);
  if (bill.customer.phone.trim()) lines.push(`Number: ${bill.customer.phone.trim()}`);

  if (bill.category === 'recharge') {
    lines.push(`Type: ${bill.recharge.serviceType}`);
    bill.lineItems.forEach((item) => {
      if (item.description.trim()) {
        lines.push(`${item.description.trim()} — ${bill.currencySymbol}${formatINR(item.quantity * item.rate)}`);
      }
    });
  } else if (bill.category === 'fuel') {
    if (bill.fuel.vehicleNumber.trim()) lines.push(`Vehicle: ${bill.fuel.vehicleNumber.trim()}`);
    lines.push(
      `Fuel: ${bill.fuel.fuelType} · ${bill.fuel.volumeLitres.toFixed(2)} L @ ${bill.currencySymbol}${formatINR(bill.fuel.ratePerLitre)}/L`
    );
  } else if (bill.category === 'electricity') {
    if (bill.customer.accountNumber.trim()) lines.push(`Consumer No: ${bill.customer.accountNumber.trim()}`);
    if (bill.electricity.billingMonth.trim()) lines.push(`Billing Month: ${bill.electricity.billingMonth.trim()}`);
    if (totals.consumptionUnits > 0) lines.push(`Units: ${totals.consumptionUnits} kWh`);
    if (bill.dueDate) lines.push(`Due Date: ${formatDateDisplay(bill.dueDate)}`);
  } else if (bill.category === 'water') {
    if (bill.customer.accountNumber.trim()) lines.push(`Consumer No: ${bill.customer.accountNumber.trim()}`);
    if (bill.water.billingPeriod.trim()) lines.push(`Billing Period: ${bill.water.billingPeriod.trim()}`);
    if (totals.consumptionUnits > 0) lines.push(`Usage: ${totals.consumptionUnits} KL`);
    if (bill.dueDate) lines.push(`Due Date: ${formatDateDisplay(bill.dueDate)}`);
  }

  lines.push(`*Total Amount: ${bill.currencySymbol}${formatINR(totals.grandTotal)}*`);
  lines.push(`Payment Mode: ${bill.payment.paymentMode}`);
  if (bill.payment.notes.trim()) {
    lines.push('', bill.payment.notes.trim());
  }

  return lines.join('\n');
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'BillCraft_Invoice';
}

export function generateBillRef(prefix: string): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `${prefix}-${num}`;
}

export function hasShopDetails(bill: BillData): boolean {
  const p = bill.provider;
  return Boolean(
    p.name.trim() ||
      p.legalName.trim() ||
      p.address.trim() ||
      p.cityStatePin.trim() ||
      p.phone.trim() ||
      p.gstin.trim()
  );
}

export function hasCustomerDetails(bill: BillData): boolean {
  const c = bill.customer;
  return Boolean(
    c.name.trim() ||
      c.address.trim() ||
      c.cityStatePin.trim() ||
      c.phone.trim() ||
      c.gstin.trim()
  );
}
