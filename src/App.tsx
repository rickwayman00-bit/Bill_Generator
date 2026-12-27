import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Download,
  Droplets,
  Fuel,
  Maximize2,
  Printer,
  RotateCcw,
  Share2,
  Smartphone,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BillCategory, BillData, SavedDraft } from './types/bill';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  PROVIDER_PRESETS,
  createBillFromPreset,
} from './data/presets';
import { calculateBillTotals, formatINR } from './utils/formatters';
import { generateBillPdf, triggerBlobDownload } from './utils/pdfExport';
import {
  clearCategoryDefaults,
  deleteDraft,
  hasCategoryDefaults,
  instantiateFromDefaults,
  loadActiveBill,
  loadCategoryDefaults,
  loadDrafts,
  saveActiveBill,
  saveCategoryDefaults,
  saveDraft,
} from './utils/storage';
import { EditorPanel } from './components/EditorPanel';
import { BillPreview } from './components/BillPreview';
import { ShareModal } from './components/ShareModal';
import { DraftsDrawer } from './components/DraftsDrawer';

const CATEGORIES: Array<{ id: BillCategory; label: string }> = [
  { id: 'recharge', label: 'Recharge' },
  { id: 'fuel', label: 'Fuel' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'water', label: 'Water' },
];

function CategoryIcon({ id, className }: { id: BillCategory; className?: string }) {
  switch (id) {
    case 'recharge':
      return <Smartphone className={className} />;
    case 'fuel':
      return <Fuel className={className} />;
    case 'electricity':
      return <Zap className={className} />;
    case 'water':
      return <Droplets className={className} />;
  }
}

export default function App() {
  const [screen, setScreen] = useState<'editor' | 'hub'>('editor');
  const [bill, setBill] = useState<BillData>(() => {
    const saved = loadActiveBill();
    if (saved) return saved;
    const catDefault = loadCategoryDefaults(PROVIDER_PRESETS[0].category);
    if (catDefault) return instantiateFromDefaults(catDefault);
    return createBillFromPreset(PROVIDER_PRESETS[0]);
  });
  const [hasDefault, setHasDefault] = useState<boolean>(() =>
    hasCategoryDefaults(PROVIDER_PRESETS[0].category)
  );
  const [drafts, setDrafts] = useState<SavedDraft[]>(() => loadDrafts());
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [shareOpen, setShareOpen] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const printableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveActiveBill(bill);
    setHasDefault(hasCategoryDefaults(bill.category));
  }, [bill]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const totals = calculateBillTotals(bill);

  const handleOpenCategory = (cat: BillCategory) => {
    if (cat !== bill.category) {
      const savedDef = loadCategoryDefaults(cat);
      if (savedDef) {
        setBill(instantiateFromDefaults(savedDef));
      } else {
        const preset = PROVIDER_PRESETS.find((p) => p.category === cat);
        if (preset) {
          setBill(createBillFromPreset(preset));
        }
      }
      setZoomMode('fit');
    }
    setScreen('editor');
    setMobileView('edit');
  };

  const handleBack = () => {
    if (screen === 'editor' && mobileView === 'preview' && window.innerWidth < 1024) {
      setMobileView('edit');
      return;
    }
    setScreen('hub');
  };

  const handleResetPreset = () => {
    const savedDef = loadCategoryDefaults(bill.category);
    if (savedDef) {
      setBill(instantiateFromDefaults(savedDef));
      showToast('Reset to your saved default');
      return;
    }
    const preset = PROVIDER_PRESETS.find((p) => p.category === bill.category)!;
    setBill(createBillFromPreset(preset));
    showToast('Reset to blank template');
  };

  const handleSaveAsDefault = () => {
    saveCategoryDefaults(bill);
    setHasDefault(true);
    showToast(`Saved as default for ${CATEGORY_LABELS[bill.category]}`);
  };

  const handleApplyDefault = () => {
    const savedDef = loadCategoryDefaults(bill.category);
    if (!savedDef) return;
    setBill(instantiateFromDefaults(savedDef));
    showToast('Loaded saved default values');
  };

  const handleClearDefault = () => {
    clearCategoryDefaults(bill.category);
    setHasDefault(false);
    showToast('Cleared saved default');
  };

  const handleSaveDraft = (customName?: string) => {
    const updated = saveDraft(bill, customName);
    setDrafts(updated);
    showToast('Saved to drafts');
  };

  const handleLoadDraft = (draft: SavedDraft) => {
    setBill(draft.data);
    setZoomMode('fit');
    setScreen('editor');
    showToast(`Loaded "${draft.name}"`);
  };

  const handleDuplicateDraft = (draft: SavedDraft) => {
    const copy: BillData = {
      ...draft.data,
      id: `bill_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${draft.name} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    const updated = saveDraft(copy, copy.title);
    setDrafts(updated);
    setBill(copy);
    setScreen('editor');
    showToast('Duplicated draft');
  };

  const handleDeleteDraft = (id: string) => {
    const updated = deleteDraft(id);
    setDrafts(updated);
    showToast('Draft deleted');
  };

  const handleDownloadPdf = async () => {
    const el = printableRef.current;
    if (!el || el.offsetWidth === 0) {
      if (screen === 'hub') {
        setScreen('editor');
        setMobileView('preview');
        showToast('Opened preview — tap Download PDF again');
        return;
      }
      if (mobileView === 'edit') {
        setMobileView('preview');
        showToast('Switched to preview — tap Download PDF again');
      }
      return;
    }
    setIsExporting(true);
    try {
      const { blob, filename } = await generateBillPdf(el, bill.invoiceNumber, bill.templateStyle);
      triggerBlobDownload(blob, filename);
      showToast(`Downloaded ${filename}`);
    } catch {
      showToast('Could not generate PDF — try Print instead');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSharePdfFile = async (message: string) => {
    const el = printableRef.current;
    if (!el || el.offsetWidth === 0 || typeof navigator.share !== 'function') {
      if (mobileView === 'edit') {
        setMobileView('preview');
        showToast('Switched to preview — tap Share PDF File again');
      }
      return;
    }
    setIsExporting(true);
    try {
      const { blob, filename } = await generateBillPdf(el, bill.invoiceNumber, bill.templateStyle);
      const file = new File([blob], filename, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: CATEGORY_LABELS[bill.category],
          text: message,
          files: [file],
        });
      } else {
        await navigator.share({
          title: CATEGORY_LABELS[bill.category],
          text: message,
        });
      }
    } catch {
      // user cancelled or unsupported
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Top Bar — 3-Zone Contract */}
      <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setScreen('hub')}
          className="text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors"
        >
          BillCraft India
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium">
          {CATEGORIES.map((cat) => {
            const active = screen === 'editor' && bill.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleOpenCategory(cat.id)}
                className={`h-14 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-blue-700 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDraftsOpen(true)}
            className="h-14 border-b-2 border-transparent text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Drafts{drafts.length > 0 ? ` (${drafts.length})` : ''}
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          {screen === 'editor' ? (
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-[13px] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              {isExporting ? 'Exporting...' : 'Download PDF'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setScreen('editor')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              Resume Bill
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* HUB / BILL TYPE PICKER (Accessible via Back button) */}
      {screen === 'hub' ? (
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10 lg:py-16">
          <div className="mb-8">
            <h1 className="text-[28px] lg:text-[32px] font-bold tracking-tight text-slate-900">
              Choose a bill template
            </h1>
            <p className="text-[14.5px] text-slate-600 mt-1.5">
              Pick a bill type below to edit details, see a live preview, download as PDF, or share on WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleOpenCategory(cat.id)}
                className="group p-5 bg-white border border-slate-200 hover:border-blue-600 rounded-xl text-left transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 group-hover:bg-blue-50 text-slate-700 group-hover:text-blue-700 flex items-center justify-center transition-colors">
                    <CategoryIcon id={cat.id} className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition-colors mt-1" />
                </div>
                <div>
                  <div className="text-[16px] font-semibold text-slate-900">
                    {CATEGORY_LABELS[cat.id]}
                  </div>
                  <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
                    {CATEGORY_DESCRIPTIONS[cat.id]}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between flex-wrap gap-3">
            <span className="text-[13px] text-slate-600">
              {drafts.length} saved {drafts.length === 1 ? 'draft' : 'drafts'} stored in this browser
            </span>
            <button
              type="button"
              onClick={() => setDraftsOpen(true)}
              className="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-[13px] font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <Bookmark className="w-4 h-4" />
              Open Saved Drafts
            </button>
          </div>
        </main>
      ) : (
        <>
          {/* Mobile Edit / Preview Switch Bar */}
          <div className="no-print lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleBack}
              className="px-2.5 py-1.5 text-[12.5px] font-medium text-slate-700 hover:bg-slate-100 rounded-md inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="flex-1 grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMobileView('edit')}
                className={`py-1.5 text-[12px] font-semibold rounded-md transition-colors ${
                  mobileView === 'edit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMobileView('preview')}
                className={`py-1.5 text-[12px] font-semibold rounded-md transition-colors ${
                  mobileView === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Full Preview
              </button>
            </div>
            <button
              type="button"
              onClick={() => setDraftsOpen(true)}
              className="px-2.5 py-1.5 text-[12px] font-medium text-slate-700 bg-slate-100 rounded-md whitespace-nowrap shrink-0"
            >
              Drafts
            </button>
          </div>

          {/* Main Split Workspace */}
          <main className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden">
            {/* Left Editor Panel */}
            <aside
              className={`no-print w-full lg:w-[410px] xl:w-[440px] shrink-0 bg-white border-r border-slate-200 flex flex-col lg:h-full ${
                mobileView === 'edit' ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {/* Editor Header with Back Button */}
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors shrink-0"
                    title="Back to bill types"
                    aria-label="Back to bill types"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <h1 className="text-[14px] font-semibold text-slate-900 truncate">
                      {CATEGORY_LABELS[bill.category]}
                    </h1>
                    <p className="text-[11.5px] text-slate-500 tabular-nums truncate">
                      {bill.currencySymbol}
                      {formatINR(totals.grandTotal)} · {bill.payment.paymentMode}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetPreset}
                  className="px-2.5 py-1.5 text-[12px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-md inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  title="Reset to default template"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div className="flex-1 overflow-y-auto clean-scroll">
                {/* Inline Real-Time Preview Box for Mobile / Tablet */}
                <div className="lg:hidden border-b border-slate-200 bg-slate-100 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11.5px] font-semibold text-slate-700">
                      Real-Time Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileView('preview')}
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-blue-700 hover:underline"
                    >
                      <Maximize2 className="w-3 h-3" />
                      Expand
                    </button>
                  </div>
                  <div className="max-h-[250px] overflow-hidden rounded-lg border border-slate-300 bg-white relative">
                    <div className="pointer-events-none select-none overflow-hidden">
                      <BillPreview bill={bill} zoomMode="fit" compact />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShareOpen(true)}
                      className="flex-1 py-2 bg-[#15803d] hover:bg-[#166534] text-white text-[12.5px] font-semibold rounded-lg inline-flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveDraft()}
                      className="px-3 py-2 border border-slate-300 bg-white text-slate-700 text-[12.5px] font-medium rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                </div>

                <EditorPanel
                  bill={bill}
                  onChange={setBill}
                  hasSavedDefault={hasDefault}
                  onSaveAsDefault={handleSaveAsDefault}
                  onApplyDefault={handleApplyDefault}
                  onClearDefault={handleClearDefault}
                />
              </div>
            </aside>

            {/* Right Real-Time Preview Pane (Always visible on desktop, expandable on mobile) */}
            <section
              className={`flex-1 flex flex-col min-w-0 bg-slate-100 lg:h-full ${
                mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {/* Preview Action Toolbar */}
              <div className="no-print bg-white/95 border-b border-slate-200 px-4 lg:px-5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 text-[12px] text-slate-600 min-w-0">
                  <span className="font-semibold text-slate-900 whitespace-nowrap">
                    Live Preview
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="whitespace-nowrap">
                    {bill.templateStyle === 'thermal' ? 'Thermal 80mm' : 'A4'}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate font-mono tabular-nums">
                    {bill.currencySymbol}
                    {formatINR(totals.grandTotal)}
                  </span>

                  <div className="hidden sm:flex items-center gap-1 ml-2 pl-3 border-l border-slate-200">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomMode((z) => {
                          const val = z === 'fit' ? 0.85 : z;
                          return Math.max(0.5, Number((val - 0.1).toFixed(2)));
                        })
                      }
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded"
                      title="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomMode('fit')}
                      className={`px-2 py-1 text-[11.5px] font-medium rounded ${
                        zoomMode === 'fit'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {zoomMode === 'fit' ? 'Fit' : `${Math.round(zoomMode * 100)}%`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomMode((z) => {
                          const val = z === 'fit' ? 0.85 : z;
                          return Math.min(1.25, Number((val + 0.1).toFixed(2)));
                        })
                      }
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded"
                      title="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveDraft()}
                    className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="hidden sm:inline-flex px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium rounded-lg items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="px-3.5 py-1.5 bg-[#15803d] hover:bg-[#166534] text-white text-[12.5px] font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                </div>
              </div>

              {/* Scrollable Real-Time Preview Paper Desk */}
              <div className="flex-1 overflow-y-auto clean-scroll">
                <BillPreview ref={printableRef} bill={bill} zoomMode={zoomMode} />
              </div>
            </section>
          </main>
        </>
      )}

      {/* Modals & Drawers */}
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        bill={bill}
        onDownloadPdf={handleDownloadPdf}
        onSharePdfFile={handleSharePdfFile}
        isExporting={isExporting}
      />

      <DraftsDrawer
        open={draftsOpen}
        onClose={() => setDraftsOpen(false)}
        drafts={drafts}
        activeBillId={bill.id}
        onSaveCurrent={handleSaveDraft}
        onLoadDraft={handleLoadDraft}
        onDuplicateDraft={handleDuplicateDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900 text-white text-[13px] font-medium rounded-lg shadow-lg inline-flex items-center gap-2 whitespace-nowrap">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
