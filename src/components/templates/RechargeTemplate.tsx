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
      <div className="w-[332px] bg-[#ffffff] text-[#0f172a] font-mono px-5 py-6 text-[11.5px] leading-[1.45]">
        {showShop && (
          <div className="flex flex-col gap-1 text-center border-b border-dashed border-[#64748b] pb-3 mb-2.5">
            {shopName && (
              <div className="text-[14px] font-bold leading-[1.35] break-words">{shopName}</div>
            )}
            {bill.provider.address.trim() && (
              <div className="text-[10.5px] text-[#334155] leading-[1.4] break-words">
                {bill.provider.address.trim()}
              </div>
            )}
            {bill.provider.cityStatePin.trim() && (
              <div className="text-[10.5px] text-[#334155] leading-[1.4] break-words">
                {bill.provider.cityStatePin.trim()}
              </div>
            )}
            {bill.provider.phone.trim() && (
              <div className="text-[10.5px] text-[#334155] leading-[1.4]">
                Ph: {bill.provider.phone.trim()}
              </div>
            )}
            {bill.provider.gstin.trim() && (
              <div className="text-[10px] text-[#475569] leading-[1.4]">
                GSTIN: {bill.provider.gstin.trim()}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1 pb-2.5 mb-2.5 border-b border-dashed border-[#64748b] text-[11px]">
          {bill.invoiceNumber.trim() && (
            <div className="flex justify-between gap-3">
              <span className="text-[#475569] shrink-0">Invoice No</span>
              <span className="font-semibold tabular-nums text-right break-all">
                {bill.invoiceNumber.trim()}
              </span>
            </div>
          )}
          {bill.invoiceDate && (
            <div className="flex justify-between gap-3">
              <span className="text-[#475569] shrink-0">Bill Date</span>
              <span className="tabular-nums text-right">{formatDateDisplay(bill.invoiceDate)}</span>
            </div>
          )}
          {bill.customer.name.trim() && (
            <div className="flex justify-between gap-3">
              <span className="text-[#475569] shrink-0">Customer</span>
              <span className="text-right break-words">{bill.customer.name.trim()}</span>
            </div>
          )}
          {bill.customer.phone.trim() && (
            <div className="flex justify-between gap-3">
              <span className="text-[#475569] shrink-0">Number</span>
              <span className="font-semibold tabular-nums text-right">
                {bill.customer.phone.trim()}
              </span>
            </div>
          )}
          {bill.customer.address.trim() && (
            <div className="text-[10.5px] text-[#334155] leading-[1.4] break-words">
              Addr: {bill.customer.address.trim()}
              {bill.customer.cityStatePin.trim() ? `, ${bill.customer.cityStatePin.trim()}` : ''}
            </div>
          )}
          {!bill.customer.address.trim() && bill.customer.cityStatePin.trim() && (
            <div className="text-[10.5px] text-[#334155] leading-[1.4] break-words">
              {bill.customer.cityStatePin.trim()}
            </div>
          )}
          {bill.recharge.transactionId.trim() && (
            <div className="flex justify-between gap-3">
              <span className="text-[#475569] shrink-0">Txn ID</span>
              <span className="tabular-nums text-right break-all">
                {bill.recharge.transactionId.trim()}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 pb-2.5 mb-2.5 border-b border-dashed border-[#64748b]">
          {bill.lineItems.map((item) => {
            const amt = item.quantity * item.rate;
            return (
              <div key={item.id} className="flex flex-col gap-0.5">
                <div className="font-medium text-[#0f172a] leading-[1.35] break-words">
                  {item.description || 'Plan Item'}
                </div>
                <div className="flex justify-between text-[10.5px] text-[#475569] tabular-nums">
                  <span>
                    {item.unit.trim() ? `${item.quantity} ${item.unit.trim()}` : item.quantity} × {cur}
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

        <div className="flex flex-col gap-1 pb-2.5 mb-2.5 border-b border-dashed border-[#64748b] tabular-nums text-[11px]">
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
          <div className="flex justify-between text-[14px] font-bold pt-2 mt-1 border-t border-dotted border-[#94a3b8]">
            <span>TOTAL</span>
            <span>
              {cur}
              {formatINR(totals.grandTotal)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-[11px]">
          <div className="flex justify-between">
            <span className="text-[#475569]">Payment Mode</span>
            <span className="font-bold">{bill.payment.paymentMode}</span>
          </div>
          {bill.payment.paymentRef.trim() && (
            <div className="flex justify-between gap-2">
              <span className="text-[#475569]">Ref No</span>
              <span className="tabular-nums text-right break-all">{bill.payment.paymentRef.trim()}</span>
            </div>
          )}
        </div>

        {bill.payment.showBarcode && (
          <div className="pt-3 flex flex-col items-center">
            <BarcodeSvg value={bill.invoiceNumber || 'REC-001'} height={30} width={180} />
          </div>
        )}

        {bill.payment.notes.trim() && (
          <div className="text-center text-[10px] text-[#475569] mt-3 leading-[1.4]">
            {bill.payment.notes.trim()}
          </div>
        )}
      </div>
    );
  }

  // ---- MODERN / CLASSIC A4 INVOICE ----
  const isClassic = bill.templateStyle === 'classic';

  return (
    <div
      className={`w-[794px] bg-[#ffffff] text-[#0f172a] ${
        isClassic ? 'font-serif p-9' : 'font-sans'
      } text-[13px] leading-[1.5]`}
    >
      {!isClassic && <div style={{ backgroundColor: accent }} className="h-2.5 w-full block" />}
      <div className={isClassic ? 'border-2 border-[#1e293b] p-8' : 'px-10 py-9'}>
        {/* Header — fixed 12-col grid prevents horizontal overlap; flex-col gap prevents vertical overlap */}
        <div
          className={`grid grid-cols-12 gap-6 items-start pb-6 ${
            isClassic ? 'border-b-2 border-[#1e293b]' : 'border-b border-[#e2e8f0]'
          }`}
        >
          <div className="col-span-7 min-w-0 flex flex-col gap-1.5">
            {shopName && (
              <div
                style={{ color: isClassic ? '#0f172a' : accent }}
                className="text-[22px] font-bold leading-[1.35] break-words m-0"
              >
                {shopName}
              </div>
            )}
            {bill.provider.address.trim() && (
              <div className="text-[12.5px] text-[#334155] leading-[1.45] break-words">
                {bill.provider.address.trim()}
              </div>
            )}
            {bill.provider.cityStatePin.trim() && (
              <div className="text-[12.5px] text-[#334155] leading-[1.45] break-words">
                {bill.provider.cityStatePin.trim()}
              </div>
            )}
            {bill.provider.phone.trim() && (
              <div className="text-[12.5px] text-[#334155] font-mono tabular-nums leading-[1.45]">
                Phone: {bill.provider.phone.trim()}
              </div>
            )}
            {bill.provider.gstin.trim() && (
              <div className="text-[11.5px] text-[#475569] font-mono leading-[1.45]">
                GSTIN: {bill.provider.gstin.trim()}
              </div>
            )}
          </div>

          <div className="col-span-5 min-w-0 flex flex-col gap-1.5 text-right text-[12.5px] leading-[1.45]">
            {bill.invoiceNumber.trim() && (
              <div className="break-words">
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
            {bill.recharge.validity.trim() && (
              <div>
                <span className="text-[#64748b]">Validity: </span>
                <span className="text-[#0f172a]">{bill.recharge.validity.trim()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Customer Details — collapses cleanly if empty */}
        {showCustomer && (
          <div className="py-5 border-b border-[#e2e8f0] flex flex-col gap-1">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748b] mb-1">
              Customer Details
            </div>
            {bill.customer.name.trim() && (
              <div className="text-[15px] font-bold text-[#0f172a] leading-[1.35] break-words">
                {bill.customer.name.trim()}
              </div>
            )}
            {bill.customer.address.trim() && (
              <div className="text-[12.5px] text-[#334155] leading-[1.45] break-words">
                {bill.customer.address.trim()}
              </div>
            )}
            {bill.customer.cityStatePin.trim() && (
              <div className="text-[12.5px] text-[#334155] leading-[1.45] break-words">
                {bill.customer.cityStatePin.trim()}
              </div>
            )}
            {bill.customer.phone.trim() && (
              <div className="text-[12.5px] text-[#334155] font-mono tabular-nums leading-[1.45]">
                Phone: {bill.customer.phone.trim()}
              </div>
            )}
            {bill.customer.gstin.trim() && (
              <div className="text-[11.5px] text-[#475569] font-mono leading-[1.45]">
                GSTIN: {bill.customer.gstin.trim()}
              </div>
            )}
          </div>
        )}

        {/* Line Items Table */}
        <div className="mt-6">
          <table className="w-full table-fixed border-collapse text-[12.5px]">
            <thead>
              <tr
                style={{
                  backgroundColor: isClassic ? '#e2e8f0' : accent,
                  color: isClassic ? '#0f172a' : '#ffffff',
                }}
              >
                <th className="py-2.5 px-3 text-left font-semibold w-[44px]">#</th>
                <th className="py-2.5 px-3 text-left font-semibold">Plan / Item Description</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[76px]">Qty</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[112px]">Rate ({cur})</th>
                <th className="py-2.5 px-3 text-right font-semibold w-[124px]">Amount ({cur})</th>
              </tr>
            </thead>
            <tbody>
              {bill.lineItems.map((item, idx) => {
                const lineAmt = item.quantity * item.rate;
                return (
                  <tr key={item.id} className="border-b border-[#e2e8f0]">
                    <td className="py-3 px-3 text-[#64748b] tabular-nums align-top">{idx + 1}</td>
                    <td className="py-3 px-3 font-medium text-[#0f172a] leading-[1.45] break-words align-top">
                      {item.description || 'Plan Item'}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums align-top">
                      {item.unit.trim() ? `${item.quantity} ${item.unit.trim()}` : item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums align-top">
                      {formatINR(item.rate)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums align-top">
                      {formatINR(lineAmt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals & Payment Summary */}
        <div className="mt-6 grid grid-cols-12 gap-6 items-start">
          <div className="col-span-7 flex flex-col gap-3 min-w-0">
            {bill.payment.showAmountInWords && (
              <div className="border border-[#e2e8f0] bg-[#f8fafc] rounded p-3 flex flex-col gap-1">
                <div className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">
                  Amount in Words
                </div>
                <div className="text-[12.5px] font-semibold text-[#0f172a] leading-[1.45] break-words">
                  {numberToIndianWords(totals.grandTotal)}
                </div>
              </div>
            )}

            <div className="text-[12px] text-[#475569] flex flex-col gap-1 leading-[1.45]">
              <div>
                Payment Mode:{' '}
                <span className="text-[#0f172a] font-semibold">{bill.payment.paymentMode}</span>
              </div>
              {bill.payment.paymentRef.trim() && (
                <div className="break-words">
                  Reference: <span className="font-mono text-[#0f172a]">{bill.payment.paymentRef.trim()}</span>
                </div>
              )}
              {bill.recharge.transactionId.trim() && (
                <div className="break-words">
                  Transaction ID:{' '}
                  <span className="font-mono text-[#0f172a]">{bill.recharge.transactionId.trim()}</span>
                </div>
              )}
              {bill.recharge.circle.trim() && <div>Circle: {bill.recharge.circle.trim()}</div>}
            </div>
          </div>

          <div className="col-span-5 border border-[#cbd5e1] rounded overflow-hidden">
            <div className="divide-y divide-[#e2e8f0] text-[12.5px] tabular-nums">
              <div className="flex justify-between items-center px-3.5 py-2 gap-3">
                <span className="text-[#475569]">Taxable Value</span>
                <span className="font-mono whitespace-nowrap">
                  {cur} {formatINR(totals.taxableValue)}
                </span>
              </div>
              {bill.recharge.gstSplit === 'cgst_sgst' ? (
                <>
                  <div className="flex justify-between items-center px-3.5 py-2 gap-3">
                    <span className="text-[#475569]">CGST @ {bill.recharge.taxRate / 2}%</span>
                    <span className="font-mono whitespace-nowrap">
                      {cur} {formatINR(totals.cgst)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center px-3.5 py-2 gap-3">
                    <span className="text-[#475569]">SGST @ {bill.recharge.taxRate / 2}%</span>
                    <span className="font-mono whitespace-nowrap">
                      {cur} {formatINR(totals.sgst)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between items-center px-3.5 py-2 gap-3">
                  <span className="text-[#475569]">IGST @ {bill.recharge.taxRate}%</span>
                  <span className="font-mono whitespace-nowrap">
                    {cur} {formatINR(totals.igst)}
                  </span>
                </div>
              )}
              <div
                style={{ backgroundColor: isClassic ? '#0f172a' : accent, color: '#ffffff' }}
                className="flex justify-between items-center px-3.5 py-2.5 gap-3 text-[14.5px] font-bold"
              >
                <span>Total Amount</span>
                <span className="font-mono whitespace-nowrap">
                  {cur} {formatINR(totals.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        {(bill.payment.showQrCode ||
          bill.payment.showBarcode ||
          bill.payment.notes.trim() ||
          bill.payment.terms.trim()) && (
          <div className="mt-8 pt-4 border-t border-[#e2e8f0] flex items-center justify-between gap-6">
            <div className="flex items-center gap-4 min-w-0">
              {bill.payment.showQrCode && (
                <div className="border border-[#cbd5e1] p-1 rounded bg-[#ffffff] shrink-0">
                  <QrCodeSvg
                    value={`upi://pay?pa=${bill.payment.upiId || 'pay@upi'}&am=${totals.grandTotal.toFixed(2)}`}
                    size={68}
                  />
                </div>
              )}
              <div className="text-[11px] text-[#64748b] flex flex-col gap-1 leading-[1.45]">
                {bill.payment.notes.trim() && (
                  <div className="text-[#334155] font-medium break-words">
                    {bill.payment.notes.trim()}
                  </div>
                )}
                {bill.payment.terms.trim() && (
                  <div className="break-words">{bill.payment.terms.trim()}</div>
                )}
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
