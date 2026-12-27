import { useState } from 'react';
import { Copy, FolderOpen, Save, Search, Trash2, X } from 'lucide-react';
import type { BillCategory, SavedDraft } from '../types/bill';
import { CATEGORY_LABELS } from '../data/presets';
import { formatINR } from '../utils/formatters';

interface DraftsDrawerProps {
  open: boolean;
  onClose: () => void;
  drafts: SavedDraft[];
  activeBillId: string;
  onSaveCurrent: (name: string) => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDuplicateDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
}

export function DraftsDrawer({
  open,
  onClose,
  drafts,
  activeBillId,
  onSaveCurrent,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
}: DraftsDrawerProps) {
  const [query, setQuery] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | BillCategory>('all');
  const [draftName, setDraftName] = useState('');

  if (!open) return null;

  const filtered = drafts.filter((d) => {
    if (filterCat !== 'all' && d.category !== filterCat) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.invoiceNumber.toLowerCase().includes(q) ||
        d.data.customer.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSave = () => {
    onSaveCurrent(draftName.trim());
    setDraftName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">Saved Drafts</h2>
            <p className="text-[12px] text-slate-500">
              {drafts.length} {drafts.length === 1 ? 'bill' : 'bills'} saved in this browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
            aria-label="Close drafts"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save Current Bill */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <label className="block text-[11.5px] font-medium text-slate-600 mb-1.5">
            Save Current Bill as Draft
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="e.g. Dec Office Fuel Claim"
              className="flex-1 px-3 py-2 text-[13px] bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[12.5px] font-medium rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="p-4 border-b border-slate-200 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search drafts by name, number, customer..."
              className="w-full pl-9 pr-3 py-2 text-[12.5px] border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {(['all', 'recharge', 'fuel', 'electricity', 'water'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-2.5 py-1 text-[11.5px] font-medium rounded-md whitespace-nowrap transition-colors ${
                  filterCat === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'all' ? 'All' : CATEGORY_LABELS[cat].replace(' Bill', '').replace(' Receipt', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Draft List */}
        <div className="flex-1 overflow-y-auto clean-scroll divide-y divide-slate-200">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <FolderOpen className="w-8 h-8 text-slate-300 mx-auto mb-2.5" />
              <div className="text-[13.5px] font-medium text-slate-700">
                {drafts.length === 0 ? 'No saved drafts yet' : 'No matching drafts'}
              </div>
              <p className="text-[12px] text-slate-500 mt-1">
                {drafts.length === 0
                  ? 'Save the current invoice above to revisit, edit, or re-download it later.'
                  : 'Try clearing your search filter.'}
              </p>
            </div>
          ) : (
            filtered.map((draft) => {
              const isActive = draft.id === activeBillId;
              return (
                <div
                  key={draft.id}
                  className={`p-4 hover:bg-slate-50 transition-colors ${
                    isActive ? 'bg-blue-50/40' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadDraft(draft);
                        onClose();
                      }}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                        {draft.name}
                      </div>
                      <div className="text-[11.5px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                        <span>{CATEGORY_LABELS[draft.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{draft.invoiceNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-slate-800 tabular-nums">
                          ₹{formatINR(draft.totalAmount)}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        Updated {new Date(draft.updatedAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {isActive ? ' · Currently open' : ''}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateDraft(draft)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-md"
                        title="Duplicate draft"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                        title="Delete draft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
