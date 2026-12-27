import type { BillData } from '../../types/bill';
import {
  calculateBillTotals,
  formatDateDisplay,
  formatINR,
  hasCustomerDetails,
  hasShopDetails,
  numberToIndianWords,
} from '../../utils/formatters';
import { BarcodeSvg, QrCodeSvg } from '../SvgCodes';

export function WaterTemplate({ bill }: { bill: BillData }) {
  const w = bill.water;
  const totals = calculateBillTotals(bill);
  const accent = bill.provider.accentColor || '#0f766e';
  const cur = bill.currencySymbol || '₹';
  const showShop = hasShopDetails(bill);
  const showCustomer = hasCustomerDetails(bill);
  const shopName = bill.provider.name.trim() || bill.provider.legalName.trim();

  // ---- THERMAL 80MM WATER RECEIPT ----
  if (bill.templateStyle === 'thermal') {
    return (
      <div className="w-[332px] bg-[#ffffff] text-[#0f172a] font-mono px-5 py-6 text-[11px] leading-snug">
        <div className="text-center border-b border-dashed border-[#64748b] pb-3">
          <div className="text-[13.5px] font-bold tracking-wider">WATER BILL</div>
          {shopName && <div className="text-[12px] font-bold mt-1">{shopName}</div>}
          {bill.provider.address.trim() && (
            <div className="text-[10.5px] text-[#334155] mt-0.5">{bill.provider.address.trim()}</div>
          )}
          {bill.provider.cityStatePin.trim() && (
            <div className="text-[10.5px] text-[#334155]">{bill.provider.cityStatePin.trim()}</div>
          )}
          {bill.provider.phone.trim() && (
            <div className="text-[10px] text-[#475569]">Ph: {bill.provider.phone.trim()}</div>
          )}
        </div>

        <div className="py-2 border-b border-dashed border-[#64748b] space-y-1 tabular-nums">
          {bill.invoiceNumber.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Bill No</span>
              <span className="font-semibold">{bill.invoiceNumber.trim()}</span>
            </div>
          )}
          {bill.invoiceDate && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Bill Date</span>
              <span>{formatDateDisplay(bill.invoiceDate)}</span>
            </div>
          )}
          {bill.customer.accountNumber.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Consumer No</span>
              <span className="font-bold">{bill.customer.accountNumber.trim()}</span>
            </div>
          )}
          {bill.customer.name.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Customer</span>
              <span className="text-right break-words max-w-[175px]">{bill.customer.name.trim()}</span>
            </div>
          )}
          {bill.customer.phone.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Number</span>
              <span>{bill.customer.phone.trim()}</span>
            </div>
          )}
          {w.meterNumber.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Meter No</span>
              <span>{w.meterNumber.trim()}</span>
            </div>
          )}
        </div>

        <div className="py-2 border-b border-dashed border-[#64748b] space-y-1 tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#475569]">Prev / Curr (KL)</span>
            <span>
              {w.previousReading} / {w.currentReading}
            </span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Usage</span>
            <span>{totals.consumptionUnits} KL</span>
          </div>
        </div>

        <div className="py-2 border-b border-dashed border-[#64748b] space-y-1 tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#475569]">Water Charges</span>
            <span>{formatINR(totals.lineItemsSubtotal)}</span>
          </div>
          {totals.sewerageCharge > 0 && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Sewerage</span>
              <span>{formatINR(totals.sewerageCharge)}</span>
            </div>
          )}
          {w.serviceCharge > 0 && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Service Charge</span>
              <span>{formatINR(w.serviceCharge)}</span>
            </div>
          )}
          {w.subsidyRebate > 0 && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Subsidy</span>
              <span>-{formatINR(w.subsidyRebate)}</span>
            </div>
          )}
          <div className="flex justify-between text-[14px] font-bold pt-1.5 border-t border-dotted border-[#64748b]">
            <span>TOTAL</span>
            <span>
              {cur}
              {formatINR(totals.grandTotal)}
            </span>
          </div>
          {bill.dueDate && (
            <div className="flex justify-between text-[10.5px]">
              <span className="text-[#475569]">Due Date</span>
              <span className="font-bold">{formatDateDisplay(bill.dueDate)}</span>
            </div>
          )}
          <div className="flex justify-between text-[11px] pt-1">
            <span className="text-[#475569]">Payment Mode</span>
            <span className="font-bold">{bill.payment.paymentMode}</span>
          </div>
        </div>

        {bill.payment.showBarcode && (
          <div className="pt-2.5 flex flex-col items-center">
            <BarcodeSvg value={bill.customer.accountNumber || bill.invoiceNumber} height={28} width={180} />
          </div>
        )}
        {bill.payment.notes.trim() && (
          <div className="text-center text-[10px] text-[#475569] mt-2.5">{bill.payment.notes.trim()}</div>
        )}
      </div>
    );
  }

  // ---- CLASSIC / MODERN A4 WATER BILL ----
  const isClassic = bill.templateStyle === 'classic';

  return (
    <div
      className={`w-[794px] bg-[#ffffff] text-[#0f172a] ${
        isClassic ? 'font-serif p-9' : 'font-sans p-10'
      } text-[12px] leading-relaxed`}
    >
      {!isClassic && <div style={{ backgroundColor: accent }} className="h-2 -mt-10 mb-7 -mx-10" />}
      <div className={isClassic ? 'border-2 border-[#0f172a] p-6' : ''}>
        <div
          className={`flex items-start justify-between gap-5 pb-4 ${
            isClassic ? 'border-b-2 border-[#0f172a]' : 'border-b border-[#e2e8f0]'
          }`}
        >
          <div>
            <div style={{ color: isClassic ? '#0f172a' : accent }} className="text-[20px] font-bold uppercase">
              WATER BILL
            </div>
            {(w.billingPeriod.trim() || w.category.trim()) && (
              <div className="text-[12px] text-[#475569] mt-0.5">
                {[w.billingPeriod.trim(), w.category.trim()].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>

          <div className="text-right text-[12px] space-y-0.5 shrink-0">
            {bill.invoiceNumber.trim() && (
              <div>
                <span className="text-[#64748b]">Bill No: </span>
                <span className="font-mono font-semibold tabular-nums">{bill.invoiceNumber.trim()}</span>
              </div>
            )}
            {bill.invoiceDate && (
              <div>
                <span className="text-[#64748b]">Bill Date: </span>
                <span className="font-mono tabular-nums">{formatDateDisplay(bill.invoiceDate)}</span>
              </div>
            )}
            {bill.dueDate && (
              <div>
                <span className="text-[#64748b]">Due Date: </span>
                <span className="font-mono font-bold text-[#b91c1c] tabular-nums">
                  {formatDateDisplay(bill.dueDate)}
                </span>
              </div>
            )}
            <div>
              <span className="text-[#64748b]">Payment Mode: </span>
              <span className="font-semibold">{bill.payment.paymentMode}</span>
            </div>
          </div>
        </div>

        {(showShop || showCustomer) && (
          <div
            className={`grid ${
              showShop && showCustomer ? 'grid-cols-2' : 'grid-cols-1'
            } gap-8 py-4 border-b border-[#cbd5e1]`}
          >
            {showCustomer && (
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-1">
                  Customer Details
                </div>
                {bill.customer.name.trim() && (
                  <div className="text-[14px] font-bold text-[#0f172a]">{bill.customer.name.trim()}</div>
                )}
                {bill.customer.address.trim() && (
                  <div className="text-[12px] text-[#334155]">{bill.customer.address.trim()}</div>
                )}
                {bill.customer.cityStatePin.trim() && (
                  <div className="text-[12px] text-[#334155]">{bill.customer.cityStatePin.trim()}</div>
                )}
                {bill.customer.phone.trim() && (
                  <div className="text-[12px] text-[#334155] font-mono tabular-nums pt-0.5">
                    Phone: {bill.customer.phone.trim()}
                  </div>
                )}
                {bill.customer.accountNumber.trim() && (
                  <div className="text-[11.5px] text-[#475569] font-mono">
                    {bill.customer.accountLabel || 'Consumer No'}: {bill.customer.accountNumber.trim()}
                  </div>
                )}
              </div>
            )}

            {showShop && (
              <div className={`space-y-0.5 ${showCustomer && isClassic ? 'border-l border-[#cbd5e1] pl-6' : ''}`}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-1">
                  Office / Utility Details
                </div>
                {shopName && <div className="text-[14px] font-bold text-[#0f172a]">{shopName}</div>}
                {bill.provider.address.trim() && (
                  <div className="text-[12px] text-[#334155]">{bill.provider.address.trim()}</div>
                )}
                {bill.provider.cityStatePin.trim() && (
                  <div className="text-[12px] text-[#334155]">{bill.provider.cityStatePin.trim()}</div>
                )}
                {bill.provider.phone.trim() && (
                  <div className="text-[12px] text-[#334155] font-mono tabular-nums pt-0.5">
                    Phone: {bill.provider.phone.trim()}
                  </div>
                )}
                {bill.provider.gstin.trim() && (
                  <div className="text-[11.5px] text-[#475569] font-mono">
                    GSTIN: {bill.provider.gstin.trim()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div
          style={{
            backgroundColor: isClassic ? '#f1f5f9' : '#f0fdfa',
            borderColor: isClassic ? '#94a3b8' : '#99f6e4',
          }}
          className="mt-4 border rounded grid grid-cols-3 divide-x divide-[#cbd5e1] text-center"
        >
          <div className="py-2.5 px-3">
            <div className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">Usage (KL)</div>
            <div className="text-[16px] font-bold font-mono tabular-nums">{totals.consumptionUnits} KL</div>
          </div>
          <div className="py-2.5 px-3">
            <div className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">Net Payable</div>
            <div style={{ color: accent }} className="text-[18px] font-bold font-mono tabular-nums">
              {cur} {formatINR(totals.grandTotal)}
            </div>
          </div>
          <div className="py-2.5 px-3">
            <div className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">After Due Date</div>
            <div className="text-[16px] font-bold font-mono text-[#b91c1c] tabular-nums">
              {cur} {formatINR(totals.payableAfterDue)}
            </div>
          </div>
        </div>

        <div className="mt-4">
          <table className="w-full border-collapse border border-[#cbd5e1] text-[11.5px] tabular-nums">
            <thead>
              <tr className="bg-[#f1f5f9]">
                {w.meterNumber.trim() && (
                  <th className="py-1.5 px-2.5 border border-[#cbd5e1] text-left">Meter No.</th>
                )}
                <th className="py-1.5 px-2.5 border border-[#cbd5e1] text-right">Prev. (KL)</th>
                <th className="py-1.5 px-2.5 border border-[#cbd5e1] text-right">Curr. (KL)</th>
                <th className="py-1.5 px-2.5 border border-[#cbd5e1] text-right">Usage (KL)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {w.meterNumber.trim() && (
                  <td className="py-2 px-2.5 border border-[#cbd5e1] font-mono font-semibold">
                    {w.meterNumber.trim()}
                  </td>
                )}
                <td className="py-2 px-2.5 border border-[#cbd5e1] text-right font-mono">{w.previousReading}</td>
                <td className="py-2 px-2.5 border border-[#cbd5e1] text-right font-mono">{w.currentReading}</td>
                <td className="py-2 px-2.5 border border-[#cbd5e1] text-right font-mono font-bold">
                  {totals.consumptionUnits} KL
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid grid-cols-12 gap-5 items-start">
          <div className="col-span-7">
            <table className="w-full border-collapse border border-[#cbd5e1] text-[11.5px] tabular-nums">
              <thead>
                <tr
                  style={{
                    backgroundColor: isClassic ? '#e2e8f0' : accent,
                    color: isClassic ? '#0f172a' : '#ffffff',
                  }}
                >
                  <th className="py-2 px-2.5 text-left font-semibold">Plan / Charge Item</th>
                  <th className="py-2 px-2.5 text-right font-semibold w-16">KL</th>
                  <th className="py-2 px-2.5 text-right font-semibold w-20">Rate/KL</th>
                  <th className="py-2 px-2.5 text-right font-semibold w-24">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.lineItems.map((item) => (
                  <tr key={item.id} className="border-b border-[#e2e8f0]">
                    <td className="py-2 px-2.5">{item.description}</td>
                    <td className="py-2 px-2.5 text-right font-mono">{item.quantity}</td>
                    <td className="py-2 px-2.5 text-right font-mono">{formatINR(item.rate)}</td>
                    <td className="py-2 px-2.5 text-right font-mono font-semibold">
                      {formatINR(item.quantity * item.rate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {bill.payment.showAmountInWords && (
              <div className="mt-3 p-2.5 border border-[#e2e8f0] bg-[#f8fafc] rounded text-[11.5px]">
                <span className="text-[#64748b] uppercase text-[9.5px] font-bold tracking-wider block">
                  Amount in Words
                </span>
                <span className="font-semibold text-[#0f172a]">{numberToIndianWords(totals.grandTotal)}</span>
              </div>
            )}
          </div>

          <div className="col-span-5 border border-[#cbd5e1] rounded overflow-hidden divide-y divide-[#e2e8f0] text-[12px] tabular-nums">
            <div className="flex justify-between px-3 py-1.5">
              <span className="text-[#475569]">Water Charges</span>
              <span className="font-mono">{formatINR(totals.lineItemsSubtotal)}</span>
            </div>
            {totals.sewerageCharge > 0 && (
              <div className="flex justify-between px-3 py-1.5">
                <span className="text-[#475569]">
                  Sewerage{w.useSeweragePercent ? ` (${w.seweragePercent}%)` : ''}
                </span>
                <span className="font-mono">{formatINR(totals.sewerageCharge)}</span>
              </div>
            )}
            {w.serviceCharge > 0 && (
              <div className="flex justify-between px-3 py-1.5">
                <span className="text-[#475569]">Service Charge</span>
                <span className="font-mono">{formatINR(w.serviceCharge)}</span>
              </div>
            )}
            {w.meterMaintenance > 0 && (
              <div className="flex justify-between px-3 py-1.5">
                <span className="text-[#475569]">Meter Maintenance</span>
                <span className="font-mono">{formatINR(w.meterMaintenance)}</span>
              </div>
            )}
            {w.arrears > 0 && (
              <div className="flex justify-between px-3 py-1.5">
                <span className="text-[#475569]">Arrears</span>
                <span className="font-mono">{formatINR(w.arrears)}</span>
              </div>
            )}
            {w.subsidyRebate > 0 && (
              <div className="flex justify-between px-3 py-1.5 text-[#15803d]">
                <span>Subsidy</span>
                <span className="font-mono">-{formatINR(w.subsidyRebate)}</span>
              </div>
            )}
            <div
              style={{ backgroundColor: isClassic ? '#0f172a' : accent, color: '#ffffff' }}
              className="flex justify-between px-3 py-2.5 text-[14px] font-bold"
            >
              <span>Net Payable</span>
              <span className="font-mono">
                {cur} {formatINR(totals.grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {(bill.payment.showQrCode ||
          bill.payment.showBarcode ||
          bill.payment.notes.trim() ||
          bill.payment.terms.trim()) && (
          <div className="mt-6 pt-4 border-t border-[#cbd5e1] flex items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              {bill.payment.showQrCode && (
                <div className="border border-[#cbd5e1] p-1 rounded bg-[#ffffff] shrink-0">
                  <QrCodeSvg
                    value={`upi://pay?pa=${bill.payment.upiId || 'pay@upi'}&am=${totals.grandTotal.toFixed(2)}`}
                    size={64}
                  />
                </div>
              )}
              <div className="text-[11px] text-[#64748b] space-y-1">
                {bill.payment.notes.trim() && (
                  <div className="text-[#334155] font-medium">{bill.payment.notes.trim()}</div>
                )}
                {bill.payment.terms.trim() && <div>{bill.payment.terms.trim()}</div>}
              </div>
            </div>
            {bill.payment.showBarcode && (
              <BarcodeSvg value={bill.customer.accountNumber || bill.invoiceNumber} height={26} width={160} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
