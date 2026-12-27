import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileUp, X } from 'lucide-react';
import type { BillData } from '../types/bill';
import { formatWhatsAppMessage } from '../utils/formatters';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  bill: BillData;
  onDownloadPdf: () => Promise<void>;
  onSharePdfFile: (message: string) => Promise<void>;
  isExporting: boolean;
}

export function ShareModal({
  open,
  onClose,
  bill,
  onDownloadPdf,
  onSharePdfFile,
  isExporting,
}: ShareModalProps) {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const canShareFiles =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (open) {
      const digits = (bill.customer.phone || '').replace(/\D/g, '');
      setPhone(digits.length >= 10 ? digits.slice(-10) : '');
      setMessage(formatWhatsAppMessage(bill));
      setCopied(false);
    }
  }, [open, bill]);

  if (!open) return null;

  const cleanPhone = phone.replace(/\D/g, '');
  const fullWaPhone = cleanPhone
    ? cleanPhone.length === 10
      ? `91${cleanPhone}`
      : cleanPhone
    : '';
  const waHref = fullWaPhone
    ? `https://wa.me/${fullWaPhone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">Share via WhatsApp</h2>
            <p className="text-[12px] text-slate-500 mt-0.5">
              Send the formatted bill summary or share the generated PDF file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Recipient WhatsApp Number (optional)
            </label>
            <div className="flex items-center">
              <span className="px-3 py-2 text-[13px] font-mono bg-slate-100 border border-r-0 border-slate-300 rounded-l-md text-slate-600">
                +91
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
                placeholder="98XXXXXXXX (leave blank to choose chat)"
                className="flex-1 px-3 py-2 text-[13px] font-mono border border-slate-300 rounded-r-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] font-medium text-slate-700">Message Preview</label>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-600 hover:text-slate-900"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy text
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2.5 text-[12.5px] font-mono leading-relaxed border border-slate-300 rounded-md bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-[#15803d] hover:bg-[#166534] text-white text-[13.5px] font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open in WhatsApp
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={isExporting}
                className="py-2 px-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-800 text-[12.5px] font-medium rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Generating PDF...' : 'Download PDF to Attach'}
              </button>

              {canShareFiles && (
                <button
                  type="button"
                  onClick={() => onSharePdfFile(message)}
                  disabled={isExporting}
                  className="py-2 px-3 border border-slate-300 hover:bg-slate-50 disabled:opacity-60 text-slate-800 text-[12.5px] font-medium rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FileUp className="w-4 h-4" />
                  Share PDF File
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-500 text-center">
              WhatsApp Web links open with your bill summary pre-filled. Attach the downloaded PDF to send the full document.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
