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

export function FuelTemplate({ bill }: { bill: BillData }) {
  const f = bill.fuel;
  const totals = calculateBillTotals(bill);
  const accent = bill.provider.accentColor || '#c2410c';
  const cur = bill.currencySymbol || '₹';
  const showShop = hasShopDetails(bill);
  const showCustomer = hasCustomerDetails(bill);
  const shopName = bill.provider.name.trim() || bill.provider.legalName.trim();

  // ---- THERMAL 80MM RECEIPT ----
  if (bill.templateStyle === 'thermal') {
    return (
      <div className="w-[332px] bg-[#ffffff] text-[#0f172a] font-mono px-5 py-6 text-[11.5px] leading-snug">
        <div className="text-center pb-2.5 border-b border-dashed border-[#64748b]">
          <div className="text-[13.5px] font-bold tracking-wider">FUEL RECEIPT</div>
          {shopName && <div className="text-[12.5px] font-bold mt-1">{shopName}</div>}
          {bill.provider.address.trim() && (
            <div className="text-[10.5px] text-[#334155] mt-0.5">{bill.provider.address.trim()}</div>
          )}
          {bill.provider.cityStatePin.trim() && (
            <div className="text-[10.5px] text-[#334155]">{bill.provider.cityStatePin.trim()}</div>
          )}
          {bill.provider.phone.trim() && (
            <div className="text-[10.5px] text-[#334155] mt-0.5">Ph: {bill.provider.phone.trim()}</div>
          )}
          {bill.provider.gstin.trim() && (
            <div className="text-[10px] text-[#475569]">GSTIN: {bill.provider.gstin.trim()}</div>
          )}
        </div>

        <div className="py-2 border-b border-dashed border-[#64748b] text-[11px] space-y-1">
          {bill.invoiceNumber.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Receipt No</span>
              <span className="font-bold tabular-nums">{bill.invoiceNumber.trim()}</span>
            </div>
          )}
          {bill.invoiceDate && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Bill Date</span>
              <span className="tabular-nums">
                {formatDateDisplay(bill.invoiceDate)}
                {f.receiptTime.trim() ? ` · ${f.receiptTime.trim()}` : ''}
              </span>
            </div>
          )}
          {f.txnId.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Txn ID</span>
              <span className="tabular-nums">{f.txnId.trim()}</span>
            </div>
          )}
          {f.dealerCode.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Dealer Code</span>
              <span className="tabular-nums">{f.dealerCode.trim()}</span>
            </div>
          )}
          {f.cstVatNo.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">CST/VAT No</span>
              <span className="tabular-nums">{f.cstVatNo.trim()}</span>
            </div>
          )}
        </div>

        <div className="py-2.5 border-b border-dashed border-[#64748b] space-y-1.5 text-[11.5px] tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#475569]">Fuel Type</span>
            <span className="font-bold">{f.fuelType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#475569]">Rate / Litre</span>
            <span>
              {cur} {formatINR(f.ratePerLitre)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#475569]">Volume</span>
            <span className="font-semibold">{f.volumeLitres.toFixed(2)} L</span>
          </div>
          {f.density.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Density</span>
              <span>{f.density.trim()}</span>
            </div>
          )}
          <div className="flex justify-between pt-1.5 mt-1 border-t border-dotted border-[#64748b] text-[15px] font-bold">
            <span>TOTAL ({cur})</span>
            <span>{formatINR(totals.grandTotal)}</span>
          </div>
        </div>

        <div className="py-2.5 space-y-1 text-[11px]">
          {f.vehicleNumber.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Vehicle No</span>
              <span className="font-bold tabular-nums">{f.vehicleNumber.trim()}</span>
            </div>
          )}
          {(f.pumpNumber.trim() || f.nozzleNumber.trim()) && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Pump / Nozzle</span>
              <span className="tabular-nums">
                {f.pumpNumber.trim() || '—'} / {f.nozzleNumber.trim() || '—'}
              </span>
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
              <span className="tabular-nums">{bill.customer.phone.trim()}</span>
            </div>
          )}
          {bill.customer.address.trim() && (
            <div className="text-[10.5px] text-[#334155]">
              Addr: {bill.customer.address.trim()}
              {bill.customer.cityStatePin.trim() ? `, ${bill.customer.cityStatePin.trim()}` : ''}
            </div>
          )}
          {!bill.customer.address.trim() && bill.customer.cityStatePin.trim() && (
            <div className="text-[10.5px] text-[#334155]">{bill.customer.cityStatePin.trim()}</div>
          )}
          <div className="flex justify-between pt-1">
            <span className="text-[#475569]">Payment Mode</span>
            <span className="font-bold">{bill.payment.paymentMode}</span>
          </div>
        </div>

        {bill.payment.showBarcode && (
          <div className="pt-2 flex flex-col items-center">
            <BarcodeSvg value={bill.invoiceNumber || 'FUEL-001'} height={30} width={180} />
          </div>
        )}

        {bill.payment.notes.trim() && (
          <div className="text-center text-[10px] text-[#475569] mt-2.5">{bill.payment.notes.trim()}</div>
        )}
      </div>
    );
  }

  // ---- MODERN / CLASSIC A4 FUEL INVOICE ----
  const isClassic = bill.templateStyle === 'classic';

  return (
    <div
      className={`w-[794px] bg-[#ffffff] text-[#0f172a] ${
        isClassic ? 'font-serif p-9' : 'font-sans p-10'
      } text-[13px] leading-relaxed`}
    >
      {!isClassic && <div style={{ backgroundColor: accent }} className="h-2 -mt-10 mb-7 -mx-10" />}
      <div className={isClassic ? 'border-2 border-[#1e293b] p-7' : ''}>
        <div
          className={`flex items-start justify-between gap-6 pb-5 ${
            isClassic ? 'border-b-2 border-[#1e293b]' : 'border-b border-[#e2e8f0]'
          }`}
        >
          <div>
            <div style={{ color: isClassic ? '#0f172a' : accent }} className="text-[22px] font-bold uppercase">
              FUEL RECEIPT
            </div>
            <div className="text-[12.5px] text-[#475569] mt-1">
              {f.fuelType}
              {f.vehicleNumber.trim() ? ` · ${f.vehicleNumber.trim()}` : ''}
            </div>
          </div>

          <div className="text-right text-[12.5px] space-y-1 shrink-0">
            {bill.invoiceNumber.trim() && (
              <div>
                <span className="text-[#64748b]">Receipt No: </span>
                <span className="font-mono font-semibold tabular-nums">{bill.invoiceNumber.trim()}</span>
              </div>
            )}
            {bill.invoiceDate && (
              <div>
                <span className="text-[#64748b]">Bill Date: </span>
                <span className="font-mono tabular-nums">
                  {formatDateDisplay(bill.invoiceDate)}
                  {f.receiptTime.trim() ? ` · ${f.receiptTime.trim()}` : ''}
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
            } gap-8 py-5 border-b border-[#e2e8f0]`}
          >
            {showCustomer && (
              <div className="space-y-0.5">
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#64748b] mb-1.5">
                  Customer Details
                </div>
                {bill.customer.name.trim() && (
                  <div className="text-[14.5px] font-bold text-[#0f172a]">{bill.customer.name.trim()}</div>
                )}
                {bill.customer.address.trim() && (
                  <div className="text-[12.5px] text-[#334155]">{bill.customer.address.trim()}</div>
                )}
                {bill.customer.cityStatePin.trim() && (
                  <div className="text-[12.5px] text-[#334155]">{bill.customer.cityStatePin.trim()}</div>
                )}
                {bill.customer.phone.trim() && (
                  <div className="text-[12.5px] text-[#334155] font-mono tabular-nums pt-0.5">
                    Phone: {bill.customer.phone.trim()}
                  </div>
                )}
                {f.vehicleNumber.trim() && (
                  <div className="text-[12.5px] text-[#334155] font-mono">
                    Vehicle No: {f.vehicleNumber.trim()}
                  </div>
                )}
              </div>
            )}

            {showShop && (
              <div className={`space-y-0.5 ${showCustomer && isClassic ? 'border-l border-[#cbd5e1] pl-7' : ''}`}>
                <div className="text-[10.5px] uppercase tracking-wider font-bold text-[#64748b] mb-1.5">
                  Station / Shop Details
                </div>
                {shopName && <div className="text-[14.5px] font-bold text-[#0f172a]">{shopName}</div>}
                {bill.provider.address.trim() && (
                  <div className="text-[12.5px] text-[#334155]">{bill.provider.address.trim()}</div>
                )}
                {bill.provider.cityStatePin.trim() && (
                  <div className="text-[12.5px] text-[#334155]">{bill.provider.cityStatePin.trim()}</div>
                )}
                {bill.provider.phone.trim() && (
                  <div className="text-[12.5px] text-[#334155] font-mono tabular-nums pt-0.5">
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

        <div className="mt-6">
          <table className="w-full border-collapse text-[12.5px]">
            <thead>
              <tr
                style={{
                  backgroundColor: isClassic ? '#e2e8f0' : accent,
                  color: isClassic ? '#0f172a' : '#ffffff',
                }}
              >
                <th className="py-2.5 px-3 text-left font-semibold">Fuel Product</th>
                <th className="py-2.5 px-3 text-right font-semibold">Rate / Litre</th>
                <th className="py-2.5 px-3 text-right font-semibold">Volume (L)</th>
                <th className="py-2.5 px-3 text-right font-semibold">Amount ({cur})</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#cbd5e1]">
                <td className="py-4 px-3 font-bold text-[#0f172a]">{f.fuelType}</td>
                <td className="py-4 px-3 text-right font-mono tabular-nums">
                  {cur} {formatINR(f.ratePerLitre)}
                </td>
                <td className="py-4 px-3 text-right font-mono tabular-nums">{f.volumeLitres.toFixed(2)} L</td>
                <td className="py-4 px-3 text-right font-mono font-bold text-[14.5px] tabular-nums">
                  {formatINR(totals.grandTotal)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-12 gap-6 items-start">
          <div className="col-span-7 space-y-3">
            {bill.payment.showAmountInWords && (
              <div className="border border-[#e2e8f0] bg-[#f8fafc] rounded p-3">
                <div className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">
                  Amount in Words
                </div>
                <div className="text-[12.5px] font-semibold text-[#0f172a] mt-0.5">
                  {numberToIndianWords(totals.grandTotal)}
                </div>
              </div>
            )}
            <div className="text-[12px] text-[#475569] space-y-0.5">
              <div>
                Payment Mode: <span className="font-semibold text-[#0f172a]">{bill.payment.paymentMode}</span>
              </div>
              {(f.pumpNumber.trim() || f.nozzleNumber.trim()) && (
                <div>
                  Pump / Nozzle: {f.pumpNumber.trim() || '—'} / {f.nozzleNumber.trim() || '—'}
                </div>
              )}
              {f.density.trim() && <div>Density: {f.density.trim()}</div>}
            </div>
          </div>

          <div className="col-span-5 border border-[#cbd5e1] rounded overflow-hidden">
            <div
              style={{ backgroundColor: isClassic ? '#0f172a' : accent, color: '#ffffff' }}
              className="flex justify-between px-4 py-3 text-[15px] font-bold"
            >
              <span>Total Amount</span>
              <span className="font-mono tabular-nums">
                {cur} {formatINR(totals.grandTotal)}
              </span>
            </div>
          </div>
        </div>

        {(bill.payment.showQrCode ||
          bill.payment.showBarcode ||
          bill.payment.notes.trim() ||
          bill.payment.terms.trim()) && (
          <div className="mt-7 pt-4 border-t border-[#e2e8f0] flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              {bill.payment.showQrCode && (
                <div className="border border-[#cbd5e1] p-1 rounded bg-[#ffffff]">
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
              <BarcodeSvg value={bill.invoiceNumber || 'FUEL-001'} height={26} width={160} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
