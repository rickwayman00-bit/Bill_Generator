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

export function RechargeTemplate({ bill }: { bill: BillData }) {
  const totals = calculateBillTotals(bill);
  const accent = bill.provider.accentColor || '#1d4ed8';
  const cur = bill.currencySymbol || '₹';
  const showShop = hasShopDetails(bill);
  const showCustomer = hasCustomerDetails(bill);
  const shopName = bill.provider.name.trim() || bill.provider.legalName.trim();

  // ---- THERMAL 80MM RECEIPT ----
  if (bill.templateStyle === 'thermal') {
    return (
      <div className="w-[332px] bg-[#ffffff] text-[#0f172a] font-mono px-5 py-6 text-[11.5px] leading-snug">
        <div className="text-center border-b border-dashed border-[#64748b] pb-3">
          <div className="text-[14px] font-bold tracking-wider">RECHARGE INVOICE</div>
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
            <div className="text-[10px] text-[#475569] mt-0.5">GSTIN: {bill.provider.gstin.trim()}</div>
          )}
        </div>

        <div className="py-2.5 border-b border-dashed border-[#64748b] space-y-1 text-[11px]">
          {bill.invoiceNumber.trim() && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Invoice No</span>
              <span className="font-semibold tabular-nums text-right">{bill.invoiceNumber.trim()}</span>
            </div>
          )}
          {bill.invoiceDate && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Bill Date</span>
              <span className="tabular-nums text-right">{formatDateDisplay(bill.invoiceDate)}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span className="text-[#475569]">Type</span>
            <span className="font-semibold text-right">{bill.recharge.serviceType}</span>
          </div>
          {bill.customer.name.trim() && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Customer</span>
              <span className="text-right break-words max-w-[180px]">{bill.customer.name.trim()}</span>
            </div>
          )}
          {bill.customer.phone.trim() && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Number</span>
              <span className="font-semibold tabular-nums text-right">{bill.customer.phone.trim()}</span>
            </div>
          )}
          {bill.customer.address.trim() && (
            <div className="text-[10.5px] text-[#334155] pt-0.5">
              Addr: {bill.customer.address.trim()}
              {bill.customer.cityStatePin.trim() ? `, ${bill.customer.cityStatePin.trim()}` : ''}
            </div>
          )}
          {!bill.customer.address.trim() && bill.customer.cityStatePin.trim() && (
            <div className="text-[10.5px] text-[#334155] pt-0.5">
              {bill.customer.cityStatePin.trim()}
            </div>
          )}
          {bill.recharge.transactionId.trim() && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Txn ID</span>
              <span className="tabular-nums text-right">{bill.recharge.transactionId.trim()}</span>
            </div>
          )}
        </div>

        <div className="py-2.5 border-b border-dashed border-[#64748b] space-y-2">
          {bill.lineItems.map((item) => {
            const amt = item.quantity * item.rate;
            return (
              <div key={item.id}>
                <div className="font-medium text-[#0f172a]">{item.description || 'Recharge Plan'}</div>
                <div className="flex justify-between text-[10.5px] text-[#475569] tabular-nums mt-0.5">
                  <span>
                    {item.quantity} × {cur}
                    {formatINR(item.rate)}
                  </span>
                  <span className="text-[#0f172a] font-semibold">
                    {cur}
                    {formatINR(amt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="py-2.5 border-b border-dashed border-[#64748b] space-y-1 tabular-nums text-[11px]">
          <div className="flex justify-between">
            <span className="text-[#475569]">Taxable Value</span>
            <span>
              {cur}
              {formatINR(totals.taxableValue)}
            </span>
          </div>
          {bill.recharge.gstSplit === 'cgst_sgst' ? (
            <>
              <div className="flex justify-between">
                <span className="text-[#475569]">CGST ({bill.recharge.taxRate / 2}%)</span>
                <span>
                  {cur}
                  {formatINR(totals.cgst)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">SGST ({bill.recharge.taxRate / 2}%)</span>
                <span>
                  {cur}
                  {formatINR(totals.sgst)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex justify-between">
              <span className="text-[#475569]">IGST ({bill.recharge.taxRate}%)</span>
              <span>
                {cur}
                {formatINR(totals.igst)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[14px] font-bold pt-1.5 border-t border-dotted border-[#94a3b8]">
            <span>TOTAL</span>
            <span>
              {cur}
              {formatINR(totals.grandTotal)}
            </span>
          </div>
        </div>

        <div className="py-2.5 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-[#475569]">Payment Mode</span>
            <span className="font-bold">{bill.payment.paymentMode}</span>
          </div>
          {bill.payment.paymentRef.trim() && (
            <div className="flex justify-between">
              <span className="text-[#475569]">Ref No</span>
              <span className="tabular-nums">{bill.payment.paymentRef.trim()}</span>
            </div>
          )}
        </div>

        {bill.payment.showBarcode && (
          <div className="pt-2.5 flex flex-col items-center">
            <BarcodeSvg value={bill.invoiceNumber || 'REC-001'} height={30} width={180} />
          </div>
        )}

        {bill.payment.notes.trim() && (
          <div className="text-center text-[10px] text-[#475569] mt-2.5">{bill.payment.notes.trim()}</div>
        )}
      </div>
    );
  }

  // ---- MODERN / CLASSIC A4 SIMPLE TAX INVOICE ----
  const isClassic = bill.templateStyle === 'classic';

  return (
    <div
      className={`w-[794px] bg-[#ffffff] text-[#0f172a] ${
        isClassic ? 'font-serif p-9' : 'font-sans p-10'
      } text-[13px] leading-relaxed`}
    >
      {!isClassic && <div style={{ backgroundColor: accent }} className="h-2 -mt-10 mb-7 -mx-10" />}
      <div className={isClassic ? 'border-2 border-[#1e293b] p-7' : ''}>
        {/* Header — Simple & Clean */}
        <div
          className={`flex items-start justify-between gap-6 pb-5 ${
            isClassic ? 'border-b-2 border-[#1e293b]' : 'border-b border-[#e2e8f0]'
          }`}
        >
          <div>
            <div
              style={{ color: isClassic ? '#0f172a' : accent }}
              className="text-[22px] font-bold tracking-tight leading-tight uppercase"
            >
              TAX INVOICE
            </div>
            <div className="text-[12.5px] font-medium text-[#475569] mt-1">
              {bill.recharge.serviceType}
              {bill.recharge.validity.trim() ? ` · ${bill.recharge.validity.trim()}` : ''}
            </div>
          </div>

          <div className="text-right text-[12.5px] space-y-1 shrink-0">
            {bill.invoiceNumber.trim() && (
              <div>
                <span className="text-[#64748b]">Invoice No: </span>
                <span className="font-mono font-semibold text-[#0f172a] tabular-nums">
                  {bill.invoiceNumber.trim()}
                </span>
              </div>
            )}
            {bill.invoiceDate && (
              <div>
                <span className="text-[#64748b]">Bill Date: </span>
                <span className="font-mono text-[#0f172a] tabular-nums">
                  {formatDateDisplay(bill.invoiceDate)}
                </span>
              </div>
            )}
            <div>
              <span className="text-[#64748b]">Payment Mode: </span>
              <span className="font-semibold text-[#0f172a]">{bill.payment.paymentMode}</span>
            </div>
          </div>
        </div>

        {/* Shop & Customer Details — collapses cleanly if empty */}
        {(showShop || showCustomer) && (
          <div
            className={`grid ${
              showShop && showCustomer ? 'grid-cols-2' : 'grid-cols-1'
            } gap-8 py-5 border-b border-[#e2e8f0]`}
          >
            {showCustomer && (
              <div className="space-y-0.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748b] mb-1.5">
                  Customer Details
                </div>
                {bill.customer.name.trim() && (
                  <div className="text-[14.5px] font-bold text-[#0f172a]">{bill.customer.name.trim()}</div>
                )}
                {bill.customer.address.trim() && (
                  <div className="text-[12.5px] text-[#334155] leading-snug">{bill.customer.address.trim()}</div>
                )}
                {bill.customer.cityStatePin.trim() && (
                  <div className="text-[12.5px] text-[#334155] leading-snug">
                    {bill.customer.cityStatePin.trim()}
                  </div>
                )}
                {bill.customer.phone.trim() && (
                  <div className="text-[12.5px] text-[#334155] font-mono tabular-nums pt-0.5">
                    Phone: {bill.customer.phone.trim()}
                  </div>
                )}
                {bill.customer.gstin.trim() && (
                  <div className="text-[11.5px] text-[#475569] font-mono">
                    GSTIN: {bill.customer.gstin.trim()}
                  </div>
                )}
              </div>
            )}

            {showShop && (
              <div className={`space-y-0.5 ${showCustomer && isClassic ? 'border-l border-[#cbd5e1] pl-7' : ''}`}>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748b] mb-1.5">
                  Shop Details
                </div>
                {shopName && <div className="text-[14.5px] font-bold text-[#0f172a]">{shopName}</div>}
                {bill.provider.address.trim() && (
                  <div className="text-[12.5px] text-[#334155] leading-snug">{bill.provider.address.trim()}</div>
                )}
                {bill.provider.cityStatePin.trim() && (
                  <div className="text-[12.5px] text-[#334155] leading-snug">
                    {bill.provider.cityStatePin.trim()}
                  </div>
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

        {/* Line Items Table */}
        <div className="mt-6">
          <table className="w-full border-collapse text-[12.5px]">
            <thead>
              <tr
                style={{
                  backgroundColor: isClassic ? '#e2e8f0' : accent,
                  color: isClassic ? '#0f172a' : '#ffffff',
                }}
              >
                <th className="py-2.5 px-3 text-left font-semibold w-10">#</th>
                <th className="py-2.5 px-3 text-left font-semibold">Plan / Item Description</th>
                <th className="py-2.5 px-3 text-right font-semibold w-20">Qty</th>
                <th className="py-2.5 px-3 text-right font-semibold w-28">Rate ({cur})</th>
                <th className="py-2.5 px-3 text-right font-semibold w-32">Amount ({cur})</th>
              </tr>
            </thead>
            <tbody>
              {bill.lineItems.map((item, idx) => {
                const lineAmt = item.quantity * item.rate;
                return (
                  <tr key={item.id} className="border-b border-[#e2e8f0]">
                    <td className="py-3 px-3 text-[#64748b] tabular-nums">{idx + 1}</td>
                    <td className="py-3 px-3 font-medium text-[#0f172a]">
                      {item.description || 'Recharge Plan'}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{formatINR(item.rate)}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums">
                      {formatINR(lineAmt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals & Amount in Words */}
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
                Payment Mode: <span className="text-[#0f172a] font-semibold">{bill.payment.paymentMode}</span>
              </div>
              {bill.payment.paymentRef.trim() && (
                <div>
                  Reference: <span className="font-mono text-[#0f172a]">{bill.payment.paymentRef.trim()}</span>
                </div>
              )}
              {bill.recharge.transactionId.trim() && (
                <div>
                  Transaction ID:{' '}
                  <span className="font-mono text-[#0f172a]">{bill.recharge.transactionId.trim()}</span>
                </div>
              )}
              {bill.recharge.circle.trim() && <div>Circle: {bill.recharge.circle.trim()}</div>}
            </div>
          </div>

          <div className="col-span-5 border border-[#cbd5e1] rounded overflow-hidden">
            <div className="divide-y divide-[#e2e8f0] text-[12.5px] tabular-nums">
              <div className="flex justify-between px-3.5 py-2">
                <span className="text-[#475569]">Taxable Value</span>
                <span className="font-mono">
                  {cur} {formatINR(totals.taxableValue)}
                </span>
              </div>
              {bill.recharge.gstSplit === 'cgst_sgst' ? (
                <>
                  <div className="flex justify-between px-3.5 py-2">
                    <span className="text-[#475569]">CGST @ {bill.recharge.taxRate / 2}%</span>
                    <span className="font-mono">
                      {cur} {formatINR(totals.cgst)}
                    </span>
                  </div>
                  <div className="flex justify-between px-3.5 py-2">
                    <span className="text-[#475569]">SGST @ {bill.recharge.taxRate / 2}%</span>
                    <span className="font-mono">
                      {cur} {formatINR(totals.sgst)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between px-3.5 py-2">
                  <span className="text-[#475569]">IGST @ {bill.recharge.taxRate}%</span>
                  <span className="font-mono">
                    {cur} {formatINR(totals.igst)}
                  </span>
                </div>
              )}
              <div
                style={{ backgroundColor: isClassic ? '#0f172a' : accent, color: '#ffffff' }}
                className="flex justify-between px-3.5 py-2.5 text-[14.5px] font-bold"
              >
                <span>Total Amount</span>
                <span className="font-mono">
                  {cur} {formatINR(totals.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer — Only shown if content exists */}
        {(bill.payment.showQrCode ||
          bill.payment.showBarcode ||
          bill.payment.notes.trim() ||
          bill.payment.terms.trim()) && (
          <div className="mt-7 pt-4 border-t border-[#e2e8f0] flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              {bill.payment.showQrCode && (
                <div className="border border-[#cbd5e1] p-1 rounded bg-[#ffffff] shrink-0">
                  <QrCodeSvg
                    value={`upi://pay?pa=${bill.payment.upiId || 'pay@upi'}&am=${totals.grandTotal.toFixed(2)}`}
                    size={68}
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
              <div className="shrink-0">
                <BarcodeSvg value={bill.invoiceNumber || 'INV-001'} height={28} width={160} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
