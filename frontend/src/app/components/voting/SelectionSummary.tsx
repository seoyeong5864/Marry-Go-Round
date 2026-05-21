import { Heart } from 'lucide-react';

interface SelectionSummaryProps {
  selectedCount: number;
  maxSelections: number;
  onSubmit: () => void;
  onCancel: () => void;
  disabled: boolean;
}

export function SelectionSummary({ selectedCount, maxSelections, onSubmit, onCancel, disabled }: SelectionSummaryProps) {
  return (
    <div className="max-w-4xl mx-auto flex items-center justify-between gap-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-primary-50 border border-primary-100 px-4 py-2 rounded-full">
          <Heart className="w-4 h-4 text-primary-500" fill={selectedCount > 0 ? 'currentColor' : 'none'} />
          <span className="font-label-md text-sm text-primary-700">
            {selectedCount} / {maxSelections} 선택됨
          </span>
        </div>
        {selectedCount === 0 && (
          <p className="text-zinc-400 text-sm font-body-md hidden md:block">최소 1명을 선택해주세요</p>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="px-6 py-2.5 border border-zinc-200 text-zinc-600 rounded-xl hover:bg-zinc-50 transition-colors font-label-md text-sm"
        >
          취소
        </button>
        <button
          onClick={onSubmit}
          disabled={disabled}
          className={`px-8 py-2.5 rounded-xl font-label-md text-sm transition-all ${
            disabled
              ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              : 'bg-primary-600 text-white hover:bg-primary-700 shadow-[0_4px_14px_rgba(219,39,119,0.3)] active:scale-95'
          }`}
        >
          투표 완료
        </button>
      </div>
    </div>
  );
}
